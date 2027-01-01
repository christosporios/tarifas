// Πλατεία Αριστοτέλους on the map that it is laid over: the field in its middle stays bare, and nothing stands in anything else.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const { inPublic } = await import('../../../tools/whole.mjs'), only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' };
const { open } = await import('../../../tools/halfup.mjs'), { BENCHES, FIELD, GROWN, LAWNS, MASTS, SQUARE, STREET, TABLES } = await import('./square.js'), { default: centre, LAMPS, crowd } = await import('./centre.js');
const { default: CITY } = await import('./city.js'), { default: LIFE } = await import('./life.js'), hyp = Math.hypot;
const pieces = () => [20, 21].flatMap((i) => [25, 26, 27].map((j) => { const c = { ...open(inPublic(`map/c/${i}_${j}.bin`)), ox: CITY.x0 + i * 250, oz: CITY.z0 + j * 250 }; centre.tend(c); return c; }));
/** What lies at a place. */
const lies = (all, [x, z]) => {
  const c = all.find((c) => x >= c.ox && x < c.ox + 250 && z >= c.oz && z < c.oz + 250), u = (x - c.ox) * 50, v = (z - c.oz) * 50;
  return ['asphalt', 'walk', 'ped', 'grass', 'forest', 'ground'].filter((l) => {
    const P = c.s[l + 'P'], I = c.s[l + 'I'] || [];
    for (let k = 0; k < I.length; k += 3) { const s = [0, 1, 2].map((e) => { const a = I[k + e] * 2, b = I[k + ((e + 1) % 3)] * 2; return (P[b] - P[a]) * (v - P[a + 1]) - (P[b + 1] - P[a + 1]) * (u - P[a]); }); if (s.every((q) => q > 0) || s.every((q) => q < 0)) return true; }
    return false;
  });
};

test('no grass grows on the field in the middle, and the beds and lawns have theirs', only, () => {
  const all = pieces(), hard = (at) => { const l = lies(all, at); assert.ok(l.length && l.every((k) => k === 'ground' || k === 'ped'), `${at.map(Math.round)}: ${l}`); };
  for (let u = FIELD[0] + 0.7; u < FIELD[1]; u += 4.3) for (const c of [-14.3, -8.1, 0.3, 7.7, 14.2]) hard(SQUARE.at(u, c));
  for (const u of [-43.3, 41.3]) hard(SQUARE.at(u, 0.3)); // it opens towards the sea and towards the street
  for (const [u, c] of [[-20, -23], [20, -23], [41, -14], [41, 14], [20, 23], [-20, 23], [-43, -16], [-43, 16], [0, 27], [0, -27]]) assert.deepEqual(lies(all, SQUARE.at(u + 0.13, c + 0.17)), ['grass'], `bed at ${u} ${c}`);
  for (const [a, b, m] of LAWNS) for (const t of [0.07, 0.52, 0.93]) assert.deepEqual(lies(all, STREET.at(a + (b - a) * t, m + 0.3)), ['grass'], `lawn from ${a}`);
});
test('no piece of ground ends halfway along the edge of another, or the sky would shine through', only, () => {
  const kerbs = [20, 21].flatMap((i) => [25, 26, 27].flatMap((j) => centre.walls(i, j))), beside = (x, z) => kerbs.some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return hyp(ax + dx * t - x, az + dz * t - z) < 0.3; }); // their stone covers it
  for (const c of pieces()) {
    const edges = new Map();
    for (const l of ['asphalt', 'walk', 'ped', 'grass', 'forest', 'ground']) for (let P = c.s[l + 'P'], I = c.s[l + 'I'] || [], k = 0; k < I.length; k += 3) for (let e = 0; e < 3; e++) {
      const id = [I[k + e], I[k + ((e + 1) % 3)]].map((i) => P[i * 2] + ',' + P[i * 2 + 1]).sort().join('|');
      edges.set(id, (edges.get(id) || 0) + 1);
    }
    const open = [...edges].filter(([id, n]) => {
      const [a, b] = id.split('|').map((v) => v.split(',').map(Number)), at = [c.ox + (a[0] + b[0]) / 100, c.oz + (a[1] + b[1]) / 100], [u, w] = SQUARE.to(...at);
      return n === 1 && hyp(a[0] - b[0], a[1] - b[1]) > 75 && !beside(...at) && u > -36 && u < 36 && Math.abs(w) < 30 && ![0, 1].some((q) => a[q] === b[q] && a[q] % 12500 === 0);
    });
    assert.equal(open.length, 0, open.slice(0, 5).map(([id]) => id).join('  '));
  }
});
test('trees, benches, floodlights, lamps, the Christmas tree and its figures keep out of the roads and out of each other', only, async () => {
  const nav = (await import('../../../tools/dividers.mjs')).everything(), { trees, nutcrackers } = LIFE.xmas;
  const things = [...GROWN.map(([x, z]) => ['tree', x, z, 0.3]), ...BENCHES.map(([x, z]) => ['bench', x, z, 0.9]), ...MASTS.map(([x, z]) => ['mast', x, z, 0.2]), ...LAMPS.map(([x, z]) => ['lamp', x, z, 0.3]), ['fir', ...trees[0].slice(0, 2), 2.5], ...nutcrackers.map(([x, z]) => ['figure', x, z, 0.8]), ['statue', 32, 29, 1]];
  things.forEach(([what, x, z, r], k) => {
    assert.ok(nav.offRoad(x, z), `${what} at ${x.toFixed(1)} ${z.toFixed(1)}`);
    for (const [other, X, Z, R] of things.slice(k + 1)) if (what !== 'lamp' || other !== 'lamp') assert.ok(hyp(x - X, z - Z) > r + R, `${what} and ${other} at ${x.toFixed(1)} ${z.toFixed(1)}`);
  });
});
test('the cafés keep to their fronts, and none looks for a place on the square by itself', only, async () => {
  const nav = (await import('../../../tools/dividers.mjs')).everything();
  for (const [x, z] of TABLES) assert.ok(nav.offRoad(x, z), `tables at ${x.toFixed(1)} ${z.toFixed(1)}`);
  assert.deepEqual(LIFE.cafes.filter(([x, z]) => hyp(x - SQUARE.x, z - SQUARE.z) < 95), []);
});
test('whoever sits on the square sits on a bench and looks over the field', () => {
  const sitting = crowd.list.filter((p) => p.includes('sit'));
  assert.ok(sitting.length > 8);
  for (const [, x, z, h] of sitting) {
    const [, c] = SQUARE.to(x, z);
    assert.ok(BENCHES.some(([X, Z]) => hyp(x - X, z - Z) < 0.6));
    assert.ok(Math.abs(SQUARE.to(x + Math.cos(h) * 3, z + Math.sin(h) * 3)[1]) < Math.abs(c) - 2.9);
  }
});
test('the marble of Syntagma stays in Athens', async () => {
  assert.equal((await import('./look.js')).default.marble, false);
  assert.equal((await import('../athens/look.js')).default.marble, undefined);
});
