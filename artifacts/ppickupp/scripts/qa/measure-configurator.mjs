/**
 * Снимает метрики 3D-сцены конфигуратора через CDP.
 *
 * node scripts/qa/measure-configurator.mjs [url] [width] [height]
 *
 * Печатает габариты модели, положение камеры и долю кадра, которую
 * занимает модель — по ней видно, вписывается ли пикап в кадр.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const url = process.argv[2] ?? 'http://localhost:3000/configurator';
const width = Number(process.argv[3] ?? 1440);
const height = Number(process.argv[4] ?? 1000);

const profile = path.join(
  process.env.TEMP ?? 'C:/Users/User/AppData/Local/Temp',
  `cdp-measure-${process.pid}-${Date.now()}`,
);
const port = 9800 + Math.floor((process.pid % 150) + 1);

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--hide-scrollbars',
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res2, rej) => {
          ws.onopen = res2;
          ws.onerror = rej;
        });
        let id = 0;
        const pending = new Map();
        ws.onmessage = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id && pending.has(msg.id)) {
            pending.get(msg.id)(msg);
            pending.delete(msg.id);
          }
        };
        const send = (method, params = {}) => {
          const msgId = ++id;
          ws.send(JSON.stringify({ id: msgId, method, params }));
          return new Promise((res2) => pending.set(msgId, res2));
        };
        return { ws, send };
      }
    } catch {
      /* ещё не поднялся */
    }
    await sleep(250);
  }
  throw new Error('CDP не поднялся');
}

const { ws, send } = await openCdp();
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width,
  height,
  deviceScaleFactor: 1,
  mobile: width < 600,
});
await send('Page.navigate', { url });
await sleep(5000);

const expression = `(() => {
  const d = window.__configurator;
  if (!d) return { error: 'сцена не инициализирована' };
  const THREE = d.camera.constructor;
  const b = d.bounds;
  const size = { x: b.max.x - b.min.x, y: b.max.y - b.min.y, z: b.max.z - b.min.z };
  // доля кадра: максимальный |NDC| по углам габаритного параллелепипеда
  d.camera.updateMatrixWorld(true);
  d.camera.updateProjectionMatrix();
  let maxX = 0, maxY = 0;
  for (let i = 0; i < 8; i++) {
    const v = new d.camera.position.constructor(
      i & 1 ? b.max.x : b.min.x,
      i & 2 ? b.max.y : b.min.y,
      i & 4 ? b.max.z : b.min.z
    );
    const p = v.project(d.camera);
    maxX = Math.max(maxX, Math.abs(p.x));
    maxY = Math.max(maxY, Math.abs(p.y));
  }
  return {
    canvas: { w: d.size().w, h: d.size().h, aspect: d.size().aspect },
    bounds: { min: b.min.toArray().map(n=>+n.toFixed(2)), max: b.max.toArray().map(n=>+n.toFixed(2)) },
    size: { x: +size.x.toFixed(2), y: +size.y.toFixed(2), z: +size.z.toFixed(2) },
    target: d.target.toArray().map(n=>+n.toFixed(2)),
    cameraPos: d.size().pos.map(n=>+n.toFixed(2)),
    distance: +d.size().dist.toFixed(2),
    ndc: { x: +maxX.toFixed(3), y: +maxY.toFixed(3) },
    fill: +Math.max(maxX, maxY).toFixed(3),
  };
})()`;

const res = await send('Runtime.evaluate', {
  expression,
  returnByValue: true,
});
console.log(JSON.stringify(res.result?.result?.value, null, 2));

ws.close();
chrome.kill();
fs.rm(profile, { recursive: true, force: true }, () => {});
process.exit(0);
