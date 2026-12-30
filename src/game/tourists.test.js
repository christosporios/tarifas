// Tourists on a zebra: that every nav comes to the same ones, that they set out into the green, and that the traffic stands while they walk and drives on after them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Flow } from './flow.js';
import { Nav } from './nav.js';
import { Pieces } from './pieces.js';
import { ready } from './ready.js';
import { call } from './seldom.js';
import { along, lasts, MANY, Tours } from './tourists.js';
import { SAY } from './guide.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), city = () => ready(new Nav().read(read('graph'), null).serve(read('stops'))), nav = city();
const T = Math.floor(1.8e9 / 300) * 300;

test('two maps of the same city come to the same groups, a few in each slot, and none at night', () => {
  const one = new Tours(nav), two = new Tours(city());
  let some = 0, none = 0;
  for (let k = 0; k < 60; k++) {
    const l = one.now(T + k * 300 + 5);
    assert.deepEqual(l, two.now(T + k * 300 + 5));
    l.length ? some++ : none++;
  }
  assert.ok(some > 15 && none > 15, `${some} ${none}`);
});
test('a page with a part of the map knows those near it, the same as the city server, and keeps them when more of it comes', async () => {
  const { cut } = await import('../../tools/pieces.mjs'), files = cut(read('graph'), read('places'), read('stops')), pieces = new Pieces(new Nav(), async (k) => JSON.parse(JSON.stringify(files.get(k))));
  await pieces.begin({ x: 250, z: -900 });
  const near = (l, r) => l.filter((o) => Math.hypot(o.x - 250, o.z + 900) < r).sort((a, b) => a.x - b.x || a.z - b.z), page = new Tours(pieces.nav), all = new Tours(nav);
  call('tourists');
  const first = near(page.now(T + 5), 350);
  assert.ok(first.length > 4, `${first.length}`);
  assert.deepEqual(first, near(all.now(T + 5), 350));
  await pieces.stand({ x: 900, z: -900 });
  const then = near(page.now(T + 5), 350);
  assert.ok(first.every((o, k) => o === then[k]));
  call('');
});
test('they walk over in good time, one row after the other, and nobody goes back', () => {
  for (const wide of [3.5, 7]) for (let i = 0; i < MANY; i++) {
    let was = -wide;
    for (let t = -5; t < lasts(wide) + 1; t += 0.1) { const v = along(i, t, wide); assert.ok(v >= was - 1e-9 && v - was < 0.13); was = v; }
    assert.ok(Math.abs(was - wide) < 1e-9);
  }
  assert.ok(lasts(7.3) < 20 && Object.values(SAY).flat().every(([en, el]) => en && el));
});
test('the cars have their green, wait all the same, and are gone soon after', () => {
  call('tourists');
  const all = new Tours(nav).now(T + 5).filter((o) => o.n * 300 === T);
  assert.ok(all.length > 20);
  let held = 0, on = 0, gone = 0;
  for (const o of all.slice(0, 40)) {
    const stop = nav.stops.find((s) => { const end = nav.zebra(s.e, +(s.dir > 0)); if (end === null) return false; const [x, z] = nav.at(s.e, s.dir > 0 ? end : s.e.len - end, s.dir); return Math.hypot(x - o.x, z - o.z) < 0.1; }), flow = new Flow(nav, 0), { n, hi } = flow.lanes(stop.e, stop.dir);
    if (stop.s < 25 || !n) continue;
    const c = flow.make(flow.lane(stop.e, stop.dir, hi), stop.s - 9 - flow.trim(stop.e, stop.dir > 0 ? stop.e.a : stop.e.b), {}), past = () => (c.x - o.x) * Math.cos(o.h) + (c.z - o.z) * Math.sin(o.h);
    flow.people = { walkers: Array.from({ length: 9 }, () => ({ on: true, x: o.x + 5000, z: o.z, h: 0, v: 0 })) }; // as in a full city: where few are on foot, all cars look at all of them, however late the tourists came to the list
    flow.plan(c), flow.add(c);
    const go = (from, to) => { for (let t = from; t < to; t += 0.1) (flow.time = t), flow.step(0.1, [{ x: c.x, z: c.z, h: 0 }], 0); };
    go(o.from - 8, o.from + (o.secs - 3) / 2), on++, (held += past() < -1);
    go(o.from + (o.secs - 3) / 2, o.from + o.secs + 70);
    gone += !flow.cars.includes(c) || Math.hypot(c.x - o.x, c.z - o.z) > 8;
  }
  call('');
  assert.ok(on > 10 && held >= on * 0.8 && gone >= on * 0.8, `of ${on} cars ${held} waited and ${gone} drove on: more than one in five means the traffic, and not one odd junction of today's map`);
});
