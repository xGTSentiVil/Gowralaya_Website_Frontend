// ─────────────────────────────────────────────────────────────────────────────
// One-off media optimiser.
//
// Reads the owner's raw photo/video folders (outside the repo) and writes
// web-ready assets into public/. Source folders are NOT needed at build or
// deploy time — everything this produces is committed under public/.
//
//   node scripts/optimize-media.mjs            # convert everything
//   node scripts/optimize-media.mjs --force    # re-convert even if up to date
//
// Images  → WebP, max 1800px long edge, quality 82
// Videos  → copied as-is (loaded with preload="none", so they cost nothing
//           until a visitor actually clicks play)
// ─────────────────────────────────────────────────────────────────────────────

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const MEDIA = 'D:/Gowralaya Housing';
const MEDIA_3D =
  'D:/xGT/Freelance/3D Modelling/Architecture/Gowralaya/Kamakotiagam - Velachery/3D modelling files/Web';
const FORCE = process.argv.includes('--force');

const MAX_EDGE = 1800;
const QUALITY = 82;
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

/** Jobs: copy an image folder → destination, optionally filtering/renaming. */
const IMAGE_JOBS = [
  {
    label: 'Sembakkam — photos',
    from: `${MEDIA}/Sembakkam Individual House/Frames`,
    to: 'images/projects/Sembakkam',
    // No ThumbNail in the source — promote the best exterior shot to the cover.
    rename: (name) => (name === 'Outer 1.png' ? 'ThumbNail.png' : name),
  },
  {
    label: 'Kamakotiagam — construction',
    from: `${MEDIA}/Kamakotiagam-Velachery/Frames/Kamakotiagam Construction`,
    to: 'images/projects/Kamakotiagam/construction',
    // WhatsApp filenames are noisy and leak dates — normalise to progress-NN.
    rename: (_name, i) => `progress-${String(i + 1).padStart(2, '0')}.jpeg`,
  },
  {
    label: 'Thirumalai — construction',
    from: `${MEDIA}/Thirumalai-Guduvanchery/Frames/Thirumalai Construction`,
    to: 'images/projects/Thirumalai/construction',
    rename: (_name, i) => `progress-${String(i + 1).padStart(2, '0')}.jpeg`,
  },
  {
    label: 'Kamakotiagam — 3D renders (3 BHK)',
    from: `${MEDIA}/Kamakotiagam-Velachery/Frames/3BHK`,
    to: 'images/projects/Kamakotiagam/renders',
    // Floor plans go to their own set; the set's own Thumbnail isn't needed.
    filter: (name) => !/^Plan\d/i.test(name) && !/^thumbnail/i.test(name),
  },
  {
    label: 'Kamakotiagam — floor plans (3 BHK)',
    from: `${MEDIA}/Kamakotiagam-Velachery/Frames/3BHK`,
    to: 'images/projects/Kamakotiagam/plans',
    filter: (name) => /^Plan\d/i.test(name),
  },
  {
    label: 'Client testimonial photos',
    from: `${MEDIA}/Laxmi Nivas - Madambakkam/Client Testimonials`,
    to: 'images/testimonials',
    filter: (name) => /^Client\d\.(jpe?g|png)$/i.test(name),
  },
];

/** Videos are copied verbatim — re-encoding needs ffmpeg and they're already small. */
const VIDEO_JOBS = [
  {
    label: 'Client testimonial videos',
    from: `${MEDIA}/Laxmi Nivas - Madambakkam/Client Testimonials`,
    to: 'videos/testimonials',
    files: {
      'Client3Vid.mp4': 'client3.mp4',
      'Client4.mp4': 'client4.mp4',
      'Client6Vid.mp4': 'client6.mp4',
    },
  },
];

/**
 * Site videos that live alongside the construction photos.
 * All .mp4 in the folder, renamed site-NN.mp4 in name order.
 */
const VIDEO_FOLDER_JOBS = [
  {
    label: 'Kamakotiagam — site videos',
    from: `${MEDIA}/Kamakotiagam-Velachery/Frames/Kamakotiagam Construction`,
    to: 'videos/projects/Kamakotiagam',
  },
  {
    label: 'Thirumalai — site videos',
    from: `${MEDIA}/Thirumalai-Guduvanchery/Frames/Thirumalai Construction`,
    to: 'videos/projects/Thirumalai',
  },
];

/**
 * Cover images copied within public/ (source → destination, both relative to public/).
 * Thirumalai has no standalone photography, so its best construction elevation
 * doubles as the card thumbnail and detail hero.
 */
