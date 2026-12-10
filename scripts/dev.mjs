import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { build, root } from './build.mjs';

await build();
const publicRoot = resolve(root, 'dist');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8' };
const port = Number(process.env.PORT || 4173);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/21') { res.writeHead(301, { Location: '/notice/' }); return res.end(); }
    if (req.method === 'POST') {
      // The local preview has no Netlify form service. Do not pretend to store a message.
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('로컬 미리보기에서는 문의를 전송할 수 없습니다. Netlify 배포 후 Forms를 활성화해 주세요.');
    }
    const pathname = decodeURIComponent(url.pathname);
    let path = resolve(publicRoot, '.' + pathname);
    if (path !== publicRoot && !path.startsWith(publicRoot + sep)) { res.writeHead(403); return res.end(); }
    try { if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html'); }
    catch { /* Return the actual 404 page below. */ }
    try {
      const content = await readFile(path);
      res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control':'no-store' });
      res.end(content);
    } catch {
      res.writeHead(404, { 'Content-Type':'text/html; charset=utf-8' });
      res.end(await readFile(resolve(publicRoot, '404.html')));
    }
  } catch { res.writeHead(400); res.end('Bad request'); }
}).listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}`));
