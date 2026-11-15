/**
 * Скриншоты страниц через CDP с эмуляцией устройства.
 *
 * node scripts/qa/cdp-shots.mjs [baseUrl] [outDir]
 *
 * Обычный `--window-size` в headless Chrome не переключает layout viewport —
 * страница раскладывается в десктопной ширине и снимок получается обрезанным.
 * Здесь ширина и высота задаются через Emulation.setDeviceMetricsOverride.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const base = process.argv[2] ?? 'http://localhost:3000';
const outDir = process.argv[3] ?? 'C:/Users/User/projects/pickup-tuning-shots/pages';

const PAGES = [
  ['home', '/'],
  ['catalog', '/catalog'],
  ['category', '/catalog/rollety'],
  ['product', '/product/rolleta-elektricheskaya-d3-s-podsvetkoy-stop-signala'],
  ['configurator', '/configurator'],
  ['contact', '/contact'],
  ['portfolio', '/portfolio'],
  ['service', '/service'],
  ['faq', '/faq'],
  ['reviews', '/reviews'],
  ['blog', '/blog'],
  ['about', '/about'],
  ['delivery', '/delivery'],
  ['wholesale', '/wholesale'],
  ['privacy', '/privacy'],
  ['login', '/login'],
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000, mobile: false, dpr: 1 },
  { name: 'mobile', width: 390, height: 844, mobile: true, dpr: 2 },
];

fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/* CDP-клиент                                                           */
/* ------------------------------------------------------------------ */

async function openCdp(port) {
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

/* ------------------------------------------------------------------ */
/* Съёмка                                                               */
/* ------------------------------------------------------------------ */

async function shootViewport(vp) {
  const profile = path.join(
    process.env.TEMP ?? 'C:/Users/User/AppData/Local/Temp',
    `cdpshot-${vp.name}-${process.pid}-${Date.now()}`,
  );
  const port = 9500 + Math.floor((process.pid % 300) + 1);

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

  try {
    const { ws, send } = await openCdp(port);
    await send('Page.enable');
    await send('Runtime.enable');

    for (const [name, route] of PAGES) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      await send('Page.navigate', { url: base + route });
      // ждём загрузки и отрисовки
      await sleep(vp.name === 'mobile' ? 3500 : 3000);

      const out = path.join(outDir, `${vp.name}-${name}.png`);
      const res = await send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      });
      if (res.result?.data) {
        fs.writeFileSync(out, Buffer.from(res.result.data, 'base64'));
        console.log(`ok   ${vp.name}/${name}`);
      } else {
        console.log(`FAIL ${vp.name}/${name}`);
      }
    }

    ws.close();
  } finally {
    chrome.kill();
    fs.rm(profile, { recursive: true, force: true }, () => {});
  }
}

for (const vp of VIEWPORTS) {
  console.log(`\n— ${vp.name} ${vp.width}x${vp.height} —`);
  await shootViewport(vp);
}

console.log('\nготово:', outDir);
process.exit(0);
