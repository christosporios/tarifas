// The centre as it is drawn by hand: whether it still fits the map that it is laid over. A new map may move a house, and then a shop is gone without a word.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const { inPublic } = await import('../../../tools/whole.mjs'), only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' };
// the worker without a page: its files come from the disk, and its canvas keeps only what is written on it
const written = [], ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : k === 'fillText' ? (s) => written.push(s) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (u) => { const f = new URL(`../../../public${new URL(u, 'http://x').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };
const { work } = await import('../../world/chunk.worker.js'), { at } = await import('./yannis.js'), { default: CITY } = await import('./city.js'), { LAMPS } = await import('./centre.js');
const ask = (m) => new Promise((ok) => work(m, ok)), hyp = Math.hypot;
const piece = async (x, z, fine) => {
  await ask({ type: 'init', height: new Uint8Array(readFileSync(inPublic('map/height.bin'))).buffer, look: true, squares: 3, fine });
  const i = Math.floor((x - CITY.x0) / 250), j = Math.floor((z - CITY.z0) / 250);
  written.length = 0;
  await ask({ type: 'base', i, j });
  const { r, error } = await ask({ type: 'detail', i, j });
  assert.ok(r, error);
  return { r, ox: CITY.x0 + i * 250, oz: CITY.z0 + j * 250 };
};
const near = (list, step, x, z, far, ox = 0, oz = 0) => Array.from({ length: list.length / step }, (_, k) => [ox + list[k * step], oz + list[k * step + 1]]).filter(([a, b]) => hyp(a - x, b - z) < far);

test('Μπουγάτσα Γιάννης stands open on Μητροπόλεως, on phones as well, and a cab can stop before it', only, async () => {
  for (const fine of [true, false]) {
    const [x, z] = at(3.15, 0), { r } = await piece(x, z, fine);
    for (const word of ['ΜΠΟΥΓΑΤΣΑ', 'ΓΙΑΝΝΗΣ', 'SELF']) assert.ok(written.includes(word), `«${word}» is written nowhere: fine ${fine}`);
    assert.ok(!written.includes('Yannis'), 'and the map does not open it a second time');
    assert.ok(near(r.spots, 3, ...at(7.25, 0.5), 0.3).length, 'its tables');
  }
});
test('the shops under the arcades of Αριστοτέλους have the names that the map knows', only, async () => {
  const { r } = await piece(60, 40, true);
  assert.ok(written.some((w) => /Σαββίκος/i.test(w)), written.slice(0, 40).join(' | '));
  for (const [x, z] of LAMPS.filter(([x, z]) => x > 0 && z > 0)) assert.ok(near(r.spots, 3, x, z, 0.1).length);
});
test('no lamp and no bed of the square stands in a road', only, async () => {
  const nav = (await import('../../../tools/dividers.mjs')).everything(), { default: centre } = await import('./centre.js');
  for (const [x, z] of LAMPS) assert.ok(nav.offRoad(x, z), `a lamp at ${x.toFixed(1)} ${z.toFixed(1)}`);
  for (const j of [26, 27]) for (const i of [20, 21]) for (const [ax, az, bx, bz] of centre.walls(i, j)) for (const t of [0, 0.5, 1]) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; assert.ok(nav.offRoad(x, z), `a wall at ${x.toFixed(1)} ${z.toFixed(1)}`); }
});
