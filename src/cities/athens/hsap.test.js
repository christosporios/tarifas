// Line 1 through Μοσχάτο: nobody drives on it or across it, and its walls leave every street open.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { houses } from '../../../tools/more.mjs';
import { Nav } from '../../game/nav.js';
import { both } from '../../game/sheets.js';
import * as greens from '../../world/greens.js';
import * as yards from '../../world/yards.js';
import { between, build, FENCES, GONE, tend, TRACKS, walls } from './hsap.js';

const at = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
/** Every metre of a line [x, z, x, z, ...]. */
function* metres(l) { for (let q = 0; q + 3 < l.length; q += 2) { const [a, b, c, d] = l.slice(q, q + 4), n = Math.ceil(Math.hypot(c - a, d - b)); for (let k = 0; k <= n; k++) yield [a + ((c - a) * k) / n, b + ((d - b) * k) / n]; } }
const pieceOf = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
const PIECES = [...new Set([...FENCES, ...TRACKS].flatMap((l) => [...metres(l)]).map((p) => pieceOf(...p).join()))].map((k) => k.split(',').map(Number));
const inside = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
const own = PIECES.map(([i, j]) => [i, j, ['south', 'map'].map((s) => `${s}/c/${i}_${j}.bin`).find((f) => fs.existsSync(at(f)))]).filter((p) => p[2]).flatMap(([i, j, f]) => [...houses(at(f), i, j)].map((h) => ({ ...h, gone: GONE[`${i}_${j}`]?.some(([seed]) => seed === h.seed) })));

test('the walls stand beside every street, and only a bridge goes over the line', () => {
  const near = nav.edges.filter((e) => !e.up && e.pts.some(([x, z]) => x > -5600 && x < -3330 && z > 1650 && z < 2650));
  assert.ok(near.length > 50);
  for (const l of FENCES) for (const [x, z] of metres(l)) for (const e of near) for (let k = 1; k < e.pts.length; k++) {
    const [a, b] = [e.pts[k - 1], e.pts[k]], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1))), d = Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) - e.hw;
    assert.ok(d > 0.2, `${x.toFixed(1)} ${z.toFixed(1)}: ${d.toFixed(2)}`);
  }
});
test('the rails lie between the walls, and neither goes through a house', () => {
  for (const l of TRACKS) for (const [x, z] of metres(l)) assert.ok(between(x, z) || inside([x, z], [[-4860, 2262], [-4850, 2288], [-4850, 2262]]) || x > -4724, `${x} ${z}`);
  for (const l of [...FENCES, ...TRACKS]) for (const p of metres(l)) for (const h of own) assert.ok(h.gone || !inside(p, h.rings[0]), `${p} in ${h.seed}`);
  assert.equal(own.filter((h) => h.gone).length, Object.values(GONE).flat().length, 'the map still has each of those');
});
test('no gap is left through which a cab could get at the line', () => {
  const lines = PIECES.flatMap(([i, j]) => [...walls(i, j), ...yards.walls(i, j)]), solid = [...lines, ...own.filter((h) => h.seed === 7812).flatMap((h) => h.rings[0].map((p, k, r) => [...p, ...r[(k + 1) % r.length]]))];
  const far = (x, z) => Math.min(...solid.map(([a, b, c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a + vx * t - x, b + vz * t - z); }));
  for (const l of FENCES) for (const p of metres(l)) assert.ok(far(...p) < 0.8, `no wall at ${p}`); // its own, or one that the map has
  // a disc as wide as a cab rolls out from the street on the north, and never comes to a rail
  const S = 0.5, R = 0.85, key = (x, z) => `${x},${z}`;
  for (const [x0, z0, x1, z1, start, rail] of [[-4900, 2240, -4840, 2320, [-4890, 2262], [-4868.5, 2279]], [-4750, 2180, -4680, 2250, [-4700, 2186], [-4690, 2207.5]], [-5550, 2500, -5490, 2560, [-5540, 2522], [-5510, 2536]], [-3425, 1665, -3360, 1730, [-3396, 1688], [-3390, 1698]]]) {
    const seen = new Set([key(...start)]), todo = [start];
    while (todo.length) { const [x, z] = todo.pop(); for (const [a, b] of [[x + S, z], [x - S, z], [x, z + S], [x, z - S]]) if (a > x0 && a < x1 && b > z0 && b < z1 && !seen.has(key(a, b)) && far(a, b) > R) seen.add(key(a, b)), todo.push([a, b]); }
    assert.ok(seen.size > 200, `${start}: ${seen.size}`);
    for (const k of seen) { const [x, z] = k.split(',').map(Number); assert.ok(Math.hypot(x - rail[0], z - rail[1]) > 2, `${start} came to ${k}`); }
  }
});
test('each piece builds its own part, and clears the line', () => {
  let n = 0;
  const P = { quad: (...c) => { n++; assert.ok(c.slice(0, 5).flat().every(Number.isFinite)); }, box: () => n++ };
  for (const [i, j] of PIECES) build(P, i, j, () => 1, true);
  assert.ok(n > 2000 && n < 30000, String(n));
  const c = { ox: X0 + pieceOf(-4900, 2292)[0] * CHUNK, oz: Z0 + pieceOf(-4900, 2292)[1] * CHUNK, s: {} };
  c.s.trees = [[-4900, 2293], [-4900, 2265]].flatMap(([x, z]) => [(x - c.ox) * 50, (z - c.oz) * 50, 1, 2]);
  tend(c, ...pieceOf(-4900, 2292)), assert.equal(c.s.trees.length, 4);
  // nor do the greens plant anything there
  let all = 0;
  for (const [i, j] of PIECES) {
    const g = { ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, s: {} };
    greens.tend(g, i, j, true);
    for (let k = 0; k < (g.s.trees?.length || 0); k += 4) all++, assert.ok(!between(g.ox + g.s.trees[k] / 50, g.oz + g.s.trees[k + 1] / 50, 0.5));
  }
  assert.ok(all > 0);
});
