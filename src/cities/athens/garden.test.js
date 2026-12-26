import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { DOORS } from '../../game/doors.js';
import { Nav } from '../../game/nav.js';
import { PALMS, STAFF } from '../../street/drill.js';
import { BOXES, build, LANTERNS, tend, walls } from './garden.js';
import { groundPictures, layer } from '../../world/grounds.js';
import { housePictures } from '../../world/pictures.js';
import { foot, statue, STATUES } from './statues.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../../public/map/${f}.json`, import.meta.url), 'utf8')), nav = new Nav().read(read('graph'), read('places'));
const pieces = [...[17, 18, 19, 20].flatMap((i) => [26, 27, 28, 29].map((j) => [i, j])), ...[21, 22].flatMap((i) => [24, 25].map((j) => [i, j]))];
const LAYERS = ['asphalt', 'walk', 'ped', 'grass', 'forest', 'pitch', 'water', 'rock', 'ground'];
/** A piece of the map as the worker has it before it is changed. */
function piece(i, j) {
  const buf = readFileSync(new URL(`../../../public/map/c/${i}_${j}.bin`, import.meta.url)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return { ...head, s, shops: head.shops || [] };
}
const area = (c, l) => { const P = c.s[l + 'P'], I = c.s[l + 'I']; let sum = 0; if (P) for (let k = 0; k < I.length; k += 3) { const [a, b, d] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; sum += Math.abs((P[b] - P[a]) * (P[d + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[d] - P[a])) / 5000; } return sum; };
/** How far a place is from the nearest carriageway that cabs use; less than nothing: on it. The drives behind the gates do not count. */
const kerb = (x, z) => { const h = nav.nearest(x, z, 40, (e) => e.main && e.cls < 6); return h ? h.d - h.e.hw : 40; };
const at = (S, ox, oz, n) => { const out = []; for (let k = 0; S && k < S.length; k += n) out.push([ox + S[k] / 50, oz + S[k + 1] / 50, ...S.slice(k + 2, k + n)]); return out; };

test('new ground is laid without holes, and the carriageway stays what it was', () => {
  for (const [i, j] of pieces) {
    const was = piece(i, j), now = piece(i, j);
    tend(now, i, j, true);
    const all = (c) => LAYERS.reduce((t, l) => t + area(c, l), 0);
    assert.ok(Math.abs(all(was) - all(now)) < 3, `${i}_${j}: ${all(was)} m2 were ${all(now)}`);
    for (const l of ['asphalt', 'water', 'pitch']) assert.equal(area(now, l), area(was, l));
    for (const l of LAYERS) if (now.s[l + 'I']) assert.ok(now.s[l + 'I'].every((k) => k * 2 + 1 < now.s[l + 'P'].length));
  }
});

test('nothing that is put up stands in the way of a cab', () => {
  const bad = [];
  for (const [i, j] of pieces) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, was = piece(i, j), now = piece(i, j);
    tend(now, i, j, true);
    const old = new Set(at(was.s.trees, ox, oz, 4).map(String));
    for (const t of at(now.s.trees, ox, oz, 4)) if (!old.has(String(t))) { const d = kerb(t[0], t[1]); if (d < (t[2] === 0 ? 0.6 : 0.9)) bad.push(['tree', ...t.slice(0, 3), d]); };
    for (const [ax, az, bx, bz] of walls(i, j)) for (let k = 0; k <= 4; k++) { const x = ax + ((bx - ax) * k) / 4, z = az + ((bz - az) * k) / 4; if (kerb(x, z) < 1.2) bad.push(['wall', x, z, kerb(x, z)]); }
  }
  for (const [x, z] of LANTERNS) if (kerb(x, z) < 0.35) bad.push(['lantern', x, z, kerb(x, z)]);
  for (const [, x, z] of BOXES) if (kerb(x, z) < 1.6) bad.push(['box', x, z, kerb(x, z)]);
  for (const [who, x, z] of STAFF) if (kerb(x, z) < 0.6) bad.push([who, x, z, kerb(x, z)]);
  assert.deepEqual(bad, []);
});

test('trees, lanterns, boxes and those on duty do not stand in one another, nor in the way of passengers', () => {
  const bad = [], things = [...LANTERNS.map(([x, z]) => [x, z, 0.2]), ...BOXES.map(([, x, z]) => [x, z, 0.75]), ...STAFF.map(([, x, z]) => [x, z, 0.3]), ...PALMS.map(([, x, z]) => [x, z, 0.3]), ...STATUES.map(([who, x, z]) => [x, z, foot(who)])];
  for (const [i, j] of pieces) { const c = piece(i, j); tend(c, i, j, true); for (const [x, z, kind] of at(c.s.trees, X0 + i * CHUNK, Z0 + j * CHUNK, 4)) if (kind < 6) things.push([x, z, 0.22]); }
  const ours = things.slice(0, LANTERNS.length + BOXES.length + STAFF.length + PALMS.length + STATUES.length);
  for (const a of ours) for (const b of things) if (a !== b && Math.hypot(a[0] - b[0], a[1] - b[1]) < a[2] + b[2]) bad.push([a, b]);
  assert.deepEqual(bad, []);
  const lines = pieces.flatMap(([i, j]) => walls(i, j)), cross = ([ax, az], [bx, bz], [px, pz, qx, qz]) => { const s = (ux, uz, vx, vz, wx, wz) => Math.sign((vx - ux) * (wz - uz) - (vz - uz) * (wx - ux)); return s(ax, az, bx, bz, px, pz) !== s(ax, az, bx, bz, qx, qz) && s(px, pz, qx, qz, ax, az) !== s(px, pz, qx, qz, bx, bz); };
  for (const [, en, , , , , , , walk] of DOORS) for (let k = 1; k < (walk?.length ?? 0); k++) {
    const [a, b] = [walk[k - 1], walk[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const [x, z, r] of things) { const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l))); assert.ok(Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) > r + 0.15, `on the way to ${en} something at ${x}, ${z}`); }
    // through the gates, not through the fences: a gate is a wall for a cab only
    for (const w of lines) if (cross(a, b, w)) assert.ok(Math.hypot(w[2] - w[0], w[3] - w[1]) < 7.5, `${en}: through the fence ${w}`);
  }
});

