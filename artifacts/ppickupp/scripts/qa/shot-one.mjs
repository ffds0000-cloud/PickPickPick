/**
 * Один снимок страницы через CDP с заданной эмуляцией.
 *
 * node scripts/qa/shot-one.mjs <url> <out.png> [width] [height] [mobile]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const url = process.argv[2];
const out = process.argv[3];
const width = Number(process.argv[4] ?? 1440);
const height = Number(process.argv[5] ?? 1000);
const mobile = process.argv[6] === 'mobile';

if (!url || !out) {
  console.error('usage: shot-one.mjs <url> <out.png> [width] [height] [mobile]');
  process.exit(1);
}

const profile = path.join(
  process.env.TEMP ?? 'C:/Users/User/AppData/Local/Temp',
  `cdp-one-${process.pid}-${Date.now()}`,
);
const port = 9900 + Math.floor((process.pid % 90) + 1);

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
  deviceScaleFactor: mobile ? 2 : 1,
  mobile,
});
await send('Page.navigate', { url });
await sleep(4500);

const res = await send('Page.captureScreenshot', { format: 'png' });
if (res.result?.data) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(res.result.data, 'base64'));
  console.log('ok', out);
} else {
  console.log('FAIL');
}

// замеряем ту же сцену, что и на снимке, — состояние одно и то же
const probe = await send('Runtime.evaluate', {
  expression: `(() => {
    const d = window.__configurator;
    if (!d) return { error: 'нет сцены' };
    const { truck, bedHost, barHost, camera, bounds } = d;
    truck.updateMatrixWorld(true);
    const V = Object.getPrototypeOf(camera.position).constructor;
    const bbox = (o) => {
      const b = new (Object.getPrototypeOf(bounds).constructor)();
      b.setFromObject(o);
      return b.isEmpty() ? null : {
        min: b.min.toArray().map(n => +n.toFixed(2)),
        max: b.max.toArray().map(n => +n.toFixed(2)),
      };
    };
    // проецируем габариты оснащения в NDC — попадает ли в кадр
    const project = (o) => {
      const b = new (Object.getPrototypeOf(bounds).constructor)();
      b.setFromObject(o);
      if (b.isEmpty()) return null;
      let mx = 0, my = 0;
      for (let i = 0; i < 8; i++) {
        const p = new V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(camera);
        mx = Math.max(mx, Math.abs(p.x)); my = Math.max(my, Math.abs(p.y));
      }
      return { x: +mx.toFixed(2), y: +my.toFixed(2) };
    };
    return {
      truckBBox: bbox(truck),
      bed: { children: bedHost.children.length, bbox: bbox(bedHost), ndc: project(bedHost) },
      bar: { children: barHost.children.length, bbox: bbox(barHost), ndc: project(barHost) },
      cameraPos: camera.position.toArray().map(n => +n.toFixed(2)),
      near: camera.near, far: camera.far,
    };
  })()`,
  returnByValue: true,
});
console.log(JSON.stringify(probe.result?.result?.value, null, 2));

ws.close();
chrome.kill();
fs.rm(profile, { recursive: true, force: true }, () => {});
process.exit(0);
