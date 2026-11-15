/**
 * Собирает ошибки и предупреждения консоли страницы через CDP.
 *
 * node scripts/qa/console.mjs <url> [width] [height]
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
  `cdp-console-${process.pid}-${Date.now()}`,
);
const port = 9700 + Math.floor((process.pid % 90) + 1);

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
        const events = [];
        ws.onmessage = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id && pending.has(msg.id)) {
            pending.get(msg.id)(msg);
            pending.delete(msg.id);
          } else if (msg.method) {
            events.push(msg);
          }
        };
        const send = (method, params = {}) => {
          const msgId = ++id;
          ws.send(JSON.stringify({ id: msgId, method, params }));
          return new Promise((res2) => pending.set(msgId, res2));
        };
        return { ws, send, events };
      }
    } catch {
      /* ещё не поднялся */
    }
    await sleep(250);
  }
  throw new Error('CDP не поднялся');
}

const { ws, send, events } = await openCdp();
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width,
  height,
  deviceScaleFactor: 1,
  mobile: width < 600,
});
await send('Page.navigate', { url });
await sleep(6000);

for (const ev of events) {
  if (ev.method === 'Runtime.consoleAPICalled') {
    const { type, args } = ev.params;
    const text = (args ?? [])
      .map((a) => a.value ?? a.description ?? a.unserializableValue ?? '')
      .join(' ');
    console.log(`[console.${type}] ${text.slice(0, 400)}`);
  }
  if (ev.method === 'Runtime.exceptionThrown') {
    const d = ev.params.exceptionDetails;
    console.log(
      `[exception] ${d.text} ${d.exception?.description ?? ''}`.slice(0, 700),
    );
  }
  if (ev.method === 'Log.entryAdded') {
    const e = ev.params.entry;
    if (e.level === 'error' || e.level === 'warning') {
      console.log(`[log.${e.level}] ${e.text.slice(0, 400)}`);
    }
  }
}

ws.close();
chrome.kill();
fs.rm(profile, { recursive: true, force: true }, () => {});
process.exit(0);
