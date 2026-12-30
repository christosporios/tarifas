import assert from 'node:assert/strict';
import { test } from 'node:test';

// as much of a browser as it takes to write something down
const store = new Map(), kept = new Map(), heard = {}, sent = [];
const on = (what, f) => (heard[what] ??= []).push(f);
const page = { hidden: false, get visibilityState() { return this.hidden ? 'hidden' : 'visible'; }, referrer: '', addEventListener: on };
Object.assign(globalThis, {
  document: page, addEventListener: on, innerWidth: 390, innerHeight: 664, devicePixelRatio: 3,
  location: new URL('http://localhost/?q=phone'), matchMedia: () => ({ matches: false }),
  localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) },
  sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
  fetch: async (url, { body }) => (sent.push({ url, ...JSON.parse(body) }), { ok: true, json: async () => ({}) }),
});
store.set('tarifas-open', JSON.stringify({ since: Date.now() - 200e3, at: Date.now() - 7e3, build: 'abc', level: 'phone', rides: 2, last: 'turned', textures: 103 }));
const { allow } = await import('../allow.js'), { OPEN } = await import('../level.js'), { Record } = await import('./record.js'), { driver } = await import('./driver.js');
const mark = () => JSON.parse(store.get(OPEN) ?? 'null');
const tell = (what) => heard[what].forEach((f) => f());

test('a page that was closed by the phone tells through the next one how full it was', () => {
  const r = new Record({ ms: 30 }), note = r.log.find(([, what]) => what === 'killed')[2];
  assert.deepEqual(note, { after: 193, ago: 7, build: 'abc', level: 'phone', rides: 2, last: 'turned', textures: 103 });
});

test('the mark says what happened last, and is gone when the page goes in the ordinary way', () => {
  const r = new Record({ ms: 30 });
  let textures = 90;
  r.full = () => ({ textures });
  r.look = () => ({ stage: 'city' });
  r.alive();
  assert.equal(mark().stage, 'city');
  assert.equal(mark().textures, 90);
  textures = 95;
  r.look = () => assert.fail('the game is asked in the middle of something');
  r.note('paid', { stars: 5 });
  assert.equal(mark().last, 'paid');
  assert.equal(mark().textures, 90);
  r.note('speed');
  assert.equal(mark().last, 'paid', 'notes that come by the clock are no event');
  r.note('till', { is: 'ready', secs: 2 });
  assert.equal(mark().last, 'till ready');
  r.look = () => ({ rides: 1 });
  page.hidden = true;
  tell('visibilitychange');
  r.note('fault'), r.alive();
  assert.equal(mark(), null, 'out of sight a phone may close what it likes');
  page.hidden = false;
  tell('visibilitychange');
  assert.equal(mark().rides, 1);
  r.filming(true);
  assert.equal(mark().film, true, 'over the film of a ride');
  r.filming(false);
  assert.equal(mark().film, undefined);
  tell('pagehide');
  assert.equal(mark(), null);
});

test('in the first minute the mark tells what is on its way and how the card fills, and the next page hears which one was here before', async (t) => {
  let now = 0, textures = 10;
  t.mock.method(performance, 'now', () => now);
  const r = new Record({ ms: 30 }), at = (secs) => ((now = secs * 1e3), textures++, r.step());
  r.look = () => ({ stage: 'compile' }), r.full = () => ({ geometries: 1, textures, shaders: 3 }), r.loads = () => ({ files: ['far.bin'] });
  for (let secs = 2; secs < 20; secs += 2) assert.ok(at(secs));
  const { steps, files, city } = mark();
  assert.deepEqual([steps.length, steps.at(-1), files, city], [6, [18, 'compile', 1, 19, 3, null], ['far.bin'], 'athens']);
  assert.equal(at(60), false);
  assert.deepEqual([mark().steps, mark().files, mark().textures], [undefined, undefined, 20], 'later on only how full it is');
  tell('pagehide');
  const { Record: Next } = await import('./record.js?after'), next = new Next({ ms: 30 }), open = next.log.find(([, what]) => what === 'open')[2];
  assert.deepEqual([open.prior.city, open.prior.secs, open.prior.ago < 5], ['athens', 60, true]);
  now = 2e3, next.step();
  assert.deepEqual(mark().prior, open.prior);
  const { Record: Later } = await import('./record.js?afterwards');
  assert.equal(new Later({ ms: 30 }).log[0][2].prior, undefined, 'once');
});

