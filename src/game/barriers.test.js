// The barriers before the terminal of the airport and the toll stations: what a stay costs, who gets through, and that every road there passes between them.
import test from 'node:test';
import assert from 'node:assert/strict';
import roads from '../cities/athens/roads.js';
import { beside, comes, laneAt, lifts, stay } from './barriers.js';

test('ten minutes are free, then five euros, then one for every minute', () => {
  for (const [minutes, euros] of [[0, 0], [9.9, 0], [10, 0], [10.1, 5], [20, 5], [20.5, 6], [31, 16]]) assert.equal(stay(minutes * 60000), euros, `${minutes} minutes`);
});
test('a barrier knows its lanes, and opens only the one that a car comes along', () => {
  for (const g of [...roads.gates, ...roads.tolls]) for (const [k, l] of g.lanes.entries()) {
    const at = (u) => ({ x: g.at[0] + g.way[0] * u - g.way[1] * l, z: g.at[1] + g.way[1] * u + g.way[0] * l, v: 8, len: 4.4 });
    assert.equal(laneAt(g, beside(g, at(-9).x, at(-9).z)[1]), k);
    assert.deepEqual(g.lanes.map((_, n) => comes(g, n, at(-9), false)), g.lanes.map((_, n) => n === k));
    assert.ok(!comes(g, k, at(-60), false) && !comes(g, k, at(12), false) && !comes(g, k, at(-9), true));
  }
});
test('the lanes of a barrier are wide enough for a cab beside its island', () => {
  for (const { lanes, wide, toll } of [...roads.gates, ...roads.tolls]) for (let k = 1; k < lanes.length; k++) assert.ok(lanes[k] - lanes[k - 1] >= (toll ? 2.9 : 3) - 1e-9 && (!toll || Math.abs(lanes[k] - lanes[k - 1] - wide) < 1e-9));
});
test('a bar does not open for a car behind the player who has not paid, and does for one before them', () => {
  const g = roads.tolls[0], k = g.pass[0], at = (u) => ({ x: g.at[0] + g.way[0] * u - g.way[1] * g.lanes[k], z: g.at[1] + g.way[1] * u + g.way[0] * g.lanes[k], v: 6, len: 4.4 }), no = () => false;
  assert.deepEqual([lifts(g, k, [at(-9)], no, false), lifts(g, k, [at(-9)], no, false, -3), lifts(g, k, [at(-4)], no, false, -10), lifts(g, k, [at(-9)], no, false, 3)], [true, false, true, true]);
});
