import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const { inPublic } = await import('../../../tools/whole.mjs'), { CHUNK, X0, Z0 } = await import('../../../tools/geo.mjs'), at = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
if (!existsSync(inPublic('map/graph.json'))) test('its map is not here yet', { skip: true });
else {
  // the worker without a page, as in centre.test.js
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
  globalThis.ImageBitmap ??= class {};
  globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
  globalThis.fetch = async (u) => { const f = new URL(`../../../public${new URL(u, 'http://x').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };
  const { readBuildings, work } = await import('../../world/chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
  await ask({ type: 'init', height: new Uint8Array(readFileSync(inPublic('map/height.bin'))).buffer, look: true, squares: 3, fine: true });
  const { inOrder } = await import('../../world/portraits/checks.js'), { MOVED } = await import('./portraits/moved.js');
  await inOrder(await import('./portraits/index.js'), MOVED, ask, { more: ['ladadika-axiou park', 'ladadika-votsi music', 'egnatia-agapinou panagia', 'angelaki-svolou ert', 'monastiriou-panton saints'] }); // a ramp that winds up over its roof, offices behind a lower front, the tower and dome of a church, the mast of a broadcaster, and the nave of a church over its aisles
  test('a measured house of the Άνω Πόλη has no oriels but its own, and tiles only if it asks for them', () => {
    const [i, j] = at(590.5, -1165), outline = [[90, 85, 1], [98, 85, 0], [98, 93, 0], [90, 93, 0]];
    const read = (portraits) => [...readBuildings({ i, j, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, portraits, shops: [], mapped: [], s: { bld: Uint16Array.from([1, 2, 63, 7481, 55, 1, 4, ...outline.flatMap(([x, z, sort]) => [x * 50, z * 50, sort])]) } })][0];
    const house = { name: 'x', at: [X0 + i * CHUNK + 90, Z0 + j * CHUNK + 85], seed: 7481, levels: 2, gf: 4, fh: 3, back: 0, first: 9, paint: 0x123456, ring: [[0, 0, 1], [8, 0, 0], [8, 8, 0], [0, 8, 0]], frames: {}, storeys: {}, pictures: {} };
    const old = read(null), flat = read({ 7481: house }), tiled = read({ 7481: { ...house, tiles: true } });
    assert.ok(old.folk && old.tiled, 'its neighbours keep both');
    assert.ok(!flat.folk && !flat.tiled && !tiled.folk && tiled.tiled);
    for (const b of [flat, tiled]) assert.deepEqual([b.height, b.paint], [7, 0x123456], 'as it was measured');
  });
}