test('a report says how long there was less in the picture than the shift began with, and on which level', async () => {
  const r = new Record({ ms: 50 });
  await r.start({ hour: 1, weather: 'dry' }, { x: 0, z: 0, v: 0 });
  r.session = 'x', r.at = performance.now();
  const last = () => (r.beat(), sent.findLast((b) => 'seconds' in b)), play = (secs) => { for (let i = 0; i < secs; i++) r.tick(1, 0); };
  play(10);
  assert.equal(last().thinned, undefined);
  play(4), r.thin('light', 0.667), play(6), r.thin('least', 0.5), play(3);
  const { seconds, thinned, log } = last();
  assert.deepEqual([seconds, thinned], [13, { light: 6, least: 3 }]);
  assert.deepEqual(log.items.filter(([, what]) => what === 'thin').map(([, , more]) => more), [{ to: 'light', scale: 0.67 }, { to: 'least', scale: 0.5 }]);
  play(5);
  assert.deepEqual(last().thinned, { least: 5 });
});

test('a report says how many of its seconds a ταξιτζού was at the wheel, also when they change over in between', async (t) => {
  t.after(() => (driver.woman = false));
  const r = new Record({ ms: 50 });
  await r.start({ hour: 1, weather: 'dry' }, { x: 0, z: 0, v: 0 });
  r.session = 'x', r.at = performance.now();
  const play = (secs) => { for (let i = 0; i < secs; i++) r.tick(1, 0); }, last = () => { r.beat(); const { seconds, her } = sent.findLast((b) => 'seconds' in b); return [seconds, her]; };
  play(4), driver.woman = true, play(6);
  assert.deepEqual(last(), [10, 6]);
  play(5);
  assert.deepEqual(last(), [5, 5]);
  driver.woman = false, play(3);
  assert.deepEqual(last(), [3, 0]);
});

test('a page that starts over for other graphics is still the same visit and the same shift', async () => {
  const car = { x: 0, z: 0, v: 0 }, asked = () => sent.filter((b) => 'touch' in b).length;
  const r = new Record({ ms: 30 });
  await r.start({ touch: true }, car);
  r.session = 'x';
  const n = asked(), { now } = r;
  r.goesOn();
  const { Record: Next } = await import('./record.js?next'), next = new Next({ ms: 30 });
  assert.equal(next.visit, r.visit);
  await next.start({ touch: true }, car, true);
  assert.deepEqual([next.session, await next.ready, asked()], ['x', true, n], 'nobody is told of another one');
  assert.ok(next.log.every(([at]) => at >= Math.floor(now)), 'and its clock goes on');
  r.tutorial = 'on', r.goesOn();
  const { Record: Idle } = await import('./record.js?idle');
  new Idle({ ms: 30 }).goesOn(); // they choose again before they have pressed start
  const { Record: Third } = await import('./record.js?third'), third = new Third({ ms: 30 });
  await third.start({ touch: true }, car, true);
  assert.deepEqual([third.session, third.tutorial], ['x', 'on'], 'their first passenger is still who it was');
  const { Record: Later } = await import('./record.js?later'), later = new Later({ ms: 30 });
  assert.notEqual(later.visit, r.visit, 'once');
  r.goesOn();
  const { Record: New } = await import('./record.js?new'), anew = new New({ ms: 30 });
  await anew.start({ touch: true }, car);
  assert.deepEqual([anew.session, asked()], [undefined, n + 1], 'whoever starts from nothing begins another');
});

