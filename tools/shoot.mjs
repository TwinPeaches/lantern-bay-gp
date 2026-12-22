// Dependency-free headless Chrome screenshot runner for shots.json.
import { createReadStream, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const gameDir = join(rootDir, 'game');
const shotsDir = join(rootDir, 'screenshots');
const shotsFile = join(rootDir, 'shots.json');
const PORT = 8123;
const CDP_PORT = 9333;
const MAX_SHOT_BYTES = 262144;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function startStaticServer() {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(url.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const file = resolve(join(gameDir, normalize(pathname)));
      if (file !== gameDir && !file.startsWith(gameDir + sep)) {
        res.writeHead(403).end('forbidden');
        return;
      }
      let size;
      try {
        const st = statSync(file);
        if (!st.isFile()) throw new Error('not a file');
        size = st.size;
      } catch {
        res.writeHead(404).end('not found');
        return;
      }
      res.writeHead(200, {
        'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'content-length': size,
        'cache-control': 'no-store',
      });
      createReadStream(file).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolveServer(server));
  });
}

async function waitForCDPTarget() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // Chrome still starting
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for Chrome DevTools target');
}

function createCDPClient(wsUrl) {
  return new Promise((resolveClient, rejectClient) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('open', () => {
      resolveClient({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = nextId++;
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          ws.close();
        },
      });
    });

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });

    ws.addEventListener('error', (err) => rejectClient(err));
  });
}

async function main() {
  mkdirSync(shotsDir, { recursive: true });
  const shots = JSON.parse(readFileSync(shotsFile, 'utf8'));
  const userDataDir = join(tmpdir(), `lbgp-chrome-${Date.now()}`);
  mkdirSync(userDataDir, { recursive: true });

  const server = await startStaticServer();
  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1280,720',
      '--force-device-scale-factor=1',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  try {
    const wsUrl = await waitForCDPTarget();
    const cdp = await createCDPClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });

    for (const shot of shots) {
      const url = `http://127.0.0.1:${PORT}/${shot.query}`;
      await cdp.send('Page.navigate', { url });

      // Wait for window.__shotReady === true
      let ready = false;
      for (let t = 0; t < 100; t += 1) {
        const evalRes = await cdp.send('Runtime.evaluate', {
          expression: 'Boolean(window.__shotReady)',
          returnByValue: true,
        });
        if (evalRes?.result?.value === true) {
          ready = true;
          break;
        }
        await new Promise((r) => setTimeout(r, 50));
      }
      if (!ready) throw new Error(`Timeout waiting for __shotReady on ${shot.name}`);

      let buf = null;
      for (let q = 86; q >= 50; q -= 8) {
        const cap = await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: q,
        });
        buf = Buffer.from(cap.data, 'base64');
        if (buf.length <= MAX_SHOT_BYTES) break;
      }

      const outPath = join(shotsDir, shot.name);
      writeFileSync(outPath, buf);
      console.log(`${shot.name}: ${buf.length} bytes`);
    }

    cdp.close();
  } finally {
    chrome.kill();
    server.close();
    try {
      rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup lock on Windows
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
