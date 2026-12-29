// Opens the built game as a player would, in each city, on a phone and on a computer, waits until there is a street round the cab, and drives off:  npm run build && node tools/opens.mjs [phone | computer | weak | finest] [athens | thessaloniki]
// On 26 December 2026 every test was green and no street came up in any city: only the bundler had put two files into another order. So this looks at what it has made, in Chrome.
// The night after that nothing moved on computers: every picture ended in an error, in a line that is not there for phones. This had only been a phone, and had left as soon as there was a street.
// And a shader that the card refuses is no error of the page: what it draws is just not there (all motorbikes, before they came out, on 27 December).
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { SIGNS, doorOf } from '../src/cities/signs.js';

const CHROME = process.env.CHROME || 'google-chrome', PORT = 5189, TALKS = 9333;
const LONG = 600e3; // ms until the cab drives. Without a graphics card it takes one or two minutes, and up to four on GitHub's machines. Once it took seven, on 27 December, and nothing was wrong
const FAR = 0.1; // metres. A picture takes a second here and moves the cab for 60 ms, so it does not get far
const LOOKS = [
  { name: 'phone', width: 195, height: 422, mobile: true, q: 'least' },
  { name: 'computer', width: 320, height: 180, mobile: false, q: 'medium', pad: true }, // the lowest that has nothing of what is made for phones and weak cards (SMALL and LEAN in src/level.js)
  { name: 'weak', width: 320, height: 180, mobile: false, q: 'light', asked: true }, // a computer on a level of the phones (DESK in src/level.js): also only when it is asked for
  { name: 'finest', width: 320, height: 180, mobile: false, q: 'ultra', asked: true }, // only when it is asked for: before a release with new shaders, as nobody else opens what only strong cards draw
]; // small, as every dot is worked out by the processor
const [, , only, where] = process.argv, CITIES = Object.keys(SIGNS).filter((id) => !where || id === where);
// src/apace.js steps in where the bundler's own code asks for a file inside a worker. If that code is another one some day, the workers wait again for one file after another, or for good
const asks = fs.readdirSync('.next/static/chunks').filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(join('.next/static/chunks', f), 'utf8')).filter((s) => s.includes('NEXT_CHUNK_URLS.pop('));
if (!asks.length || !asks.every((s) => /TURBOPACK_NEXT_CHUNK_URLS\.push\((\w+)\);try\{importScripts\(\1\)/.test(s))) throw new Error('src/apace.js does not fit the bundler any more');
// And src/world/carry.js reads where the code of a worker lies out of its address, for whoever has a silent connection
const [begins = ''] = fs.readdirSync('.next/static/chunks').filter((f) => f.startsWith('turbopack-worker')).map((f) => fs.readFileSync(join('.next/static/chunks', f), 'utf8'));
if (!/startsWith\("#params="\)[^]*importScripts\.apply\(self,/.test(begins)) throw new Error('src/world/carry.js does not fit the bundler any more');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), home = fs.mkdtempSync(join(os.tmpdir(), 'opens-'));
// a database of its own, in which every city is open
const env = { ...process.env, LOCAL_DB: join(home, 'db'), DATABASE_URL: '', DATABASE_URL_UNPOOLED: '' };
execFileSync('node', ['tools/db.mjs'], { env, stdio: 'inherit' });
const db = new PGlite(env.LOCAL_DB);
await db.query('insert into settings (key, value) values ($1, $2)', ['open', JSON.stringify(Object.keys(SIGNS))]);
await db.close();

const runs = (what, args, more) => spawn(what, args, { env: { ...env, ...more }, stdio: 'ignore', detached: true });
const all = [
  runs('npx', ['next', 'start', '-p', PORT]),
  ...CITIES.map((id) => runs('npx', ['tsx', 'server/index.ts'], { CITY_ID: id })), // nobody drives without a licence. They need no database
  runs(CHROME, ['--headless=new', '--no-sandbox', '--no-first-run', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--user-data-dir=${join(home, 'chrome')}`, `--remote-debugging-port=${TALKS}`, 'about:blank']),
];

/** A controller with a button that is down all the time, as some keyboards say they are one: from the start, and so before the page is through. On 28 December those who had one pressed it while the game loaded, and it was dead from then on. */
const PAD = `navigator.getGamepads = () => [{ id: 'tried by opens.mjs', index: 0, connected: true, mapping: '', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 24 }, (_, i) => ({ pressed: i > 22, value: +(i > 22) })) }];
  const go = () => dispatchEvent(new Event('gamepadconnected')); for (const ms of [100, 400, 900, 1500]) setTimeout(go, ms); addEventListener('DOMContentLoaded', go);`;
/** Until it answers, for a minute. */
async function up(url) {
  for (let n = 0; n < 120; n++, await wait(500)) {
    const r = await fetch(url).catch(() => null);
    if (r?.ok) return r;
  }
  throw new Error(`${url} does not answer`);
}
/** What went wrong in a city, or nothing. */
async function drives(path, { width, height, mobile, q, pad }) {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${TALKS}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(webSocketDebuggerUrl), asked = new Map(), faults = [];
  await new Promise((ok, no) => ((socket.onopen = ok), (socket.onerror = no)));
  let last = 0, from = null, gone = 0;
  const ask = (method, params = {}) => new Promise((ok) => (asked.set(++last, ok), socket.send(JSON.stringify({ id: last, method, params }))));
  socket.onmessage = ({ data }) => {
    const { id, method, params: p, result } = JSON.parse(data);
    if (id) return asked.get(id)?.(result), void asked.delete(id);
    if (method === 'Runtime.exceptionThrown') faults.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && (p.type === 'error' || /^\[(loading|stuck|start|fares|street)\]/.test(p.args[0]?.value) || /^shader: /.test(p.args[1]?.value))) faults.push(p.args.map((a) => a.value ?? a.description).join(' '));
    // ten times a second the page tells the city where the cab is, from inside of the picture: if that ends in an error, nothing is told (src/game/licence.js)
    if (method === 'Network.webSocketFrameSent' && /^\[-?\d/.test(p.response.payloadData)) {
      const [x, z] = JSON.parse(p.response.payloadData);
      gone = Math.hypot(x - (from ??= [x, z])[0], z - from[1]);
    }
  };
  const is = async (expression) => (await ask('Runtime.evaluate', { expression, userGesture: true })).result?.value;
  const end = Date.now() + LONG;
  /** Whether it comes to that, and nothing goes wrong on the way. */
  const until = async (there) => {
    for (; Date.now() < end && !faults.length; await wait(1000)) if (await there()) return true;
    return false;
  };
  await ask('Runtime.enable'), await ask('Network.enable');
  await ask('Emulation.setFocusEmulationEnabled', { enabled: true }); // a page that nobody looks at draws nothing
  await ask('Emulation.setDeviceMetricsOverride', { width, height, mobile, deviceScaleFactor: 1 });
  if (mobile) await ask('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (pad) await ask('Page.enable'), await ask('Page.addScriptToEvaluateOnNewDocument', { source: PAD });
  await ask('Page.navigate', { url: `http://localhost:${PORT}${path}?q=${q}` });
  // `still` is the picture of a street that lies over the game until it is ready (main.js)
  const street = await until(() => is(`location.pathname === '${path}' && document.readyState === 'complete' && !document.querySelector('#still:not(.off)')`));
  if (street) {
    console.log(path, `a street after ${Math.round((Date.now() - end + LONG) / 1000)} s`); // the rest is the way to the place that the city gives, and the first metres
    await ask('Input.dispatchKeyEvent', { type: 'rawKeyDown', code: 'KeyW', key: 'w', windowsVirtualKeyCode: 87 });
    await until(async () => (await is(`document.querySelector('.menu:not(.off) .start:not(.going)')?.click()`), gone > FAR));
  }
  const at = faults.length || gone > FAR ? '' : await is(`location.pathname + ' ' + (document.querySelector('.door.on, .menu:not(.off)')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 200)`);
  if (process.env.SHOTS) fs.writeFileSync(join(process.env.SHOTS, `${q}${path.replaceAll('/', '-')}.png`), Buffer.from((await ask('Page.captureScreenshot')).data, 'base64'));
  await fetch(`http://127.0.0.1:${TALKS}/json/close/${webSocketDebuggerUrl.split('/').pop()}`);
  socket.close();
  return faults[0] || (gone > FAR ? '' : `${street ? 'there is a street, but the cab does not drive' : 'no street'} after ${LONG / 1000} s, at ${at}`);
}

let bad = 0, tried = 0;
try {
  await Promise.all([up(`http://127.0.0.1:${PORT}/`), up(`http://127.0.0.1:${TALKS}/json/version`), ...CITIES.map((id) => up(`http://localhost:${doorOf(id).port}/city`))]);
  // one after the other: side by side each of them takes twice as long
  for (const { path } of CITIES.map((id) => SIGNS[id])) for (const look of LOOKS.filter(({ name, asked }) => (only ? name === only : !asked))) {
    const since = Date.now(), fault = await drives(path, look);
    console.log(path, `${look.name}:`, fault || 'there is a street, and the cab drives', `${Math.round((Date.now() - since) / 1000)} s`);
    tried++;
    if (fault) bad = 1;
  }
} finally {
  for (const p of all) try { process.kill(-p.pid); } catch { /* it is gone already */ }
}
process.exit(tried ? bad : 1); // a name that does not exist would try nothing
