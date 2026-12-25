// The building sites of metro line 4: what is laid over the map there still fits the map, and stands in nobody's way.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { CRANES, write } from '../../tools/works.mjs';
import { PLACES } from '../game/doors.js';
import { inside } from '../cities/athens/airfield-plan.js';
import { BOARDS, LINES, NAMES, RINGS, SPRAYS, THINGS } from '../cities/athens/works-map.js';
import { boards, draw, opening, taken, tend, walls } from './works.js';

const at = (i, j) => new URL(`../../public/map/c/${i}_${j}.bin`, import.meta.url), H = () => 1, ALL = [];
for (let i = 0; i < 60; i++) for (let j = 0; j < 70; j++) if (fs.existsSync(at(i, j)) && RINGS.some((r) => r.some((x, k) => !(k % 2) && x > X0 + i * CHUNK - 40 && x < X0 + (i + 1) * CHUNK + 40 && r[k + 1] > Z0 + j * CHUNK - 40 && r[k + 1] < Z0 + (j + 1) * CHUNK + 40))) ALL.push([i, j]);
/** A piece of the map as the worker has it before it is changed. */
function piece(i, j) {
  const b = fs.readFileSync(at(i, j)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), n = new DataView(ab).getUint32(0, true), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return { ...head, s };
}

test('what the page loads is what the tool makes of the map as it is now', () => {
  assert.equal(write().text, fs.readFileSync(new URL('../cities/athens/works-map.js', import.meta.url), 'utf8')); // else: node tools/works.mjs
});

test('no hoarding stands in a street, on a pavement or in a house', () => {
  let metres = 0;
  for (const [i, j] of ALL) {
    const own = walls(i, j), { s } = piece(i, j), T = [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (!own.length) continue;
    for (const l of ['asphalt', 'walk']) { const P = s[`${l}P`], I = s[`${l}I`]; for (let k = 0; k < I.length; k += 3) T.push([0, 1, 2].flatMap((e) => [ox + P[I[k + e] * 2] / 50, oz + P[I[k + e] * 2 + 1] / 50])); }
    for (let p = 0, B = s.bld || []; p < B.length; ) { let m = B[p + 5]; for (p += 6; m--; ) { const c = B[p++], r = []; for (let k = 0; k < c; k++, p += 3) r.push(ox + B[p] / 50, oz + B[p + 1] / 50); T.push(r); } }
    for (const [a, b, c, d] of own) { const l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l)); metres += l; for (let k = 0; k <= n; k++) { const x = a + ((c - a) * k) / n, z = b + ((d - b) * k) / n; assert.ok(!T.some((t) => inside(t, x, z)), `${x.toFixed(1)}, ${z.toFixed(1)}`); } }
  }
  assert.ok(metres > 4000, `${metres | 0} m`);
});

test('every hoarding looks outwards, and all that is behind it stays there', () => {
  for (const [, ax, az, bx, bz] of LINES) { const l = Math.hypot(bx - ax, bz - az), n = [(bz - az) / l, (ax - bx) / l], m = [(ax + bx) / 2, (az + bz) / 2]; assert.ok(!taken(m[0] + n[0] * 0.3, m[1] + n[1] * 0.3) && taken(m[0] - n[0] * 0.3, m[1] - n[1] * 0.3), `${m}`); }
  for (const [, x, z] of THINGS) assert.ok(taken(x, z));
  for (const [[x, z]] of CRANES) assert.ok(taken(x, z));
  for (const p of PLACES) assert.ok(!taken(p[3], p[4]) && !taken(p[5], p[6]), `${p[0]}: behind a hoarding`);
  for (const [i, j] of ALL) {
    const was = piece(i, j).s, c = piece(i, j);
    tend(c, i, j);
    for (const name of ['trees', 'stuff', 'lamps']) if (was[name]) assert.ok(c.s[name].length % 4 === 0 && c.s[name].length <= was[name].length && c.s[name].every((_, k, S) => k % 4 || !taken(X0 + i * CHUNK + S[k] / 50, Z0 + j * CHUNK + S[k + 1] / 50)));
  }
});

test('everything on the lists is in one piece of the map, and is drawn facing outwards', () => {
  let on = 0;
  for (const fine of [true, false]) for (const [i, j] of ALL) {
    let n = 0;
    draw(i, j, H, fine, (a, b, c, d, m, col) => {
      const u = [0, 1, 2].map((k) => c[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - b[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok([...a, ...b, ...c, ...d, ...m, col].every(Number.isFinite) && x[0] * m[0] + x[1] * m[1] + x[2] * m[2] > -1e-6, `inside out: ${i}_${j} ${a} ${m} ${col.toString(16)}`), n++;
    });
    assert.ok(n < (fine ? 1500 : 950), `${i}_${j}: ${n} faces`);
    if (fine) on += boards(i, j, H).length;
  }
  assert.equal(on, BOARDS.length);
  assert.ok(SPRAYS.length && BOARDS.every(([k]) => k < 7 || k === 99 || NAMES[k - 100]));
});

test('the opening is a month later every day', () => {
  const day = (d) => opening(Date.UTC(2026, 11, 25 + d, 10));
  assert.deepEqual(day(0), ['ΙΟΥΝ 2029', 'ΣΕΠ 2032', 'ΟΚΤ 2032']);
  assert.deepEqual(day(3), ['ΙΟΥΝ 2029', 'ΔΕΚ 2032', 'ΙΑΝ 2033']);
  for (let d = 0; d < 400; d++) assert.equal(day(d)[2], day(d + 1)[1]);
});
