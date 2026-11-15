/**
 * Диагностика 3D-сцены конфигуратора: что реально построено в сцене.
 *
 * node scripts/qa/inspect-scene.mjs <url> [width] [height]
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
  `cdp-inspect-${process.pid}-${Date.now()}`,
);
const port = 9600 + Math.floor((process.pid % 90) + 1);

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
await sleep(6000);

const expression = `(() => {
  const d = window.__configurator;
  if (!d) return { error: 'сцена не инициализирована' };
  const { truck, wheelHost, bedHost, barHost, equipHost, camera } = d;
  truck.updateMatrixWorld(true);

  const bboxOf = (obj) => {
    const b = new (Object.getPrototypeOf(d.bounds).constructor)();
    b.setFromObject(obj);
    if (b.isEmpty()) return null;
    return {
      min: b.min.toArray().map(n => +n.toFixed(2)),
      max: b.max.toArray().map(n => +n.toFixed(2)),
    };
  };

  const hosts = {};
  for (const [name, host] of [['wheels', wheelHost], ['bed', bedHost], ['bar', barHost], ['equip', equipHost]]) {
    hosts[name] = {
      children: host.children.length,
      inScene: !!host.parent,
      visible: host.visible,
      bbox: bboxOf(host),
    };
  }

  // первый дочерний меш каждого хоста — где он на самом деле
  const firstMesh = (host) => {
    let m = null;
    host.traverse((o) => { if (!m && o.isMesh) m = o; });
    if (!m) return null;
    const p = m.getWorldPosition(new (Object.getPrototypeOf(camera.position).constructor)());
    return {
      world: p.toArray().map(n => +n.toFixed(2)),
      visible: m.visible,
      matType: m.material?.type,
      color: m.material?.color?.getHexString?.(),
      opacity: m.material?.opacity,
      transparent: m.material?.transparent,
    };
  };

  return {
    url: location.href,
    truckChildren: truck.children.length,
    truckBBox: bboxOf(truck),
    hosts: {
      wheels: { ...hosts.wheels, first: firstMesh(wheelHost) },
      bed: { ...hosts.bed, first: firstMesh(bedHost) },
      bar: { ...hosts.bar, first: firstMesh(barHost) },
      equip: { ...hosts.equip, first: firstMesh(equipHost) },
    },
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