const COVER_COPIES = [
  {
    label: 'Thirumalai cover',
    from: 'images/projects/Thirumalai/construction/progress-13.webp',
    to: 'images/projects/Thirumalai/ThumbNail.webp',
  },
];

/**
 * 3D assets copied verbatim from outside the repo.
 * The HDR must be the one the scene was lit with in Blender — swapping in a
 * different environment double-lights the model and washes out the interiors.
 */
const MODEL_COPIES = [
  {
    label: 'Kamakotiagam environment HDR',
    from: `${MEDIA_3D}/environment.hdr`,
    to: 'models/environment.hdr',
  },
];

/** Oversized assets already inside the repo that need shrinking in place. */
const IN_PLACE = [
  { label: 'Hero image', file: path.join(ROOT, 'src/assets/hero.png'), maxEdge: 2400 },
];

/**
 * Existing public/ image folders whose originals predate this script.
 * Each PNG/JPEG is converted to WebP and the original removed, so the site
 * never ships a 6 MB screenshot. Safe to re-run: already-WebP files are skipped.
 */
const CONVERT_IN_PUBLIC = [
  'images/projects/Kamakotiagam',
  'images/projects/LakshmiNivas',
];

/** Files that are no longer referenced anywhere and just bloat the deploy. */
const ORPHANS = ['brochures/Kamakotiagam.pdf'];

let totalIn = 0;
let totalOut = 0;
let converted = 0;
let skipped = 0;

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/** Convert one image to WebP unless the destination is already newer. */
async function convertImage(srcPath, destPath) {
  const srcStat = fs.statSync(srcPath);
  totalIn += srcStat.size;

  if (!FORCE && fs.existsSync(destPath) && fs.statSync(destPath).mtimeMs >= srcStat.mtimeMs) {
    totalOut += fs.statSync(destPath).size;
    skipped++;
    return;
  }

  await sharp(srcPath)
    .rotate() // honour EXIF orientation (phone/WhatsApp photos)
    .resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(destPath);

  totalOut += fs.statSync(destPath).size;
  converted++;
}

async function runImageJob(job) {
  if (!fs.existsSync(job.from)) {
    console.warn(`  !! source missing, skipped: ${job.from}`);
    return;
  }

  let files = fs
    .readdirSync(job.from, { withFileTypes: true })
    .filter((e) => e.isFile() && IMAGE_EXTS.has(path.extname(e.name).toLowerCase()))
    .map((e) => e.name)
    .sort();

  if (job.filter) files = files.filter(job.filter);

  const destDir = path.join(PUBLIC, job.to);
  ensureDir(destDir);

  let jobIn = 0;
  let jobOut = 0;

  for (const [i, name] of files.entries()) {
    const outName = job.rename ? job.rename(name, i) : name;
    const destPath = path.join(destDir, `${path.parse(outName).name}.webp`);
    const srcPath = path.join(job.from, name);

    jobIn += fs.statSync(srcPath).size;
    await convertImage(srcPath, destPath);
    jobOut += fs.statSync(destPath).size;
  }

  console.log(
    `  ${job.label}: ${files.length} files  ${mb(jobIn)} MB → ${mb(jobOut)} MB  (${job.to})`
  );
}

function runVideoJob(job) {
  if (!fs.existsSync(job.from)) {
    console.warn(`  !! source missing, skipped: ${job.from}`);
    return;
  }

  const destDir = path.join(PUBLIC, job.to);
  ensureDir(destDir);

  let count = 0;
  let bytes = 0;

  for (const [src, dest] of Object.entries(job.files)) {
    const srcPath = path.join(job.from, src);
    if (!fs.existsSync(srcPath)) {
      console.warn(`  !! missing video: ${src}`);
      continue;
    }
    const destPath = path.join(destDir, dest);
    fs.copyFileSync(srcPath, destPath);
    bytes += fs.statSync(destPath).size;
    count++;
  }

  console.log(`  ${job.label}: ${count} videos  ${mb(bytes)} MB  (${job.to})`);
}

/** Copy every .mp4 from a folder, renamed site-NN.mp4 in name order. */
function runVideoFolderJob(job) {
  if (!fs.existsSync(job.from)) {
    console.warn(`  !! source missing, skipped: ${job.from}`);
    return;
  }

  const destDir = path.join(PUBLIC, job.to);
  ensureDir(destDir);

  const clips = fs
    .readdirSync(job.from, { withFileTypes: true })
    .filter((e) => e.isFile() && path.extname(e.name).toLowerCase() === '.mp4')
    .map((e) => e.name)
    .sort();

  let bytes = 0;
  clips.forEach((name, i) => {
    const dest = path.join(destDir, `site-${String(i + 1).padStart(2, '0')}.mp4`);
    fs.copyFileSync(path.join(job.from, name), dest);
    bytes += fs.statSync(dest).size;
  });

  console.log(`  ${job.label}: ${clips.length} videos  ${mb(bytes)} MB  (${job.to})`);
}

