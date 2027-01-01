// The railings, hoops and posts at the corners (edges.js): that they stand on the pavement and never on the road, before a zebra, a bus stop or a petrol station, and that there are some.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { everything } from '../../tools/dividers.mjs';
import { open, Town } from '../../tools/halfup.mjs';
import { STREETS } from '../cities/athens/lines-map.js';
import { FUEL } from '../cities/athens/fuel-map.js';
import { build, edges, walls } from './edges.js';

const nav = everything(), town = new Town(), Q = 1 / 50;
const keys = [...new Set(STREETS.filter((s) => (s[0] / 16384) & 3).map((s) => `${Math.floor((s[3] / 10 - X0) / CHUNK)}_${Math.floor((s[4] / 10 - Z0) / CHUNK)}`))].filter((k) => town.files.has(k)).sort().filter((_, k) => k % 3 === 0);
const some = keys.map((key) => { const [i, j] = key.split('_').map(Number), c = open(town.files.get(key)[0]), was = (c.s.stuff || []).length; (c.ox = X0 + i * CHUNK), (c.oz = Z0 + j * CHUNK); edges(c); return { key, c, posts: Array.from(c.s.stuff || []).slice(was) }; });
const places = ({ c, posts }) => [...c.edges.flatMap(([ax, az, bx, bz]) => [[ax, az], [(ax + bx) / 2, (az + bz) / 2], [bx, bz]]), ...Array.from({ length: posts.length / 4 }, (_, k) => [posts[k * 4] * Q, posts[k * 4 + 1] * Q])];

test('they stand beside the road and never on it', () => {
  let n = 0, on = [];
  for (const s of some) for (const [x, z] of places(s)) {
    n++;
    const at = nav.nearest(s.c.ox + x, s.c.oz + z, 14, (e) => e.cls < 6 && !e.up), d = at && at.d - at.e.hw;
    if (d < 0.1) on.push(`${s.key} ${(s.c.ox + x).toFixed(1)}, ${(s.c.oz + z).toFixed(1)} ${d.toFixed(2)}`);
  }
  assert.ok(n > 1500, `${n}`);
  assert.deepEqual(on.slice(0, 5), [], `${on.length} of ${n}`);
});

test('nobody has to climb over them from a zebra, a bus stop or the pumps', () => {
  for (const s of some) for (const [x, z] of places(s)) {
    const M = s.c.s.mark || [];
    for (let k = 0; k < M.length; k += 6) if (M[k + 4] === 50) assert.ok(Math.hypot(((M[k] + M[k + 2]) / 2) * Q - x, ((M[k + 1] + M[k + 3]) / 2) * Q - z) > 2.5, s.key);
    for (const [a, b] of s.c.halts || []) assert.ok(Math.hypot(a * Q - x, b * Q - z) > 8.9, s.key);
    for (const [a, b] of FUEL) assert.ok(Math.hypot(a - s.c.ox - x, b - s.c.oz - z) > 25, s.key);
  }
});

test('each is a line that a cab runs into, and a handful of flat shapes', () => {
  let quads = 0, all = 0;
  const P = { quad: (...a) => { quads++; assert.ok(a.slice(0, 5).flat().every(Number.isFinite)); }, box: (at) => { quads += 5; assert.ok(at.every(Number.isFinite)); } };
  for (const { c } of some) { assert.equal(walls(c).length, c.edges.length); build(P, c, () => 0, false), (all += c.edges.length); }
  assert.ok(all > 300 && quads < all * 17, `${all} ${quads}`);
});

test('none stands over an underpass or under a bridge, where it would stop whoever drives above or below it', () => {
  const raised = nav.edges.filter((e) => e?.up).flatMap((e) => Array.from({ length: Math.ceil(e.len / 3) }, (_, k) => [...nav.at(e, k * 3, 1), e.hw]).filter(([, , u, v]) => u || v)); // some begin with the same point twice, and look nowhere there
  const beside = [...town.files.keys()].filter((key) => { const [i, j] = key.split('_').map(Number), x = X0 + i * CHUNK, z = Z0 + j * CHUNK; return raised.some(([a, b]) => a > x && b > z && a < x + CHUNK && b < z + CHUNK); });
  let n = 0;
  for (const key of beside) {
    const [i, j] = key.split('_').map(Number), c = open(town.files.get(key)[0]);
    (c.ox = X0 + i * CHUNK), (c.oz = Z0 + j * CHUNK), edges(c);
    for (const [ax, az, bx, bz] of c.edges) { n++; const x = c.ox + (ax + bx) / 2, z = c.oz + (az + bz) / 2; for (const [a, b, u, v, hw] of raised) assert.ok(Math.abs((x - a) * u + (z - b) * v) > 1.6 || Math.abs((z - b) * u - (x - a) * v) > hw, `${key} ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  }
  assert.ok(beside.length > 50 && n > 20, `${beside.length} ${n}`);
});
