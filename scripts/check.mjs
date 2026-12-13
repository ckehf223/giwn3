import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (name) => readFile(path.join(root, name), 'utf8');
const data = JSON.parse(await read('src/site-data.json'));
const images = JSON.parse(await read('src/image-manifest.json'));
const originals = JSON.parse(await read('public/assets/manifest.json'));

// Preserve source images and credits while serving optimized versions.
for (const asset of originals.assets) {
  const bytes = await readFile(path.join(root, 'public', asset.path));
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    asset.sha256,
    `Original changed: ${asset.path}`,
  );
}
for (const match of JSON.stringify(data).matchAll(/\/assets\/[^"\s]+\.(?:jpg|png|webp)/g)) {
  const source = match[0];
  if (source.includes('logo')) continue;
  assert.ok(images[source], `Missing optimized image: ${source}`);
  for (const image of images[source].variants) await access(path.join(root, 'dist', image.src));
}
for (const product of data.products) {
  assert.ok(product.summary && product.detail, `Missing product copy: ${product.id}`);
  assert.ok(!product.hasOption || product.options.length, `Missing product options: ${product.id}`);
}
const html = await read('dist/index.html');
assert.match(html, /<html lang="ko">/);
assert.match(html, /name="viewport"/);
assert.match(html, /\/static\/.*\.js/);
assert.match(html, /favicon-original\.png/);
for (const match of html.matchAll(/(?:src|href)="(\/[^"#]+)"/g))
  await access(path.join(root, 'dist', match[1]));
const config = await read('netlify.toml');
assert.match(config, /from = "\/\*"\s+to = "\/index.html"\s+status = 200/);
assert.match(config, /max-age=31536000, immutable/);
assert.match(config, /max-age=0, must-revalidate/);
const application = await read('src/pages/ApplicationPage.jsx');
assert.match(application, /data-ui-only="true"/);
assert.doesNotMatch(application, /data-netlify|fetch\(/);
for (const name of (await readdir(path.join(root, 'dist/static'))).filter((name) =>
  name.endsWith('.css'),
)) {
  const css = await read(`dist/static/${name}`);
  assert.doesNotMatch(
    css,
    /Arita-buri\w+\.woff["')]/,
    'Full Korean fonts should not be downloaded',
  );
  for (const match of css.matchAll(/url\(["']?(\/(?:media|assets)\/[^"')]+)["']?\)/g))
    await access(path.join(root, 'dist', match[1]));
}
console.log(
  `Checked ${originals.assets.length} original assets, ${Object.keys(images).length} optimized images, React bundles, fonts, routes, cache rules and application preview.`,
);
