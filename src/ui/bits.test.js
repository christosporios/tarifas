import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY } from '#here';
import { SIDES, partOf, sideOf } from './bits.js';

const at = (degrees, was) => SIDES[sideOf((degrees * Math.PI) / 180, was && SIDES.indexOf(was))];

test('the word under the arrow says where it points, all the way round', () => {
  assert.deepEqual([0, 30, -30, 60, 120, 150, 180, -180, -150, -120, -60].map((d) => at(d)), ['μπροστά', 'μπροστά', 'μπροστά', 'δεξιά', 'δεξιά', 'πίσω', 'πίσω', 'πίσω', 'πίσω', 'αριστερά', 'αριστερά']);
});

test('at the edge between two sides the word stays, and a little further it changes', () => {
  assert.equal(at(47, 'μπροστά'), 'μπροστά');
  assert.equal(at(43, 'δεξιά'), 'δεξιά');
  assert.equal(at(55, 'μπροστά'), 'δεξιά');
  assert.equal(at(-133, 'πίσω'), 'πίσω');
  assert.equal(at(-125, 'πίσω'), 'αριστερά');
});

test('the map opens on the part of the city that the cab is in, and does not say where in it', () => {
  const at = (x, z) => Object.values(partOf({ x, z }, CITY.heart));
  assert.deepEqual([at(0, 0), at(-1100, -700), at(2300, -3200)], [[250, -900], [250, -900], [250, -900]]); // Syntagma, Omonia's side, Ampelokipoi: as ever
  assert.deepEqual([at(-7700, 4200), at(1900, 12300)], [[-8000, 4000], [2000, 12000]]); // Piraeus, Glyfada
  assert.deepEqual(at(-7100, 3300), at(-8900, 4900)); // the whole square opens alike
  for (let x = -13000; x < 9000; x += 370) for (let z = -6000; z < 15000; z += 370) {
    const [a, b] = at(x, z);
    assert.ok(Math.max(Math.abs(a - x), Math.abs(b - z)) <= 2400, `${x} ${z}: the narrow side of a phone shows 2,600 m each way`);
  }
});
