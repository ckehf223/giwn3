import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { createFont, woff2 } from 'fonteditor-core';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, 'public/media');
await mkdir(output, { recursive: true });
async function readText(directory) {
  let text = '';
  for (const file of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, file.name);
    if (file.isDirectory()) text += await readText(filename);
    else if (/\.(jsx|json|mjs|html)$/.test(file.name) && file.name !== 'image-manifest.json')
      text += await readFile(filename, 'utf8');
  }
  return text;
}
// Keep the original shapes for all editorial text. Other user-entered characters
// use the system fallback font. The subset is refreshed whenever content changes.
const text = await readText(path.join(root, 'src'));
const subset = [...new Set([...text].map((c) => c.codePointAt(0)).filter((c) => c >= 32))].sort(
  (a, b) => a - b,
);
await woff2.init();
let css = '/* Generated from the original Arita-buri fonts and current page text. */\n';
let bytes = 0;
for (const [weight, name] of [
  [400, 'Arita-buriM.woff'],
  [700, 'Arita-buriSB.woff'],
]) {
  const original = await readFile(path.join(root, 'public/assets/fonts', name));
  const hash = createHash('sha256')
    .update(original)
    .update(JSON.stringify(subset))
    .update('subset-v1')
    .digest('hex')
    .slice(0, 12);
  const filename = `arita-${weight}-${hash}.woff2`;
  const destination = path.join(output, filename);
  try {
    await stat(destination);
  } catch {
    const font = createFont(original, {
      type: 'woff',
      subset,
      hinting: true,
      inflate: (data) => inflateSync(new Uint8Array(data)),
    });
    await writeFile(destination, font.write({ type: 'woff2', hinting: true }));
  }
  bytes += (await stat(destination)).size;
  css += `@font-face { font-family: 'Arita-buri'; src: url('/media/${filename}') format('woff2'); font-weight: ${weight}; font-style: normal; font-display: swap; }\n`;
}
await writeFile(path.join(root, 'src/styles/fonts.generated.css'), css);
console.log(`Fonts: ${subset.length} characters, ${(bytes / 1024).toFixed(0)} KB for both weights`);
