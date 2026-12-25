// Cars with two wheels up on the pavement: where the map has them, that whoever drives still gets past, and that they lean the right way. Has the map been made anew? Then run `node tools/halfup.mjs` again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { X0, Z0, CHUNK, Hash } from '../../tools/geo.mjs';
import { least, open, Town, whole } from '../../tools/halfup.mjs';
import { Flow } from '../game/flow.js';
import { FOOT, HALF, leaning, TAKES, up } from './halfup.js';
import { COP } from './grounds.js';

const nav = whole(), flow = new Flow(nav, 0), half = nav.edges.filter((e) => e.kerbside === TAKES), town = new Town(), cars = new Hash(12), all = [];
for (const [k, files] of town.files) {
  const [i, j] = k.split('_').map(Number), S = open(new URL(`../../${files[0]}`, import.meta.url)).s.cars || [];
  for (let q = 0; q < S.length; q += 4) if (up(S[q + 3])) { const x = X0 + i * CHUNK + S[q] / 50, z = Z0 + j * CHUNK + S[q + 1] / 50, c = { x, z, h: S[q + 2] / 1000 }; all.push(c), cars.insert(x, z, x, z, c); }
}
/** How far it is from here to the nearest of them. */
const close = (x, z) => {
  let d = 99;
  for (const c of cars.query(x - 5, z - 5, x + 5, z + 5)) {
    const C = Math.cos(c.h), S = Math.sin(c.h), u = Math.max(0, Math.abs((x - c.x) * C + (z - c.z) * S) - 2.35), v = Math.max(0, Math.abs((z - c.z) * C - (x - c.x) * S) - HALF);
    d = Math.min(d, Math.hypot(u, v));
  }
  return d;
};

test('the map has them, and only in streets whose lanes keep off them', () => {
  assert.ok(all.length > 40000 && half.length > 7000, `${all.length} cars in ${half.length} streets: run node tools/halfup.mjs`);
  assert.ok(!up(COP) && !up(999) && up(2000) && up(2999));
  const lost = all.filter((_, k) => k % 7 === 0).filter(({ x, z }) => !nav.nearest(x, z, 6, (e) => e.kerbside === TAKES));
  assert.equal(lost.length, 0, JSON.stringify(lost.slice(0, 3)));
  for (const e of half) assert.ok(!e.bus && e.fwd.length < 2 && 2 * e.hw - TAKES >= (e.one ? 3.3 : 4.2) - 1e-6, `${nav.names[e.name]?.[0]} ${2 * e.hw} m`);
});
test('everybody gets past: no lane comes closer to one than a cab is wide, and there is room to walk behind', () => {
  let near = 99;
  for (const e of half) {
    for (const dir of [1, -1]) for (let k = 0; k < flow.lanes(e, dir).n; k++) {
      const L = flow.lane(e, dir, k);
      for (let s = 0; s <= L.len; s++) {
        const [x, z] = L.at(s, [0, 0]);
        near = Math.min(near, close(x, z));
      }
    }
    if (e.sides[0]) assert.ok(e.sides[0][2] >= FOOT);
  }
  assert.ok(near > 1, `${near.toFixed(2)} m from the middle of a lane, and a cab is 0.88 m to each side`);
});
test('and no parked car closes a street where a house of the map stands on the road, as one did on Arachovis', () => {
  const shut = [];
  for (const [k, files] of town.files) {
    const [i, j] = k.split('_').map(Number), S = open(new URL(`../../${files[0]}`, import.meta.url)).s.cars || [];
    for (let q = 0; q < S.length; q += 4) { const x = X0 + i * CHUNK + S[q] / 50, z = Z0 + j * CHUNK + S[q + 1] / 50; if (!town.passed(nav, x, z, S[q + 2] / 1000)) shut.push([Math.round(x), Math.round(z)]); }
  }
  assert.equal(shut.length, 0, `${shut.length}, for example at ${shut[0]}: run node tools/halfup.mjs`);
});
test('none of them stands round one of the wooden poles', () => {
  const inside = town.poles.filter(({ x, z }) => close(x, z) < 0.1);
  assert.equal(inside.length, 0, `${inside.length}, so run node tools/halfup.mjs`);
});
test('the lanes moved to the left, but not so far that a cab scrapes along the houses', () => {
  const old = whole(), was = new Flow(old, 0);
  for (const e of old.edges) if (e.kerbside === TAKES) (e.kerbside = 0), (e.ways = null), old.lanesOf(e);
  for (let k = 0; k < half.length; k += 20) {
    const e = half[k], now = least(nav, flow, town, e), then = least(old, was, town, old.edges[e.i]);
    assert.ok(now > then - 0.03, `${nav.names[e.name]?.[0]}, street ${e.i}: ${now.toFixed(2)} m, and it was ${then.toFixed(2)} m`);
  }
});
test('the wheels on the right are the ones that are up', () => {
  for (const h of [0, 1, 2.5, -2]) {
    const n = leaning(h, [0, 1, 0]), right = [-Math.sin(h), Math.cos(h)]; // it looks along cos h, sin h
    assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-9);
    assert.ok(n[0] * right[0] + n[2] * right[1] < -0.08, 'what is up from its floor leans to the left');
  }
});
