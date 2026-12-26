// A cab that is set down on a street stands on it, and not in the living room of a house that the map has put on the road.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { behind, CHUNK, Hash, X0, Z0 } from '../../tools/geo.mjs';
import { Nav } from '../game/nav.js';
import { Car } from './drive.js';

const file = (f) => fs.readFileSync(new URL(`../../public/${f}`, import.meta.url)), read = (f) => JSON.parse(file(f));
/** A city of these houses, each a list of corners, and parked cars [x, z, heading]. */
const town = (houses, parked = []) => {
  const walls = new Hash(12), all = houses.map((ring) => ring.map((p, i) => [...p, ...ring[(i + 1) % ring.length], 12]));
  for (const w of all.flat()) walls.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w);
  return { H: () => 0, rocks: null, around: () => [{ walls, d: { solid: parked.flat() } }], housed: (x, z) => all.some((h) => behind(h, x, z)) };
};
/** A street of 60 metres that runs east, with its lane `lane` metres to the right of the middle. */
const street = (lane, hw, one = 1) => ({ at: (e, s) => [s, 0, 1, 0], e: { hw, one, len: 60, fwd: [lane] } });
const put = (city, { at, e }, s = 30, clear) => {
  const car = new Car(city, { offRoad: () => false });
  car.place(-99, -99, 1);
  return { car, there: car.land({ at }, { e, s }, clear) };
};

test('in its lane where there is room for it', () => {
  const { car, there } = put(town([[[0, -20], [60, -20], [60, -9], [0, -9]]]), street(1.5, 5, 0));
  assert.deepEqual([there, car.x, car.z, car.h], [true, 30, 1.5, 0]);
});
test('beside its lane where a house stands on that', () => {
  const { car, there } = put(town([[[0, -20], [60, -20], [60, -0.5], [0, -0.5]]]), street(-0.65, 2.4));
  assert.ok(there && car.x === 30 && car.z > 0.38 && car.z < 1, `${car.z}`);
  assert.ok(!car.indoors);
});
test('further along where the street is full, and nowhere if all of it is', () => {
  const block = [[24, -20], [36, -20], [36, 20], [24, 20]], { car, there } = put(town([block], [[42, 0, 0]]), street(0, 2.4)); // a house across the road, and a car behind it
  assert.ok(there && Math.abs(car.x - 30) > 6 + 2 && (Math.abs(car.x - 42) > 4 || Math.abs(car.z) > 1.7), `${car.x} ${car.z}`);
  const full = put(town([[[-9, -20], [70, -20], [70, 20], [-9, 20]]]), street(0, 2.4));
  assert.deepEqual([full.there, full.car.x, full.car.z, full.car.h], [false, -99, -99, 1], 'it stays where it was');
  const taken = put(town([]), street(0, 2.4), 30, (x) => x > 40); // somebody else stands there
  assert.ok(taken.there && taken.car.x > 40);
});

test('at the corner of Arachovis and Charilaou Trikoupi, where one was put behind the wall of a house and stayed there', async () => {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
  globalThis.ImageBitmap ??= class {};
  globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
  globalThis.fetch = async (u) => new Response(file(new URL(u, 'http://x').pathname.slice(1)));
  const { work } = await import('../world/chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok)), [x, z] = [184.65, -1050.77];
  await ask({ type: 'init', height: new Uint8Array(file('map/height.bin')).buffer, look: true, squares: 3 });
  const { r, error } = await ask({ type: 'base', i: Math.floor((x - X0) / CHUNK), j: Math.floor((z - Z0) / CHUNK) });
  assert.ok(!error, error);
  const { col, homes } = r.bld, houses = [];
  let n = 0;
  for (const k of homes) houses.push(Array.from({ length: k }, () => [col[n++ * 5], col[(n - 1) * 5 + 1]]));
  assert.ok(houses.length > 50 && n * 5 <= col.length);
  for (let k = 0, m = 0; k < homes.length; m += homes[k++]) assert.ok(Math.hypot(col[m * 5] - col[(m + homes[k] - 1) * 5 + 2], col[m * 5 + 1] - col[(m + homes[k] - 1) * 5 + 3]) < 0.06, 'the walls go round each house');
  const nav = new Nav().read(read('map/graph.json'), read('map/places.json')), q = nav.nearest(x, z, 20, (e) => e.cls < 5), [mx, mz, dx, dz] = nav.at(q.e, q.s, 1), lane = -0.65, city = town(houses);
  q.e.fwd = [lane]; // where it was while cars were parked there
  assert.ok(city.housed(mx - dz * lane, mz + dx * lane), 'the house still stands on the lane');
  const car = new Car(city, { offRoad: () => false });
  assert.ok(car.land(nav, q) && !car.indoors && Math.hypot(car.x - x, car.z - z) < 13);
});
