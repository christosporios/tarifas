import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, houses, MORE, number, outlines, parts, SOUTHERN, TWICE } from '../../tools/more.mjs';
import { DYTIKA as WESTERN } from '../../tools/egaleo.mjs';
import { ROUND } from '../../tools/attica-more.mjs';
import { FAR, FAR_ATTICA, FAR_DYTIKA, FAR_SOUTH, GONE } from '../cities/athens/gone.js';
import { KNOWN, LOW } from '../cities/athens/known.js';
import { DYTIKA, fromSteps, SOUTH } from '../../tools/geo.mjs';
import { both } from '../game/sheets.js';
import { Nav } from '../game/nav.js';

const SKIN = 9, at = (f) => fileURLToPath(new URL(f, import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const map = at('../../public/map'), south = at('../../public/south'), west = at('../../public/dytika'), attica = at('../../public/attica'), list = read('../cities/athens/more.json'), seaside = read('../cities/athens/more-south.json'), suburbs = read('../cities/athens/more-dytika.json'), around = read('../cities/athens/more-attica.json');
for (const l of [...list, ...seaside, ...suburbs, ...around]) for (const p of l.parts) p[8].forEach(fromSteps); // as landmarks.js does

test('what the page loads is what the recipes make of the map as it is now', () => {
  const now = build(map), there = build(south, SOUTHERN, [], SOUTH), beyond = build(west, WESTERN, [], DYTIKA), all = parts(attica);
  assert.deepEqual(JSON.parse(JSON.stringify(now.list)), list); // else: node tools/more.mjs
  assert.deepEqual(JSON.parse(JSON.stringify(there.list)), seaside);
  assert.deepEqual(JSON.parse(JSON.stringify(beyond.list)), suburbs);
  assert.deepEqual(JSON.parse(JSON.stringify(all.list)), around);
  assert.deepEqual({ ...now.gone, ...there.gone, ...beyond.gone, ...all.gone }, GONE);
  assert.deepEqual(now.skyline, FAR), assert.deepEqual(there.skyline, FAR_SOUTH), assert.deepEqual(beyond.skyline, FAR_DYTIKA), assert.deepEqual(all.skylines, FAR_ATTICA);
});

test('every house that makes room is in its piece once, and nobody else has its number there', () => {
  assert.equal(Object.values(GONE).flat().length, [...MORE, ...SOUTHERN, ...WESTERN, ...ROUND].flatMap((m) => m[2]).length + TWICE.length);
  for (const [piece, gone] of Object.entries(GONE)) {
    const [i, j] = piece.split('_').map(Number), file = [attica, west, south, map].map((m) => `${m}/c/${piece}.bin`).find((f) => fs.existsSync(f)), all = [...houses(file, i, j)];
    for (const [seed, high] of gone) {
      assert.equal(all.filter((h) => h.seed === seed).length, 1, `${piece} ${seed}`);
      assert.ok(high >= 1 && high < 130);
    }
  }
});

test('no famous building is there twice, and none has a part that floats, is hollow or stands in the road unseen', () => {
  for (const [some, more, sheet] of [[list, MORE, map], [seaside, SOUTHERN, south], [suburbs, WESTERN, west], [around, ROUND, attica]]) for (const l of some) {
    const old = JSON.parse(fs.readFileSync(`${sheet}/landmarks.json`, 'utf8'));
    // one of the map's own is only left out for one of the same name
    assert.ok(!old.some((o) => o.name !== l.name && Math.hypot(o.x - l.x, o.z - l.z) < 12), l.name);
    for (const [y0, y1, shape, rise, , , , , rings] of l.parts) {
      if (shape === SKIN) { for (const r of rings) assert.ok(r.length >= 9 && r.length % 3 === 0 && r.length === rings[0].length && r.every(Number.isFinite), l.name); continue; } // x, y, z of each point

      assert.ok(y1 > y0 && rise <= y1 - y0 + 1, `${l.name} ${y0} ${y1} ${rise}`);
      for (const r of rings) assert.ok(r.length >= 6 && r.every(Number.isFinite), l.name);
    }
    // whatever is low enough for a car to hit stands inside the walls that stop it, or close to them
    const own = outlines(sheet, ...more.find((m) => m[0] === l.name).slice(1, 3)).map((h) => h.rings[0]), blocks = l.solid || [];
    if (!own.length) continue; // the name on the ship: she lies in the water, behind the edge of the quay
    const near = (p) => Math.min(...own.flatMap((r) => r.map((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); })));
    const inside = (p, r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
    for (const [y0, y1, shape, , , , , , rings] of l.parts) if (shape !== SKIN && y0 < 200 && y1 > 60) for (let k = 0; k < rings[0].length; k += 2) {
      const p = [l.x + rings[0][k] / 100, l.z + rings[0][k + 1] / 100];
      if (own.some((r) => inside(p, r)) || near(p) < 1.3) continue;
      const box = blocks.length ? [Math.min(...blocks.flatMap((w) => [w[0], w[2]])), Math.max(...blocks.flatMap((w) => [w[0], w[2]])), Math.min(...blocks.flatMap((w) => [w[1], w[3]])), Math.max(...blocks.flatMap((w) => [w[1], w[3]]))] : null;
      assert.ok(box && p[0] > box[0] - 1.2 && p[0] < box[1] + 1.2 && p[1] > box[2] - 1.2 && p[1] < box[3] + 1.2, `${l.name}: ${p.map((v) => v.toFixed(1))} at ${y0}..${y1}, ${near(p).toFixed(1)} m out`);
    }
  }
});

test('the numbers are those the map gives', () => assert.equal(number('w729674900'), 27180));

test('no wall that came with a famous building stands where a car could drive before', () => {
  const sheet = (m) => ({ graph: read(`../../public/${m}/graph.json`), places: read(`../../public/${m}/places.json`), stops: read(`../../public/${m}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
  for (const l of [...list, ...seaside]) {
    if (!l.solid) continue;
    const xs = l.solid.flatMap((w) => [w[0], w[2]]), zs = l.solid.flatMap((w) => [w[1], w[3]]), box = [Math.min(...xs) - 30, Math.max(...xs) + 30, Math.min(...zs) - 30, Math.max(...zs) + 30];
    const steps = nav.edges.flatMap((e) => e.pts.slice(1).map((q, i) => [e.pts[i], q, e.hw])).filter(([p, q]) => Math.max(p[0], q[0]) > box[0] && Math.min(p[0], q[0]) < box[1] && Math.max(p[1], q[1]) > box[2] && Math.min(p[1], q[1]) < box[3]);
    for (const [a, b, c, d] of l.solid) for (let k = 0; k <= 8; k++) {
      const x = a + ((c - a) * k) / 8, z = b + ((d - b) * k) / 8;
      for (const [p, q, hw] of steps) {
        const vx = q[0] - p[0], vz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (z - p[1]) * vz) / (vx * vx + vz * vz || 1)));
        assert.ok(Math.hypot(x - p[0] - vx * t, z - p[1] - vz * t) > hw + 0.5, `${l.name} ${x} ${z}`);
      }
    }
  }
});

test('what the tags say is said of one house only, and never makes a house taller', () => {
  for (const [piece, list] of Object.entries(KNOWN)) {
    const [i, j] = piece.split('_').map(Number), all = [...houses(`${map}/c/${piece}.bin`, i, j)];
    for (const [seed, sort, high] of list) {
      const h = all.filter((b) => b.seed === seed);
      assert.equal(h.length, 1, `${piece} ${seed}`);
      assert.ok([0, 1, 2, 3, 5, 7].includes(sort) && (!high || (high >= 3 && high < h[0].height)), `${piece} ${seed}`);
    }
  }
  const boxes = fs.statSync(`${map}/far.bin`).size / 16, at = LOW.filter((_, k) => k % 2 === 0).reduce((a, d) => [...a, (a.at(-1) ?? 0) + d], []);
  assert.ok(at.every((k, i) => k < boxes && (!i || k > at[i - 1])));
});
