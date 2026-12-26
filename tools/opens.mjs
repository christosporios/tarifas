// Opens the built game as a player would, in each city, and waits until there is a street round the cab:  npm run build && node tools/opens.mjs
// On 26 December 2026 every test was green and no street came up in any city: only the bundler had put two files into another order. So this looks at what it has made, in Chrome.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { SIGNS } from '../src/cities/signs.js';

const CHROME = process.env.CHROME || 'google-chrome', PORT = 5189, TALKS = 9333, LONG = 150e3; // ms for one city. Without a graphics card it takes half a minute
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), home = fs.mkdtempSync(join(os.tmpdir(), 'opens-'));
// a database of its own, in which every city is open
const env = { ...process.env, LOCAL_DB: join(home, 'db'), DATABASE_URL: '', DATABASE_URL_UNPOOLED: '' };
execFileSync('node', ['tools/db.mjs'], { env, stdio: 'inherit' });
const db = new PGlite(env.LOCAL_DB);
await db.query('insert into settings (key, value) values ($1, $2)', ['open', JSON.stringify(Object.keys(SIGNS))]);
await db.close();

const web = spawn('npx', ['next', 'start', '-p', PORT], { env, stdio: 'ignore', detached: true });
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--no-first-run', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=390,844', `--user-data-dir=${home}`, `--remote-debugging-port=${TALKS}`, 'about:blank'], { stdio: 'ignore', detached: true });

/** Until it answers, for half a minute. */
async function up(url) {
  for (let n = 0; n < 60; n++, await wait(500)) {
    const r = await fetch(url).catch(() => null);
    if (r?.ok) return r;
  }
  throw new Error(`${url} does not answer`);
}
/** What went wrong in a city, or nothing. */
async function opens(path) {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${TALKS}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(webSocketDebuggerUrl), asked = new Map(), faults = [];
  await new Promise((ok, no) => ((socket.onopen = ok), (socket.onerror = no)));
  let last = 0;
  const ask = (method, params = {}) => new Promise((ok) => (asked.set(++last, ok), socket.send(JSON.stringify({ id: last, method, params }))));
  socket.onmessage = ({ data }) => {
    const { id, method, params: p, result } = JSON.parse(data);
    if (id) return asked.get(id)?.(result), void asked.delete(id);
    if (method === 'Runtime.exceptionThrown') faults.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && /^\[(loading|stuck|start)\]/.test(p.args[0]?.value)) faults.push(p.args.map((a) => a.value ?? a.description).join(' '));
  };
  await ask('Runtime.enable');
  await ask('Page.navigate', { url: `http://127.0.0.1:${PORT}${path}?alone&q=least` });
  // `still` is the picture of a street that lies over the game until it is ready (main.js)
  const at = async () => (await ask('Runtime.evaluate', { expression: `[location.pathname, document.readyState === 'complete' && !document.querySelector('#still:not(.off)')].join()` })).result?.value;
  const until = Date.now() + LONG;
  let now = '';
  while (Date.now() < until && !faults.length && now !== `${path},true`) await wait(1000), (now = await at());
  socket.close();
  return faults[0] || (now === `${path},true` ? '' : `nothing after ${LONG / 1000} s, at ${now}`);
}

let bad = 0;
try {
  await Promise.all([up(`http://127.0.0.1:${PORT}/`), up(`http://127.0.0.1:${TALKS}/json/version`)]);
  for (const { path } of Object.values(SIGNS)) {
    const since = Date.now(), fault = await opens(path);
    console.log(path, fault || 'a street is there', `${Math.round((Date.now() - since) / 1000)} s`);
    if (fault) bad = 1;
  }
} finally {
  for (const p of [web, chrome]) try { process.kill(-p.pid); } catch { /* it is gone already */ }
}
process.exit(bad);
