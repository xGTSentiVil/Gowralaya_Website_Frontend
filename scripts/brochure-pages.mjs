#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Brochure pages for the on-page brochure viewer.
//
//   npm run brochure-pages
//
// Turns every PDF in public/brochures/ into one optimised image per page:
//
//   public/brochures/<pdf name>/page-01.webp, page-02.webp, …
//   public/brochures/<pdf name>/pages.json   (page sizes + the PDF's checksum)
//
// Why images instead of showing the PDF: a brochure PDF can be 10 MB, and a
// PDF viewer downloads all of it before showing page one. Page images appear
// straight away, page by page, in every browser — including the in-app
// browsers of Instagram, Facebook and older phones that can't show PDFs.
//
// Run it after adding or replacing a brochure, then commit the output. It
// skips PDFs whose pages are already current. If a PDF changes and this isn't
// re-run, the build notices (checksum mismatch) and that brochure falls back
// to a plain PDF link rather than showing out-of-date pages.
// ─────────────────────────────────────────────────────────────────────────────

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { pdf } from 'pdf-to-img';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BROCHURES = path.join(ROOT, 'public', 'brochures');

const WIDTH = 1600; // sharp enough to read floor-plan labels when zoomed on a phone
const QUALITY = 80;
const RENDER_SCALE = 3; // render large, then downsize: crisper text than rendering at size
const force = process.argv.includes('--force');

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const kb = (n) => `${Math.round(n / 1024)} KB`;

function isCurrent(outDir, sha) {
  const manifestPath = path.join(outDir, 'pages.json');
  if (!fs.existsSync(manifestPath)) return false;
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    return manifest.sha256 === sha && manifest.pages.every((p) => fs.existsSync(path.join(outDir, p.file)));
  } catch {
    return false;
  }
}

const pdfs = fs.readdirSync(BROCHURES).filter((f) => f.toLowerCase().endsWith('.pdf')).sort();
if (!pdfs.length) {
  console.log('No PDFs in public/brochures/.');
  process.exit(0);
}

for (const file of pdfs) {
  const source = fs.readFileSync(path.join(BROCHURES, file));
  const sha = sha256(source);
  const outDir = path.join(BROCHURES, path.parse(file).name);

  if (!force && isCurrent(outDir, sha)) {
    console.log(`  up to date   ${file}`);
    continue;
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const doc = await pdf(source, { scale: RENDER_SCALE });
  const pages = [];
  let n = 0;
  for await (const png of doc) {
    n += 1;
    const name = `page-${String(n).padStart(2, '0')}.webp`;
    const info = await sharp(png)
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(path.join(outDir, name));
    pages.push({ file: name, w: info.width, h: info.height, bytes: info.size });
  }
  await doc.destroy();

  fs.writeFileSync(
    path.join(outDir, 'pages.json'),
    JSON.stringify({ source: file, sha256: sha, pages }, null, 2) + '\n'
  );

  const total = pages.reduce((s, p) => s + p.bytes, 0);
  console.log(
    `  rendered     ${file}: ${pages.length} pages, ${kb(total)} total ` +
      `(PDF is ${kb(source.length)}; first page ${kb(pages[0]?.bytes ?? 0)})`
  );
}
