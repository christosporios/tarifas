// No house or famous building round Athens reaches over a kerb, and no parked car stands in a wall: the old market of Κηφισιά once did both. Has the map been made anew? Then run `node tools/trimmed.mjs` after `node tools/aside.mjs`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Hash } from '../../tools/geo.mjs';
import { cut, faults } from '../../tools/trimmed.mjs';

test('no building reaches over a kerb, and no parked car stands in a wall', async () => {
  const { pieces, posts } = await faults(), over = pieces.flatMap((p) => p.over), cars = pieces.reduce((n, p) => n + p.cars.length, 0);
  assert.equal(over.length, 0, `${over.length} houses, for example one at ${over[0]?.rings[0][0]}: run node tools/trimmed.mjs`);
  assert.equal(cars, 0, `${cars} parked cars in a wall: run node tools/trimmed.mjs`);
  assert.deepEqual([...posts], [], 'famous buildings: how far over the kerb, and where');
});

test('a house that does is cut back to just behind the kerb, and goes if too little of it is left', () => {
  const hash = new Hash(20), e = { cls: 4, hw: 3, len: 60, cum: [0, 60], pts: [[0, 0], [60, 0]] };
  hash.insert(0, 0, 60, 0, { e, k: 1 });
  const house = (z, d) => [[20, z], [30, z], [30, z + d], [20, z + d]];
  const now = cut({ hash }, house(1, 12), 9);
  assert.ok(Math.abs(Math.min(...now.map((p) => p[1])) - 3.3) < 0.02 && Math.abs(Math.max(...now.map((p) => p[1])) - 13) < 0.02, JSON.stringify(now));
  assert.equal(cut({ hash }, house(-2, 6), 9), null);
  const far = house(5, 8);
  assert.equal(cut({ hash }, far, 9), far, 'and one that does not stays as it is');
});
