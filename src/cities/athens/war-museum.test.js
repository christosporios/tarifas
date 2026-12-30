import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CENTRE, fromSteps, makeHeight } from '../../../tools/geo.mjs';
import { Nav } from '../../game/nav.js';
import { inside } from '../../world/grounds.js';
import { PLACES } from './doors.js';
import GROUND from './ground.js';
import { LAWNS, TREES, tend } from './war-museum.js';

const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), museum = read('../../../public/map/landmarks.json').find((l) => l.name === 'Πολεμικό Μουσείο'), yard = read('./more.json').find((l) => l.name === 'Αυλή Πολεμικού Μουσείου');
for (const p of yard.parts) p[8].forEach(fromSteps); // as landmarks.js does
const nav = new Nav().read(read('../../../public/map/graph.json'), read('../../../public/map/places.json')), clear = (x, z) => { const h = nav.nearest(x, z, 60, (e) => e.main); return h ? h.d - h.e.hw : 60; };
function piece(i, j) {
  const buf = readFileSync(new URL(`../../../public/map/c/${i}_${j}.bin`, import.meta.url)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
  return { s: Object.fromEntries(Object.entries(head.s).map(([name, [t, off, len]]) => [name, new T[t](ab, 4 + n + off, len)])) };
}
const area = (c, l) => { const P = c.s[l + 'P'], I = c.s[l + 'I']; let sum = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, d] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; sum += Math.abs((P[b] - P[a]) * (P[d + 1] - P[a + 1]) - (P[d] - P[a]) * (P[b + 1] - P[a + 1])) / 5000; } return sum; };

test('the lawns leave streets and pavements as they are, and no tree stands in a street or in an aeroplane', () => {
  assert.ok(GROUND.sites.some((s) => s.tend === tend));
  for (const j of [26, 27]) {
    const was = piece(21, j), now = piece(21, j);
    tend(now, 21, j);
    for (const l of ['asphalt', 'walk']) assert.ok(Math.abs(area(now, l) - area(was, l)) < 0.1, l);
    const more = (l) => area(now, l) - area(was, l);
    assert.ok(more('grass') > 200 && Math.abs(more('grass') + more('ground') + more('ped')) < 3, `${j}: ${more('grass')}`);
  }
  for (const [x, z] of TREES) {
    assert.ok(clear(x, z) > 2 && LAWNS.some((r) => inside(r, x, z)), `${x} ${z}`);
    for (const p of yard.parts) if (p[2] === 9 && p[1] > 60) for (const r of p[8]) for (let k = 0; k < r.length; k += 3) assert.ok(Math.hypot(yard.x + r[k] / 100 - x, yard.z + r[k + 2] / 100 - z) > 0.6, `${x} ${z}`);
  }
});

test('nothing of the museum stands in a street, and a ride there still ends before its door', () => {
  for (const l of [museum, yard]) for (const p of l.parts) for (const r of p[8]) for (let k = 0, n = p[2] === 9 ? 3 : 2; k < r.length; k += n) assert.ok(clear(l.x + r[k] / 100, l.z + r[k + n - 1] / 100) > 1, `${l.name} ${l.x + r[k] / 100} ${l.z + r[k + n - 1] / 100}`);
  const [, , , x, z] = PLACES.find((d) => d[0] === 'στο Πολεμικό Μουσείο');
  assert.ok(clear(x, z) < 1);
  for (const [a, b, c, d] of museum.solid) for (let k = 0; k <= 8; k++) assert.ok(clear(a + ((c - a) * k) / 8, b + ((d - b) * k) / 8) > 1);
});

test('the paving lies above the ground of the map, and the wheels stand on it', () => {
  const buf = readFileSync(new URL('../../../public/map/height.bin', import.meta.url)), H = makeHeight(Float32Array.from(new Int16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)), (v) => v / 10), CENTRE);
  const paving = museum.parts.find((p) => p[2] === 9 && p[8].length > 8), top = museum.y + paving[1] / 100;
  assert.equal(museum.y, yard.y);
  for (const r of paving[8]) for (let k = 0; k < r.length - 6; k += 3) assert.ok(museum.y + r[k + 1] / 100 > H(museum.x + r[k] / 100, museum.z + r[k + 2] / 100) + 0.05);
  assert.ok(top < H(890, -20) + 0.3);
});
