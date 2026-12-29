// What is found along the kerbs: that the bins stand where a car was parked and nowhere else, that every player meets the same ones, and that there is about as much of everything as in photographs of the real streets.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { open, Town } from '../../tools/halfup.mjs';
import { MARCHES, MARKETS } from '../cities/athens/closed.js';
import { settle, stones, weeds, yellow } from './kerbs.js';

const SHUT = [...MARKETS, ...MARCHES], town = new Town();
const piece = (key, shut = SHUT) => {
  const [i, j] = key.split('_').map(Number), c = open(town.files.get(key)[0]), was = { cars: c.s.cars || [], stuff: c.s.stuff || [] };
  (c.ox = X0 + i * CHUNK), (c.oz = Z0 + j * CHUNK);
  settle(c, shut);
  return { c, was };
};
const some = [...town.files.keys()].sort().filter((_, k) => k % 9 === 0).map((key) => ({ key, ...piece(key) }));
const four = (A) => Array.from({ length: A.length / 4 }, (_, k) => [A[k * 4] / 50, A[k * 4 + 1] / 50, A[k * 4 + 2] / 1000, A[k * 4 + 3]]);

test('a set of bins stands where one car was parked, and reaches no further out or along the kerb than it did', () => {
  let sets = 0, bins = 0;
  for (const { key, c, was } of some) {
    const left = new Set(four(c.s.cars || []).map(String)), gone = four(was.cars).filter((s) => !left.has(String(s)));
    assert.equal(left.size + gone.length, was.cars.length / 4, key);
    for (const [x, z, a] of c.bins) {
      assert.ok([x, z, a].every(Number.isFinite), key);
      const car = gone.find(([X, Z, h]) => Math.abs((x - X) * Math.cos(h) + (z - Z) * Math.sin(h)) + 0.63 < 2.6 && Math.abs((z - Z) * Math.cos(h) - (x - X) * Math.sin(h)) < 0.65);
      assert.ok(car && car[3] < 4000, `${key}: a bin at ${x}, ${z} where no car was`);
    }
    for (const [x, z] of gone) assert.ok(c.bins.some(([X, Z]) => Math.hypot(X - x, Z - z) < 1.2), `${key}: a car is gone and no bin came`);
    (sets += gone.length), (bins += c.bins.length);
  }
  assert.ok(bins > sets * 1.6 && bins < sets * 2.4, `${bins} bins in ${sets} sets`);
});

test('they are the same for everybody, and keep away from each other and from streets with a market or a march', () => {
  for (const { key, c } of some.slice(0, 12)) assert.deepEqual(piece(key).c.bins, c.bins);
  const off = (x, z, [, , ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
  let kept = 0;
  for (const s of SHUT) {
    const i = Math.floor(((s[2] + s[4]) / 2 - X0) / CHUNK), j = Math.floor(((s[3] + s[5]) / 2 - Z0) / CHUNK), key = `${i}_${j}`;
    if (!town.files.has(key)) continue;
    const near = ({ c }) => c.bins.filter(([x, z]) => off(c.ox + x, c.oz + z, s) < 25).length;
    assert.equal(near(piece(key)), 0, `${s}`), (kept += near(piece(key, [])));
  }
  assert.ok(kept > 0, 'the rule keeps nothing away');
});

test('none stands on an island between two roads', () => {
  // beside Βουλιαγμένης, Γεωργίου Παπανικολάου and Ποσειδώνος, where some did
  for (const [x, z] of [[2006, 11379], [2526, 609], [-757, 9825]]) {
    const { c } = piece(`${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`);
    assert.ok(c.bins.every(([X, Z]) => Math.hypot(c.ox + X - x, c.oz + Z - z) > 4), `a bin at ${x}, ${z}`);
  }
});

test('as much of it as in the photographs: bins every now and then, few kerbs yellow, weeds in some streets', () => {
  let cars = 0, now = 0, long = 0, paint = 0, tiles = 0, less = 0;
  for (const { c, was } of some) {
    (cars += was.cars.length / 4), (now += (c.s.cars || []).length / 4);
    const all = stones(c), y = yellow(c);
    assert.equal(y.length, all.length), all.forEach((s, k) => ((long += s.l), (paint += y[k] * s.l)));
    const w = weeds(c, true);
    assert.ok(w.every((q) => q.slice(0, 9).every(Number.isFinite) && q[6] <= 2.61 && q[7] < 0.9)), (tiles += w.length), (less += weeds(c, false).length);
  }
  assert.ok(1 - now / cars > 0.05 && 1 - now / cars < 0.14, `${1 - now / cars} of the parked cars made room`);
  assert.ok(paint / long > 0.01 && paint / long < 0.06, `${paint / long} of the kerbs are yellow`);
  assert.ok((tiles * 2.6) / long > 0.03 && (tiles * 2.6) / long < 0.2, `${(tiles * 2.6) / long} of the kerbs have weeds`);
  assert.ok(less < tiles * 0.75, `${less} and ${tiles}`);
});
