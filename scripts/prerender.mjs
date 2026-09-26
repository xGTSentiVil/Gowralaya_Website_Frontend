// ─────────────────────────────────────────────────────────────────────────────
// Static prerender.
//
// The site is a Vite SPA, so every URL used to return the same 1.2 KB shell:
// an empty <div id="root"> plus one generic meta description. Crawlers and
// link-preview bots that don't run the whole React app saw no project content
// at all, and every page shared one description.
//
// This runs after `vite build`. For each route it:
//   1. renders the real React tree to HTML (Suspense-aware, so lazy routes
//      resolve rather than emitting their loading fallback),
//   2. injects route-specific title / description / canonical / OG / Twitter
//      tags and JSON-LD from src/lib/seo.ts,
//   3. writes dist/<route>/index.html.
//
// It also emits sitemap.xml and robots.txt from the same route list, so adding
// a project to data/projects.ts is enough — nothing here needs editing.
// ─────────────────────────────────────────────────────────────────────────────

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, loadEnv } from 'vite';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'node_modules/.prerender');

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ── Route asset resolution ──────────────────────────────────────────────────
//
// Every page except Home is a React.lazy() route, so its CSS lives in an async
// chunk, and the browser normally only learns about that CSS when the chunk is
// imported at runtime. For a prerendered page that is far too late — the markup
// is already on screen, so the page paints unstyled and then reflows.
//
// So read Vite's build manifest and emit a real <link rel="stylesheet"> for the
// route's own CSS, plus a modulepreload for its JS. The page is then fully
// styled on first paint with no JavaScript involved at all, and the preloaded
// chunk is in cache by the time main.tsx hydrates.

/** Which source module renders each route. Home ships in the main bundle. */
function pageModuleFor(route) {
  if (route.startsWith('/projects/')) return 'src/pages/ProjectDetail/ProjectDetail.tsx';
  if (route === '/updates' || route.startsWith('/updates/')) return 'src/pages/Updates/Updates.tsx';
  return {
    '/about': 'src/pages/About/About.tsx',
    '/services': 'src/pages/Services/Services.tsx',
    '/projects': 'src/pages/Projects/Projects.tsx',
    '/contact': 'src/pages/Contact/Contact.tsx',
  }[route] ?? null;
}

function loadManifest() {
  const file = path.join(DIST, '.vite/manifest.json');
  if (!fs.existsSync(file)) {
    throw new Error(
      'dist/.vite/manifest.json is missing — set build.manifest = true in vite.config.ts'
    );
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/**
 * CSS and JS a route needs, walking both static and dynamic imports of its page
 * chunk. Starting from the page chunk (never the entry) keeps each route to its
 * own styles — walking from the entry would give every page every route's CSS.
 */
function assetsForRoute(manifest, route) {
  const key = pageModuleFor(route);
  if (!key || !manifest[key]) return { css: [], js: [] };

  // Never walk into the entry: the template already links its CSS and script,
  // and its dynamicImports are every *other* route — following those would hand
  // each page the whole site's stylesheets.
  const usable = (k) => manifest[k] && !manifest[k].isEntry;

  // Static imports only, for both CSS and JS.
  //
  // Anything behind a *dynamic* import is not in the prerendered markup —
  // renderToString emits that Suspense boundary's fallback instead — so its
  // styles are not needed for the first paint, and its script should stay on
  // demand. The 3D viewer chunk alone is ~620 KB.
  const css = new Set();
  const js = new Set();
  const seen = new Set();

  (function walk(k) {
    if (seen.has(k) || !usable(k)) return;
    seen.add(k);
    if (manifest[k].file) js.add(manifest[k].file);
    for (const c of manifest[k].css ?? []) css.add(c);
    for (const k2 of manifest[k].imports ?? []) walk(k2);
  })(key);

  return { css: [...css], js: [...js] };
}

/** Build the <head> for one route. */
function headFor(meta, assets = { css: [], js: [] }) {
  const tag = (s) => '    ' + s;
  const lines = [
    ...assets.css.map((f) => `<link rel="stylesheet" href="/${f}" />`),
    ...assets.js.map((f) => `<link rel="modulepreload" href="/${f}" />`),
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${meta.canonical}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    ...(meta.keywords ? [`<meta name="keywords" content="${escapeHtml(meta.keywords)}" />`] : []),

    `<meta property="og:site_name" content="Sri Gowralaya Builders and Promoters" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${meta.canonical}" />`,
    `<meta property="og:image" content="${meta.image}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,

    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${meta.image}" />`,
  ];

  for (const block of meta.schema) {
    // </script> inside JSON would close the tag early.
    const json = JSON.stringify(block).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json" data-seo-schema>${json}</script>`);
  }

  return lines.map(tag).join('\n');
}

/** Strip the tags the template already carries so they are never duplicated. */
function stripTemplateHead(html) {
  return html
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\s*<meta\s+name="description"[^>]*>/gi, '')
    .replace(/\s*<meta\s+name="keywords"[^>]*>/gi, '')
    .replace(/\s*<meta\s+property="og:[^"]*"[^>]*>/gi, '');
}

function routeToFile(route) {
  return route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, route, 'index.html');
}

