// The famous buildings that came to Thessaloniki after its map was made: what src/world/more.test.js asks of those of Athens.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { FAR, GONE } from './gone.js';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ MORE }, { build, houses, outlines }, { fromSteps, makeHeight }, { inPublic }, { everything }, { readHeights }] = await Promise.all(['cities/thessaloniki-more', 'more', 'geo', 'whole', 'dividers', 'gentle'].map((f) => import(`../../../tools/${f}.mjs`)));
const only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' }, SKIN = 9, list = JSON.parse(readFileSync(new URL('./more.json', import.meta.url), 'utf8'));
for (const l of list) for (const p of l.parts) p[8].forEach(fromSteps); // as landmarks.js does

test('what the page loads is what the recipes make of the map as it is now', only, () => {
  const now = build(inPublic('map'), MORE, []);
  assert.deepEqual(JSON.parse(JSON.stringify(now.list)), list, 'node tools/cities/thessaloniki-more.mjs');
  assert.deepEqual(now.gone, GONE), assert.deepEqual(now.skyline, FAR);
});
test('every house that makes room is in its piece once', only, () => {
  assert.equal(Object.values(GONE).flat().length, MORE.flatMap((m) => m[2]).length);
  for (const [piece, gone] of Object.entries(GONE)) {
    const all = [...houses(inPublic(`map/c/${piece}.bin`), ...piece.split('_').map(Number))];
    for (const [seed, high] of gone) assert.equal(all.filter((h) => h.seed === seed).length, 1, `${piece} ${seed}`), assert.ok(high >= 1 && high < 130);
  }
});
test('none is there twice, and none costs more than the dearest that the map itself has', only, () => {
  const old = JSON.parse(readFileSync(inPublic('map/landmarks.json'), 'utf8'));
  for (const l of list) {
    assert.deepEqual(old.filter((o) => o.name === l.name || Math.hypot(o.x - l.x, o.z - l.z) < 12).map((o) => o.name), [], l.name);
    // about: three triangles for each corner of a prism, two for each of a skin
    const cost = l.parts.reduce((n, [, , shape, , , , , , rings]) => n + rings.reduce((s, r) => s + (shape === SKIN ? (r.length / 3) * 2 : (r.length / 2) * 3), 0), 0);
    assert.ok(cost < 6000, `${l.name}: ${cost} triangles`);
  }
});
test('nothing of them stands in a street, and what a cab can hit stops it', only, () => {
  const H = makeHeight(readHeights(inPublic('map/height.bin'))), nav = everything(), found = new Set();
  const inside = (p, r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
  const beside = ([x, z], a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
  for (const l of list) {
    const own = outlines(inPublic('map'), ...MORE.find((m) => m[0] === l.name).slice(1, 3)).map((h) => h.rings[0]), walls = [...own.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]])), ...(l.solid || []).map(([a, b, c, d]) => [[a, b], [c, d]])];
    const street = (p, room, what) => { const hit = nav.nearest(...p, 12, (e) => e.cls < 6 && !e.up); if (hit && hit.d < hit.e.hw + room) found.add(`${l.name} ${what}: ${nav.names[hit.e.name][0]} ${p.map(Math.round)}`); };
    for (const w of l.solid || []) for (let k = 0; k <= 8; k++) street([w[0] + ((w[2] - w[0]) * k) / 8, w[1] + ((w[3] - w[1]) * k) / 8], 0.5, 'wall');
    for (const [low, high, shape, , , , , , rings] of l.parts) {
      const n = shape === SKIN ? 3 : 2;
      for (const r of rings) for (let k = 0; k < r.length; k += n) {
        // whatever is more than a kerb over the ground and lower than a roof that one drives under
        const p = [l.x + r[k] / 100, l.z + r[k + n - 1] / 100], g = (H(...p) - l.y) * 100, [y0, y1] = shape === SKIN ? [r[k + 1], r[k + 1] + 31] : [low, high];
        if (y0 - g > 360 || y1 - g < 30) continue;
        const off = own.some((o) => inside(p, o)) ? 0 : Math.min(...walls.map(([a, b]) => beside(p, a, b)));
        if (off > 0.4) street(p, 0, 'part'); // the walls themselves the map has put where they are
        if (shape !== SKIN && y0 - g < 150 && off > 1.3) found.add(`${l.name}: open ${p.map((v) => v.toFixed(1))}`);
      }
    }
  }
  assert.deepEqual([...found], []);
});
