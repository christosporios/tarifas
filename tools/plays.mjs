// Plays the built game by itself, some rides in each city, as fast as it goes:  NEXT_PUBLIC_DEBUG=1 npm run build && CHROME=... node tools/plays.mjs [both | athens | thessaloniki | patra] [seconds for each game]
// tools/opens.mjs only sees whether the cab drives off. On 28 December 2026 every picture stopped for whoever had driven until the dispatcher spoke of the metro strike: two features had the same name for something, and no test had let time go on.
// So here is somebody who knows no fear: they fetch passengers, bring them along the way that is given, answer or do not, buy, run into things, press every key there is, and it gets night and day meanwhile. Nothing may go wrong in the page.
// No picture is drawn and no city server asked (?alone), and what is heard is over at once: a ride takes some seconds. What only a picture or another player can break, this does not find.
// Whoever puts several changes together runs it before they go out. GitHub's machines were tried, and take a quarter of an hour for two minutes of game.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { SIGNS } from '../src/cities/signs.js';
import { GIVES } from '../src/game/bought.js';

const CHROME = process.env.CHROME || 'google-chrome', PORT = 5191, TALKS = 9335, LOADS = 180e3; // ms at the most until there is a street
const [, , where = 'both', secs = 60, who = ''] = process.argv;
/** Who plays, and when. done: rides behind them, more: what they own already, everything or nothing. The dates are those on which something happens that is not there every day, a real hour is a day in the city. */
const GAMES = [
  { name: 'somebody new', q: 'least', date: '2026-12-28T11:35' },
  { name: 'an old hand, the day before the metro strike', q: 'phone', date: '2026-12-28T12:10', done: 14, all: true, keys: true },
  { name: 'an old hand, during the strike', q: 'medium', date: '2026-12-29T12:20', done: 40, keys: true },
  { name: 'New Year', q: 'phone', date: '2026-12-31T23:40', done: 5, all: true },
];