test('nothing about the machine or the driving is noted or sent once it is switched off, and the shift is written down all the same', async () => {
  const key = 'tarifas-log', other = (is) => (is ? kept.set(key, is) : kept.delete(key), heard.storage.forEach((f) => f({ key })));
  const fresh = () => (sent.splice(0), new Record({ ms: 50 })), told = () => sent.filter((b) => !/play\/(allow|open)$/.test(b.url)), bare = () => told().every((b) => !b.log && !b.quality && !b.loadMs && !b.frameMs && !b.thinned);
  const drive = async (r) => (await r.start({ quality: 'phone', loadMs: 9000, hour: 1, weather: 'dry' }, { x: 7, z: 0, v: 0 }), (r.session = 'x'), (r.at = r.trailAt = -1e9), r.tick(1, 0), r.use('horn'), r.fault('here', 'broke'), r.beat());
  other(null);
  let r = fresh();
  await drive(r);
  const beats = sent.filter((b) => b.session === 'x'), notes = beats.flatMap((b) => b.log.items.map(([, what]) => what));
  assert.deepEqual([notes[0], notes.includes('trail'), notes.includes('fault'), beats[0].frameMs, told()[0].quality], ['open', true, true, 50, 'phone'], 'who has never touched the switch');
  r.note('paid'), other('no');
  assert.deepEqual([r.log, r.trail, r.uses], [[], [], {}], 'also when it was switched off in another tab');
  r = fresh(), await drive(r), r.beat(true);
  assert.ok(bare() && told().length > 2);
  assert.ok(sent.some((b) => b.session === 'x' && b.x === 7));
  allow(true), r.note('paid'), allow(false);
  assert.deepEqual([r.log, sent.filter((b) => b.url === '/play/allow').map((b) => b.yes), kept.get(key)], [[], [true, false], 'no']);
});
test('only a report whose answer somebody waits for asks what has become of their friends', () => {
  const r = new Record({ ms: 30 });
  Object.assign(r, { session: 'y', car: { x: 1, z: 2, v: 0 } }), r.tick(1, 0), sent.splice(0);
  r.beat(), r.tick(1, 0), r.beat(true);
  assert.deepEqual(sent.filter((b) => b.session === 'y').map((b) => b.hear), [true, undefined]);
});

test('a bump says where it was, and how far the cab had turned away from its street', () => {
  allow(true);
  const r = new Record({ ms: 30 }), east = { e: { len: 100 }, s: 5 }, nav = { under: () => east, at: () => [0, 0, 1, 0] }, says = (car) => {
    r.hitAt = -10;
    r.hit({ force: 3, kind: 'car', way: [1, 0], was: 9, them: { v: 5, h: 0 } }, { v: 8, x: 12.4, z: -7.6, nav, ...car }, { steer: 0 });
    return r.log.findLast(([, what]) => what === 'hit')[2].on;
  };
  assert.deepEqual(says({ h: 0.2 }), [12, -8, 11], 'to the right');
  assert.deepEqual(says({ h: -0.2 }), [12, -8, -11]);
  assert.deepEqual(says({ h: Math.PI + 0.2 }), [12, -8, 11], 'the other way along a street is along it too');
  assert.deepEqual(says({ h: 0, nav: { under: () => null } }), [12, -8], 'no street near by');
});

