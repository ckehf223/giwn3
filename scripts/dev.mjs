import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { build, root } from './build.mjs';

await build();
const publicRoot = resolve(root, 'dist');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.woff':'font/woff', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8' };
const port = Number(process.env.PORT || 4173);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/21') { res.writeHead(301, { Location: '/notice/' }); return res.end(); }
    if (req.method === 'POST') {
      // The current project is a frontend preview, without submission endpoints.
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('문의 전송 기능을 준비 중입니다.');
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
