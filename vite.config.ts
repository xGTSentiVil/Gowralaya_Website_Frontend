import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), projectImagesPlugin()],
  build: {
    // scripts/prerender.mjs reads this to work out which async CSS/JS chunks a
    // route needs, and links them straight from the static HTML. Without it a
    // prerendered page paints before its route stylesheet exists.
    manifest: true,
  },
})
