// Cars with two wheels up on the pavement: where the map has them, that whoever drives still gets past, and that they lean the right way. Has the map been made anew? Then run `node tools/halfup.mjs` again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { X0, Z0, CHUNK, Hash } from '../../tools/geo.mjs';
import { least, lines, open, Town, undo, whole } from '../../tools/halfup.mjs';
import { Flow } from '../game/flow.js';
import { FOOT, GONE, gapBy, gaps, gone, HALF, half as ours, LEFT, leaning, UP, up, wide } from './halfup.js';
import { COP } from './grounds.js';

const nav = whole(), flow = new Flow(nav, 0), half = nav.edges.filter((e) => ours(e.kerbside) || ours(e.kerbleft)), town = new Town(), cars = new Hash(12), all = [];
for (const [k, files] of town.files) {
  const [i, j] = k.split('_').map(Number), S = open(files[0]).s.cars || [];
  for (let q = 0; q < S.length; q += 4) if (up(S[q + 3])) { const x = X0 + i * CHUNK + S[q] / 50, z = Z0 + j * CHUNK + S[q + 1] / 50, c = { x, z, h: S[q + 2] / 1000, v: S[q + 3] }; all.push(c), cars.insert(x, z, x, z, c); }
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
  assert.ok(all.length > 110000 && half.length > 18000, `${all.length} cars in ${half.length} streets: run node tools/halfup.mjs`);
  assert.ok(!up(COP) && !up(999) && !up(GONE) && up(UP) === 1 && up(UP + 999) === 1 && up(LEFT) === -1 && up(LEFT + 999) === -1);
  assert.ok(!gone(COP) && !gone(999) && !gone(UP) && gone(GONE + 7));
  const lost = all.filter((_, k) => k % 7 === 0).filter(({ x, z }) => (nav.nearest(x, z, 12, (e) => ours(e.kerbside) || ours(e.kerbleft))?.d ?? 99) > 9.5);
  assert.equal(lost.length, 0, JSON.stringify(lost.slice(0, 3)));
  for (const e of half) {
    const n = e.fwd.length, room = 2 * e.hw - e.kerbside - e.kerbleft;
    assert.ok(!e.bus && e.speed <= 60 && room >= (e.one ? (n > 1 ? n * 2.7 : 3.2) : 4.2) - 1e-6, `${nav.names[e.name]?.[0]}, street ${e.i}: ${room} m`);
  }
});
test('the main streets and those of the quarters mostly have them on both sides, and the avenues on one', () => {
  const km = { avenue: [0, 0, 0], main: [0, 0, 0] };
  for (const e of nav.edges) if (e.cls && e.cls < 4 && !e.up) km[e.cls < 3 ? 'avenue' : 'main'][(e.kerbside ? 1 : 0) + (e.kerbleft ? 1 : 0)] += e.len / 1000;
  assert.ok(km.avenue[1] > 220 && km.main[2] > 220, JSON.stringify(km));
});
test('in every row there is a gap again and again, and whoever hails a cab from there waits at one', () => {
  let n = 0;
  const full = []; // by a car of another street that runs right beside this one, or by a car round the corner
  for (const e of half) for (const side of [1, -1]) {
    if (!ours(side > 0 ? e.kerbside : e.kerbleft)) continue;
    const open = gaps(e, side);
    for (let k = 1; k < open.length; k++) assert.ok(open[k] - open[k - 1] < 100, `${open[k] - open[k - 1]} m between two of them in street ${e.i}`);
    for (const s of open) {
      assert.ok(s > 0 && s < e.len && gapBy(e, side, s) === s);
      const [mx, mz, dx, dz] = nav.at(e, s), o = side * (e.hw - 0.4), x = mx - dz * o, z = mz + dx * o;
      n++;
      if ([...cars.query(x - 5, z - 5, x + 5, z + 5)].some((c) => Math.abs((c.x - x) * dx + (c.z - z) * dz) < wide(e) / 2 + 1.5 && Math.abs((c.z - z) * dx - (c.x - x) * dz) < 2.5)) full.push(`${Math.round(s)} m along street ${e.i}`);
    }
  }
  assert.ok(n > 25000 && full.length < n / 500, `${n} gaps, and in ${full.length} stands a car, ${full.slice(0, 3)}`);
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
    if (e.sides[0] && ours(e.kerbside)) assert.ok(e.sides[0][2] >= FOOT);
    if (e.sides[1] && ours(e.kerbleft)) assert.ok(e.sides[1][2] >= FOOT);
  }
  assert.ok(near > 1, `${near.toFixed(2)} m from the middle of a lane, and a cab is 0.88 m to each side`);
});
test('and no parked car closes a street where a house of the map stands on the road, as one did on Arachovis', () => {
  const shut = [];
  for (const [k, files] of town.files) {
    const [i, j] = k.split('_').map(Number), S = open(files[0]).s.cars || [];
    for (let q = 0; q < S.length; q += 4) if (!gone(S[q + 3])) { const x = X0 + i * CHUNK + S[q] / 50, z = Z0 + j * CHUNK + S[q + 1] / 50; if (!town.passed(nav, x, z, S[q + 2] / 1000)) shut.push([Math.round(x), Math.round(z)]); }
  }
  assert.equal(shut.length, 0, `${shut.length}, for example at ${shut[0]}: run node tools/halfup.mjs`);
});
test('none of them stands round one of the wooden poles', () => {
  const inside = town.poles.filter(({ x, z }) => close(x, z) < 0.1);
  assert.equal(inside.length, 0, `${inside.length}, so run node tools/halfup.mjs`);
});
// off the avenues tools/straight.mjs may come as near as 1.05 m from the middle of a lane, for a lane that goes straight on
test('the lanes moved over, but none got lost, and not so far that a cab scrapes along the houses', () => {
  const old = whole(), was = new Flow(old, 0), then = new Town(), painted = undo(old, then);
  for (const e of half) {
    assert.equal(e.fwd.length + e.shut, old.edges[e.i].fwd.length + old.edges[e.i].shut, `lanes of street ${e.i}`);
    if (e.cls < 4) assert.equal(lines(e).length, painted.get(old.edges[e.i]).length);
  }
  for (let k = 0; k < half.length; k += 20) {
    const e = half[k], now = least(nav, flow, town, e), before = least(old, was, then, old.edges[e.i]);
    assert.ok(now > Math.min(before, e.cls > 2 ? 1.05 : before) - 0.03, `${nav.names[e.name]?.[0]}, street ${e.i}: ${now.toFixed(2)} m, and it was ${before.toFixed(2)} m`);
  }
});
test('the wheels on the side of the houses are the ones that are up', () => {
  for (const h of [0, 1, 2.5, -2]) for (const side of [1, -1]) {
    const n = leaning(h, [0, 1, 0], side), right = [-Math.sin(h), Math.cos(h)]; // it looks along cos h, sin h
    assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-9);
    assert.ok(side * (n[0] * right[0] + n[2] * right[1]) < -0.08, 'what is up from its floor leans to the other side');
  }
});
