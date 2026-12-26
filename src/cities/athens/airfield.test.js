// The old airport at Ελληνικό: what is laid over the map there still fits the map, leaves no holes and stands in nobody's way.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { streets, write } from '../../../tools/airfield.mjs';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { BOARDS } from './airfield-map.js';
import { boards, draw, tend, walls } from './airfield.js';

const at = (i, j) => new URL(`../../../public/south/c/${i}_${j}.bin`, import.meta.url);
/** A piece of the map as the worker has it before it is changed. */
function piece(i, j) {
  const b = fs.readFileSync(at(i, j)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), n = new DataView(ab).getUint32(0, true), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return { ...head, s };
}
const area = (s, l) => { const P = s[l + 'P'], I = s[l + 'I']; let sum = 0; for (let k = 0; P && k < I.length; k += 3) { const [a, b, d] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; sum += Math.abs((P[b] - P[a]) * (P[d + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[d] - P[a])) / 5000; } return sum; };
const LAYERS = ['asphalt', 'walk', 'ped', 'grass', 'forest', 'pitch', 'water', 'rock', 'ground', 'sand', 'site', 'track', 'tar', 'run'], ALL = [], H = () => 1;
for (let i = 12; i <= 24; i++) for (let j = 57; j <= 73; j++) if (fs.existsSync(at(i, j))) ALL.push([i, j]);
const { tracks, paved } = streets(), steps = [...tracks, ...paved].flatMap((e) => e.pts.slice(1).map((q, k) => [e.pts[k], q, e.hw]));
/** How far from the nearest carriageway or track, less than nothing: on it. */
const kerb = (x, z) => steps.reduce((d, [p, q, hw]) => { const vx = q[0] - p[0], vz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (z - p[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.min(d, Math.hypot(x - p[0] - vx * t, z - p[1] - vz * t) - hw); }, 99);

test('what the page loads is what the tool makes of the map as it is now', () => {
  assert.equal(write().text, fs.readFileSync(new URL('./airfield-map.js', import.meta.url), 'utf8')); // else: node tools/airfield.mjs
});

test('the ground is laid without holes, and only the made-up fields and the tracks change', () => {
  let earth = 0, track = 0;
  for (const [i, j] of ALL) {
    const { s: was } = piece(i, j), c = piece(i, j);
    tend(c, i, j, true);
    const sum = (s) => LAYERS.reduce((t, l) => t + area(s, l), 0);
    assert.ok(Math.abs(sum(was) - sum(c.s)) < 0.0002 * CHUNK * CHUNK + 1, `${i}_${j}: ${sum(was)} m2 were ${sum(c.s)}`);
    for (const l of ['water', 'ped', 'rock', 'sand']) assert.equal(area(c.s, l), area(was, l), l);
    for (const l of LAYERS) if (c.s[l + 'I']) assert.ok(c.s[l + 'I'].every((k) => k * 2 + 1 < c.s[l + 'P'].length));
    assert.equal(c.s.kerb?.length ?? 0, was.kerb?.length ?? 0), assert.ok((c.soft || 0) * 4 <= (c.s.kerb?.length ?? 0));
    (earth += area(c.s, 'site')), (track += area(c.s, 'track'));
  }
  assert.ok(earth > 2e6 && track > 6e4, `${earth | 0} ${track | 0}`);
});

test('no hoarding, wall, hut, heap or tree stands in a street or on a track', () => {
  const bad = [];
  let metres = 0;
  for (const [i, j] of ALL) {
    for (const [a, b, c, d] of walls(i, j)) {
      const l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / 2));
      metres += l;
      for (let k = 0; k <= n; k++) { const x = a + ((c - a) * k) / n, z = b + ((d - b) * k) / n, m = kerb(x, z); if (m < 0.8) bad.push(['wall', x, z, m]); }
    }
    const was = new Set((({ s }) => Array.from({ length: (s.trees?.length ?? 0) / 4 }, (_, k) => s.trees.slice(k * 4, k * 4 + 4).join()))(piece(i, j))), c = piece(i, j);
    tend(c, i, j, true);
    for (let k = 0; k < (c.s.trees?.length ?? 0); k += 4) {
      const t = c.s.trees.slice(k, k + 4);
      assert.ok(t[0] >= 0 && t[0] * 0.02 <= CHUNK && t[1] >= 0 && t[1] * 0.02 <= CHUNK, `${i}_${j} ${t}`);
      if (!was.has(t.join())) { const x = X0 + i * CHUNK + t[0] / 50, z = Z0 + j * CHUNK + t[1] / 50, m = kerb(x, z); if (m < 1) bad.push(['tree', x, z, m]); }
    }
  }
  assert.equal(bad.length, 0, bad.slice(0, 12).map((b) => b.map((v) => v.toFixed?.(1) ?? v).join(' ')).join('\n')), assert.ok(metres > 11000, `${metres | 0} m`);
});

test('everything that is on the lists is in one piece of the map, and is drawn facing outwards', () => {
  let on = 0;
  for (const fine of [true, false]) for (const [i, j] of ALL) {
    let n = 0;
    draw(i, j, H, fine, (a, b, c, d, m, col) => {
      const u = [0, 1, 2].map((k) => c[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - b[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok([...a, ...b, ...c, ...d, ...m, col].every(Number.isFinite) && x[0] * m[0] + x[1] * m[1] + x[2] * m[2] > -1e-6, `inside out: ${i}_${j} ${a} ${m} ${col.toString(16)}`), n++;
    });
    assert.ok(n < (fine ? 2600 : 1600), `${i}_${j}: ${n} faces`);
    if (fine) on += boards(i, j, H).length;
  }
  assert.equal(on, BOARDS.length);
});
