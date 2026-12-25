// Small streets go down the middle between their houses (tools/middle.mjs), and nothing else moves.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Hash, pointInRing } from '../../tools/grid.mjs';
import { middle, spared } from '../../tools/middle.mjs';

const rect = (x0, z0, x1, z1) => ({ rings: [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]]] });
/** streets: [from, to, class, points]. */
function run(places, streets, houses, more = {}) {
  const nodes = places.map(([x, z]) => ({ x, z })), edges = streets.map(([a, b, cls = 4, pts], i) => ({ i, a, b, cls, hw: 2.4, pts: pts || [[...places[a]], [...places[b]]] })), hash = new Hash(40);
  for (const b of houses) hash.insert(...b.rings[0][0], ...b.rings[0][2], b);
  const inside = (x, z) => [...hash.query(x, z, x, z)].find((b) => pointInRing(x, z, b.rings[0])) || null;
  return { nodes, edges, moved: middle({ nodes, edges, houses, inside, still: (e) => e.cls <= 2, ...more }) };
}
const near = (v, w, off, said) => assert.ok(Math.abs(v - w) < off, `${said}: ${v}, not ${w}`);
const row = (z0, z1, from = 0, to = 100) => rect(from, z0, to, z1);

test('a street with a wall in it moves to the middle, its junctions as well', () => {
  const { nodes, edges } = run([[0, 0], [100, 0]], [[0, 1]], [row(-12, -1), row(8, 20)]);
  for (const n of nodes) near(n.z, 3.5, 0.3, 'junction');
  for (const p of edges[0].pts) near(p[1], 3.5, 0.3, 'point');
  assert.equal(edges[0].pts.length, 2);
  assert.deepEqual(edges[0].pts[0], [nodes[0].x, nodes[0].z]);
});

test('even one that runs through the houses', () => {
  const { edges } = run([[0, 0], [100, 0]], [[0, 1]], [row(-14, 1), row(9, 20)]);
  for (const p of edges[0].pts) near(p[1], 5, 0.4, 'point');
});

test('where there is room on both sides, or no house at all, nothing moves', () => {
  assert.equal(run([[0, 0], [100, 0]], [[0, 1]], [row(-20, -5.5), row(7, 20)]).moved.size, 0);
  assert.equal(run([[0, 0], [100, 0]], [[0, 1]], []).moved.size, 0);
});

test('it keeps to its junction with an avenue, and the avenue stays where it is', () => {
  const { nodes, edges } = run([[0, 0], [100, 0], [0, -80], [0, 80]], [[0, 1], [2, 0, 1], [0, 3, 1]], [row(-12, -1, 12), row(8, 20, 12)]);
  assert.deepEqual([nodes[0], nodes[2], edges[1].pts, edges[2].pts], [{ x: 0, z: 0 }, { x: 0, z: -80 }, [[0, -80], [0, 0]], [[0, 0], [0, 80]]]);
  assert.deepEqual(edges[0].pts[0], [0, 0]);
  near(edges[0].pts.at(-1)[1], 3.5, 0.4, 'far end');
});

test('two that cross both find their middle', () => {
  const block = (x, z) => rect(x, z, x + 60, z + 60), houses = [block(-62, -61), block(6, -61), block(-62, 7), block(6, 7)]; // a street of 8 m each way, 2 m and 3 m beside the lines on the map
  const { nodes } = run([[0, 0], [-60, 0], [60, 0], [0, -60], [0, 60]], [[1, 0], [0, 2], [3, 0], [0, 4]], houses);
  near(nodes[0].x, 2, 0.4, 'x'), near(nodes[0].z, 3, 0.4, 'z');
});

test('it does not come nearer to the street beside it than to its own houses', () => {
  const { edges } = run([[0, 0], [100, 0], [0, 8], [100, 8]], [[0, 1], [2, 3, 2]], [row(-12, -3)]);
  for (const p of edges[0].pts) assert.ok(p[1] < 1.6, `${p[1]}`);
});

test('streets under a bridge or beside tracks are left out, and those further away are not', () => {
  const street = (...pts) => ({ pts }), under = street([-400, 0], [400, 0]), beside = street([1000, 0], [1000, 90]), away = street([0, 200], [300, 200]), further = street([1040, 0], [1040, 90]);
  assert.deepEqual([...spared([under, beside, away, further], [{ x: 3, z: 1 }], [[[1015, -200], [1015, 200]]])], [under, beside]);
});
