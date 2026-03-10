// ══════════════════════════════════════════════════
//  SERVER — Node.js HTTP-сервер (без фреймворков)
//  Раздаёт статику из папки ../frontend/src
//  и изображения из ../frontend/public
// ══════════════════════════════════════════════════

const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT        = process.env.PORT || 3000;
const STATIC_DIR  = path.join(__dirname, '..', 'frontend', 'src');
const PUBLIC_DIR  = path.join(__dirname, '..', 'frontend', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.json': 'application/json',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
};

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext      = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mimeType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0]; // убираем query string

  // Маршруты: / → index.html
  if (urlPath === '/') urlPath = '/index.html';

  // Сначала ищем в src (JS, CSS, HTML)
  const srcPath    = path.join(STATIC_DIR, urlPath);
  // Затем в public (картинки)
  const publicPath = path.join(PUBLIC_DIR, urlPath);

  if (fs.existsSync(srcPath) && fs.statSync(srcPath).isFile()) {
    serveFile(res, srcPath);
  } else if (fs.existsSync(publicPath) && fs.statSync(publicPath).isFile()) {
    serveFile(res, publicPath);
  } else {
    // SPA fallback — отдаём index.html
    serveFile(res, path.join(STATIC_DIR, 'index.html'));
  }
});

server.listen(PORT, () => {
  console.log(`🎲 Monopoly server running at http://localhost:${PORT}`);
});
