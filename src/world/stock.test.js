// The map with every shop shows what a driver finds in the street: the quick list of tools/atlas.mjs against the streets as a player's machine builds them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Worker } from 'node:worker_threads';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { inPublic } from '../../tools/whole.mjs';
import { plain } from './cafes.js';
import { stock } from './stock.js';

const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.Path2D ??= class { constructor() { return new Proxy({}, { get: () => () => {} }); } };
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (url) => new Response(readFileSync(new URL(`../../public${new URL(url, 'http://localhost').pathname}`, import.meta.url)));
const { work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
// Exarchia, Monastiraki, Kypseli
const PIECES = [[-300, -1000], [-900, -300], [100, -2600]].map(([x, z]) => ['map', Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)]);

test('every place on the map is one in the street, and none is missing', async () => {
  const quick = await new Promise((ok, no) => new Worker(new URL('../../tools/atlas.mjs', import.meta.url), { workerData: PIECES }).once('message', (l) => ok(l.map(([r]) => r))).once('error', no)), b = readFileSync(inPublic('map/height.bin'));
  await ask({ type: 'init', height: b.buffer.slice(b.byteOffset, b.byteOffset + b.length), look: true, squares: 3, fine: true });
  let n = 0;
  for (const [k, [from, i, j]] of PIECES.entries()) {
    const { r, error } = await ask({ type: 'detail', from, i, j }), at = (l) => Array.from({ length: l.length / 4 }, (_, n) => l.slice(n * 4, n * 4 + 2)), sort = (l) => l.map(([x, z]) => `${Math.round(x)} ${Math.round(z)}`).sort();
    assert.ok(!error, error);
    const cafes = sort(at(r.cafes)), coffee = sort(quick[k].coffee);
    assert.deepEqual(sort(quick[k].souvlaki), sort(at(r.hatches)));
    assert.deepEqual(sort(quick[k].pie), sort(at(r.pies)));
    assert.ok(coffee.every((c) => cafes.includes(c)), `${i} ${j}: nobody brings coffee there`);
    n += coffee.length + r.hatches.length / 4;
  }
  assert.ok(n > 60, `${n}`);
});
test('a shop with the name of something else is not on it, though somebody may bring a coffee out', () => {
  assert.deepEqual(['ZARA', 'Lidl', 'Coffee Lab', 'Mikel', undefined].map((name) => plain({ name })), [false, false, true, true, true]);
  assert.deepEqual(stock([], [[3, 4]], 100, 200), { coffee: [], souvlaki: [], pie: [], kiosk: [[103, 204, '']] });
});
