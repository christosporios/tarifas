// The squares and the sea front of Volos as they are drawn by hand: whether they still fit the map that they are laid over.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is
const [{ CHUNK, X0, Z0 }, { open }, { inPublic }, { everything }, { Site }] = await Promise.all(['geo', 'halfup', 'whole', 'dividers', 'site'].map((f) => import(`../../../tools/${f}.mjs`)));
const squares = await import('./squares.js'), front = await import('./seafront.js'), { edge, pairs, within } = await import('./squares-build.js'), { SQUARES } = await import('./squares-plan.js'), { SEAFRONT, SHORE, TERRACES } = await import('./seafront-plan.js');
const { GROUNDS } = await import('../../../tools/cities/volos-grounds.mjs'), { PAVED } = await import('../../world/slabs.js');
const only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' }, Q = 1 / 50, SITES = [front, squares], all = [...Object.values(SEAFRONT), ...Object.values(SQUARES)];
const PIECES = only.skip ? [] : [...new Set(all.flatMap((s) => pairs(s.own).map(([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`)))].map((k) => k.split('_').map(Number)).filter(([i, j]) => existsSync(inPublic(`map/c/${i}_${j}.bin`)));
const load = ([i, j]) => ({ c: open(inPublic(`map/c/${i}_${j}.bin`)), i, j, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK });
const THINGS = SITES.flatMap((s) => ['BENCHES', 'BINS', 'BOXES', 'LAMPS', 'MASTS', 'PARASOLS', 'TREES'].flatMap((what) => (s[what] || []).map(([x, z]) => [what, x, z])));
/** The triangles of a layer, in metres of the world. */
const faces = ({ c, ox, oz }, l) => { const P = c.s[l + 'P'], I = c.s[l + 'I'] || []; return Array.from({ length: I.length / 3 }, (_, k) => [0, 1, 2].map((e) => [ox + P[I[k * 3 + e] * 2] * Q, oz + P[I[k * 3 + e] * 2 + 1] * Q])); };

test('no street runs through a bed, a bench, a lamp, a tree, a sunshade or a statue', only, () => {
  const nav = everything(), bad = [];
  for (const [i, j] of PIECES) for (const s of SITES) for (const w of s.walls(i, j)) for (const t of [0, 0.25, 0.5, 0.75, 1]) { const x = w[0] + (w[2] - w[0]) * t, z = w[1] + (w[3] - w[1]) * t; if (!nav.offRoad(x, z)) bad.push(`a wall ${x.toFixed(1)} ${z.toFixed(1)}`); }
  for (const [what, x, z] of THINGS) if (!nav.offRoad(x, z)) bad.push(`${what} ${x.toFixed(1)} ${z.toFixed(1)}`);
  for (const [name, ring] of GROUNDS) if (Array.isArray(ring[0])) for (const [x, z] of ring) if (!nav.offRoad(x, z)) bad.push(`${name} ${x.toFixed(1)} ${z.toFixed(1)}`);
  for (const [x, z] of [...TERRACES, ...SHORE]) if (!nav.offRoad(x, z)) bad.push(`people ${x} ${z}`);
  assert.deepEqual([...new Set(bad)], []);
});
test('nothing of the quays stands in the water, nor does anybody', only, () => {
  const bad = [];
  for (const p of PIECES.map(load)) {
    const dry = ['ground', 'ped', 'grass', 'forest', 'sand', 'walk', 'track', ...PAVED].flatMap((l) => faces(p, l));
    const bare = (x, z) => x > p.ox && x < p.ox + CHUNK && z > p.oz && z < p.oz + CHUNK && !dry.some((t) => within(t, x, z));
    for (const [what, x, z] of [...THINGS, ...SHORE.map(([x, z]) => ['somebody', x, z]), ...TERRACES.map(([x, z]) => ['a table', x, z])]) if (bare(x, z)) bad.push(`${what} ${x.toFixed(1)} ${z.toFixed(1)}`);
  }
  assert.deepEqual(bad, []);
});
test('kiosks and bus stops are in nobody’s way', only, () => {
  const bad = [];
  for (const { c, ox, oz } of PIECES.map(load)) for (const [what, list, r] of [['a kiosk', c.kiosks, 2], ['a stop', c.halts, 1.2]]) for (const [a, b] of list || []) {
    const x = ox + a * Q, z = oz + b * Q;
    for (const [n, u, v] of THINGS) if (Math.hypot(u - x, v - z) < r + 0.2) bad.push(`${what} at ${x.toFixed(1)} ${z.toFixed(1)}, ${n} at ${u.toFixed(1)} ${v.toFixed(1)}`);
    for (const s of SITES) for (const { ring } of s.beds || []) if (within(ring, x, z) || edge(ring, x, z) < r) bad.push(`${what} at ${x.toFixed(1)} ${z.toFixed(1)} in a bed`);
  }
  assert.deepEqual(bad, []);
});
test('what is laid faces up, does not weigh much, and no street gets new stones', only, () => {
  for (const p of PIECES.map(load)) {
    const was = ['ped', 'grass', 'earth', ...PAVED].reduce((s, l) => s + (p.c.s[l + 'I']?.length || 0) / 3, 0), before = ['asphalt', 'walk', 'water'].map((l) => p.c.s[l + 'I']?.length || 0);
    for (const s of SITES) s.tend(p.c, p.i, p.j, true);
    assert.deepEqual(['asphalt', 'walk', 'water'].map((l) => p.c.s[l + 'I']?.length || 0), before);
    for (const l of ['ped', 'grass', 'forest', 'ground', ...PAVED]) {
      const under = faces(p, l).reduce((n, [a, b, c]) => n + Math.max(0, (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2, 0); // m² that nobody sees from above; a few splinters turn over when their corners are rounded to 2 cm
      assert.ok(under < 1.5, `${p.i}_${p.j}: ${under.toFixed(1)} m² of ${l} lie upside down`);
    }
    const m = ['ped', 'grass', 'earth', ...PAVED].reduce((s, l) => s + (p.c.s[l + 'I']?.length || 0) / 3, 0);
    if (process.env.SAY) console.log(p.i, p.j, was, m);
    assert.ok(m < 14000, `${p.i}_${p.j}: ${m} triangles of ground, ${was} before`);
    for (const l of ['trees', 'stuff']) for (let k = 0; k < (p.c.s[l]?.length || 0); k += 4) assert.ok(Math.abs(p.c.s[l][k]) <= CHUNK / Q && p.c.s[l][k + 2] === Math.round(p.c.s[l][k + 2]));
  }
});
test('they cost some thousand triangles, and fewer on a weak machine', only, () => {
  const count = (fine) => PIECES.reduce((sum, [i, j]) => { let n = 0; const P = { quad: () => void n++, box: () => void (n += 5) }; for (const s of SITES) s.build(P, i, j, () => 0, fine); if (process.env.SAY) console.log(i, j, fine, n * 2); assert.ok(n * 2 < 18000, `${i}_${j}: ${n * 2}`); return sum + n * 2; }, 0), [full, weak] = [count(true), count(false)];
  assert.ok(weak < full * 0.8, `${weak} of ${full}`);
});
test('every monument is built, stands on the ground and is not too heavy', () => {
  for (const [name, ring, recipe] of GROUNDS) {
    const pts = Array.isArray(ring[0]) ? ring : [[0, 0]], mid = [0, 1].map((k) => Math.round((Math.min(...pts.map((p) => p[k])) + Math.max(...pts.map((p) => p[k]))) / 2)), S = new Site(...mid);
    S.H = () => 0, S.low = 0.14, S.y = 0.14;
    recipe(S, [{ rings: [pts] }]);
    const size = JSON.stringify(S.parts).length;
    if (process.env.SAY) console.log(name, S.parts.length, size >> 10, 'kB');
    assert.ok(S.parts.length > 0 && size < 90000, `${name}: ${S.parts.length} parts, ${size} bytes`);
    assert.ok(!/null|NaN/.test(JSON.stringify(S.parts)), name);
  }
});
