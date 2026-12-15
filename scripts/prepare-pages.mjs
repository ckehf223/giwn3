import assert from 'node:assert/strict';
import { copyFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const files = await readdir(dist);
assert.ok(files.includes('index.html'), 'Build the site before preparing Pages');
// Cloudflare Pages serves index.html for React Router unless a root 404.html exists.
assert.ok(!files.includes('404.html'), 'A root 404.html disables Pages SPA routing');

// Netlify also reads these filenames. Keep its build governed by netlify.toml.
for (const name of ['_headers', '_redirects']) {
  await copyFile(path.join(root, 'cloudflare', name), path.join(dist, name));
}
