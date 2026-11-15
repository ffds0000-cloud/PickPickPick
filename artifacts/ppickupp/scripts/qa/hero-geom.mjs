/**
 * Замер геометрии первого экрана: заголовок, сетка, вырезка пикапа.
 * Нужно, чтобы крыша автомобиля совпала с верхней точкой заголовка
 * «Оснащение» — для этого нужны реальные координаты, а не догадки.
 *
 * node scripts/qa/hero-geom.mjs [url] [width] [height]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const url = process.argv[2] ?? 'http://localhost:3300';
const width = Number(process.argv[3] ?? 1440);
const height = Number(process.argv[4] ?? 1000);

const profile = path.join(
  process.env.TEMP ?? 'C:/Users/User/AppData/Local/Temp',
  `hero-geom-${process.pid}-${Date.now()}`,
);
const port = 9700 + (process.pid % 90);
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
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
      /* ждём */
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
  mobile: false,
});
await send('Page.navigate', { url });
await sleep(4500);

const probe = await send('Runtime.evaluate', {
  expression: `(() => {
    const r = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { top: +b.top.toFixed(1), left: +b.left.toFixed(1),
               right: +b.right.toFixed(1), bottom: +b.bottom.toFixed(1),
               w: +b.width.toFixed(1), h: +b.height.toFixed(1) };
    };
    const title = document.querySelector('#hero-title');
    const grid = title?.closest('.relative.grid');
    const img = document.querySelector('img[src*="hero-truck-hero"]');
    const wrap = img?.parentElement;
    const section = grid?.closest('section');
    const imgNatural = img ? { w: img.naturalWidth, h: img.naturalHeight } : null;
    // где реально лежит непрозрачная часть картинки (верх крыши)
    return {
      viewport: { w: innerWidth, h: innerHeight },
      title: r(title),
      grid: r(grid),
      section: r(section),
      wrap: r(wrap),
      img: r(img),
      imgNatural,
      imgStyle: img ? getComputedStyle(img).objectFit : null,
    };
  })()`,
  returnByValue: true,
});
console.log(JSON.stringify(probe.result?.result?.value, null, 2));

ws.close();
chrome.kill();
fs.rm(profile, { recursive: true, force: true }, () => {});
process.exit(0);
