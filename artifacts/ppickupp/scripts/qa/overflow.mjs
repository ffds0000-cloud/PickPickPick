/**
 * Ищет горизонтальное переполнение на странице через CDP.
 *
 * node scripts/qa/overflow.mjs <url> [width] [height]
 *
 * Печатает ширину документа и список элементов, которые вылезают
 * за правую границу окна — обычно это и ломает мобильную вёрстку.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const url = process.argv[2] ?? 'http://localhost:3000/';
const width = Number(process.argv[3] ?? 390);
const height = Number(process.argv[4] ?? 844);

const profile = path.join(
  process.env.TEMP ?? 'C:/Users/User/AppData/Local/Temp',
  `cdp-${process.pid}-${Date.now()}`,
);
const port = 9200 + Math.floor((process.pid % 500) + 1);

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--hide-scrollbars',
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    `--window-size=${width},${height}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function findTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* ещё не поднялся */
    }
    await sleep(250);
  }
  throw new Error('CDP не поднялся');
}

const wsUrl = await findTarget();
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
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

function send(method, params = {}) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  return new Promise((res) => pending.set(msgId, res));
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width,
  height,
  deviceScaleFactor: 1,
  mobile: true,
});
await send('Page.navigate', { url });
await sleep(4000);

const expression = `(() => {
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 1) {
      const style = getComputedStyle(el);
      if (style.position === 'fixed') continue;
      out.push({
        tag: el.tagName.toLowerCase(),
        cls: (el.className && typeof el.className === 'string')
          ? el.className.slice(0, 90) : '',
        right: Math.round(r.right),
        width: Math.round(r.width),
        scrollW: el.scrollWidth,
      });
    }
  }
  return {
    viewport: vw,
    scrollWidth: doc.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    offenders: out.slice(0, 25),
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
