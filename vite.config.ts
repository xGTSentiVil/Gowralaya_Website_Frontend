import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

// ─────────────────────────────────────────────────────────────────────────────
// Virtual module: 'virtual:project-images'
//
// Scans  public/images/projects/<ProjectID>/  at build/dev-start time.
// Exports a map:
//   {
//     [projectId]: {
//       thumbnail: string | null,   // /images/projects/<id>/ThumbNail.*
//       gallery:   string[],        // all other images, sorted
//     }
//   }
//
// Convention:
//   • Name the card cover image  ThumbNail.<ext>   (case-insensitive match)
//   • All other images in the folder become the gallery — any name, any order.
//   • Supported extensions: jpg, jpeg, png, webp, avif, gif
//
// When you add / remove images, the dev server auto-reloads (HMR watcher).
// ─────────────────────────────────────────────────────────────────────────────

const VIRTUAL_ID = 'virtual:project-images'
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'])

function isImage(filename: string): boolean {
  return IMAGE_EXTS.has(path.extname(filename).toLowerCase())
}

function isThumbnail(filename: string): boolean {
  return path.basename(filename, path.extname(filename)).toLowerCase() === 'thumbnail'
}

type ProjectImageMap = Record<
  string,
  {
    thumbnail: string | null
    gallery: string[]
    /** Named sub-folder sets, e.g. { construction: [...], renders: [...], plans: [...] } */
    sets: Record<string, string[]>
    /** Site videos from public/videos/projects/<id>/ */
    videos: string[]
  }
>

/** Natural sort so progress-2 comes before progress-10. */
function naturalSort(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
}

function readImages(dir: string): string[] {
  return fs.readdirSync(dir).filter(isImage).sort(naturalSort)
}

function readVideos(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => path.extname(f).toLowerCase() === '.mp4')
    .sort(naturalSort)
}

function buildImageMap(projectsDir: string, videosDir: string): ProjectImageMap {
  const map: ProjectImageMap = {}

  if (!fs.existsSync(projectsDir)) return map

  const entries = fs.readdirSync(projectsDir, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const id = entry.name
    const folderPath = path.join(projectsDir, id)

    const files = readImages(folderPath)

    const thumbnailFile = files.find(isThumbnail) ?? null
    const galleryFiles  = files.filter((f) => !isThumbnail(f))

    // Any sub-folder becomes a named media set (construction / renders / plans …)
    const sets: Record<string, string[]> = {}
    for (const sub of fs.readdirSync(folderPath, { withFileTypes: true })) {
      if (!sub.isDirectory()) continue
      const setFiles = readImages(path.join(folderPath, sub.name))
      if (setFiles.length > 0) {
        sets[sub.name] = setFiles.map((f) => `/images/projects/${id}/${sub.name}/${f}`)
      }
    }

    map[id] = {
      thumbnail: thumbnailFile ? `/images/projects/${id}/${thumbnailFile}` : null,
      gallery:   galleryFiles.map((f) => `/images/projects/${id}/${f}`),
      sets,
      videos:    readVideos(path.join(videosDir, id)).map((f) => `/videos/projects/${id}/${f}`),
    }
  }

  return map
}