/** Copy a cover image from one public/ path to another. */
function copyCover({ label, from, to }) {
  const src = path.join(PUBLIC, from);
  if (!fs.existsSync(src)) {
    console.warn(`  !! missing: ${from}`);
    return;
  }
  fs.copyFileSync(src, path.join(PUBLIC, to));
  console.log(`  ${label}: ${to}`);
}

/** Copy a file from outside the repo into public/, verbatim. */
function copyExternal({ label, from, to }) {
  if (!fs.existsSync(from)) {
    console.warn(`  !! missing: ${from}`);
    return;
  }
  const dest = path.join(PUBLIC, to);
  ensureDir(path.dirname(dest));
  fs.copyFileSync(from, dest);
  console.log(`  ${label}: ${mb(fs.statSync(dest).size)} MB  (${to})`);
}

/** Shrink an image that already lives in the repo, overwriting it. */
async function shrinkInPlace({ label, file, maxEdge }) {
  if (!fs.existsSync(file)) {
    console.warn(`  !! missing: ${file}`);
    return;
  }
  const before = fs.statSync(file).size;
  const ext = path.extname(file).toLowerCase();
  const tmp = `${file}.tmp`;

  let pipeline = sharp(file)
    .rotate()
    .resize(maxEdge, maxEdge, { fit: 'inside', withoutEnlargement: true });

  pipeline = ext === '.png'
    ? pipeline.png({ quality: 80, compressionLevel: 9, palette: true })
    : pipeline.jpeg({ quality: QUALITY, mozjpeg: true });

  await pipeline.toFile(tmp);

  const after = fs.statSync(tmp).size;
  if (after < before) {
    fs.renameSync(tmp, file);
    console.log(`  ${label}: ${mb(before)} MB → ${mb(after)} MB`);
  } else {
    fs.unlinkSync(tmp);
    console.log(`  ${label}: already optimal (${mb(before)} MB)`);
  }
}

/** Convert a public/ folder's PNG/JPEG originals to WebP, removing the originals. */
async function convertFolderInPublic(rel) {
  const dir = path.join(PUBLIC, rel);
  if (!fs.existsSync(dir)) {
    console.warn(`  !! missing: ${rel}`);
    return;
  }

  const originals = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .filter((n) => {
      const ext = path.extname(n).toLowerCase();
      return IMAGE_EXTS.has(ext) && ext !== '.webp';
    })
    .sort(/* deterministic */);

  if (originals.length === 0) {
    console.log(`  ${rel}: already WebP`);
    return;
  }

  let before = 0;
  let after = 0;

  for (const name of originals) {
    const srcPath = path.join(dir, name);
    const destPath = path.join(dir, `${path.parse(name).name}.webp`);
    before += fs.statSync(srcPath).size;

    await sharp(srcPath)
      .rotate()
      .resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(destPath);

    after += fs.statSync(destPath).size;
    fs.unlinkSync(srcPath); // originals are never served
    converted++;
  }

  console.log(`  ${rel}: ${originals.length} files  ${mb(before)} MB → ${mb(after)} MB`);
}

function removeOrphans() {
  for (const rel of ORPHANS) {
    const file = path.join(PUBLIC, rel);
    if (fs.existsSync(file)) {
      const size = fs.statSync(file).size;
      fs.unlinkSync(file);
      console.log(`  removed ${rel} (${mb(size)} MB, no longer referenced)`);
    }
  }
}

async function main() {
  console.log('\nOptimising media → public/\n');

  console.log('Images:');
  for (const job of IMAGE_JOBS) await runImageJob(job);

  console.log('\nVideos:');
  for (const job of VIDEO_JOBS) runVideoJob(job);
  for (const job of VIDEO_FOLDER_JOBS) runVideoFolderJob(job);

  console.log('\nCovers:');
  for (const c of COVER_COPIES) copyCover(c);

  console.log('\n3D assets:');
  for (const m of MODEL_COPIES) copyExternal(m);

  console.log('\nExisting public/ folders:');
  for (const rel of CONVERT_IN_PUBLIC) await convertFolderInPublic(rel);

  console.log('\nOrphans:');
  removeOrphans();

  console.log('\nIn-place:');
  for (const item of IN_PLACE) await shrinkInPlace(item);

  console.log(
    `\nDone. ${converted} converted, ${skipped} already up to date.` +
    `\nImages: ${mb(totalIn)} MB → ${mb(totalOut)} MB\n`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
