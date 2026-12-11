import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// Originals stay untouched. Only these small, versioned WebP files are displayed.
const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'public/assets');
const output = path.join(root, 'public/media');
const settings = 'webp-quality82-v1';
await mkdir(output, { recursive: true });
await mkdir(path.join(root, '.cache'), { recursive: true });
const manifest = {};
let originalBytes = 0;
let optimizedBytes = 0;

for (const name of (await readdir(source)).sort()) {
  if (!/\.(jpg|png|webp)$/i.test(name) || /logo|favicon|apple-touch|default-profile/.test(name))
    continue;
  const bytes = await readFile(path.join(source, name));
  const image = sharp(bytes);
  const { width, height } = await image.metadata();
  const hash = createHash('sha256').update(bytes).update(settings).digest('hex').slice(0, 12);
  const widths = [
    ...new Set(
      [480, 960, 1600, /home-desktop/.test(name) ? 1920 : 1600].map((w) => Math.min(w, width)),
    ),
  ].sort((a, b) => a - b);
  const variants = [];
  for (const size of widths) {
    const filename = `${path.parse(name).name}-${hash}-${size}.webp`;
    const destination = path.join(output, filename);
    try {
      await stat(destination);
    } catch {
      await image
        .clone()
        .rotate()
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(destination);
    }
    variants.push({
      width: size,
      src: `/media/${filename}`,
      bytes: (await stat(destination)).size,
    });
  }
  const defaultImage = variants.find((v) => v.width >= 960) || variants.at(-1);
  manifest[`/assets/${name}`] = {
    width,
    height,
    src: defaultImage.src,
    srcSet: variants.map((v) => `${v.src} ${v.width}w`).join(', '),
    variants,
  };
  originalBytes += bytes.length;
  optimizedBytes += defaultImage.bytes;
}
await writeFile(
  path.join(root, 'src/image-manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
);
const report = {
  images: Object.keys(manifest).length,
  originalBytes,
  optimizedBytes,
  reductionPercent: Math.round((1 - optimizedBytes / originalBytes) * 100),
};
await writeFile(path.join(root, '.cache/image-report.json'), JSON.stringify(report, null, 2));
console.log(
  `Images: ${report.images}, ${(originalBytes / 1e6).toFixed(2)} MB → ${(optimizedBytes / 1e6).toFixed(2)} MB (${report.reductionPercent}% smaller, 960px comparison)`,
);
