// What is planted round the flats of quiet streets: only where it can be seen, never in a house, on a pavement or before a door.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pointInRing } from '../../tools/grid.mjs';
import { asTrees, cutBack, gardens } from './gardens.js';

/** A block of flats twelve metres wide, with its front to the north, where the street is. */
const house = (x, z, seed, more = {}) => ({ style: 0, homely: true, seed, rings: [[[x + 12, z, 1], [x, z, 0], [x, z + 10, 0], [x + 12, z + 10, 0]].reverse().map((p, i, all) => [p[0], p[1], all[(i + 1) % 4][1] === z && p[1] === z ? 1 : 0])], ...more });
const street = (list, more = {}) => gardens(list, { hedged: () => false, door: () => 6, toKerb: (x, z, most = 99) => Math.min(most, Math.abs(z - 40)), taken: [], paved: (x, z) => z < 42, ...more });
const row = (more) => Array.from({ length: 12 }, (_, k) => house(8 + k * 19, 44, 100 + k * 7, more));

test('the yards of quiet streets are planted, and nothing stands in a wall, on the pavement or out of sight', () => {
  const list = row(), all = street(list);
  assert.ok(all.length > 12 && all.length < 70, `${all.length} plants for twelve houses`);
  for (const [x, z, kind, size] of all) {
    assert.ok(!list.some((b) => pointInRing(x, z, b.rings[0])), 'in a house');
    assert.ok(z > 42 && z < 49.1, `${z}`);
    assert.ok([0, 3, 6, 7].includes(kind) && size > 0.5 && size < 1.4);
  }
  for (const [k, a] of all.entries()) for (const b of all.slice(k + 1)) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 2.6);
});

test('nobody has to climb over a bush to get to the door', () => {
  const fronts = street(row()).filter(([, z]) => z < 44);
  assert.ok(fronts.length > 2 && fronts.every(([x]) => row().every((b) => Math.abs(x - (b.rings[0][0][0] + b.rings[0][2][0]) / 2) > 1.5)));
});

test('houses with shops or a yard of their own have none, and a front with a hedge has nothing before it', () => {
  assert.equal(street(row({ homely: false })).length, 0);
  assert.equal(street(row({ own: { i: 0, back: 2 } })).length, 0);
  assert.ok(street(row(), { hedged: () => true }).every(([, z]) => z > 44));
});

test('what stands there already keeps its place', () => {
  const [first] = street(row());
  assert.ok(!street(row(), { taken: [[first[0], first[1]]] }).some((p) => Math.hypot(p[0] - first[0], p[1] - first[1]) < 2.6));
});

test('they are written as the map writes its trees', () => assert.deepEqual([...asTrees([[1.5, 2, 6, 0.75, 0.1]])], [75, 100, 6, 75]));

test('a thicket by the kerb is cut back, or becomes an oleander, and everything else stays as it is', () => {
  const at = (z, kind, size) => [500, z * 50, kind, size], T = Int16Array.from([...at(0.6, 7, 100), ...at(2.2, 7, 125), ...at(4.5, 7, 100), ...at(0.6, 1, 100), ...at(0.6, 6, 120)]);
  cutBack(T, (x, z, most) => Math.min(most, z)); // the kerb is at 0
  const rows = [0, 1, 2, 3, 4].map((k) => [...T.slice(k * 4 + 2, k * 4 + 4)]);
  assert.deepEqual(rows, [[6, 90], [7, 63], [7, 100], [1, 100], [6, 120]]);
  const once = [...T];
  cutBack(T, (x, z, most) => Math.min(most, z));
  assert.deepEqual([...T], once, 'the same when the piece comes again');
});
