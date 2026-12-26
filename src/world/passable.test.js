// Houses give way where a street is too narrow for a cab: tools/passable.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { cut, LEAST, narrow, passable } from '../../tools/passable.mjs';
import { Hash, pointInRing, ringArea } from '../../tools/grid.mjs';

const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], lane = { cls: 4, hw: 2.4, pts: [[0, 0], [60, 0]] };
/** A town of these houses, and what passable() makes of it. */
function town(rings, edges = [lane], keep = () => false) {
  const hash = new Hash(40), houses = rings.map((r) => ({ rings: [r] })), at = (x, z) => houses.find((h) => h.rings && pointInRing(x, z, h.rings[0]));
  for (const h of houses) hash.insert(...h.rings[0][0], ...h.rings[0][2], h);
  const { streets, done } = passable({ edges, hash, at, keep });
  for (const [h, r] of done) h.rings = r;
  return { houses, streets, done, at };
}

test('a lane with room for a cab stays as it is', () => {
  const { done, streets } = town([box(5, 1.6, 25, 12), box(5, -12, 25, -1.6)]);
  assert.equal(done.size + streets.size, 0);
  assert.deepEqual(narrow(lane, () => null), []);
});
test('where it is too narrow both houses lose a strip, and no more than that', () => {
  const { houses, done, at } = town([box(5, 0.8, 25, 12), box(5, -12, 25, -0.8), box(40, 2, 50, 12)]);
  assert.equal(done.size, 2);
  assert.deepEqual(narrow(lane, at), []);
  for (const h of houses.slice(0, 2)) assert.ok(ringArea(h.rings[0]) > 0 && Math.abs(ringArea(h.rings[0]) - 210) < 3, `${ringArea(h.rings[0])} m² of 224`);
});
test('where the map says that the road runs under a house, it keeps its width and a pavement', () => {
  const road = { ...lane, cls: 2, full: 3.6, tags: { covered: 'yes' } }, { houses, done } = town([box(20, -4, 34, 30)], [road]);
  assert.equal(done.size, 1);
  for (const [, z] of houses[0].rings[0]) assert.ok(z > 4.9, `a wall ${z} m from the middle`);
});
test('a house across the street opens, and its larger half stays', () => {
  const { houses, at } = town([box(20, -4, 34, 11)]);
  assert.deepEqual(narrow(lane, at), []);
  assert.ok(Math.abs(ringArea(houses[0].rings[0]) - 14 * 9.5) < 3);
});
test('two houses that leave room each, but not together', () => {
  const pair = [box(10, -0.5, 20, 9), box(20.5, -9, 30, 0.5)], { done, at } = town(pair);
  assert.equal(done.size, 2);
  assert.deepEqual(narrow(lane, at), []);
});
test('a lane may end at the door of a house', () => {
  assert.deepEqual(narrow(lane, (x) => x > 60.2), []);
  assert.equal(narrow(lane, (x) => x > 58).length, 1);
});
test('one of which nothing worth the name is left goes, and a famous one is not touched', () => {
  assert.deepEqual([...town([box(20, -3, 24, 2)]).done.values()], [null]);
  assert.equal(town([box(20, -3, 24, 2)], [lane], () => true).done.size, 0);
});
test('yards stay in what is left of a house', () => {
  const [, yard, none] = cut([box(0, -5, 40, 30), box(20, 10, 30, 20).reverse(), box(5, -4, 9, 1).reverse()], [[[[-5, 0], [45, 0]]]]);
  assert.deepEqual([yard, none], [box(20, 10, 30, 20).reverse(), undefined]);
  assert.ok(LEAST > 2.2);
});
