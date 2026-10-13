#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'public/optimized');
const manifest = {};
const generated = new Set();
mkdirSync(output, { recursive: true });

function images(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? images(path) : /\.(png|jpe?g)$/i.test(extname(path)) ? [path] : [];
  });
}

for (const directory of ['cardCover', 'carouselMockup']) {
  for (const input of images(join(root, 'public', directory))) {
    const bytes = readFileSync(input);
    // Include encoder settings/version in the hash to invalidate browser and SW caches.
    const hash = createHash('sha256').update(bytes).update(`v1-${sharp.versions.sharp}-webp82-avif55`).digest('hex').slice(0, 16);
    const { width, height } = await sharp(bytes).metadata();
    const widths = [...new Set((directory === 'cardCover' ? [400, 640, 768, 960, 1280] : [480, 768, 960, 1200, 1600]).map(w => Math.min(w, width)))];
    const variants = [];
    for (const size of widths) {
      const variant = { width: size };
      for (const format of ['avif', 'webp']) {
        const name = `${hash}-${size}.${format}`;
        generated.add(name);
        const destination = join(output, name);
        if (!existsSync(destination)) {
          const pipeline = sharp(bytes).rotate().resize({ width: size, withoutEnlargement: true });
          await (format === 'avif' ? pipeline.avif({ quality: 55, effort: 2 }) : pipeline.webp({ quality: 82, effort: 4 })).toFile(destination);
        }
        variant[format] = `/optimized/${name}`;
      }
      variants.push(variant);
    }
    const src = '/' + input.slice(join(root, 'public').length + 1).replaceAll('\\', '/');
    manifest[src] = { width, height, variants };
  }
}

// Remove obsolete generated files; the originals are never modified.
for (const name of readdirSync(output)) {
  if (/^[a-f0-9]{16}-\d+\.(webp|avif)$/.test(name) && !generated.has(name)) unlinkSync(join(output, name));
}
const manifestPath = join(root, 'src/data/imageManifest.json');
const json = JSON.stringify(manifest, null, 2) + '\n';
if (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8') !== json) writeFileSync(manifestPath, json);
console.log(`Generated responsive images for ${Object.keys(manifest).length} originals (${generated.size} variants).`);
