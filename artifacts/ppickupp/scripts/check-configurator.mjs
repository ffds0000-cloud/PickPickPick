/** Снимает скриншот страницы и печатает ошибки консоли. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME =
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const url = process.argv[2] ?? 'http://localhost:3200/configurator';
const out = process.argv[3] ?? 'C:/Users/User/projects/pickup-tuning-shots/probe.png';
const size = (process.argv[4] ?? '1440,1000').split(',');
const profile = path.join(
  'C:\\Users\\User\\projects\\pickup-tuning-shots',
  `probe-${Date.now()}`,
);

// включим лог консоли браузера в stderr
const args = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--enable-logging=stderr',
  '--v=0',
  `--user-data-dir=${profile}`,
  '--virtual-time-budget=30000',
  `--window-size=${size[0]},${size[1]}`,
  `--screenshot=${out}`,
  url,
];

const p = spawn(CHROME, args, { stdio: ['ignore', 'pipe', 'pipe'] });
let err = '';
p.stderr.on('data', (d) => {
  err += d.toString();
});
p.on('close', () => {
  const lines = err
    .split('\n')
    .filter(
      (l) =>
        /ERROR|error|Uncaught|Warning|Failed|three|WebGL|\[fit\]|CONSOLE/i.test(
          l,
        ) &&
        !/installwebapp|externally_managed|voice_transcription|gpu_process_host|DevTools/i.test(l),
    );
  console.log(lines.slice(0, 40).join('\n') || '(нет ошибок в stderr)');
  console.log('\nscreenshot:', out, fs.existsSync(out) ? 'ok' : 'MISSING');
});