test('the pictures are where the props look for them, on every level', () => {
  for (const fine of [true, false]) assert.deepEqual([-1, -2, -3].map((p) => layer(p, fine)), [0, 1, 2].map((k) => 15 + housePictures(null, fine).length + k));
  assert.equal(groundPictures(() => 0.5).length, 3);
  for (const fine of [true, false]) {
    let faces = 0, most = 0;
    const top = 15 + housePictures(null, fine).length + 2, P = { quad: (a, b, c, d, n, l) => { assert.ok(l >= 0 && l <= top && [...a, ...b, ...c, ...d, ...n].every(Number.isFinite), `picture ${l}`), faces++; }, box: (o, r, n, hr, hn, h, l) => { assert.ok(l >= 0 && [...o, hr, hn, h].every(Number.isFinite)), (faces += 5); } };
    for (const [i, j] of pieces) { faces = 0; for (const g of build(P, i, j, () => 100, fine).glows) assert.ok(Number.isFinite(g)); most = Math.max(most, faces); assert.ok(faces < (fine ? 4000 : 2400), `${i}_${j}: ${faces} faces`); }
    assert.ok(most > 500);
  }
});

test('the statues are closed from every side a driver sees, and stand clear of the road', () => {
  for (const [who, x, z, h] of STATUES) {
    assert.ok(kerb(x, z) > foot(who) + 1, `${who}: ${kerb(x, z)} m from the road`);
    let top = 0;
    const P = { box: (o, r, n, hr, hn, high) => (top = Math.max(top, o[1] + high)), quad: (a, b, c, d, n) => {
      const u = [0, 1, 2].map((k) => c[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - b[k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok(m[0] * n[0] + m[1] * n[1] + m[2] * n[2] > -1e-6, `${who} is inside out`), (top = Math.max(top, a[1], c[1]));
    } };
    statue(P, who, 0, 0, 0, h, true);
    assert.ok(top > 2.5 && top < 12, `${who} is ${top} m tall`);
  }
});
