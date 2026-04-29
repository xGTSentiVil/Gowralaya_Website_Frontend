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

type ProjectImageMap = Record<string, { thumbnail: string | null; gallery: string[] }>

function buildImageMap(projectsDir: string): ProjectImageMap {
  const map: ProjectImageMap = {}

  if (!fs.existsSync(projectsDir)) return map

  const entries = fs.readdirSync(projectsDir, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const id = entry.name
    const folderPath = path.join(projectsDir, id)

    const files = fs
      .readdirSync(folderPath)
      .filter(isImage)
      .sort()                    // deterministic ordering

    const thumbnailFile = files.find(isThumbnail) ?? null
    const galleryFiles  = files.filter((f) => !isThumbnail(f))

    map[id] = {
      thumbnail: thumbnailFile ? `/images/projects/${id}/${thumbnailFile}` : null,
      gallery:   galleryFiles.map((f) => `/images/projects/${id}/${f}`),
    }
  }

  return map
}

function projectImagesPlugin() {
  let projectsDir: string

  return {
    name: 'project-images',

    configResolved(config: { root: string }) {
      projectsDir = path.resolve(config.root, 'public/images/projects')
    },

    resolveId(id: string) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID
    },

    load(id: string) {
      if (id !== RESOLVED_VIRTUAL_ID) return
      const map = buildImageMap(projectsDir)
      return `export default ${JSON.stringify(map, null, 2)}`
    },

    // HMR: watch the projects image folder so adding/renaming a file auto-updates
    configureServer(server: {
      watcher: {
        add: (p: string) => void;
        on: (event: string, cb: (event: string, filePath: string) => void) => void;
      };
      moduleGraph: { getModuleById: (id: string) => unknown };
      ws: { send: (msg: object) => void };
    }) {
      if (fs.existsSync(projectsDir)) {
        server.watcher.add(projectsDir)
      }

      server.watcher.on('all', (event: string, changedPath: string) => {
        if (!changedPath.includes(path.join('public', 'images', 'projects'))) return

        // Invalidate the virtual module so it re-runs `load()`
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID)
        if (mod) {
          server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID)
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
})
