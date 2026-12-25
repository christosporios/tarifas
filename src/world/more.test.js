import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, houses, MORE, number, outlines, TWICE } from '../../tools/more.mjs';
import { FAR, GONE } from './gone.js';
import { KNOWN, LOW } from './known.js';
import { fromSteps } from '../../tools/geo.mjs';
import { Nav } from '../game/nav.js';

const map = fileURLToPath(new URL('../../public/map', import.meta.url)), list = JSON.parse(fs.readFileSync(new URL('./more.json', import.meta.url), 'utf8'));
for (const l of list) for (const p of l.parts) p[8].forEach(fromSteps); // as landmarks.js does

test('what the page loads is what the recipes make of the map as it is now', () => {
  const now = build(map);
  assert.deepEqual(JSON.parse(JSON.stringify(now.list)), list); // else: node tools/more.mjs
  assert.deepEqual(now.gone, GONE);
  assert.deepEqual(now.skyline, FAR);
});

test('every house that makes room is in its piece once, and nobody else has its number there', () => {
  assert.equal(Object.values(GONE).flat().length, MORE.flatMap((m) => m[2]).length + TWICE.length);
  for (const [piece, gone] of Object.entries(GONE)) {
    const [i, j] = piece.split('_').map(Number), all = [...houses(`${map}/c/${piece}.bin`, i, j)];
    for (const [seed, high] of gone) {
      assert.equal(all.filter((h) => h.seed === seed).length, 1, `${piece} ${seed}`);
      assert.ok(high >= 1 && high < 60);
    }
  }
});

test('no famous building is there twice, and none has a part that floats, is hollow or stands in the road unseen', () => {
  const old = JSON.parse(fs.readFileSync(`${map}/landmarks.json`, 'utf8'));
  for (const l of list) {
    // one of the map's own is only left out for one of the same name
    assert.ok(!old.some((o) => o.name !== l.name && Math.hypot(o.x - l.x, o.z - l.z) < 12), l.name);
    for (const [y0, y1, , rise, , , , , rings] of l.parts) {
      assert.ok(y1 > y0 && rise <= y1 - y0 + 1, `${l.name} ${y0} ${y1} ${rise}`);
      for (const r of rings) assert.ok(r.length >= 6 && r.every(Number.isFinite), l.name);
    }
    // whatever is low enough for a car to hit stands inside the walls that stop it, or close to them
    const own = outlines(map, ...MORE.find((m) => m[0] === l.name).slice(1, 3)).map((h) => h.rings[0]), blocks = l.solid || [];
    const near = (p) => Math.min(...own.flatMap((r) => r.map((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); })));
    const inside = (p, r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
    for (const [y0, y1, , , , , , , rings] of l.parts) if (y0 < 200 && y1 > 60) for (let k = 0; k < rings[0].length; k += 2) {
      const p = [l.x + rings[0][k] / 100, l.z + rings[0][k + 1] / 100];
      if (own.some((r) => inside(p, r)) || near(p) < 1.3) continue;
      const box = blocks.length ? [Math.min(...blocks.flatMap((w) => [w[0], w[2]])), Math.max(...blocks.flatMap((w) => [w[0], w[2]])), Math.min(...blocks.flatMap((w) => [w[1], w[3]])), Math.max(...blocks.flatMap((w) => [w[1], w[3]]))] : null;
      assert.ok(box && p[0] > box[0] - 1.2 && p[0] < box[1] + 1.2 && p[1] > box[2] - 1.2 && p[1] < box[3] + 1.2, `${l.name}: ${p.map((v) => v.toFixed(1))} at ${y0}..${y1}, ${near(p).toFixed(1)} m out`);
    }
  }
});

test('the numbers are those the map gives', () => assert.equal(number('w729674900'), 27180));

test('no wall that came with a famous building stands where a car could drive before', () => {
  const nav = new Nav().read(JSON.parse(fs.readFileSync(`${map}/graph.json`, 'utf8')), JSON.parse(fs.readFileSync(`${map}/places.json`, 'utf8')));
  for (const l of list) for (const [a, b, c, d] of l.solid || []) for (let k = 0; k <= 8; k++) {
    const x = a + ((c - a) * k) / 8, z = b + ((d - b) * k) / 8;
    for (const e of nav.edges) for (let i = 1; i < e.pts.length; i++) {
      const [p, q] = [e.pts[i - 1], e.pts[i]], vx = q[0] - p[0], vz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (z - p[1]) * vz) / (vx * vx + vz * vz || 1)));
      assert.ok(Math.hypot(x - p[0] - vx * t, z - p[1] - vz * t) > e.hw + 0.5, `${l.name} ${x} ${z}`);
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
