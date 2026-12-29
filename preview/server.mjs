#!/usr/bin/env node
//
// Dependency-free live preview server for the userscript.
//
// It serves the real ES modules under src/ straight to the browser (no build
// step, so every save is picked up instantly), plus preview/index.html, which
// mounts the actual UI against a stubbed Luogu API. Any change under src/ or
// preview/ is pushed to the page over SSE, which reloads itself.
//
// Usage: npm run preview            -> http://localhost:8123, opens a browser
//        npm run preview -- --port 9000 --no-open

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = resolve(ROOT, 'src');
const PREVIEW_DIR = resolve(ROOT, 'preview');

const args = process.argv.slice(2);
const portFlag = args.indexOf('--port');
const PORT = Number(portFlag >= 0 ? args[portFlag + 1] : process.env.PORT || 8123);
const AUTO_OPEN = args.indexOf('--no-open') < 0;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

// `/src/...` and `/preview/...` both map onto their directory; anything that
// escapes it after normalization is refused.
function locate(pathname) {
  if (pathname === '/' || pathname === '/index.html') return resolve(PREVIEW_DIR, 'index.html');
  const mounts = [['/src/', SRC_DIR], ['/preview/', PREVIEW_DIR]];
  for (const [prefix, dir] of mounts) {
    if (!pathname.startsWith(prefix)) continue;
    const file = resolve(dir, decodeURIComponent(pathname.slice(prefix.length)));
    return file.startsWith(dir + sep) ? file : null;
  }
  return null;
}

// ------------------------------------------------------------- live reload

const clients = new Set();

function broadcast() {
  clients.forEach((res) => res.write('event: reload\ndata: change\n\n'));
  if (clients.size) console.log('reload pushed to ' + clients.size + ' client(s)');
}

const WATCHED = ['.js', '.mjs', '.html', '.css'];
let pending = null;

function onChange(eventType, filename) {
  if (filename) {
    const name = String(filename);
    if (!WATCHED.some((ext) => name.endsWith(ext))) return;
    console.log('changed: ' + name);
  }
  if (pending) clearTimeout(pending);
  // Editors write several times per save, so the reload is coalesced.
  pending = setTimeout(() => { pending = null; broadcast(); }, 80);
}

[SRC_DIR, PREVIEW_DIR].forEach((dir) => {
  try {
    watch(dir, { recursive: true }, onChange);
  } catch (error) {
    watch(dir, onChange);
  }
});

// ------------------------------------------------------------------ server

const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;

  if (pathname === '/__live') {
    res.writeHead(200, {
      'content-type': 'text/event-stream',
      'cache-control': 'no-store',
      connection: 'keep-alive',
    });
    res.write(': connected\n\n');
    clients.add(res);
    // Comments keep the connection alive through proxies and idle timeouts.
    const heartbeat = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => { clearInterval(heartbeat); clients.delete(res); });
    return;
  }

  if (pathname === '/favicon.ico') {
    res.writeHead(204).end();
    return;
  }

  const file = locate(pathname);
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('not found: ' + pathname);
    return;
  }

  try {
    const body = await readFile(file);
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch (error) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('cannot read ' + file + '\n' + error.message);
  }
});

server.on('error', (error) => {
  const hint = error.code === 'EADDRINUSE' ? ' (port in use, try --port 8124)' : '';
  console.error('preview server failed to start: ' + error.message + hint);
  process.exit(1);
});

server.listen(PORT, () => {
  const url = 'http://localhost:' + PORT + '/';
  console.log('preview  ' + url + '  watching src/ and preview/');
  if (!AUTO_OPEN) return;
  const spawnOpts = { detached: true, stdio: 'ignore' };
  if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', url], spawnOpts).unref();
  else if (process.platform === 'darwin') spawn('open', [url], spawnOpts).unref();
  else spawn('xdg-open', [url], spawnOpts).unref();
});
