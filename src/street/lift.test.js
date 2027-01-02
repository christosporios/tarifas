// Where a removal finds room, and what of it is there while the cab is near.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Lift, liftModels, place } = await import('./lift.js'), { Stage } = await import('./stage.js'), { call } = await import('../game/seldom.js'), { ROUND } = await import('../game/lift.js'), { momentOf } = await import('../game/clock.js'), { Hash } = await import('../../tools/grid.mjs');

/** One street along x with a strip for parked cars on its right, and a row of houses behind the pavement there. */
function town({ tall = 20, cars = [], trees = [], strip = 2, bins = [] } = {}) {
  const e = { i: 3, main: true, cls: 4, hw: 4, len: 200, one: true, free: [-3, 3 - strip] }, d = { solid: cars, spots: [], bins }, walls = new Hash(12);
  walls.insert(0, 107, 250, 107, [0, 107, 250, 107, tall]);
  const c = { i: 0, j: 0, detail: 'on', d, solid: Float32Array.from(trees), walls, group: { position: { x: 0, z: 0 } } }, city = { H: () => 0, around: () => [c] };
  const nav = { hash: { query: () => [{ e }, { e }] }, at: (o, s, dir) => [25 + s, 100, dir, 0], offRoad: (x, z) => z > 104 }, g = { city, nav, people: { actors: [] }, car: { x: 80, z: 101, h: 0, v: 20 }, clock: { now: momentOf(90000, 10) }, fares: { hush: 0 } };
  const places = { parked: (x, z) => cars.some((_, k) => k % 3 === 0 && Math.abs(cars[k] - x) < 2.4 && Math.abs(cars[k + 1] - z) < 1.1), clear: () => true };
  places.stage = new Stage(g, places);
  const put = new Set(), said = [], st = { t: 0, g, places, police: { knock() {} }, closed: { seen: () => false }, things: { put: (name, x, y, z, h, o) => { const it = { name, x, y, z, h, on: true, ...o }; return put.add(it), it; }, set() {}, show: (it, on) => (it.on = on), drop: (it) => put.delete(it) } };
  Object.assign(g, { sound: { say: (el) => said.push(el) }, hud: { subtitle() {} } });
  const lift = new Lift(st), go = (secs) => { for (let k = 0; k < secs * 20; k++) (st.t += 0.05), (g.clock.now += 50), lift.update(0.05); };
  return { e, c, g, st, put, said, lift, go, find: (n = 1) => { const all = place({ ...g, places }, c, n); for (;;) { const { done, value } = all.next(); if (done) return value; } } };
}

test('it stands in the strip for parked cars, before a high front, away from trees and from whoever has parked', () => {
  const at = town().find();
  assert.ok(Math.abs(at.z - 103) < 1e-6 && Math.abs(at.d - 4) < 1e-6 && at.nz === 1, JSON.stringify([at.z, at.d]));
  assert.ok(at.x > 40 && at.x < 210);
  assert.equal(town({ tall: 12 }).find(), undefined);
  assert.equal(town({ strip: 0 }).find(), undefined);
  assert.equal(town({ cars: Array.from({ length: 40 }, (_, k) => [k * 6, 103, 0]).flat() }).find(), undefined);
  assert.equal(town({ trees: Array.from({ length: 60 }, (_, k) => [k * 4, 105, 0.22]).flat() }).find(), undefined);
  assert.equal(town({ bins: Array.from({ length: 30 }, (_, k) => [k * 9, 0, 103, 0, 1]).flat() }).find(), undefined);
  assert.ok(town({ bins: Array.from({ length: 30 }, (_, k) => [k * 9, 0, 96, 0, 1]).flat() }).find(), 'they stand on the other side');
  assert.ok(town({ trees: Array.from({ length: 60 }, (_, k) => [k * 4, 105, 0.12]).flat() }).find(), 'a post is no tree');
  assert.deepEqual(town().find(2).x, town().find(2).x);
  assert.ok(new Set([1, 2, 3, 4].map((n) => town().find(n).x)).size > 1);
});
test('the sofa ends up behind the front, and everything is gone when nobody is near', () => {
  call('lift');
  const s = town(), { lift, put, g } = s;
  g.clock.now = Math.ceil(g.clock.now / (4 * ROUND * 1000)) * 4 * ROUND * 1000;
  s.go(2);
  assert.deepEqual([...put].map((t) => t.name).sort(), ['cone', 'cone', 'cone', 'cone', 'ladder', 'liftTray', 'lorry', 'sofa']);
  const [j] = lift.jobs, sofa = j.load, seen = [];
  g.car.x = j.at.x - 8, g.car.v = 3;
  for (let k = 0; k < (ROUND - 4) * 20; k++) s.go(0.05), sofa.on && seen.push([sofa.y, sofa.z]);
  const high = Math.max(...seen.map(([y]) => y)), far = Math.max(...seen.map(([, z]) => z));
  assert.ok(high > 12 && high < 16 && far > 107, `${high} ${far}`);
  assert.equal(sofa.on, false);
  assert.ok(lift.solid.length === 1 && s.said.length >= 1 && g.people.actors.length === 1);
  g.car.x = 500, s.go(2);
  assert.deepEqual([put.size, lift.solid.length, g.people.actors.length], [0, 0, 0]);
  call('');
});
test('its models are light and stand on the ground', () => {
  const all = liftModels();
  let sum = 0;
  for (const [name, g] of Object.entries(all)) sum += g.index.count / 3, name !== 'ladder' && name !== 'liftTray' && assert.ok(g.boundingBox.min.y > -0.03, name);
  assert.ok(sum < 5500, `${sum}`);
});
