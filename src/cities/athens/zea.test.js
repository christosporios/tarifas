// The quay of Πασαλιμάνι belongs to those who walk: nothing drives or parks there, no asphalt is left, and a cab cannot get in.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { piece as ground } from '../../../tools/greens.mjs';
import { open, whole } from '../../../tools/halfup.mjs';
import { quay } from '../../../tools/promenade.mjs';
import { inPublic } from '../../../tools/whole.mjs';
import { BOLLARDS, build, MOUTH, onWalk, STONES, tend, WALK, walls, WIDE } from './zea.js';

const nav = whole(), roads = quay(nav), PIECES = [[-14, 43], [-14, 44], [-13, 43], [-13, 44], [-12, 43], [-12, 44]].filter(([i, j]) => fs.existsSync(inPublic(`south/c/${i}_${j}.bin`)));
const away = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
const laid = ([i, j]) => { const c = { ...open(inPublic(`south/c/${i}_${j}.bin`)), ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK }; tend(c, i, j); return c; };
const points = function* ([a, b, c, d], step = 0.5) { const n = Math.ceil(Math.hypot(c - a, d - b) / step); for (let k = 0; k <= n; k++) yield [a + ((c - a) * k) / n, b + ((d - b) * k) / n]; };

test('on the map it is there for people only, and the street before it is as it was: node tools/promenade.mjs', () => {
  assert.ok(roads.length === 4 && roads.reduce((n, e) => n + e.len, 0) > 1100);
  for (const e of roads) assert.ok(!e.main && e.bare && !e.kerbside && !e.kerbleft && e.hw < 0.5, `street ${e.i}`);
  assert.ok(roads.filter((e) => e.len > 20).every((e) => e.sides[0] && e.sides[1]), 'nobody walks there');
  for (const e of roads) for (const [x, z] of e.pts) if (Math.hypot(x - WALK[0], z - WALK[1]) > 8) assert.ok(onWalk(x, z), `${x} ${z}`);
  assert.equal(nav.offRoad(-7812, 4300), true), assert.equal(onWalk(-7612, 4448), false);
  for (const e of nav.edges) if (e && !roads.includes(e) && e.pts.some(([x, z]) => x > -7900 && x < -7300 && z > 4000 && z < 4500)) for (let s = 0; s < e.len; s += 2) { const [x, z] = nav.at(e, s); assert.ok(!onWalk(x, z), `street ${e.i} at ${x.toFixed()} ${z.toFixed()}`); }
});
test('no asphalt, kerb, line or parked car is left on it, and nothing stands in the wall', () => {
  let paved = 0, kerbs = 0;
  for (const p of PIECES) {
    const { s, ox, oz } = laid(p), was = open(inPublic(`south/c/${p[0]}_${p[1]}.bin`)).s, P = s.asphaltP, I = s.asphaltI, size = (A, B) => { let n = 0; for (let k = 0; B && k < B.length; k += 3) { const [a, b, c] = [0, 1, 2].map((e) => B[k + e] * 2); n += Math.abs((A[b] - A[a]) * (A[c + 1] - A[a + 1]) - (A[b + 1] - A[a + 1]) * (A[c] - A[a])) / 5000; } return n; };
    for (let k = 0; k < I.length; k += 3) { const [x, z] = [0, 1].map((e) => (P[I[k] * 2 + e] + P[I[k + 1] * 2 + e] + P[I[k + 2] * 2 + e]) / 150); if (size(P, I.slice(k, k + 3)) > 0.5) assert.ok(!onWalk(ox + x, oz + z), `asphalt at ${(ox + x).toFixed(1)} ${(oz + z).toFixed(1)}`); }
    const gone = size(was.asphaltP, was.asphaltI) - size(P, I), come = size(s.pedP, s.pedI) - size(was.pedP, was.pedI);
    assert.ok(Math.abs(gone - come) < 3, `${p}: ${gone} m2 of asphalt went, ${come} m2 of paving came`), (paved += come);
    for (let k = 0; k < s.cars.length; k += 4) assert.ok(!onWalk(ox + s.cars[k] / 50, oz + s.cars[k + 1] / 50));
    for (let k = 0; k < s.kerb.length; k += 4) onWalk(ox + (s.kerb[k] + s.kerb[k + 2]) / 100, oz + (s.kerb[k + 1] + s.kerb[k + 3]) / 100) && kerbs++;
    for (const l of ['trees', 'stuff']) for (let k = 0; k < s[l].length; k += 4) assert.ok(STONES.every((q) => away(ox + s[l][k] / 50, oz + s[l][k + 1] / 50, q) > 0.5), l);
  }
  assert.ok(paved > 8000 && kerbs < 2, `${paved} m2, ${kerbs} kerbs`);
});
test('no cab gets in: bollards at the mouth, a wall with openings for people only, and neither stands in a street', () => {
  for (let k = 1; k < BOLLARDS.length; k++) assert.ok(Math.hypot(BOLLARDS[k][0] - BOLLARDS[k - 1][0], BOLLARDS[k][1] - BOLLARDS[k - 1][1]) < 1.6);
  assert.ok(Math.hypot(STONES[0][0] - MOUTH[2], STONES[0][1] - MOUTH[3]) < 0.01);
  let first = 1; // the second wall begins behind the houses
  while (Math.hypot(STONES[first][0] - STONES[first - 1][2], STONES[first][1] - STONES[first - 1][3]) < 1.5) first++;
  for (let k = first + 1; k < STONES.length; k++) assert.ok(Math.hypot(STONES[k][0] - STONES[k - 1][2], STONES[k][1] - STONES[k - 1][3]) < 1.5, `a gap at ${STONES[k].slice(0, 2)}`);
  for (const s of STONES) for (const [x, z] of points(s)) { const hit = nav.nearest(x, z, 20, (e) => !roads.includes(e)); assert.ok(!hit || hit.d > hit.e.hw + 1, `in street ${hit?.e.i} at ${x.toFixed(1)} ${z.toFixed(1)}`); for (let k = 2; k < WALK.length; k += 2) assert.ok(away(x, z, WALK.slice(k - 2, k + 2)) > 4.5, `the wall is in the way of people at ${x.toFixed(1)} ${z.toFixed(1)}`); }
  // between the two the houses stand wall to wall, or nearly
  const house = PIECES.flatMap((p) => ground(...p)?.house || []), walled = (x, z) => house.some((r) => r.some((a, k) => away(x, z, [...a, ...r[(k + 1) % r.length]]) < 0.9));
  for (const [x, z] of [STONES[first - 1].slice(2), STONES[first].slice(0, 2)]) assert.ok(walled(x, z), `the wall ends at ${x} ${z}, and no house begins there`);
});
test('each piece builds its own part', () => {
  const boxes = [], P = { box: (c) => boxes.push(c), quad() {} };
  let stop = 0;
  for (const p of PIECES) build(P, ...p, () => 1, true), (stop += walls(...p).length);
  assert.ok(boxes.length > 2000 && boxes.flat().every(Number.isFinite) && stop === STONES.length + 2 * BOLLARDS.length);
  assert.deepEqual(walls(0, 0), []), assert.ok(WIDE < 7);
});
