// The boats of the marinas lie in the water, beside each other and not in each other: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boats } from '../../tools/boats.mjs';

// a harbour of 160 m by 120 m with one pier in the middle, and the open sea south of its mole
const basin = [[0, 0], [160, 0], [160, 120], [0, 120]], sea = [[-900, 140], [1000, 140], [1000, 1500], [-900, 1500]], pier = [[80, 0], [80, 60]];
const coast = { ring: [...sea, [0, 0], [0, 0], [0, 0]], islands: [], piers: [{ pts: pier, area: false }], marinas: [[[-5, -5], [165, -5], [165, 125], [-5, 125]]] };
const water = (x0, z0, x1, z1) => [basin, sea].filter((r) => r[0][0] < x1 && r[2][0] > x0 && r[0][1] < z1 && r[2][1] > z0);
// the quays of the basin, as an island turned inside out
const list = boats({ ...coast, islands: [basin] }, water, [[[120, 100], [160, 100], [160, 120], [120, 120]]]);
const corners = ([x, z, way, , long]) => [[1, 0], [-1, 1], [-1, -1], [0, 1], [0, -1]].map(([u, v]) => { const c = Math.cos(way / 1000), s = Math.sin(way / 1000), a = (u * long) / 20, b = (v * long * 0.13) / 10; return [x / 10 + a * c - b * s, z / 10 + a * s + b * c]; });

test('a marina is full of boats, and all of them are in its water', () => {
  assert.ok(list.length > 60, `${list.length} boats`);
  for (const b of list) for (const [x, z] of corners(b)) {
    assert.ok(x > 0 && x < 160 && z > 0 && z < 120, `a boat at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    assert.ok(Math.abs(x - 80) > 1 || z > 60.5, 'a boat on the pier');
    assert.ok(!(x > 121 && z > 101), 'a boat where a ship lies');
  }
});
test('no two of them touch, and one can still get out between them', () => {
  for (const a of list) for (const b of list) if (a !== b) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) / 10 > 1.2);
  const middle = list.filter(([x, z]) => Math.abs(x / 10 - 40) < 4 && z / 10 > 25 && z / 10 < 95);
  assert.equal(middle.length, 0);
});
test('a harbour that only the city’s own list knows has its boats too, and they are small where the fishermen are', () => {
  const nobody = { ...coast, islands: [basin], piers: [], marinas: [] }, ring = coast.marinas[0];
  assert.equal(boats(nobody, water, []).length, 0);
  assert.ok(boats(nobody, water, [], { moor: [ring] }).length > 50);
  const fishing = boats(nobody, water, [], { moor: [ring], small: [[80, 60, 300]] });
  assert.ok(fishing.length > 50 && fishing.every((b) => b[4] < 110), `${Math.max(...fishing.map((b) => b[4]))}`);
});
