// ─────────────────────────────────────────────────────────────────────────────
// Repair a GLB exported from Blender so it loads in three.js / model-viewer.
//
// Fixes two defects found in the Kamakotiagam export:
//
// 1. SOURCELESS TEXTURES — the exporter emitted texture entries with no image
//    (`{"extensions":{},"sampler":0}`), referenced as normalTexture by a few
//    materials. Any glTF loader then dereferences `images[undefined].uri` and
//    throws "Cannot read properties of undefined (reading 'uri')", so the whole
//    model fails to load. We drop those references; the affected materials
//    simply lose a normal map.
//
// 2. EXT_mesh_gpu_instancing — rewritten into plain child nodes with baked TRS.
//    Visually identical, and avoids a separate clone bug in model-viewer.
//
// Geometry and textures are otherwise untouched, so file size barely changes.
//
//   node scripts/fix-glb-instancing.mjs <in.glb> [out.glb]
// ─────────────────────────────────────────────────────────────────────────────

import fs from 'fs';

const [, , inPath, outPathArg] = process.argv;
if (!inPath) {
  console.error('usage: node scripts/fix-glb-instancing.mjs <in.glb> [out.glb]');
  process.exit(1);
}
const outPath = outPathArg || inPath;

const buf = fs.readFileSync(inPath);
const jsonLen = buf.readUInt32LE(12);
const jsonStart = 20;
const json = JSON.parse(buf.slice(jsonStart, jsonStart + jsonLen).toString('utf8'));

// BIN chunk follows the JSON chunk (8-byte chunk header).
const binHeader = jsonStart + jsonLen;
const binLen = buf.readUInt32LE(binHeader);
const binStart = binHeader + 8;
const bin = buf.slice(binStart, binStart + binLen);

const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** Read a float accessor into an array of tuples. */
function readAccessor(index) {
  const acc = json.accessors[index];
  const view = json.bufferViews[acc.bufferView];
  const comps = COMPONENTS[acc.type];
  if (acc.componentType !== 5126) {
    throw new Error(`accessor ${index}: expected float, got componentType ${acc.componentType}`);
  }
  const base = (view.byteOffset || 0) + (acc.byteOffset || 0);
  const stride = view.byteStride || comps * 4;
  const out = [];
  for (let i = 0; i < acc.count; i++) {
    const tuple = [];
    for (let c = 0; c < comps; c++) tuple.push(bin.readFloatLE(base + i * stride + c * 4));
    out.push(tuple);
  }
  return out;
}

// ── Fix 1: drop references to textures that have no image source ────────────
const brokenTextures = new Set();
(json.textures || []).forEach((tex, i) => {
  const source = tex.extensions?.EXT_texture_webp?.source ?? tex.source;
  if (source == null || json.images?.[source] == null) brokenTextures.add(i);
});

let strippedRefs = 0;
if (brokenTextures.size > 0) {
  const strip = (obj, materialIndex) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      const value = obj[key];
      if (value && typeof value === 'object') {
        if (typeof value.index === 'number' && brokenTextures.has(value.index)) {
          delete obj[key];
          strippedRefs++;
          console.log(
            `  dropped ${key} on material ${materialIndex} ` +
            `"${json.materials[materialIndex]?.name ?? ''}" (texture had no image)`
          );
          continue;
        }
        strip(value, materialIndex);
      }
    }
  };
  (json.materials || []).forEach((m, i) => strip(m, i));
  console.log(
    `  ${brokenTextures.size} sourceless texture(s): [${[...brokenTextures].join(', ')}]`
  );
}

// ── Fix 2: bake GPU instancing into plain nodes ─────────────────────────────
let converted = 0;

json.nodes.forEach((node, nodeIndex) => {
  const ext = node.extensions?.EXT_mesh_gpu_instancing;
  if (!ext) return;

  const attrs = ext.attributes || {};
  const translations = attrs.TRANSLATION != null ? readAccessor(attrs.TRANSLATION) : null;
  const rotations    = attrs.ROTATION    != null ? readAccessor(attrs.ROTATION)    : null;
  const scales       = attrs.SCALE       != null ? readAccessor(attrs.SCALE)       : null;

  const count = (translations || rotations || scales || []).length;
  if (!count) return;

  const children = [];
  for (let i = 0; i < count; i++) {
    const child = { name: `${node.name || 'instance'}_${i}`, mesh: node.mesh };
    if (translations) child.translation = translations[i];
    if (rotations)    child.rotation    = rotations[i];
    if (scales)       child.scale       = scales[i];
    json.nodes.push(child);
    children.push(json.nodes.length - 1);
  }

  // The original node keeps its own transform and becomes a plain parent.
  delete node.mesh;
  delete node.extensions.EXT_mesh_gpu_instancing;
  if (Object.keys(node.extensions).length === 0) delete node.extensions;
  node.children = [...(node.children || []), ...children];

  converted++;
  console.log(`  baked ${count} instances of node ${nodeIndex} "${node.name}"`);
});

if (converted === 0 && strippedRefs === 0) {
  console.log('Nothing to repair.');
  process.exit(0);
}

// Drop the extension declaration now that nothing uses it.
for (const key of ['extensionsUsed', 'extensionsRequired']) {
  if (Array.isArray(json[key])) {
    json[key] = json[key].filter((e) => e !== 'EXT_mesh_gpu_instancing');
    if (json[key].length === 0) delete json[key];
  }
}

// Re-emit the container. Both chunks must be padded to 4-byte boundaries:
// JSON with spaces, BIN with zeros.
const jsonBuf = Buffer.from(JSON.stringify(json), 'utf8');
const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);

const binPad = (4 - (bin.length % 4)) % 4;
const binChunk = Buffer.concat([bin, Buffer.alloc(binPad, 0)]);

const total = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
const out = Buffer.alloc(total);
let o = 0;
out.write('glTF', o); o += 4;
out.writeUInt32LE(2, o); o += 4;
out.writeUInt32LE(total, o); o += 4;
out.writeUInt32LE(jsonChunk.length, o); o += 4;
out.writeUInt32LE(0x4e4f534a, o); o += 4;          // 'JSON'
jsonChunk.copy(out, o); o += jsonChunk.length;
out.writeUInt32LE(binChunk.length, o); o += 4;
out.writeUInt32LE(0x004e4942, o); o += 4;          // 'BIN\0'
binChunk.copy(out, o);

fs.writeFileSync(outPath, out);
console.log(
  `Wrote ${outPath} — ${(buf.length / 1048576).toFixed(2)} MB → ${(out.length / 1048576).toFixed(2)} MB`
);
