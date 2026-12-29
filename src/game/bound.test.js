// Where a passenger wants to go, on a page that has only the streets nearby: it is settled while the cab slows down, and has to be right when they get in.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { cut } = await import('../../tools/pieces.mjs'), { named } = await import('./doors.js'), { Fares, RANKS } = await import('./fares.js'), { Nav } = await import('./nav.js'), { Pieces, ROUND } = await import('./pieces.js'), { Way } = await import('./way.js');

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), g = read('graph'), files = cut(g, read('places'), read('stops')), p = { tourist: false, voice: 'stavros' };
const pieces = new Pieces(new Nav(), async (k) => JSON.parse(JSON.stringify(files.get(k)))), { nav } = pieces;
await pieces.begin({ x: 73, z: 40, ...ROUND }), await pieces.rest(), await pieces.hold('cab', [{ x: 73, z: 40, ...ROUND }]);
const known = nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]);
/** A cab at Syntagma. good: rides so far that went well. */
const cab = (good) => Object.assign(Object.create(Fares.prototype), { good, done: good, t: 100, lately: [], bound: null, known, ways: new Way(nav, known), g: { car: { x: 73, z: 40, h: 0, v: 0 }, nav, pieces, clock: { hour: 12 }, sound: { recorded: () => true, learn: (...clip) => learned.push(clip), preload() {} } } });
const learned = [], far = ({ x, z }, car) => Math.hypot(x - car.x, z - car.z);

test('a driver of the third rank is sent to numbers in through streets only, also where no streets are yet', async () => {
  const f = cab(RANKS[2].from);
  let n = 0;
  for (let k = 0; k < 120; k++) {
    (f.bound = null), await f.expect(p);
    const { to } = f.bound;
    if (/ \d+\S*$/.test(to.el) && to.radius === 34) n++, assert.ok(to.e.cls < 4, `${to.el}: a street of class ${to.e.cls}`);
  }
  assert.ok(n > 20, `${n} numbers`);
});

test('whoever gets in further on is not sent round the corner', async () => {
  const f = cab(0), { car } = f.g;
  for (let k = 0; k < 40; k++) {
    Object.assign(car, { x: 73, z: 40 }), (f.bound = null), await f.expect(p);
    const { to } = f.bound, d = far(to, car);
    assert.ok(d > f.least);
    for (const m of [40, 300]) { // metres on the way there
      Object.assign(car, { x: 73 + ((to.x - 73) * m) / d, z: 40 + ((to.z - 40) * m) / d }), await f.expect(p);
      assert.ok(far(f.bound.to, car) > f.least);
      if (m === 40) assert.equal(f.bound.to, to); // a few metres are no reason to think of something else
    }
  }
});

test('the passenger who says how things are done goes far enough to say it, and nobody else on a first ride does', async () => {
  const { FAR, Host } = await import('./host.js'), long = async (on) => {
    const f = cab(0), all = [];
    f.g.record = { tutorial: on ? 'on' : 'off' }, (f.host = new Host(f, null));
    for (let k = 0; k < 200; k++) { // of 40, one run in a hundred had five far ones by chance
      (f.bound = null), await f.expect(p);
      all.push(f.ways.plan(f.g.car, f.bound.to).dist);
    }
    return all.sort((a, b) => a - b);
  };
  const on = await long(true), off = await long(false), some = `${on.map(Math.round)}`;
  assert.ok(on[0] > FAR.least && on[20] > FAR.road[0] - 100 && on[175] < FAR.road[1] + 100, some);
  assert.ok(off[100] < on[100], `${off.map(Math.round)}`);
});

test('nor does that passenger go far from where nothing well known is near, and it is heard where to', async () => {
  const { FAR, Host } = await import('./host.js'), made = read('../../lib/asked-made'), all = [];
  for (const [x, z] of [[1000, -1750], [-1027, -2305], [-540, 1560]]) for (let k = 0; k < 12; k++) { // where shifts start: spawns in src/cities/athens/roads.js
    const f = cab(0);
    Object.assign(f.g.car, { x, z }), (f.g.record = { tutorial: 'on' }), (f.host = new Host(f, null)), (learned.length = 0), await f.expect(p);
    const { to } = f.bound;
    all.push(Math.round(f.ways.plan(f.g.car, to).dist));
    if (!to.forms) assert.ok(learned[0] && made.stavros[named(to.ask[0])], to.el);
  }
  all.sort((a, b) => a - b);
  assert.ok(all[0] > FAR.least && all[30] < FAR.road[1] + 250, `${all}`);
});

test('that passenger goes where they should, also when the server says who they are only after somebody has waved', async () => {
  const { FAR, Host } = await import('./host.js'), all = [];
  for (let k = 0; k < 40; k++) {
    const f = cab(0);
    (f.g.record = {}), (f.host = new Host(f, null)), await f.expect(p);
    const was = f.bound;
    await f.expect(p), assert.equal(f.bound, was, 'nothing new, and it stays');
    (f.g.record.tutorial = 'off'), await f.expect(p), assert.equal(f.bound, was, 'nor for the other half');
    (f.g.record.tutorial = 'on'), await f.expect(p), assert.notEqual(f.bound, was);
    all.push(Math.round(f.ways.plan(f.g.car, f.bound.to).dist));
  }
  all.sort((a, b) => a - b);
  assert.ok(all[0] > FAR.least && all[4] > FAR.road[0] - 100 && all[35] < FAR.road[1] + 100, `${all}`);
});

test('nor to a street that has closed since they waved', async () => {
  const f = cab(0), off = nav.shut.off;
  await f.expect(p);
  const { to } = f.bound;
  nav.shut.off = (e, ...more) => e === to.e || off.call(nav.shut, e, ...more);
  await f.expect(p), (nav.shut.off = off);
  assert.ok(f.bound.to && f.bound.to.e !== to.e);
});

test('whoever drives hears where to: nobody asks for a place that is not recorded in their own voice', async () => {
  const made = read('../../lib/asked-made'), counts = {};
  for (const voice of ['anna', 'chrysa', 'miltiadis', 'stavros', 'sloane']) for (const { from } of RANKS) {
    const f = cab(from), tourist = voice === 'sloane';
    for (let k = 0; k < 25; k++) {
      (f.bound = null), (learned.length = 0), await f.expect({ tourist, voice });
      const { to } = f.bound;
      if (to.forms) continue; // everybody knows it, and it has recordings of its own (doors.test.js)
      const words = named(to.ask[0]), [who, text, clip] = learned[0];
      assert.deepEqual([tourist, who, text, clip], [false, voice, words, { url: `spoken/${made[voice][words][0]}.mp3`, secs: made[voice][words][1] }]);
      counts[voice] = (counts[voice] || 0) + 1;
    }
  }
  assert.ok(Object.keys(counts).length === 4 && Object.values(counts).every((n) => n > 15), JSON.stringify(counts));
});

test('a place that is settled on only after others were considered has its street here', async () => {
  const { Host } = await import('./host.js');
  for (let k = 0; k < 40; k++) {
    const f = cab(0);
    Object.assign(f.g.car, { x: -1027, z: -2305 }), (f.g.record = { tutorial: 'on' }), (f.host = new Host(f, null));
    let n = 0;
    f.strays = () => (n++ ? 9000 : 5000); // none is right, and the first is the least wrong
    await f.expect(p);
    assert.ok(f.bound.to, 'they know where to');
    assert.equal(nav.edges[f.bound.to.e.i], f.bound.to.e);
    assert.ok(f.ways.plan(f.g.car, f.bound.to), 'and there is a way');
  }
});