/** What goes on in the page. Told back: how many rides, states, what was said, and where it stood still. */
async function play({ secs, keys }) {
  const d = window.dbg, f = d.fares, { car, nav } = d, STEP = 0.05, start = performance.now(), wait = (ms = 0) => new Promise((ok) => setTimeout(ok, ms)), pick = (list) => list[Math.floor(Math.random() * list.length)];
  d.renderer.setAnimationLoop(null);
  await wait(300);
  let now = performance.now(), hits = [], rough = false;
  Object.assign(d.view, { render() {}, adapt() {} }), Object.assign(d.renderer, { render() {}, compile: () => new Set(), compileAsync: async (s) => s }), (d.city.prepare = async () => {});
  d.clock.local = () => now;
  Object.defineProperty(d.sound, 'left', { get: () => 0 });
  Object.defineProperty(car, 'hits', { get: () => (rough ? hits : []), set: (v) => (hits = v) }); // a cab that is put from place to place stands in other cars all the time
  const said = new Set(), say = f.say;
  f.say = function (line, ...more) { return said.add(line), say.call(this, line, ...more); };
  const tick = () => ((now += STEP * 1000), d.tick(STEP, now));
  const key = (code, up = 1) => (dispatchEvent(new KeyboardEvent('keydown', { code, key: code, cancelable: true })), up && dispatchEvent(new KeyboardEvent('keyup', { code, key: code })));
  const KEYS = ['H', 'R', 'T', 'K', 'M', 'N', 'V', 'F', 'J', 'G', 'Z', 'X', 'C', 'B', 'L', 'P', 'O', 'E', 'Q'].map((k) => 'Key' + k).concat('Digit0', 'Digit5', 'Digit1', 'Digit2', 'Period', 'Comma', 'Enter', 'Space', 'Slash', 'ShiftLeft', 'Tab');
  // not Y: it sends the passenger away
  const lane = (e, s, dir) => { const [x, z, dx, dz] = nav.at(e, s, dir), o = (dir > 0 ? e.fwd : e.bwd)?.at(-1) ?? 0; return [x - dz * o, z + dx * o, Math.atan2(dz, dx)]; };
  const from = f.done, states = {}, stuck = [];
  let state = '', since = 0, way = null, given = null, ticks = 0;
  while (performance.now() - start < secs * 1000) {
    if (f.state !== state) (states[(state = f.state)] = (states[state] || 0) + 1), (since = f.t), (way = null), state === 'ride' && (rough = Math.random() < 0.25);
    if (f.t - since > 1200) { stuck.push(`${state} for 20 minutes at ${car.x | 0}, ${car.z | 0}`); break; }
    if (state !== 'ride') {
      car.v = 0;
      if (state === 'free' && !(f.t < way)) { // to somebody who waves, and on to the next one if they do not come
        const p = pick(f.hail), q = p && nav.nearest(p.x, p.z, 40, (e) => e.main && !e.up);
        if (q) { const [x, z, dx, dz] = nav.at(q.e, q.s, 1), dir = q.e.one || (p.z - z) * dx - (p.x - x) * dz > 0 ? 1 : -1; car.place(...lane(q.e, dir > 0 ? q.s : q.e.len - q.s, dir)), (way = f.t + 25); }
      }
    } else {
      const R = f.ride, d = Math.min(Math.hypot(R.dest.px - car.x, R.dest.pz - car.z), Math.hypot(R.dest.x - car.x, R.dest.z - car.z));
      if (!way) { const p = f.ways.plan(car, R.dest); way = { legs: p?.legs || [], k: 0, s: null }; }
      const leg = way.legs[way.k];
      if (d < R.dest.radius * 0.6 || f.ride.out) car.v = 0;
      else if (!leg) car.place(R.dest.px, R.dest.pz, 0), (car.v = 0);
      else {
        if (way.s === null) { const q = nav.nearest(car.x, car.z, 60, (e) => e === leg.e); way.s = q ? (leg.dir > 0 ? q.s : leg.e.len - q.s) : 0; }
        if ((way.s += 18 * STEP) > leg.e.len) (way.s -= leg.e.len), way.k++;
        else car.place(...lane(leg.e, way.s, leg.dir)), (car.v = 18), (car.travel += 18 * STEP);
      }
    }
    const asked = f.answers.now;
    if (asked && asked !== given && Math.random() < STEP / 2) (given = asked), Math.random() < 0.8 && f.answers.give(+(Math.random() < 0.5), 'key');
    if (keys && Math.random() < STEP / 4) key(pick(KEYS)), setTimeout(() => document.querySelector('.card .shut, .card button')?.click(), 0), d.map.open && Math.random() < 0.5 && key('KeyM');
    if (Math.random() < STEP / 4) document.querySelector('.sheet .back')?.click(); // the menu, or what a pass costs: the game waits behind it for as long as it is open
    tick();
    if (++ticks % 40 === 0) await wait();
  }
  return { rides: f.done - from, minutes: Math.round((ticks * STEP) / 60), hour: Math.floor(d.clock.hour), states, said: said.size, last: [...said].slice(-3), stuck };
}

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), home = fs.mkdtempSync(join(os.tmpdir(), 'plays-')), env = { ...process.env, LOCAL_DB: join(home, 'db'), DATABASE_URL: '', DATABASE_URL_UNPOOLED: '' };
execFileSync('node', ['tools/db.mjs'], { env, stdio: 'inherit' });
const all = new Set(), runs = (what, args) => { const p = spawn(what, args, { env, stdio: 'ignore', detached: true }); return all.add(p), p; };
const ends = (p) => { all.delete(p); try { process.kill(-p.pid, 'SIGKILL'); } catch { /* it is gone already */ } };
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { all.forEach(ends), process.exit(1); });
/** One for each game: what the last one had open would take half the processor from the next. */
const browser = (n) => runs(CHROME, ['--headless=new', '--no-sandbox', '--no-first-run', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${join(home, `chrome${n}`)}`, `--remote-debugging-port=${TALKS}`, 'about:blank']);
const up = async (url) => { for (let n = 0; n < 120; n++, await wait(500)) if ((await fetch(url).catch(() => null))?.ok) return; throw new Error(`${url} does not answer`); };

async function game(path, { name, q, date, keys, done = 0, all: owns }) {
  const its = browser(tried);
  await up(`http://127.0.0.1:${TALKS}/json/version`);
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${TALKS}/json/new?about:blank`, { method: 'PUT' })).json(), socket = new WebSocket(webSocketDebuggerUrl), asked = new Map(), faults = new Map();
  await new Promise((ok, no) => ((socket.onopen = ok), (socket.onerror = no)));
  let last = 0;
  const ask = (method, params = {}) => new Promise((ok) => (asked.set(++last, ok), socket.send(JSON.stringify({ id: last, method, params })))), fault = (text) => faults.set(text.slice(0, 600), (faults.get(text.slice(0, 600)) || 0) + 1);
  socket.onmessage = ({ data }) => {
    const { id, method, params: p, result } = JSON.parse(data);
    if (id) return asked.get(id)?.(result), void asked.delete(id);
    if (method === 'Runtime.exceptionThrown') fault(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && (p.type === 'error' || /^\[(loading|stuck|start|fares|street)\]/.test(p.args[0]?.value))) fault(p.args.map((a) => a.value ?? a.description).join(' '));
  };
  const is = async (expression) => { const r = await ask('Runtime.evaluate', { expression, userGesture: true, awaitPromise: true, returnByValue: true }); return r?.exceptionDetails ? void fault(r.exceptionDetails.exception?.description || 'the game stopped') : r?.result?.value; }; // nothing while the page is about to be another one
  await ask('Runtime.enable'), await ask('Page.enable'), await ask('Emulation.setFocusEmulationEnabled', { enabled: true }), await ask('Emulation.setDeviceMetricsOverride', { width: 480, height: 270, mobile: false, deviceScaleFactor: 1 });
  const has = { ...(done && { tarifas: JSON.stringify({ money: 60 * done, done, good: done, stars: [5] }) }), ...(owns && { 'tarifas-bought': JSON.stringify({ has: GIVES }) }) };
  await ask('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.clear(), Object.assign(localStorage, ${JSON.stringify(has)})` });
  await ask('Page.navigate', { url: `http://localhost:${PORT}${path}?alone&q=${q}&date=${date}` });
  const end = Date.now() + LOADS;
  let there = false;
  while (!there && Date.now() < end && !faults.size) await wait(1000), (there = await is(`!!window.dbg && (document.querySelector('.start:not(.going)')?.click(), !document.querySelector('#still:not(.off)') && dbg.city.pending < 4 && !document.querySelector('.menu:not(.off) .start'))`));
  const told = there ? await Promise.race([is(`(${play})(${JSON.stringify({ secs: +secs, keys })})`), wait(secs * 3e3 + 60e3)]) : null;
  const at = told ? '' : await Promise.race([wait(5000), is(`JSON.stringify([location.href, !!window.dbg, window.dbg?.city.pending, document.querySelector('.start')?.className, document.body.className, document.body.innerText.replace(/\\s+/g, ' ').slice(0, 300)])`)]);
  socket.close(), ends(its);
  await wait(500);
  console.log(path, `${name}:`, told ? `${told.rides} rides in ${told.minutes} minutes, until ${told.hour} o'clock, ${told.said} lines, ${Object.entries(told.states).map((s) => s.join(' ')).join(', ')}` : `${there ? 'it did not come to an end, or the page went away' : `no street after ${LOADS / 1000} s`}, at ${at}`);
  for (const [text, n] of faults) console.log(`  ${n} times:`, text);
  for (const text of told?.stuck || []) console.log('  stuck:', text);
  if (process.env.SAID) console.log(told?.last);
  return !told || !told.states.ride || faults.size || told.stuck.length; // a long ride may be under way at the end, and none finished
}
let bad = 0, tried = 0;
try {
  for (const port of [PORT, TALKS]) if (await fetch(`http://127.0.0.1:${port}/`).catch(() => null)) throw new Error(`Something is on port ${port} already: another trial?`);
  runs('npx', ['next', 'start', '-p', PORT]);
  await up(`http://127.0.0.1:${PORT}/`);
  for (const { path } of Object.keys(SIGNS).filter((id) => where === 'both' || id === where).map((id) => SIGNS[id])) for (const g of GAMES.filter((g) => g.name.includes(who))) if (tried++, await game(path, g)) bad = 1;
} finally {
  all.forEach(ends);
}
process.exit(tried ? bad : 1);
