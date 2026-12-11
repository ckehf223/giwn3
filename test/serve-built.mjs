import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

// Serve the production build with Netlify's SPA fallback and cache rules for QA.
const root = resolve('dist');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/21') {
      res.writeHead(301, { Location: '/notice/' });
      res.end();
      return;
    }
    if (url.pathname.startsWith('/shop_view/')) {
      res.writeHead(301, { Location: '/shop/' + url.search });
      res.end();
      return;
    }
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    try {
      if (!(await stat(file)).isFile()) throw new Error();
    } catch {
      if (extname(url.pathname)) {
        res.writeHead(404);
        res.end();
        return;
      }
      file = resolve(root, 'index.html');
    }
    const content = await readFile(file);
    const cache = /^\/(media|static)\//.test(url.pathname)
      ? 'public, max-age=31536000, immutable'
      : url.pathname.startsWith('/assets/')
        ? 'public, max-age=604800'
        : 'public, max-age=0, must-revalidate';
    res.writeHead(200, {
      'Content-Type':
        (types[extname(file)] || 'application/octet-stream') +
        (['.html', '.js', '.css', '.json'].includes(extname(file)) ? '; charset=utf-8' : ''),
      'Cache-Control': cache,
    });
    res.end(content);
  } catch {
    res.writeHead(400);
    res.end();
  }
}).listen(4173, '127.0.0.1', () => console.log('Production QA: http://127.0.0.1:4173'));
