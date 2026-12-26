import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOUTHERN, signed } from '../../game/doors.js';
import { SEA } from './coast.js';

/** Is a place in the sea of the map? Inside an odd number of rings. */
const wet = (x, z) => SEA.reduce((n, r) => { for (let i = 0; i < r.length - 2; i += 2) if (r[i + 1] > z !== r[i + 3] > z && x < r[i] + ((z - r[i + 1]) * (r[i + 2] - r[i])) / (r[i + 3] - r[i + 1])) n++; return n; }, 0) % 2 === 1;

test('the sea is where it is, also beyond the edge of the map', () => {
  for (const [x, z] of [[-8900, 3700], [-7000, 6500], [-4500, 6000], [0, 13000], [-9000, 25000], [-30000, 9000], [-7560, 4250]]) assert.ok(wet(x, z), `sea at ${x} ${z}`);
  for (const [x, z] of [[73, 40], [-3900, 3800], [-8000, 4900], [1700, 12300], [3700, 14800], [-10000, 2000], [-14000, 1700], [0, 9000]]) assert.ok(!wet(x, z), `land at ${x} ${z}`);
});

test('streets and the places that passengers ask for are on land', () => {
  const { edges } = JSON.parse(readFileSync(new URL('../../../public/south/graph.json', import.meta.url), 'utf8')), all = edges.filter((e) => e[2] < 5), out = all.filter((e) => { const m = (e[9].length >> 2) * 2; return wet(e[9][m] / 10, e[9][m + 1] / 10); });
  assert.ok(out.length < all.length * 0.002, `${out.length} of ${all.length}: ${out.slice(0, 9).map((e) => e[9].slice(0, 2).map((v) => v / 10))}`);
  assert.deepEqual(SOUTHERN.filter((p) => wet(p[3], p[4])).map((p) => p[0]), []);
});

test('no two places in the south have the same name on the map', () => {
  const names = SOUTHERN.map((p) => signed(p[0]));
  assert.equal(new Set(names).size, names.length, names.join());
  assert.equal(signed('στο μετρό, στον Άλιμο'), 'Άλιμο');
  assert.equal(signed('στον Νέο Κόσμο, στο μετρό'), 'Νέο Κόσμο');
  assert.deepEqual(['στις Ομπρέλες, στην παραλία', 'στου Ζωγράφου'].map(signed), ['Ομπρέλες', 'Ζωγράφου']);
});