test('a shift that our server did not write down when it began is written down later, with the ride they are on', async (t) => {
  const { fetch } = globalThis, asked = [], car = { x: 3, z: 4, v: 0 };
  let up = false, off = false;
  t.after(() => (globalThis.fetch = fetch));
  globalThis.fetch = async (url, { body }) => {
    asked.push({ url, ...JSON.parse(body) });
    if (!up) throw new Error('Failed to fetch');
    return { ok: true, json: async () => (off ? { off: true } : url === 'play/start' ? { session: 'late' } : {}) };
  };
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const of = (what) => asked.filter(({ url }) => url === 'play/' + what), turn = () => new Promise((ok) => setImmediate(ok));
  const r = new Record({ ms: 30 }), begins = r.start({ touch: true, fresh: true }, car);
  let heard = 0;
  r.onLate = () => heard++;
  await turn(), await r.again();
  assert.equal(of('start').length, 1, 'not twice at once while it begins');
  for (const ms of [1000, 3000, 0]) await turn(), t.mock.timers.tick(ms);
  await begins;
  assert.deepEqual([of('start').length, await r.ready], [3, false]);
  const R = { t: 9, km: 1, talk: [], p: { voice: 'anna' }, person: { name: 'Άννα' }, dest: { el: 'στο Σύνταγμα' } };
  r.board(R), await turn();
  for (let i = 0; i < 300; i++) r.tick(1, 10);
  r.beat(), await turn();
  assert.deepEqual([r.session, of('board').length, heard], [undefined, 0, 0], 'still nobody there');
  up = off = true;
  await r.again();
  assert.deepEqual([r.session, heard], [undefined, 0], 'it answers, but has no database');
  off = false;
  r.beat(), r.beat(), await turn();
  assert.deepEqual([r.session, await r.ready, heard, of('start').length], ['late', true, 1, 6], 'once');
  assert.equal(of('start').at(-1).fresh, false);
  assert.deepEqual([of('board').length, of('board')[0].ride, of('board')[0].session], [1, R.key, 'late']);
  r.tick(2, 10), r.beat(), await turn();
  assert.deepEqual([of('beat').at(-1).seconds, r.driven], [2, 302], 'our server refuses a report of more than two minutes');
  await r.again();
  assert.equal(of('start').length, 6);
});

test('whom our server has refused a shift does not ask for one again', async (t) => {
  const { fetch } = globalThis;
  let n = 0;
  t.after(() => (globalThis.fetch = fetch));
  const r = new Record({ ms: 30 });
  globalThis.fetch = async () => (n++, { ok: false, status: 429 });
  await r.start({ touch: true }, { x: 0, z: 0, v: 0 });
  await r.again();
  assert.deepEqual([n, await r.ready], [1, false]);
});

test('an app says which one it is, and a crash at once; every half minute it is asked, and with the switch off it is not', () => {
  allow(true), (sent.length = 0);
  let asked = 0;
  globalThis.shell = { app: 'ios', version: '1.2', model: 'iPhone17,1', crash: { kind: 'signal', name: 'SIGSEGV', place: '/Users/maria/a.swift:1' }, half: () => (asked++, JSON.stringify({ ms: 21, memory: 700, name: 'Maria' })) };
  const r = new Record({ ms: 16, scale: 1, page: 0, draw: 0, calls: 0, triangles: 0 }), first = sent.find((s) => s.url === 'play/log'), of = (what, items) => items.find((i) => i[1] === what)?.[2];
  assert.deepEqual([of('app', first.items).app, of('app crash', first.items)], ['ios', { kind: 'signal', name: 'SIGSEGV', place: 'a.swift:1' }]);
  globalThis.shell.air({ ms: 180, route: 'bluetooth', gaps: 0, who: 'Maria' });
  (r.session = 's'), (r.car = { x: 0, z: 0, v: 0 });
  for (let i = 0; i < 600; i++) r.tick(0.02, 0);
  r.beat();
  const beat = sent.findLast((s) => s.url === 'play/beat'), { items } = beat.log;
  assert.deepEqual(of('app half', items), { secs: 12, fps: 50, ms: 21, end: 20, memory: 700, scale: 1 });
  assert.deepEqual([of('app air', items), of('speed', items).ms, beat.frameMs, asked], [{ ms: 180, route: 'bluetooth', gaps: 0 }, 21, 21, 1]);
  (sent.length = 0), allow(false);
  assert.ok(sent.some((s) => s.url === 'play/allow' && s.visit === r.visit));
  globalThis.shell.air({ ms: 180 });
  for (let i = 0; i < 600; i++) r.tick(0.02, 0);
  r.beat();
  assert.deepEqual([sent.at(-1).log, sent.at(-1).frameMs, asked], [undefined, 0, 1]);
  allow(true), delete globalThis.shell;
});
