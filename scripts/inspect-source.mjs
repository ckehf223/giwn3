import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('.reference', { recursive: true });
const routes = { home:'/', about:'/artist', store:'/store', balance:'/23', package:'/27', review:'/26', contact:'/21', product1:'/shop/?idx=1', product2:'/shop/?idx=2', product3:'/shop/?idx=3', product4:'/shop/?idx=4', product5:'/shop/?idx=5', cart:'/shop_cart', policy:'/?mode=policy', privacy:'/?mode=privacy' };
await Promise.all(Object.entries(routes).map(async ([name, path]) => {
  try {
    const response = await fetch(`https://giwn3.imweb.me${path}`, { signal: AbortSignal.timeout(30000) });
    const html = await response.text();
    await writeFile(`.reference/${name}.html`, html);
    console.log(name, response.status, html.length);
  } catch (error) { console.log(name, error.message); process.exitCode = 1; }
}));