/**
 * Social preview images.
 *
 * The project thumbnails are WebP and every shape imaginable (one is portrait
 * 1200x1600). WhatsApp and Facebook render WebP unreliably and crop odd aspect
 * ratios badly, so each project gets a purpose-built 1200x630 JPEG.
 */
async function writeOgImages() {
  const outDir = path.join(DIST, 'og');
  fs.mkdirSync(outDir, { recursive: true });

  const thumbs = fs
    .readdirSync(path.join(DIST, 'images/projects'), { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({
      id: e.name,
      file: path.join(DIST, 'images/projects', e.name, 'ThumbNail.webp'),
    }))
    .filter((t) => fs.existsSync(t.file));

  for (const t of thumbs) {
    await sharp(t.file)
      .resize(1200, 630, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(outDir, t.id + '.jpg'));
  }

  // Site-wide fallback for pages with no project image of their own.
  if (thumbs.length) {
    fs.copyFileSync(path.join(outDir, thumbs[0].id + '.jpg'), path.join(outDir, 'default.jpg'));
  }
  console.log('  og images    ' + thumbs.length + ' generated (1200x630 JPEG)');
}

// ── Site updates ────────────────────────────────────────────────────────────
//
// Posts come from the backend API, not from this repo. They are fetched once
// per build and rendered into the pages that show them, with the same data
// embedded as JSON so the browser's first render matches the HTML exactly.
// The portal triggers a rebuild (Vercel deploy hook) whenever a post changes.

const FEED_PAGE = 20; // matches useUpdatesFeed's default page size
const PROJECT_PAGE_POSTS = 3; // matches ProjectUpdates

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

/**
 * Everything the build needs about updates, or null when the API can't be
 * reached. A hiccup must never block a deploy: pages then build without baked
 * posts and the browser fetches them instead.
 */
async function loadUpdates(apiBase, ALL, GENERAL) {
  if (!apiBase) {
    console.warn('\n  ⚠ VITE_API_URL is not set — building without site updates.');
    return null;
  }
  try {
    // Every published post (paged), to know which feeds exist and their dates.
    const every = [];
    let before = null;
    do {
      const qs = new URLSearchParams({ limit: '100' });
      if (before) qs.set('before', before);
      const page = await fetchJson(`${apiBase}/api/updates?${qs}`);
      every.push(...page.updates);
      before = page.nextCursor;
    } while (before && every.length < 5000);

    const keyOf = (u) => u.projectId ?? GENERAL;
    const withPosts = [...new Set(every.map(keyOf))];

    // First page of each feed straight from the API, so "Load more" gets a
    // real cursor.
    const feeds = {};
    for (const key of [ALL, ...withPosts]) {
      const qs = new URLSearchParams({ limit: String(FEED_PAGE) });
      if (key !== ALL) qs.set('project', key);
      feeds[key] = await fetchJson(`${apiBase}/api/updates?${qs}`);
    }

    // Newest post date per feed, for honest sitemap <lastmod> values.
    const latest = {};
    for (const u of every) {
      for (const key of [ALL, keyOf(u)]) {
        if (!latest[key] || u.date > latest[key]) latest[key] = u.date;
      }
    }

    console.log(`  site updates ${every.length} posts in ${withPosts.length} feed(s)`);
    return { feeds, withPosts, latest };
  } catch (err) {
    console.warn('\n  ⚠ Could not load site updates — building without them.\n   ', err.message);
    return null;
  }
}

/** The slice of update data a given route renders (see BakedUpdates in lib/updates.ts). */
function bakedFor(route, updates, ALL) {
  if (!updates) return null;
  const empty = { updates: [], nextCursor: null };
  const feeds = {};

  const feedMatch = route.match(/^\/updates(?:\/([^/]+))?$/);
  if (feedMatch) {
    const key = feedMatch[1] ?? ALL;
    feeds[key] = updates.feeds[key] ?? empty;
  }

  const projectMatch = route.match(/^\/projects\/([^/]+)$/);
  if (projectMatch) {
    const feed = updates.feeds[projectMatch[1]] ?? empty;
    feeds[projectMatch[1]] = { updates: feed.updates.slice(0, PROJECT_PAGE_POSTS), nextCursor: null };
  }

  return { feeds, withPosts: updates.withPosts };
}

/** Embedded JSON: `<` is escaped so a caption can never close the script tag. */
function bakedScript(id, baked) {
  const json = JSON.stringify(baked).replace(/</g, '\\u003c');
  return `<script type="application/json" id="${id}">${json}</script>`;
}

async function main() {
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  await writeOgImages();

  console.log('\nBuilding SSR bundle…');
  await build({
    root: ROOT,
    logLevel: 'warn',
    build: {
      ssr: path.join(ROOT, 'src/entry-server.tsx'),
      outDir: SSR_OUT,
      emptyOutDir: true,
      // The client build already emitted the real CSS; this pass only needs JS.
      cssCodeSplit: false,
    },
  });

  const entry = path.join(SSR_OUT, 'entry-server.js');
  const { render, getRouteMeta, getAllRoutes, SITE_URL, ALL, GENERAL, UPDATES_SCRIPT_ID, projectsManifest } =
    await import(`file://${entry}`);

  // Same env the client build used (.env files and Vercel's project settings).
  const env = { ...loadEnv('production', ROOT, 'VITE_'), ...process.env };
  const apiBase = (env.VITE_API_URL ?? '').replace(/\/+$/, '');
  const updates = await loadUpdates(apiBase, ALL, GENERAL);

  const routes = getAllRoutes(updates?.withPosts ?? []);
  console.log(`\nPrerendering ${routes.length} routes:`);

  const manifest = loadManifest();
  const base = stripTemplateHead(template);
  let totalBytes = 0;

  for (const route of routes) {
    const meta = getRouteMeta(route);
    const baked = bakedFor(route, updates, ALL);
    const appHtml = await render(route, baked);

    const assets = assetsForRoute(manifest, route);

    const html = base
      .replace('</head>', headFor(meta, assets) + '\n  </head>')
      .replace(
        '<div id="root"></div>',
        `<div id="root">${appHtml}</div>` + (baked ? '\n    ' + bakedScript(UPDATES_SCRIPT_ID, baked) : '')
      )
      .replace('<html lang="en">', '<html lang="en-IN">');

    const file = routeToFile(route);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);

    totalBytes += html.length;
    const kb = (html.length / 1024).toFixed(0);
    const cssNote = assets.css.length ? '  +' + assets.css.length + ' css' : '';
    console.log(`  ${route.padEnd(30)} ${String(kb).padStart(4)} KB${cssNote}`);
  }

  writeSitemap(routes, SITE_URL, (route) => {
    const m = route.match(/^\/updates(?:\/([^/]+))?$/);
    return m ? updates?.latest[m[1] ?? ALL] : undefined;
  });
  writeRobots(SITE_URL);
  writeProjectsJson(projectsManifest());

  // Build artefact only — nothing should serve it.
  fs.rmSync(path.join(DIST, '.vite'), { recursive: true, force: true });

  console.log(`\nDone. ${routes.length} pages, ${(totalBytes / 1024).toFixed(0)} KB of HTML.\n`);
}

