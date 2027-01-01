import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Hash, toLat, toLon } from '../../tools/geo.mjs';
import { aside, lookOf, packed, WORDS } from './seen.js';
import { SEEN } from '../cities/athens/street-facts.js';
import { boxOf, chosen, coverage, fromPanoramax, fromTile, judged, sights, table, wallsIn } from '../../tools/street-photos.mjs';

/** Two houses on the north side of a street that runs east along z = 0, eight metres from its middle. */
const net = new Hash(20);
for (const [house, x] of [['1_1/7', 0], ['1_1/8', 12]]) {
  const ring = [[x, -8], [x, -20], [x + 12, -20], [x + 12, -8]];
  ring.forEach((a, k) => { const b = ring[(k + 1) % 4]; net.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { house, style: 0, ring, a, b, len: 12, n: [(a[1] - b[1]) / 12, (b[0] - a[0]) / 12], front: k === 3 }); });
}
const photo = { id: 'a', x: 6, z: 0, way: 0, wide: 60, on: '2025-05-17' };

test('a photo looks at the house before it, and at nothing with its back to it', () => {
  const [first] = sights(photo, net);
  assert.equal(first.house, '1_1/7');
  assert.ok(judged(first) && Math.abs(first.d - 8) < 0.1);
  assert.deepEqual(sights({ ...photo, way: 180 }, net), []);
  assert.deepEqual(sights({ ...photo, way: null }, net), []);
  // looking south, the house is behind and on both edges of a panorama: one front all the same
  const [round] = sights({ ...photo, way: 180, wide: 360 }, net).filter((s) => s.house === '1_1/7');
  assert.ok(round.to - round.from < 0.5 && Math.abs((round.from + round.to) / 2 - 1) < 0.02);
  // to the right in the picture is east when one looks north
  const [a, b] = sights({ ...photo, x: 12 }, net).sort((p, q) => p.from - q.from);
  assert.deepEqual([a.house, b.house], ['1_1/7', '1_1/8']);
});

test('whoever stands in a house is put back into the street, or left out', () => {
  assert.equal(sights({ ...photo, z: -12 }, net, () => [6, 0])[0].house, '1_1/7');
  assert.deepEqual(sights({ ...photo, z: -12 }, net), []);
});

test('the photos to look at are those that add houses, and coverage counts each street', () => {
  const at = (id, x, on) => { const p = { ...photo, id, x, on, street: 0 }; return { ...p, sees: sights(p, net) }; }, photos = [at('a', 3, '2025-01-01'), at('b', 3, '2026-01-01'), at('c', 21, '2024-01-01')];
  assert.deepEqual(chosen(photos, 9).map((p) => p.id).sort(), ['a', 'c']);
  const { streets } = coverage([{ name: 'Α', len: 200, x: 0, z: 0 }, { name: 'Β', len: 50, x: 0, z: 0 }], photos);
  assert.deepEqual(streets.map((s) => [s.photos, s.per100, s.newest, s.fronts]), [[3, 1.5, '2026-01-01', 2], [0, 0, '', 0]]);
});

test('a box that is full is asked for again in quarters, and an answer that fails is not taken for an empty one', async () => {
  const one = (id) => ({ id, geometry: { coordinates: [23.7, 37.9] }, properties: { datetime: '2025-05-17T06:10:40Z' }, assets: { sd: { href: 'x' } } });
  let asked = 0;
  const got = await fromPanoramax([0, 0, 1, 1], async (b) => (asked++, { features: b[2] - b[0] === 1 ? Array.from({ length: 1000 }, () => one('same')) : [one(b.join())] }));
  assert.deepEqual([asked, got.length], [5, 4]);
  await assert.rejects(fromPanoramax([0, 0, 1, 1], async () => { throw Object.assign(new Error('no'), { status: 403 }); }));
});

