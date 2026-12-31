// The yard of ΣΚΑΪ: its wall leaves every street and every house alone, and a cab cannot get into the hedge.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { houses } from '../../../tools/more.mjs';
import { Nav } from '../../game/nav.js';
import { both } from '../../game/sheets.js';
import { build, ROWS, tend, WALL, walls } from './skai.js';

const file = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(file(f), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
const pieceOf = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
function* metres(l) { for (let q = 0; q + 3 < l.length; q += 2) { const [a, b, c, d] = l.slice(q, q + 4), n = Math.ceil(Math.hypot(c - a, d - b)); for (let k = 0; k <= n; k++) yield [a + ((c - a) * k) / n, b + ((d - b) * k) / n]; } }
const LINES = [WALL, ...ROWS.map((r) => r.line)], PIECES = [...new Set(LINES.flatMap((l) => [...metres(l)]).map((p) => pieceOf(...p).join()))].map((k) => k.split(',').map(Number));
const inside = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);

test('the wall and the hedge are off every street that is not over them, and in no house', () => {
  const near = nav.edges.filter((e) => e.pts.some(([x, z]) => Math.hypot(x + 5545, z - 3385) < 90)), own = PIECES.flatMap(([i, j]) => [...houses(file(`south/c/${i}_${j}.bin`), i, j)]);
  assert.ok(near.length > 5);
  for (const l of LINES) for (const [x, z] of metres(l)) {
    for (const e of near) if (!e.up || Math.min(...e.up) < 3) for (let k = 1; k < e.pts.length; k++) {
      const [a, b] = [e.pts[k - 1], e.pts[k]], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1)));
      assert.ok(Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) > e.hw + 0.5, `${x.toFixed(1)} ${z.toFixed(1)}`);
    }
    for (const h of own) assert.ok(!inside([x, z], h.rings[0]) || Math.min(...h.rings[0].map((a, i, r) => { const b = r[(i + 1) % r.length], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z); })) < 0.3, `${x} ${z} in ${h.seed}`);
  }
});
test('the wall closes the yard, and the hedge is behind it', () => {
  const yard = []; for (let k = 0; k < WALL.length; k += 2) yard.push([WALL[k], WALL[k + 1]]);
  for (const { line, half } of ROWS) for (const [x, z] of metres(line)) for (const [u, v] of [[half, 0], [-half, 0], [0, half], [0, -half]]) assert.ok(inside([x + u, z + v], [...yard]), `${x} ${z}`);
  const all = PIECES.flatMap(([i, j]) => walls(i, j)), long = all.reduce((s, [a, b, c, d]) => s + Math.hypot(c - a, d - b), 0), want = [...Array(WALL.length / 2 - 1).keys()].reduce((s, k) => s + Math.hypot(WALL[k * 2 + 2] - WALL[k * 2], WALL[k * 2 + 3] - WALL[k * 2 + 1]), 0);
  assert.ok(Math.abs(long - want) < 0.01, `${long} ${want}`);
});
test('it is built in its own piece, and light on weak machines', () => {
  const count = (fine) => { let n = 0; for (const [i, j] of PIECES) build({ quad: (...q) => { n++; assert.ok(q.slice(0, 5).flat().every(Number.isFinite)); }, box: () => n++ }, i, j, () => 1, fine); return n; };
  const [fine, poor] = [count(true), count(false)];
  assert.ok(fine > 300 && fine < 900 && poor < 400, `${fine} ${poor}`);
  const [i, j] = pieceOf(-5520.5, 3396), c = { ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, s: {} };
  tend(c, i, j), assert.equal(c.s.trees.length, 8);
});