/**
 * `lastmodFor(route)` returns a real content date where we have one (the newest
 * post, for updates pages); other pages fall back to the build date.
 */
function writeSitemap(routes, SITE, lastmodFor = () => undefined) {
  const today = new Date().toISOString().slice(0, 10);
  const changefreq = (r) => (r.startsWith('/updates') ? 'daily' : r.startsWith('/projects') ? 'weekly' : 'monthly');

  // Project pages are the ones we actually want ranking, so they carry the
  // higher priority; the rest are navigational.
  const priority = (r) => (r === '/' ? '1.0' : r.startsWith('/projects/') ? '0.9' : '0.7');

  const body = routes
    .map(
      (r) =>
        `  <url>\n    <loc>${SITE}${r === '/' ? '/' : r}</loc>\n` +
        `    <lastmod>${lastmodFor(r) ?? today}</lastmod>\n` +
        `    <changefreq>${changefreq(r)}</changefreq>\n` +
        `    <priority>${priority(r)}</priority>\n  </url>`
    )
    .join('\n');

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), xml);
  console.log('\n  sitemap.xml   ' + routes.length + ' urls');
}

/** The project list for the updates portal's picker (backend src/lib/projects.ts reads it). */
function writeProjectsJson(list) {
  fs.mkdirSync(path.join(DIST, 'data'), { recursive: true });
  fs.writeFileSync(path.join(DIST, 'data', 'projects.json'), JSON.stringify(list, null, 2) + '\n');
  console.log('  data/projects.json  ' + list.length + ' projects');
}

function writeRobots(SITE) {
  const txt = [
    'User-agent: *',
    'Allow: /',
    '',
    '# Nothing here is private; the only disallowed paths are build artefacts.',
    'Disallow: /draco/',
    '',
    'Sitemap: ' + SITE + '/sitemap.xml',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), txt);
  console.log('  robots.txt');
}

main().catch((err) => {
  console.error('\nPrerender failed:\n', err);
  process.exit(1);
});
