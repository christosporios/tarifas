// Beside the cab, in the real streets: whether whoever asks about a dog finds a place where neither of them stands in a parked car, a scooter, a tree or a wall.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHUNK, Hash, X0, Z0 } from '../../tools/geo.mjs';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { room } = await import('./space.js'), { ASIDE, ASKS, Brought, ROOM } = await import('./brought.js'), { Nav } = await import('./nav.js');
const file = (f) => readFileSync(new URL(`../../public/${f}`, import.meta.url)), bytes = (f) => new Uint8Array(file(f)).buffer, read = (f) => JSON.parse(file(f));

test('how far it is to each kind of thing', () => {
  const walls = new Hash(12);
  walls.insert(0, 5, 20, 5, [0, 5, 20, 5]);
  const city = { around: () => [{ walls, solid: [0, 0, 0.2], d: { spots: [4, 0, 0.5], solid: [10, 0, 0] } }] }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a}, not ${b}`);
  near(room(city, 0, 0.7), 0.5), near(room(city, 3, 0), 0.5), near(room(city, 10, 4.5), 0.5), near(room(city, 10, 1.36), 0.5);
  near(room(city, 10, 0), -0.86), near(room(city, 10, 2.9), 1), near(room(city, 10, 2.9, [{ x: 10, z: 2.9, h: 0, len: 4 }]), -0.9);
  assert.equal(room(undefined, 0, 0), 1, 'before the city is there');
});

test('along the streets between Omonia and Exarcheia', async () => {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
  globalThis.ImageBitmap ??= class {};
  globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
  globalThis.fetch = async (u) => new Response(file(new URL(u, 'http://x').pathname.slice(1)));
  const { work } = await import('../world/chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok)), chunks = [], [ci, cj] = [Math.floor((-190 - X0) / CHUNK), Math.floor((-790 - Z0) / CHUNK)];
  await ask({ type: 'init', height: bytes('map/height.bin'), look: true, squares: 3, fine: true });
  await Promise.all([-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => [ci + a, cj + b])).map(async ([i, j]) => {
    const [a, b] = await Promise.all([ask({ type: 'base', i, j }), ask({ type: 'detail', from: 'map', i, j })]), walls = new Hash(12), W = a.r.bld.col;
    assert.ok(!a.error && !b.error, a.error ?? b.error);
    for (let q = 0; q < W.length; q += 5) walls.insert(Math.min(W[q], W[q + 2]), Math.min(W[q + 1], W[q + 3]), Math.max(W[q], W[q + 2]), Math.max(W[q + 1], W[q + 3]), [...W.slice(q, q + 5)]);
    chunks.push({ i, j, walls, solid: a.r.solid, d: b.r });
  }));
  const city = { around: (x, z, r) => chunks.filter(({ i, j }) => x + r + 20 > X0 + i * CHUNK && x - r - 20 < X0 + (i + 1) * CHUNK && z + r + 20 > Z0 + j * CHUNK && z - r - 20 < Z0 + (j + 1) * CHUNK) };
  const nav = new Nav().read(read('map/graph.json'), read('map/places.json')), brought = new Brought({ g: { city } }), x0 = X0 + ci * CHUNK, z0 = Z0 + cj * CHUNK;
  let all = 0, tight = 0;
  const bad = [];
  for (const e of nav.edges) for (const dir of [1, -1]) for (let s = 6; s < e.len - 6; s += 7) {
    const lanes = dir > 0 ? e.fwd : e.bwd, [mx, mz, dx, dz] = nav.at(e, s, dir), off = lanes?.length ? Math.max(...lanes.map((v) => v * dir)) : NaN, x = mx - dz * off, z = mz + dx * off;
    if (e.cls > 4 || !(x > x0 && x < x0 + CHUNK && z > z0 && z < z0 + CHUNK)) continue;
    const by = ([u, v]) => [x + dx * u - dz * v, z + dz * u + dx * v];
    if ([-1.4, 0, 1.4].some((u) => room(city, ...by([u, 0])) < 0.9)) continue; // no cab can stop there
    const spare = (at) => Math.min(...at.map((q, k) => room(city, ...by(q)) - ROOM[k]));
    all++, (tight += spare(ASKS[0]) < 0);
    for (const at of [brought.free(ASKS, by), brought.free(ASIDE.map((q) => [q]), by)]) if (spare(at) < 0) bad.push([at.length, spare(at).toFixed(2), x.toFixed(), z.toFixed()].join(' '));
  }
  assert.ok(all > 150 && tight > 50, `${tight} of ${all}`);
  assert.deepEqual(bad, []);
});
