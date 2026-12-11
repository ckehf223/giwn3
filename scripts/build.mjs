import { mkdir, readFile, writeFile, cp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPages } from '../src/render.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));

export async function build() {
  const data = JSON.parse(await readFile(resolve(root, 'src/site-data.json'), 'utf8'));
  const destination = resolve(root, 'dist');
  await mkdir(destination, { recursive: true });
  await cp(resolve(root, 'public'), destination, { recursive: true });
  await cp(resolve(root, 'src/cart.mjs'), resolve(destination, 'cart.mjs'));
  await cp(resolve(root, 'src/render.mjs'), resolve(destination, 'views.mjs'));
  for (const name of ['home-view.mjs','store-view.mjs','inner-pages.mjs','product-view.mjs']) {
    await cp(resolve(root, 'src', name), resolve(destination, name));
  }
  // Only browser-facing product data is needed for cart rendering.
  await writeFile(resolve(destination, 'products.json'), JSON.stringify(data.products.map(
    ({ id, name, price, originalPrice, images, hasOption, optionName, options, summary, detail }) =>
      ({ id, name, price, originalPrice, images, hasOption, optionName, options, summary, detail })
  )));
  const pages = renderPages(data);
  for (const [path, html] of Object.entries(pages)) {
    const output = resolve(destination, path);
    if (!output.startsWith(destination + '\\') && !output.startsWith(destination + '/')) throw new Error('Invalid output path');
    await mkdir(resolve(output, '..'), { recursive: true });
    await writeFile(output, html);
  }
  console.log(`Built ${Object.keys(pages).length} pages → dist`);
  return pages;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
