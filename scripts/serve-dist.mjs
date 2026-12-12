// 零依賴靜態伺服器：把手機／其他裝置可從區網開啟 dist 目錄。
// 用途：本環境的 Vite dev/build 會因沙箱封鎖子進程（spawn EPERM）而失敗，
// 因此改用 `node scripts/serve-dist.mjs` 提供已建置好的 dist 供手機預覽。
// 用法：node scripts/serve-dist.mjs [rootDir]   （預設 rootDir = dist）
//       環境變數 PORT / HOST 可覆寫，預設 0.0.0.0:5173。

import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { networkInterfaces } from 'node:os';

const ROOT = resolve(process.argv[2] ?? 'dist');
const PORT = Number(process.env.PORT ?? 5173);
const HOST = process.env.HOST ?? '0.0.0.0';
const INDEX = join(ROOT, 'index.html');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

function safeResolve(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const file = normalize(join(ROOT, decoded));
  if (file !== ROOT && !file.startsWith(ROOT + sep)) return null;
  return file;
}

function sendFile(res, file, status = 200) {
  const type = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-cache',
  });
  createReadStream(file).pipe(res);
}

const server = createServer((req, res) => {
  const file = safeResolve(req.url ?? '/');
  if (!file) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  if (existsSync(file) && statSync(file).isFile()) {
    sendFile(res, file);
    return;
  }
  // SPA：目錄或未知路徑回 index.html；但帶副檔名的資源缺失就回 404，不要回 HTML。
  if (extname(file) === '') {
    sendFile(res, INDEX);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`static server: ${ROOT}`);
  console.log(`  Local:   http://127.0.0.1:${PORT}/`);
  for (const list of Object.values(networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`  Network: http://${net.address}:${PORT}/`);
      }
    }
  }
});

server.on('error', (err) => {
  console.error(`static server error: ${err.message}`);
  process.exit(1);
});
