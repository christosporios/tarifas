// The gates of the campuses leave their roads free, and the fences that tools/campus-edge.mjs has found have a look of their own.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { GROUND } from '#ground';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { open, Town } from '../../../tools/halfup.mjs';
import { tend as furnish } from '../../world/islands.js';
import { boards, build, GATES, tend, walls } from './campus-gates.js';
import { LOOKS } from './campus-looks.js';
import { FENCES } from './campus-map.js';

const { edges } = JSON.parse(fs.readFileSync(new URL('../../../public/map/graph.json', import.meta.url), 'utf8'));
const streets = edges.flatMap((e) => Array.from({ length: e[9].length / 2 - 1 }, (_, k) => ({ s: e[9].slice(2 * k, 2 * k + 4).map((v) => v / 10), half: e[5] / 10, cls: e[2] }))).filter(({ s }) => s[0] > 2600 && s[0] < 4400 && s[1] > -900 && s[1] < 1100);
const off = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(a + u * t - x, b + v * t - z); };
const PIECES = GATES.map(({ x, z }) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)]);

test('one can drive through every gate', () => {
  assert.ok(GROUND.sites.some((s) => s.build === build && s.tend === tend));
  for (const [i, j] of PIECES) for (const [a, b, c, d] of walls(i, j)) for (let k = 0; k <= 8; k++) {
    const x = a + ((c - a) * k) / 8, z = b + ((d - b) * k) / 8;
    for (const { s, half } of streets) assert.ok(off(x, z, s) > half + 0.3, `${x.toFixed(1)} ${z.toFixed(1)}: ${off(x, z, s).toFixed(2)} of ${half}`);
  }
});
test('no hedge or lamp of an avenue goes through a gate', () => {
  const town = new Town();
  PIECES.forEach(([i, j], n) => {
    const c = open(town.files.get(`${i}_${j}`)[0]), { x, z } = GATES[n], had = new Set(), far = ([a, b]) => Math.hypot(c.ox + a - x, c.oz + b - z), lamps = () => Array.from({ length: (c.s.lamps || []).length / 4 }, (_, k) => [c.s.lamps[k * 4] / 50, c.s.lamps[k * 4 + 1] / 50]);
    (c.ox = X0 + i * CHUNK), (c.oz = Z0 + j * CHUNK), lamps().forEach((l) => had.add(String(l)));
    furnish(c, i, j);
    for (const what of [...c.hedges.flat(), ...lamps().filter((l) => !had.has(String(l)))]) assert.ok(far(what) > 10, `${GATES[n].kind}: ${far(what)}`);
  });
});
test('nothing lower than a van reaches over a road: leaves, barriers and lodges as they are built', () => {
  const LOW = 3.5, near = [];
  for (const [i, j] of new Set(PIECES.map(String)).values().map((k) => k.split(',').map(Number))) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, main = streets.filter(({ s, cls }) => cls < 6 && s[0] > ox - 300 && s[0] < ox + 550 && s[1] > oz - 300 && s[1] < oz + 550);
    build({ quad: (...q) => {
      for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) {
        const [x, y, z] = [0, 1, 2].map((k) => ((q[0][k] * (4 - a) + q[1][k] * a) * (4 - b) + (q[3][k] * (4 - a) + q[2][k] * a) * b) / 16);
        if (y > LOW) continue;
        const free = Math.min(...main.map(({ s, half }) => off(x + ox, z + oz, s) - half));
        if (free < 0.4) { const g = GATES.map((G) => [Math.hypot(x + ox - G.x, z + oz - G.z), G]).sort((k, l) => k[0] - l[0])[0][1], dx = x + ox - g.x, dz = z + oz - g.z; near.push(`${g.kind} u ${(Math.cos(g.h) * dx + Math.sin(g.h) * dz).toFixed(1)} v ${(Math.cos(g.h) * dz - Math.sin(g.h) * dx).toFixed(1)} up ${y.toFixed(1)}: ${free.toFixed(2)}`); }
      }
    } }, i, j, () => 0, true);
  }
  assert.deepEqual([...new Set(near)], []);
});
test('they are built of finite faces, less of them for weak machines', () => {
  let full = 0, less = 0;
  for (const [i, j] of PIECES) for (const fine of [true, false]) {
    let n = 0;
    const { glows } = build({ quad: (a, b, c, d, N) => { assert.ok([a, b, c, d, N].flat().every(Number.isFinite)); n++; } }, i, j, () => 0, fine);
    assert.ok(n > 20 && n < 900 && glows.flat().every(Number.isFinite), `${i}_${j}: ${n}`);
    fine ? (full += n) : (less += n);
  }
  assert.ok(less < full);
  assert.equal(PIECES.flatMap(([i, j]) => boards(i, j, () => 0)).length, 5);
});
test('every fence of the campuses looks as somebody has seen it', () => {
  for (const [, seed] of FENCES) assert.ok(LOOKS[seed], `${seed}`);
});
