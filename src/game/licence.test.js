import assert from 'node:assert/strict';
import { test } from 'node:test';

const went = [];
Object.assign(globalThis, {
  location: { protocol: 'https:', host: 'x', reload: () => went.push('again'), set href(to) { went.push(to); } }, addEventListener() {},
  document: { cookie: '', addEventListener() {} }, setInterval: () => 0,
});
const { Licence } = await import('./licence.js');

test('the last button of the black screen loads the page again, or leads to another city', () => {
  const door = {}, used = [];
  new Licence({ traffic: {}, hud: { onUse: (what) => used.push(what) } }, door, {});
  door.onBack('');
  assert.deepEqual([went.splice(0), document.cookie, used], [['again'], '', []]);
  door.onBack('athens');
  assert.deepEqual([went, used], [['/'], ['to athens']]);
  assert.match(document.cookie, /^tarifas_city=athens;/); // the start page opens there from now on
});

test('out of the queue and to another city: they drive there without another press, and their place here is kept', () => {
  const door = { town: (to) => (door.shown = to) }, said = [], noted = [], kept = new Map();
  globalThis.sessionStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
  went.length = 0;
  const l = new Licence({ traffic: {}, hud: {}, record: { note: (...a) => noted.push(a) } }, door, {});
  l.line.say = (m) => said.push(m);
  Object.assign(l, { state: 'wait', last: { place: 7 } });
  door.onTown();
  assert.deepEqual(went, [], 'there is nowhere to go yet');
  l.towns.say({ id: 'thessaloniki', free: 14 });
  assert.deepEqual(door.shown, { id: 'thessaloniki', free: 14 });
  l.towns.say({ id: 'thessaloniki', free: 13 });
  assert.equal(noted.length, 1, 'they see the same line');
  l.paying = {};
  door.onTown();
  assert.deepEqual(went, [], 'not while the page to pay is open');
  l.paying = null;
  door.onTown();
  assert.deepEqual([went, said], [['/thessaloniki'], []], 'the city does not hear that they leave: then it would give their place away');
  assert.equal(kept.get('tarifas-going'), '1');
  assert.equal(JSON.parse(kept.get('tarifas-place')).id, 'athens');
  assert.deepEqual(noted, [['other city', { to: 'thessaloniki', place: 7, free: 14 }], ['other city', { to: 'thessaloniki', place: 7, went: true }]]);
  delete globalThis.sessionStorage;
});

test('the log knows when the rules of the wireless came up, what they chose and how long it took', () => {
  const door = { choice: (page, chosen) => (door.press = chosen), close() {} }, noted = [], uses = [], heard = [];
  const l = new Licence({ traffic: {}, hud: {}, record: { note: (...a) => noted.push(a), use: (id) => uses.push(id) } }, door, {});
  l.explain({}, (yes) => heard.push(yes));
  assert.deepEqual(noted.splice(0), [['rules']]); // whoever closes the game now has left there
  door.press(false);
  l.explain({}, (yes) => heard.push(yes));
  door.press(true);
  assert.deepEqual(noted.map(([what, m]) => [what, m?.yes, typeof m?.secs]), [['rules', true, 'number'], ['rules', undefined, 'undefined'], ['rules', false, 'number']]);
  assert.deepEqual([heard, uses], [[true, false], ['air rules', 'air agreed', 'air rules']]);
});
test('the city hears of our stars when they change, and once more when it has just let us in', () => {
  const said = [], g = { traffic: {}, hud: { warn() {} }, others: { start() {} }, flash: {}, sound: {}, clock: { frame: 1 }, car: { x: 0, z: 0, h: 0, v: 0, gaze: 0, steer: 0 }, record: { input: 0, note() {} }, fares: { stars: [5, 4], rating: 4.5, talk: { can: {} } }, top: { begin: () => said.push('begin'), hear: (m) => said.push(m.t) } };
  const l = new Licence(g, {}, {}), beat = () => ((l.said = -1e9), l.update());
  l.line.say = (m) => m.t === 'stars' && said.push([m.n, m.mean]);
  Object.assign(l, { state: 'drive', started: true, moved: true }), (l.line.up = true);
  beat(), beat();
  assert.deepEqual(said.splice(0), [[2, 4.5]]);
  Object.assign(g.fares, { stars: Array(33).fill(3), rating: 3 }), beat();
  assert.deepEqual(said.splice(0), [[30, 3]]);
  l.hear({ t: 'back', licence: 7 }), beat();
  assert.deepEqual(said.splice(0), [[30, 3]]);
  l.hear({ t: 'seat', licence: 7 }), beat(), l.hear({ t: 'top' });
  assert.deepEqual(said, ['begin', [30, 3], 'top']);
});

test('from the wheel to the other server of the city: the place here is given up, and there they need no other press', () => {
  const said = [], noted = [], kept = new Map();
  globalThis.sessionStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
  went.length = 0;
  const l = new Licence({ traffic: {}, hud: {}, record: { note: (...a) => noted.push(a) } }, {}, {});
  l.line.say = (m) => said.push(m);
  l.state = 'drive';
  l.cross('athens2');
  assert.deepEqual([went, said], [['/?room=athens2'], [{ t: 'leave' }]]);
  assert.equal(kept.get('tarifas-going'), '1');
  assert.equal(noted[0][1].to, 'athens2');
});
test('the city hears that the page is about to load once more', () => {
  const heard = {}, was = globalThis.addEventListener, said = [];
  globalThis.addEventListener = (what, then) => (heard[what] = then);
  const l = new Licence({ traffic: {}, hud: {} }, {}, {});
  globalThis.addEventListener = was;
  l.line.say = (m) => said.push(m);
  heard['tarifas-anew']();
  assert.deepEqual(said, [{ t: 'again' }]);
});
test('a page with other streets than its city notes it once, and not while a release is still going round', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const noted = [], l = new Licence({ traffic: {}, hud: {}, nav: { map: 'a'.repeat(32) }, record: { note: (...a) => noted.push(a) } }, {}, {}), says = (c) => l.hear({ t: 'map', streets: c.repeat(32) });
  says('b'), t.mock.timers.tick(120_000), says('a'), t.mock.timers.tick(600_000);
  assert.deepEqual(noted, [], 'the site was two minutes ahead of the city');
  says('b'), t.mock.timers.tick(200_000), says('b'), t.mock.timers.tick(100_000);
  assert.deepEqual(noted, [['map', { ours: 'aaaaaaaa', city: 'bbbbbbbb' }]], 'a line that was cut meanwhile does not begin the five minutes anew');
  says('c'), t.mock.timers.tick(600_000);
  assert.equal(noted.length, 1);
});

test('a gap in the news of the other cars is noted, but not every one of them, and not while nobody drives', () => {
  const noted = [], l = new Licence({ traffic: { shared: true }, hud: {}, clock: { now: 40, frame: 20 }, record: { note: (...a) => noted.push(a) } }, {}, {}), { now } = performance;
  let at = 100_000;
  performance.now = () => at;
  try {
    const news = (after, city = after) => ((at += after), (l.was = (l.was ?? 0) + city), l.gap(l.was));
    news(0), (l.state = 'offer'), news(900), (l.state = 'drive'), news(100);
    assert.deepEqual(noted, []);
    news(900, 100), news(800);
    assert.deepEqual(noted.splice(0), [['gap', { ms: 900, city: 100, page: 20 }]], 'the second one comes too soon');
    news(100), (at += 30_000), (l.news = at), news(1100);
    assert.deepEqual(noted, [['gap', { ms: 1100, city: 1100, page: 20 }]]);
  } finally { performance.now = now; }
});
