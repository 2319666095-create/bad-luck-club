import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '');
const prefix = '/bad-luck-club/';
const extensions = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2',
  '.blc': 'application/octet-stream', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
}));
const folders = new Set(['assets', 'fonts', 'levels', 'preview', 'src', 'title']);
const rootArt = /^(?:moss_[a-z0-9_]+\.png|(?:attic_approved_style|attic_topdown_layout_alternate|basement_approved_style)\.webp)$/;
const entryFiles = new Set(['index.html', 'gameplay.html', 'phaser-wrapper.js', 'phaser.esm.min.js', 'phase2f-review.md']);
const flag = process.argv.includes('--dev') ? '?dev=1' : '';
const portArg = process.argv.find(arg => arg.startsWith('--port='));
const portIndex = process.argv.indexOf('--port');
const port = Number(portArg?.slice(7) ?? (portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT) ?? 8000);

function byteRange(value, size) {
  if (value == null) return [0, size - 1];
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const suffix = Number(match[2]);
    return suffix > 0 ? [Math.max(0, size - suffix), size - 1] : null;
  }
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? [start, end] : null;
}

const server = createServer(async (request, response) => {
  const reply = (code, headers = {}) => { response.writeHead(code, headers); response.end(); };
  if (!['GET', 'HEAD'].includes(request.method)) return reply(405, { Allow: 'GET, HEAD' });
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { return reply(400); }
  if (pathname === '/') return reply(302, { Location: prefix + flag });
  if (!pathname.startsWith(prefix)) return reply(404);
  const name = pathname.slice(prefix.length) || 'index.html';
  const parts = name.split('/');
  if (parts.some(part => !part || part.startsWith('.') || part.includes('\\'))) return reply(404);
  if (parts.length === 1 ? !entryFiles.has(name) && !rootArt.test(name) : !folders.has(parts[0])) return reply(404);
  const file = resolve(root, name);
  if (!file.startsWith(root + sep)) return reply(404);
  try {
    const info = await stat(file);
    if (!info.isFile()) return reply(404);
    const range = byteRange(request.headers.range, info.size);
    if (!range) return reply(416, { 'Content-Range': 'bytes */' + info.size });
    const [start, end] = range;
    const headers = {
      'Content-Type': extensions.get(extname(file)) ?? 'application/octet-stream',
      'Content-Length': Math.max(0, end - start + 1),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache',
    };
    if (request.headers.range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
    response.writeHead(request.headers.range ? 206 : 200, headers);
    if (request.method === 'HEAD' || !info.size) return response.end();
    const stream = createReadStream(file, { start, end });
    response.once('close', () => stream.destroy());
    stream.on('error', () => response.destroy());
    stream.pipe(response);
  } catch {
    if (!response.headersSent) reply(404);
    else response.destroy();
  }
});

server.on('error', error => {
  console.error(error.message + '. Use --port=8001 to select another port.');
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log('Open http://127.0.0.1:' + server.address().port + prefix + flag));
