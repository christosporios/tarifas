// The real shops of the great roads: each stands in a wall, and the pieces of the map show them with their own names and colours.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { inPublic } from '../../tools/whole.mjs';
import { portraitsOf } from '../cities/athens/portraits/index.js';
import { ROADS, shopsOf } from '../cities/athens/shops/index.js';
import { beside } from './houses.js';
import { tend } from './keepers.js';
import { FACES } from './letters.js';

const drawn = [];
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : k === 'fillText' ? (s) => drawn.push([s, t.fillStyle]) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (url) => new Response(readFileSync(new URL(`../../public${new URL(url, 'http://localhost').pathname}`, import.meta.url)));
const { work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));
const roads = await Promise.all(Object.values(ROADS).map(async ([at, load]) => [at, (await load()).SHOPS])), piece = ([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`;

test('every road names the pieces that its shops are in, and nobody can be telephoned', () => {
  for (const [at, shops] of roads) {
    assert.deepEqual([...at].sort(), [...new Set(shops.map(piece))].sort());
    for (const [, , name, , room, back, ink, face] of shops) assert.ok(name.length > 1 && !/\d{6}/.test(name) && room >= 0 && back !== ink && FACES[face], name);
  }
});
test('a road whose file does not come keeps its street, with the shops of the others', async () => {
  const at = ['1_1'], SHOPS = [[1, 2, 'Βενέτης']], come = { a: [at, async () => ({ SHOPS })], fails: [at, () => Promise.reject(new Error('404'))], silent: [at, () => new Promise(() => {})], elsewhere: [['2_2'], () => assert.fail()] };
  assert.deepEqual([await shopsOf('1_1', come, 30), await shopsOf('3_3', come, 30)], [SHOPS, []]);
});
test('the map does not have the same shop a second time', () => {
  const c = { ox: 0, oz: 0, shops: [[500, 500, 0, 180, 'ΒΕΝΕΤΗΣ', 2], [5000, 5000, 0, 180, 'Βενέτης', 2], [600, 500, 0, 180, 'Zara', 0]] };
  tend(c, [[12, 10, 'Βενέτης', 2, 2, 0x12492f, 0xffffff, 'soft', 1, 0], [30, 10, 'ΦΡΟΝΤΙΣΤΗΡΙΟ', 0, 15, 0, 0xffffff, 'plain', 1, 2], [300, 10, 'elsewhere', 0, 8, 0, 0xffffff, 'plain', 1, 0]]);
  assert.deepEqual(c.shops.map((s) => [s[4], !!s[6]]), [['Βενέτης', true], ['Βενέτης', false], ['Zara', false]]);
  assert.deepEqual(c.upstairs.map((s) => s.name), ['ΦΡΟΝΤΙΣΤΗΡΙΟ']);
});
test('nearly all of them can be read in the street, in the colour of their letters', async () => {
  const b = readFileSync(inPublic('map/height.bin'));
  await ask({ type: 'init', height: b.buffer.slice(b.byteOffset, b.byteOffset + b.length), look: true, squares: 3, fine: true });
  const all = roads.flatMap(([, shops]) => shops), most = [...Map.groupBy(all, piece)].sort((a, b) => b[1].length - a[1].length).slice(0, 12);
  let there = 0, want = 0;
  for (const [k, here] of most) {
    const [i, j] = k.split('_').map(Number);
    drawn.length = 0;
    const { error } = await ask({ type: 'detail', from: existsSync(inPublic(`map/c/${k}.bin`)) ? 'map' : 'attica', i, j });
    assert.ok(!error, error);
    // a house that was measured shows what is on its own photographs
    const measured = Object.values((await portraitsOf(k)) ?? {}).filter((p) => p.ring), own = ([x, z]) => measured.some((p) => p.ring.some((a, q) => beside([x - p.at[0], z - p.at[1]], a, p.ring[(q + 1) % p.ring.length]) < 1));
    const shops = here.filter((s) => !own(s)), got = shops.filter(([, , name, , , , ink]) => drawn.some(([s, c]) => s === name && c === '#' + ink.toString(16).padStart(6, '0')));
    if (process.env.SHOW) console.log(k, got.length, shops.length, shops.filter((s) => !got.includes(s)).map((s) => s[2] + (s[9] ? '^' : '')).join(', '));
    (there += got.length), (want += shops.length);
  }
  assert.ok(there > want * 0.85, `${there} of ${want}`);
});
test('a real shop changes who sells what in its own house, and in no other', async () => {
  const { tend: add, settle, touches } = await import('./keepers.js'), c = { ox: 0, oz: 0, shops: [[500, 500, 0, 180, 'Zara', 0], [2500, 500, 0, 180, 'Mikel', 2]] }, box = (x) => [[x, 10], [x + 10, 10], [x + 10, 0], [x, 0]];
  add(c, [[12, 10, 'Zara', 0, 8, 0, 0xffffff, 'plain', 1, 0]]);
  c.shops = c.shops.filter((s) => s[4] !== 'Mikel'); // as station.js does
  settle(c);
  assert.deepEqual(c.mapped.map((s) => s[4]), ['Zara']);
  assert.deepEqual([box(5), box(48), box(80)].map((r) => touches(c, r)), [true, false, false]);
});
test('the houses of pedestrian streets have shops too: a wall with one of them is a front', async () => {
  const { open, turn } = await import('./keepers.js'), c = { ox: 0, oz: 0, shops: [] }, ring = [[5, 10, 2, 0], [15, 10, 1, 0], [15, 0, 2, 0], [5, 0, 0, 0]], walls = () => ring.map((a) => a.slice(2).join('')).join(' ');
  tend(c, [[12, 10, 'Zara', 0, 8, 0, 0xffffff, 'plain', 1, 0]]);
  const opened = open(c, ring), seen = [walls()];
  for (let k = 0; k < 2; k++) turn(opened), seen.push(walls());
  assert.deepEqual(seen, ['12 10 20 00', '20 10 20 00', '12 10 20 00']);
  const { SHOPS } = await import('../cities/athens/shops/walks.js'), [k, shops] = [...Map.groupBy(SHOPS, piece)].sort((a, b) => b[1].length - a[1].length)[0], [i, j] = k.split('_').map(Number);
  drawn.length = 0;
  const { error } = await ask({ type: 'detail', from: 'map', i, j });
  assert.ok(!error, error);
  const got = shops.filter(([, , name]) => drawn.some(([s]) => s === name));
  if (process.env.SHOW) console.log(k, got.length, shops.length, shops.filter((s) => !got.includes(s)).map((s) => s[2]).join(', '));
  assert.ok(got.length > shops.length * 0.75, `${got.length} of ${shops.length}`);
});
