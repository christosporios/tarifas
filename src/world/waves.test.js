// The waves fit to each other, and where the harbours are the water is calm: npm test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { shelter, waves } from './waves.js';

const all = (g) => { for (;;) { const { done, value } = g.next(); if (done) return value; } };

test('the picture of the waves has no seam, and says how steep and how high they are', () => {
  const n = 64, w = all(waves(n)), at = (x, z, c) => w[(((z + n) % n) * n + ((x + n) % n)) * 4 + c];
  let edge = 0, inside = 0, flat = 0, steep = 0;
  for (let z = 0; z < n; z++) {
    (edge += Math.abs(at(-1, z, 2) - at(0, z, 2)) + Math.abs(at(z, -1, 2) - at(z, 0, 2))), (inside += Math.abs(at(30, z, 2) - at(31, z, 2)) + Math.abs(at(z, 30, 2) - at(z, 31, 2)));
    for (let x = 0; x < n; x++) (flat += (at(x, z, 0) - 127.5) / n / n), (steep += (at(x, z, 3) / 255) * 8 / n / n);
  }
  assert.ok(edge < inside * 1.6, `${edge} at the edge, ${inside} inside`);
  assert.ok(Math.abs(flat) < 3, `leans by ${flat}`);
  assert.ok(steep > 0.8 && steep < 1.3, `the mean of the squared slope is ${steep}`);
});

test('calm behind a mole and among boats, open outside, and near land it is known', () => {
  const nx = 80, nz = 60, SEA = 6, cover = new Uint8Array(nx * nz).fill(SEA), cell = (x, z) => z * nx + x;
  cover.fill(1, 0, nx * 10); // the land in the north
  for (let z = 10; z < 22; z++) for (const x of [21, 22, 28, 29]) cover[cell(x, z)] = 1; // two moles
  const boats = [[60 * 250, 24 * 250, 0]], s = all(shelter(cover, SEA, { x0: 0, z0: 0, nx, nz }, boats)), at = (x, z, c) => s[cell(x, z) * 2 + c];
  assert.ok(at(25, 12, 0) < 80, `the harbour is open: ${at(25, 12, 0)}`);
  assert.ok(at(45, 50, 0) > 240, `the gulf is calm: ${at(45, 50, 0)}`);
  assert.ok(at(60, 24, 0) < at(50, 24, 0) - 30, 'waves where a boat is tied up');
  assert.ok(at(45, 10, 1) > 60 && at(45, 40, 1) === 0, 'where the shore is');
  assert.ok(at(45, 2, 1) === 255 && at(45, 8, 1) < 254, 'where there is only land around, and no water in a street that dips: sea.js');
});
test('no land lies so low that one would miss the sea where only land is around', async () => {
  const [{ inPublic }, { COAST }, { CITY }] = await Promise.all([import('../../tools/whole.mjs'), import('../../tools/geo.mjs'), import('#here')]);
  const of = (f) => readFileSync(CITY.sea || CITY.river ? inPublic(`map/${f}`) : new URL(`../../public/south/${f}`, import.meta.url));
  const cover = new Uint8Array(of('cover.bin')), tenths = new Int16Array(new Uint8Array(of('height.bin')).buffer), s = all(shelter(cover, 7, COAST, []));
  let dry = 0, low = 0;
  for (let k = 0; k < COAST.nx * COAST.nz; k++) if (s[k * 2 + 1] === 255) dry++, (low += tenths[k] <= 0);
  assert.ok(dry > 1000 && !low, `${low} of ${dry}`);
});
