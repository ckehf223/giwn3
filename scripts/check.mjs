import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { build, root } from './build.mjs';

const pages = await build();
const errors = [];
const dist = resolve(root, 'dist');
const redirects = new Set(['/21']);
const targets = new Set();
for (const [filename, html] of Object.entries(pages)) {
  if (!html.includes('<html lang="ko">')) errors.push(`${filename}: missing Korean language`);
  if (!html.includes('name="viewport"')) errors.push(`${filename}: missing viewport`);
  for (const match of html.matchAll(/(?:src|href|action|data-lightbox)="([^"#]+)"/g)) {
    const value = match[1];
    if (!value.startsWith('/') || value.startsWith('//')) continue;
    const pathname = value.split(/[?#]/)[0];
    if (redirects.has(pathname)) continue;
    const path = pathname.endsWith('/') || !pathname.split('/').at(-1).includes('.') ? pathname.replace(/\/$/,'')+'/index.html' : pathname;
    targets.add(path);
  }
  if (/(?:onclick=|javascript:|src="https?:)/i.test(html)) errors.push(`${filename}: unexpected platform script or remote image`);
}
for (const path of targets) {
  try { await access(resolve(dist, '.' + path)); }
  catch { errors.push(`Missing local link or asset: ${path}`); }
}
const manifest = JSON.parse(await readFile(resolve(root,'public/assets/manifest.json'),'utf8'));
const originalSmallIcons = new Set(['/assets/favicon-original.png','/assets/apple-touch-original.png']);
for (const asset of manifest.assets) {
  try {
    const bytes=await readFile(resolve(root,'public'+asset.path));
    if(asset.contentType?.startsWith('image/')&&bytes.length<512&&!originalSmallIcons.has(asset.path))errors.push(`Unexpected image placeholder: ${asset.path}`);
    if(createHash('sha256').update(bytes).digest('hex')!==asset.sha256)errors.push(`Asset checksum mismatch: ${asset.path}`);
  } catch { errors.push(`Missing source asset: ${asset.path}`); }
}
const products=JSON.parse(await readFile(resolve(dist,'products.json'),'utf8'));
for(const p of products){
  if(!p.summary||!p.detail)errors.push(`Product ${p.id} has no content`);
  for(const path of p.images){try{await access(resolve(dist,'.'+path));}catch{errors.push(`Missing product image: ${path}`);}}
  if(p.hasOption&&!p.options.length)errors.push(`Product ${p.id} has no required options`);
}
const contact=pages['contact/index.html'];
if(!contact.includes('data-ui-only="true"'))errors.push('Contact form must remain a frontend preview');
if(/data-netlify|action="\/contact\/success/.test(contact))errors.push('Contact preview must not connect to a submission backend');
for(const html of Object.values(pages))if(!html.includes('/assets/favicon-original.png'))errors.push('Missing original favicon');
for(const path of ['public/app.js','public/auth.js','public/store.js','public/product.js','public/gallery.js','src/render.mjs','src/home-view.mjs','src/store-view.mjs','src/inner-pages.mjs','src/product-view.mjs','src/cart.mjs','scripts/build.mjs','scripts/dev.mjs']){
  const result=spawnSync(process.execPath,['--check',resolve(root,path)],{encoding:'utf8'});
  if(result.status!==0)errors.push(`${path}: ${result.stderr}`);
}
for(const name of ['app.js','views.mjs','home-view.mjs','store-view.mjs','inner-pages.mjs','product-view.mjs','store.js','auth.js','gallery.js','product.js']) {
  const contents=await readFile(resolve(dist,name),'utf8');
  for(const match of contents.matchAll(/(?:from\s*|import\s*)['"]\.\/([^'"]+)['"]/g)) {
    try { await access(resolve(dist,match[1])); }
    catch { errors.push(`${name}: missing browser module ${match[1]}`); }
  }
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log(`Checked ${Object.keys(pages).length} pages, ${targets.size} local targets, ${manifest.assets.length} asset checksums, ${products.length} products and the frontend-only form.`);
