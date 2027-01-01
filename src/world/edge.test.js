// The streets past the end of the map (tools/edge.mjs, edge.js): they go on from it and never lie on it, their kerbs stand beside the road, the ground stays whole, and a phone is not asked for much.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHUNK, pointInRing, ringArea, X0, Z0 } from '../../tools/geo.mjs';
import { everything } from '../../tools/dividers.mjs';
import { piece } from '../../tools/greens.mjs';
import { inPublic } from '../../tools/whole.mjs';
import { open, Town } from '../../tools/halfup.mjs';
import GROUND from '../cities/athens/ground.js';
import { EMPTY, GRASS, LOTS, ROADS, ROWS } from '../cities/athens/edge-map.js';
import { RIM } from '../cities/athens/rim-map.js';
import { edge } from './edge.js';

const Q = 1 / 50, FLAT = ['ground', 'grass', 'forest', 'site', 'lot', 'walk', 'ped', 'asphalt'], nav = everything(), town = new Town(), { tend } = edge(GROUND.edge);
/** They are drawn as long as what lies round Athens (public/attica) is not there: it has those streets itself. So all of this is about the map without it. */
const before = (k) => town.files.get(k)?.find((f) => !f.includes('/attica/')), OLD = JSON.parse(readFileSync(inPublic('attica/graph.json'), 'utf8')).after[2];
const lines = ROADS.map(([, w, ...s]) => { let x = 0, z = 0; return { w: w / 10, line: Array.from({ length: s.length / 2 }, (_, k) => [(x += s[k * 2]) / 10, (z += s[k * 2 + 1]) / 10]) }; });
const keys = [...new Set(lines.flatMap(({ line }) => line.map(([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`)))].filter((k) => before(k)).sort();
const area = (s) => FLAT.reduce((sum, l) => { const P = s[l + 'P'], I = s[l + 'I'] || []; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; sum += Math.abs((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a])) / 5000; } return sum; }, 0);
/** Some of the pieces, before and after. */
const some = keys.filter((_, k) => k % 5 === 0).map((key) => {
  const [i, j] = key.split('_').map(Number), c = open(before(key)), was = { area: area(c.s), kerb: (c.s.kerb || []).length / 4, asphalt: (c.s.asphaltI || []).length / 3 };
  tend(c, i, j, false);
  return { key, c, was, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK };
});

test('they go on where the streets of the map end, and lie on none of them', () => {
  let on = 0, n = 0;
  for (const { line } of lines) for (let k = 1; k < line.length; k++) {
    const x = (line[k - 1][0] + line[k][0]) / 2, z = (line[k - 1][1] + line[k][1]) / 2, at = nav.nearest(x, z, 20, (e) => e.i < OLD && e.cls < 6 && !e.up && !e.under);
    n++, (on += !!at && at.d < 1.5);
  }
  assert.ok(lines.length > 750 && on < n * 0.03, `${on} of ${n} stretches lie in a street of the map`);
});

test('the ground stays whole, and there is a street with kerbs where there was none', () => {
  let more = 0, kerbs = 0;
  for (const { key, c, was } of some) {
    assert.ok(area(c.s) > was.area * 0.996 - 3 && area(c.s) < was.area * 1.06 + 3, `${key}: ${was.area | 0} m2 became ${area(c.s) | 0}`); // asphalt may lie on asphalt, but nowhere is a hole
    assert.ok((c.s.kerb || []).length % 4 === 0 && (c.s.kerb || []).every((v) => v >= 0 && v <= CHUNK / Q), key);
    assert.ok((c.s.asphaltI || []).length / 3 < was.asphalt + 850 && (c.s.kerb || []).length / 4 < was.kerb + 400, `${key}: ${(c.s.asphaltI || []).length / 3 - was.asphalt} more triangles, ${(c.s.kerb || []).length / 4 - was.kerb} more kerbs`);
    (more += (c.s.asphaltI || []).length / 3 - was.asphalt), (kerbs += (c.s.kerb || []).length / 4 - was.kerb);
  }
  assert.ok(more > some.length * 5 && kerbs > some.length * 5, `${more} and ${kerbs} in ${some.length} pieces`);
});

test('no kerb runs across one of them', () => {
  let wrong = 0, n = 0;
  for (const { c, ox, oz } of some) for (let K = c.s.kerb || [], k = 0; k < K.length; k += 4) {
    const x = ox + ((K[k] + K[k + 2]) / 2) * Q, z = oz + ((K[k + 1] + K[k + 3]) / 2) * Q;
    n++;
    if (lines.some(({ w, line }) => line.some((b, q) => { if (!q) return false; const a = line[q - 1], u = b[0] - a[0], v = b[1] - a[1], t = ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1); return t > 0 && t < 1 && Math.hypot(x - a[0] - u * t, z - a[1] - v * t) < w - 0.6; }))) wrong++;
  }
  assert.ok(n > 1000 && wrong < n * 0.01, `${wrong} of ${n}`);
});

test('they go through no house of the map', () => {
  const wrong = [];
  for (const { key } of some) {
    const [i, j] = key.split('_').map(Number), gone = (GROUND.edge.GONE[key] || []).length, house = piece(i, j, true, false).house;
    let hit = 0;
    for (const h of house) if (lines.some(({ line }) => line.some((b, q) => q && [0.1, 0.3, 0.5, 0.7, 0.9].some((t) => pointInRing(line[q - 1][0] + (b[0] - line[q - 1][0]) * t, line[q - 1][1] + (b[1] - line[q - 1][1]) * t, h))))) hit++;
    if (hit > gone) wrong.push(`${key}: ${hit}`);
  }
  assert.ok(wrong.length <= some.length * 0.04, wrong.join(', '));
});

test('the houses that give way to the stadium are there, and its grounds are large', () => {
  const raw = readFileSync(new URL('../cities/athens/rim.bin', import.meta.url)), B = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  for (const [key, list] of Object.entries(GROUND.edge.GONE)) {
    assert.ok(RIM[key], key);
    const [from, n] = RIM[key], seeds = new Set();
    for (let p = from; p < from + n; p += 7 + B[p + 6] * 3) seeds.add(B[p + 3]);
    for (const [seed] of list) assert.ok(seeds.has(seed), `${key}: ${seed}`);
  }
  assert.ok(EMPTY.length && GRASS.length > 10 && LOTS.length > 10 && ROWS.length > 10);
  for (const s of EMPTY) { let x = 0, z = 0; const ring = Array.from({ length: s.length / 2 }, (_, k) => [(x += s[k * 2]) / 10, (z += s[k * 2 + 1]) / 10]); assert.ok(ring.length > 2 && ringArea(ring) > 500, `${ring[0]}`); }
});
