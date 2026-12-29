// What stands along Βουλιαγμένης stands off the road, on the walls that the map has, and leaves room for a cab.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { GROUND } from '#ground';
import { houses } from '../../../tools/more.mjs';
import { readHeights } from '../../../tools/gentle.mjs';
import { CHUNK, makeHeight, SOUTH, X0, Z0 } from '../../../tools/geo.mjs';
import { both } from '../../game/sheets.js';
import { Nav } from '../../game/nav.js';
import { boards, BRIDGE, build, draw, LAMPS, SCHOOL, SHOP, tend, walls } from './avenue.js';

const at = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
const H = makeHeight(readHeights(at('south/height.bin')), SOUTH), PIECES = [[19, 42], [20, 43], [20, 44], [21, 49], [21, 51], [21, 56]];
const away = (x, z, [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a + vx * t - x, b + vz * t - z); };
const near = (i, j) => { const x = X0 + (i + 0.5) * CHUNK, z = Z0 + (j + 0.5) * CHUNK; return nav.edges.filter((e) => e.main && e.cls < 6 && e.pts.some((p, k) => k && away(x, z, e.pts[k - 1], p) < 200)); };
/** Metres from the edge of the nearest carriageway; less than nothing: on it. */
const street = (x, z, edges) => { let d = 40; for (const e of edges) for (let k = 1; k < e.pts.length; k++) d = Math.min(d, away(x, z, e.pts[k - 1], e.pts[k]) - e.hw); return d; };
const file = (i, j) => at(`south/c/${i}_${j}.bin`), along = ([a, b, c, d], n = Math.ceil(Math.hypot(c - a, d - b))) => Array.from({ length: n + 1 }, (_, k) => [a + ((c - a) * k) / n, b + ((d - b) * k) / n]);
const inside = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
const rings = PIECES.flatMap(([i, j]) => [...houses(file(i, j), i, j)]).map((h) => [h.seed, h.rings[0]]);

test('the workers lay it over the map', () => assert.ok(GROUND.sites.some((s) => s.build === build && s.walls === walls && s.tend === tend && s.draw === draw && s.boards === boards)));
test('a front stands before the wall of a house, with nothing in its way', () => {
  for (const w of [...LAMPS.map((l) => l.wall), ...SCHOOL.walls]) {
    const l = Math.hypot(w[2] - w[0], w[3] - w[1]), n = [(w[3] - w[1]) / l, -(w[2] - w[0]) / l], m = [(w[0] + w[2]) / 2, (w[1] + w[3]) / 2], on = (d) => rings.some(([, r]) => inside([m[0] + n[0] * d, m[1] + n[1] * d], r));
    assert.ok(on(-0.6) && !on(0.6), `the wall at ${m}`);
  }
  for (const { wall: [a, b, c, d], from, to, name } of LAMPS) assert.ok(from >= 0 && from < to && to <= Math.hypot(c - a, d - b), name);
  assert.deepEqual(rings.find(([seed]) => seed === SHOP.house)?.[1].length, SHOP.ring.length);
});
test('what stops a cab is off the road and in no house', () => {
  for (const [i, j] of PIECES) {
    const edges = near(i, j);
    for (const w of walls(i, j)) for (const p of along(w)) {
      assert.ok(street(...p, edges) > 0.4, `${street(...p, edges).toFixed(2)} m from the road at ${p.map((v) => v.toFixed(1))}`);
      for (const [seed, r] of rings) assert.ok(!inside(p, r), `in house ${seed} at ${p.map((v) => v.toFixed(1))}`);
    }
  }
});
test('cabs drive freely under the footbridge', () => {
  const edges = near(21, 56);
  let over = 0;
  draw(21, 56, H, true, (...four) => { for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]) for (let t = 0; t < 1; t += 0.1) {
    const p = [0, 1, 2].map((k) => four[a][k] + (four[b][k] - four[a][k]) * t);
    if (street(p[0], p[2], edges) > 0.3) continue;
    over++, assert.ok(p[1] - H(p[0], p[2]) > 4.9, `${(p[1] - H(p[0], p[2])).toFixed(2)} m over the road at ${p.map((v) => v.toFixed(1))}`);
  } });
  assert.ok(over > 100, 'it crosses no road');
});
test('no tree stands in the ramp', () => {
  const [x, z] = BRIDGE.round, one = (d) => [((x + d - X0) % CHUNK) * 50, ((z - Z0) % CHUNK) * 50, 0, 0], c = { ox: X0 + 21 * CHUNK, oz: Z0 + 56 * CHUNK, s: { trees: Int16Array.of(...one(3), ...one(-60)) } };
  tend(c, 21, 56);
  assert.deepEqual([...c.s.trees], [...Int16Array.of(...one(-60))]);
});
test('faces look outwards, and are few enough for a phone', () => {
  for (const [i, j] of PIECES) for (const fine of [true, false]) {
    let n = 0;
    const quad = (a, b, c, d, m) => { assert.ok([...a, ...b, ...c, ...d, ...m].every(Number.isFinite) && Math.abs(Math.hypot(...m) - 1) < 1e-3), n++; }, { glows, spots } = build({ quad }, i, j, H, fine);
    draw(i, j, H, fine, quad);
    assert.ok(glows.length % 7 === 0 && spots.length % 3 === 0 && [...glows, ...spots].every(Number.isFinite));
    assert.ok(n < (fine ? 2600 : 1300), `${i}_${j}: ${n} faces`);
  }
  assert.deepEqual([build(null, 0, 0, H, true), walls(0, 0), boards(0, 0, H)], [{ glows: [], spots: [] }, [], []]);
});
test('every name is written once', () => {
  const keys = PIECES.flatMap(([i, j]) => boards(i, j, H)).map((b) => b.key);
  assert.equal(new Set(keys).size, keys.length), assert.equal(keys.length, LAMPS.length + 3 + 1 + 2);
});
