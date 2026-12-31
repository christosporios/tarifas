// The square of Μοσχάτο: its slabs stay off the streets, nothing of the church is under the jets, and the houses that never stood there are gone.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { houses } from '../../../tools/more.mjs';
import { Nav } from '../../game/nav.js';
import { both } from '../../game/sheets.js';
import { inside } from '../../world/grounds.js';
import { at, build, GONE, JETS, PAVED, tend } from './moschato.js';

const file = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(file(f), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
const I = -2, J = 37, ox = X0 + I * CHUNK, oz = Z0 + J * CHUNK, POOL = at(JETS.w, JETS.n), own = [...houses(file(`south/c/${I}_${J}.bin`), I, J)];

test('the slabs and the jets are off every street', () => {
  const near = nav.edges.filter((e) => e.pts.some(([x, z]) => Math.hypot(x + 4855, z - 2590) < 90) && e.cls < 5);
  assert.ok(near.length > 2);
  for (const poly of [...PAVED, [-1, 1].flatMap((s) => [...at(JETS.w - s * JETS.half, JETS.n - JETS.half), ...at(JETS.w + s * JETS.half, JETS.n + JETS.half)])]) for (let k = 0; k < poly.length; k += 2) for (const e of near) for (let q = 1; q < e.pts.length; q++) {
    const [a, b] = [e.pts[q - 1], e.pts[q]], vx = b[0] - a[0], vz = b[1] - a[1], x = poly[k], z = poly[k + 1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1)));
    assert.ok(Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) > e.hw, `${x.toFixed(1)} ${z.toFixed(1)}`);
  }
});
test('the map still has the houses that are taken away, and no other stands on the slabs or in the jets', () => {
  const gone = GONE[`${I}_${J}`].map(([seed]) => seed);
  assert.deepEqual(own.filter((h) => gone.includes(h.seed)).map((h) => h.seed).sort(), [...gone].sort());
  for (const h of own) if (!gone.includes(h.seed)) for (const [x, z] of h.rings[0]) assert.ok(h.seed === 5380 || !PAVED.some((p) => inside(p, x, z)), `${h.seed} at ${x} ${z}`); // the church itself
  for (const h of own) if (!gone.includes(h.seed)) for (const [x, z] of h.rings[0]) assert.ok(Math.hypot(x - POOL[0], z - POOL[1]) > JETS.half * 1.5, String(h.seed));
});
test('the lawn before the church turns to slabs, and only its trees among the jets go', () => {
  const p = ([x, z]) => [Math.round((x - ox) * 50), Math.round((z - oz) * 50)], lawn = [[14, 3], [14, 36], [-40, 36], [-40, 3]].map((q) => p(at(...q)));
  const c = { ox, oz, s: { grassP: new Float32Array(lawn.flat()), grassI: new Uint32Array([0, 1, 2, 0, 2, 3]), trees: Int16Array.from([[JETS.w, JETS.n + 1], [-20, 20]].flatMap((q) => [...p(at(...q)), 1, 2])) } };
  const size = (l) => { let s = 0; const P = c.s[l + 'P'], T = c.s[l + 'I'] || []; for (let k = 0; k < T.length; k += 3) { const [a, b, d] = [0, 1, 2].map((e) => [P[T[k + e] * 2] / 50, P[T[k + e] * 2 + 1] / 50]); s += Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2; } return s; };
  const all = size('grass');
  tend(c, I, J);
  assert.equal(c.s.trees.length, 4), assert.deepEqual(c.gone, GONE[`${I}_${J}`]);
  assert.ok(size('stone') > 850 && size('grass') > 600, `${size('stone')} ${size('grass')}`), assert.ok(Math.abs(size('stone') + size('grass') - all) < 3);
});
test('the jets are built once, and are light on weak machines', () => {
  const count = (i, j, fine) => { let n = 0; const { glows } = build({ quad: (...q) => { n++; assert.ok(q.slice(0, 5).flat().every(Number.isFinite)); } }, i, j, () => 1, fine); return [n, glows.length]; };
  assert.deepEqual(count(I - 1, J, true), [0, 0]);
  const [fine, g] = count(I, J, true), [poor] = count(I, J, false);
  assert.ok(g === 7 && fine < 400 && poor < 120, `${fine} ${poor}`);
});