test('tiles are read with ids that a double cannot count and without years that cannot be', () => {
  const vary = (v) => { const out = []; for (v = BigInt(v); v > 127n; v >>= 7n) out.push(Number(v & 127n) | 128); return [...out, Number(v)]; };
  const part = (n, b) => [...vary((n << 3) | 2), ...vary(b.length), ...b], whole = (n, v) => [...vary(n << 3), ...vary(v)], double = (v) => { const b = Buffer.alloc(8); b.writeDoubleLE(v); return [(3 << 3) | 1, ...b]; };
  const words = ['id', 'captured_at', 'compass_angle', 'is_pano'], id = 18014398509481985n;
  const values = [whole(5, id), whole(5, 1747462240000n), double(212.5), whole(7, 1), whole(5, 99999999999999n)], point = part(4, [9, ...vary(4096), ...vary(4096)]), one = (tags) => part(2, [...part(2, tags), ...whole(3, 1), ...point]);
  const tile = Buffer.from(part(3, [...part(1, [...Buffer.from('image')]), ...one([0, 0, 1, 1, 2, 2]), ...one([0, 0, 1, 4, 3, 3]), ...words.flatMap((w) => part(3, [...Buffer.from(w)])), ...values.flatMap((v) => part(4, v)), ...whole(5, 4096)]));
  const [a, b] = fromTile(tile, 9272, 6321);
  assert.deepEqual([a.id, a.on, a.way, a.wide], [`mapillary:${id}`, '2025-05-17', 212.5, 65]);
  assert.deepEqual([b.on, b.way, b.wide], ['', null, 360]);
  assert.ok(Math.abs(toLon(a.x) - ((9272.5 / 2 ** 14) * 360 - 180)) < 1e-9);
});

test('a stretch speaks for the fronts on its side, and a note about one house goes before it', () => {
  const ends = (z) => [[toLon(-1), toLat(z)], [toLon(25), toLat(z)]], note = { along: ends(0), shutter: 'bare', graffiti: 'some', photos: ['p'] };
  assert.deepEqual(table([{ house: '1_1/8', sure: 'number 8', graffiti: 'none', photos: ['q'] }, { ...note, side: 'left' }], () => net), { '1_1': [[7, packed(note)], [8, packed({ graffiti: 'none' })]] });
  assert.deepEqual(table([{ ...note, side: 'right' }], () => net), {});
  assert.throws(() => table([{ ...note, photos: [] }], () => net), /which photo/);
  assert.throws(() => table([{ house: '1_1/8', graffiti: 'none', photos: ['q'] }], () => net), /how do we know/);
  assert.throws(() => packed({ shutter: 'pink' }), /pink/);
});

test('every house in the notes is on the map, with a wall on the street', () => {
  const notes = JSON.parse(fs.readFileSync(new URL('../../tools/street-facts.json', import.meta.url), 'utf8')), fronts = new Set();
  for (const place of ['psyrri', 'gyzi', '23.762,37.978,23.765,37.981', '23.6485,37.9395,23.6565,37.948', '23.6445,37.9355,23.6525,37.9395']) for (const w of new Set([...wallsIn(boxOf(place)).m.values()].flat())) if (w.front) fronts.add(w.house);
  for (const o of notes) assert.ok(fronts.has(o.house), o.house);
  assert.equal(Object.values(table(notes)).flat().length, notes.length);
});

test('the shader gets what was seen, and the style and the sort of wall that it always had', () => {
  // the sums of styleOf, flagOf and seenOf in seen.js
  for (const o of [{}, { shutter: 'red', door: 'wood', graffiti: 'covered', kind: 'posters' }, { shutter: 'bare', graffiti: 'none' }, { door: 'glass', graffiti: 'many', kind: 'tags' }]) {
    const [a, b] = aside(packed(o)), y = 7 | a, z = 4 | b, at = (k, i) => WORDS[k][i];
    assert.ok(y < 256 && z < 256 && (y & 7) === 7 && (z & 7) === 4);
    assert.deepEqual([at('shutter', (z >> 3) & 7), at('door', (y >> 3) & 3), at('graffiti', y >> 5), at('kind', z >> 6)], ['shutter', 'door', 'graffiti', 'kind'].map((k) => o[k] || ''));
  }
});

test('the look of a front goes along only where a note has one', () => {
  assert.equal(lookOf({ shutter: 'red' }), null);
  assert.deepEqual(lookOf({ wall: '#c4b288', rail: 'wall' }), { wall: 0xc4b288, rail: 'wall' });
  assert.throws(() => lookOf({ cloth: 'orange' }), /orange/);
  assert.throws(() => lookOf({ rail: 'wood' }), /wood/);
});

test('street-facts.js is what the notes say today', () => {
  assert.deepEqual(SEEN, table(JSON.parse(fs.readFileSync(new URL('../../tools/street-facts.json', import.meta.url), 'utf8'))));
});