function projectImagesPlugin() {
  let projectsDir: string
  let videosDir: string

  return {
    name: 'project-images',

    configResolved(config: { root: string }) {
      projectsDir = path.resolve(config.root, 'public/images/projects')
      videosDir   = path.resolve(config.root, 'public/videos/projects')
    },

    resolveId(id: string) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID
    },

    load(id: string) {
      if (id !== RESOLVED_VIRTUAL_ID) return
      const map = buildImageMap(projectsDir, videosDir)
      return `export default ${JSON.stringify(map, null, 2)}`
    },

    // HMR: watch the projects image folder so adding/renaming a file auto-updates
    configureServer(server: {
      watcher: {
        add: (p: string) => void;
        on: (event: string, cb: (event: string, filePath: string) => void) => void;
      };
      moduleGraph: {
        getModuleById: (id: string) => unknown;
        invalidateModule: (mod: unknown) => void;
      };
      ws: { send: (msg: object) => void };
    }) {
      if (fs.existsSync(projectsDir)) {
        server.watcher.add(projectsDir)
      }
      if (fs.existsSync(videosDir)) {
        server.watcher.add(videosDir)
      }

      const watched = [
        path.join('public', 'images', 'projects'),
        path.join('public', 'videos', 'projects'),
      ]

      server.watcher.on('all', (event: string, changedPath: string) => {
        if (!watched.some((w) => changedPath.includes(w))) return

        // Actually invalidate the virtual module so `load()` re-scans the folders.
        // Without this the dev server keeps serving the image map it built at
        // startup, and newly added/renamed photos never show up.
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
        }

        // Trigger a full page reload (sufficient for this use-case)
        server.ws.send({ type: 'full-reload' })
        console.log(`[project-images] detected ${event}: ${path.basename(changedPath)} — reloading`)
      })
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Virtual module: 'virtual:brochure-pages'
//
// The page images `npm run brochure-pages` renders for the on-page brochure
// viewer, keyed by PDF file name:
//   { 'SriGowralaya_…_BrochureV3.pdf': [{ src, w, h }, …] }
//
// Each set is checked against its PDF's checksum. If a brochure was replaced
// and the pages weren't re-rendered, it's left out (with a build warning) and
// that brochure falls back to opening the PDF, rather than showing old pages.
// ─────────────────────────────────────────────────────────────────────────────

const BROCHURE_VIRTUAL_ID = 'virtual:brochure-pages'
const RESOLVED_BROCHURE_ID = '\0' + BROCHURE_VIRTUAL_ID

interface BrochureManifest {
  source: string
  sha256: string
  pages: { file: string; w: number; h: number }[]
}

function brochurePagesPlugin(): Plugin {
  let brochuresDir = ''

  return {
    name: 'brochure-pages',
    configResolved(config) {
      brochuresDir = path.resolve(config.root, 'public/brochures')
    },
    resolveId(id) {
      if (id === BROCHURE_VIRTUAL_ID) return RESOLVED_BROCHURE_ID
    },
    load(id) {
      if (id !== RESOLVED_BROCHURE_ID) return

      const map: Record<string, { src: string; w: number; h: number }[]> = {}
      const folders = fs.existsSync(brochuresDir)
        ? fs.readdirSync(brochuresDir, { withFileTypes: true }).filter((e) => e.isDirectory())
        : []

      for (const folder of folders) {
        const dir = path.join(brochuresDir, folder.name)
        const manifestPath = path.join(dir, 'pages.json')
        if (!fs.existsSync(manifestPath)) continue

        let manifest: BrochureManifest
        try {
          manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
        } catch {
          this.warn(`Unreadable ${path.relative(process.cwd(), manifestPath)}; run "npm run brochure-pages".`)
          continue
        }

        const pdfPath = path.join(brochuresDir, manifest.source)
        if (!fs.existsSync(pdfPath)) continue // pages left over from a removed PDF

        const sha = crypto.createHash('sha256').update(fs.readFileSync(pdfPath)).digest('hex')
        const complete = manifest.pages.every((p) => fs.existsSync(path.join(dir, p.file)))
        if (sha !== manifest.sha256 || !complete) {
          this.warn(
            `${manifest.source} changed since its pages were rendered. Run "npm run brochure-pages"; ` +
              `until then it opens as a plain PDF.`
          )
          continue
        }

        map[manifest.source] = manifest.pages.map((p) => ({
          src: `/brochures/${encodeURIComponent(folder.name)}/${p.file}`,
          w: p.w,
          h: p.h,
        }))
      }

      return `export default ${JSON.stringify(map)}`
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Google Ads tag
//
// When VITE_GOOGLE_ADS_ID is set (.env), puts Google's tag near the top of the
// <head>. The prerenderer copies the head into every page, so each page ships
// with it. Production builds only, so local development never reports visits
// or conversions. The conversion events themselves fire from
// src/lib/analytics.ts.
//
// A malformed ID or label fails the build: a typo would otherwise silently
// report nothing, which only shows up days later as zero conversions.
// ─────────────────────────────────────────────────────────────────────────────

function googleAdsTagPlugin(env: Record<string, string>): Plugin {
  const id = (env.VITE_GOOGLE_ADS_ID ?? '').trim()

  return {
    name: 'google-ads-tag',
    apply: 'build',

    configResolved() {
      if (!id) return
      if (!/^AW-\d{6,15}$/.test(id)) {
        throw new Error(`VITE_GOOGLE_ADS_ID must look like AW-1234567890 (got "${id}").`)
      }
      for (const key of ['VITE_GOOGLE_ADS_WHATSAPP_LABEL', 'VITE_GOOGLE_ADS_CALL_LABEL', 'VITE_GOOGLE_ADS_FORM_LABEL']) {
        const label = (env[key] ?? '').trim()
        if (label && !/^[A-Za-z0-9_-]{4,64}$/.test(label)) {
          throw new Error(`${key} should be the conversion label only, e.g. AbC-D_efG123 (got "${label}").`)
        }
      }
    },

    transformIndexHtml(html) {
      if (!id) return html
      const tag = [
        `<!-- Google tag (gtag.js) for Google Ads: VITE_GOOGLE_ADS_ID -->`,
        `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`,
        `<script>`,
        `  window.dataLayer = window.dataLayer || [];`,
        `  function gtag(){dataLayer.push(arguments);}`,
        `  gtag('js', new Date());`,
        `  gtag('config', '${id}');`,
        `</script>`,
      ].join('\n    ')
      // Right after the charset/viewport metas: as high in the <head> as Google
      // recommends, without pushing the charset declaration down.
      const anchor = /<meta\s+name="viewport"[^>]*>/i
      return anchor.test(html)
        ? html.replace(anchor, (m) => `${m}\n    ${tag}`)
        : html.replace('</head>', `    ${tag}\n  </head>`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env lives beside this file (fileURLToPath decodes the space in the folder name).
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_')

  return {
    plugins: [react(), projectImagesPlugin(), brochurePagesPlugin(), googleAdsTagPlugin({ ...env, ...pickViteEnv(process.env) })],
    build: {
      // scripts/prerender.mjs reads this to work out which async CSS/JS chunks a
      // route needs, and links them straight from the static HTML. Without it a
      // prerendered page paints before its route stylesheet exists.
      manifest: true,
    },
  }
})

/** VITE_* values set in the shell or in Vercel's project settings override .env. */
function pickViteEnv(source: NodeJS.ProcessEnv): Record<string, string> {
  return Object.fromEntries(
    Object.entries(source).filter((e): e is [string, string] => e[0].startsWith('VITE_') && typeof e[1] === 'string')
  )
}
