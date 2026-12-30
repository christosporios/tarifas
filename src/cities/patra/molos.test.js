// The Μόλος as a driver finds it, built as a player's machine builds it: in on one side and out again, without a wall that nobody sees.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

process.env.CITY_ID = 'patra'; // before anything asks which city it is
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.Path2D ??= class { constructor() { return new Proxy({}, { get: () => () => {} }); } };
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (url) => { const f = new URL(`../../../public${new URL(url, 'http://localhost').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };
const { inPublic } = await import('../../../tools/whole.mjs'), { work } = await import('../../world/chunk.worker.js'), { BAYS, CAFE, of, on, TERRACE } = await import('./molos.js'), { GONE } = await import('./gone.js');
const ask = (m) => new Promise((ok) => work(m, ok)), height = readFileSync(inPublic('map/height.bin'));
await ask({ type: 'init', height: height.buffer.slice(height.byteOffset, height.byteOffset + height.length), look: true, squares: 3, fine: true });

const walls = [], round = [], parked = [], roofs = [];
for (const [i, j] of [[12, 40], [12, 39], [11, 40], [11, 39], [13, 40]]) for (const type of ['base', 'detail']) {
  const { r, error } = await ask({ type, from: 'map', i, j });
  assert.ok(!error, error);
  if (type === 'base') { for (let k = 0; k < r.bld.col.length; k += 5) walls.push([...r.bld.col.slice(k, k + 5)]); }
  for (let k = 0; k < (r.solid?.length || 0); k += 3) (type === 'base' ? round : parked).push([...r.solid.slice(k, k + 3)]);
}
const far = ([ax, az, bx, bz], x, z) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
/** Metres of room round a place on the pier: to walls, to trees, and to cars that may stand in any bay. */
const room = (u, v) => {
  const [x, z] = on(u, v), bays = Array.from({ length: BAYS.length / 3 }, (_, k) => { const [bx, bz, h] = BAYS.slice(k * 3, k * 3 + 3); return far([bx - 1.4 * Math.cos(h), bz - 1.4 * Math.sin(h), bx + 1.4 * Math.cos(h), bz + 1.4 * Math.sin(h)], x, z) - 0.95; });
  return Math.min(...walls.map((w) => far(w, x, z)), ...round.map(([a, b, r]) => Math.hypot(a - x, b - z) - r), ...bays);
};
const drive = (line) => line.slice(1).forEach((b, k) => { const a = line[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let q = 0; q <= n; q++) { const [u, v] = [0, 1].map((e) => a[e] + ((b[e] - a[e]) * q) / n), free = room(u, v); assert.ok(free > 1.15, `${free.toFixed(2)} m of room at ${u.toFixed(0)}, ${v.toFixed(0)}`); } });

test('a cab drives along either side, and round the end before the café and back', () => {
  drive([[-2, -20], [98, -21], [106, -17], [124, -17], [130, -21], [160, -21]]);
  drive([[-2, 20.5], [98, 20.5], [106, 27.6], [114.5, 27.8], [118.5, 21], [134, 23.9], [160, 23.9]]);
  drive([[160, -21], [166, -8], [190, -6], [207, -3], [190, 0], [164, 3], [60, 0], [-4, 0]]);
});
test('where the map had flats there is a low café, and one runs into it and into the glass before it', () => {
  assert.equal(GONE['12_40'].length, 1);
  const own = walls.filter(([ax, az, bx, bz]) => { const [u, v] = of((ax + bx) / 2, (az + bz) / 2); return u > CAFE[0] - 1 && u < TERRACE[1] + 1 && v > 4 && v < 33; });
  assert.ok(own.length > 8, `${own.length} walls`);
  for (const w of own) assert.ok(w[4] < 9, `a wall up to ${w[4]} m`);
});
test('cars stand on both sides, all of them on the pier', () => {
  const at = Array.from({ length: BAYS.length / 3 }, (_, k) => of(...BAYS.slice(k * 3, k * 3 + 2)));
  assert.ok(at.filter(([, v]) => v < 0).length > 60 && at.filter(([, v]) => v > 0).length > 60);
  for (const [u, v] of at) assert.ok(u > -5 && u < 162 && Math.abs(v) < 31, `${u}, ${v}`);
  assert.ok(parked.length > 100, `${parked.length} cars`);
});
