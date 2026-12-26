// The houses that nobody has (tools/infill.mjs): only where a town misses them, never on a street, and each with what lowly.js needs to know.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Hash, pointInRing, ringArea } from '../../tools/grid.mjs';
import { infill, kindAt } from '../../tools/infill.mjs';
import { court, settle, wall, walls, yard } from './lowly.js';

const at = [-8000, 1500], rect = (x, z, w, d) => [[x, z], [x + w, z], [x + w, z + d], [x, z + d]].map(([a, b]) => [at[0] + a, at[1] + b]);
const street = { i: 1, cls: 4, main: 1, name: 7, hw: 4.3, walk: 2.4, lanes: 1, pts: [[-150, 0], [150, 0]].map(([x, z]) => [at[0] + x, at[1] + z]) }, FRONT = street.hw + street.walk;
const mid = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
/** mapped: [ring, style]. */
function run(mapped, more = {}) {
  const houses = new Hash(40), streets = new Hash(50);
  mapped.forEach(([r, style = 0], seed) => houses.insert(...r[0], ...r[2], { rings: [r], area: Math.abs(ringArea(r)), cx: mid(r)[0], cz: mid(r)[1], style, seed }));
  streets.insert(...street.pts[0], ...street.pts[1], { e: street, k: 1 });
  return infill({ edges: [street], houses, streets, ways: [], grounds: [], green: () => false, kind: kindAt, ours: () => true, ...more });
}
const across = Array.from({ length: 20 }, (_, k) => [rect(-140 + k * 14, -22, 13, 14)]); // the other side of the street, complete
const own = (b) => b.cz > at[1];

test('an empty side of a street in a town is filled, wall to wall, and nobody builds on the pavement', () => {
  const houses = run(across).houses.filter(own), wide = houses.reduce((s, b) => s + b.plot[1][0] - b.plot[0][0], 0);
  assert.ok(houses.length > 25 && Math.abs(wide) > 200, `${houses.length} houses, ${wide} m`);
  for (const b of houses) {
    assert.ok(b.rings[0].every(([, z]) => z - at[1] > FRONT) && ringArea(b.rings[0]) > 0 && b.levels >= 1 && b.levels <= 4 && b.height > 3 && Number.isInteger(b.seed) && b.seed < 32749, JSON.stringify(b));
    const [p, q] = b.rings[0]; // the front, seen from the street
    assert.ok(Math.abs(p[1] - q[1]) < 1e-6 && Math.abs(p[1] - at[1] - FRONT - 0.05 - b.own.back) < 1e-6, 'its first wall is the front, behind the yard');
  }
  for (const a of houses) for (const b of houses) if (a !== b) assert.ok(!pointInRing(b.cx, b.cz, a.plot), 'two on one plot');
  assert.equal(new Set(houses.map((b) => b.seed)).size, houses.length, 'told apart by their number');
  assert.ok(houses.some((b) => b.own.back > 1.8) && houses.some((b) => b.own.back === 0));
});

test('nothing is made up in a garden, a driveway, a park, a schoolyard or a wood, nor where the map has no houses, nor east of the Kifisos', () => {
  const villas = Array.from({ length: 14 }, (_, k) => [rect(-140 + k * 20, FRONT + 4, 13, 14)]), of = (r) => r.houses.filter(own).length;
  assert.equal(of(run([...across, ...villas])), 0, 'before and between villas');
  assert.equal(of(run(across, { grounds: [rect(-160, 5, 320, 40)] })), 0, 'a park');
  assert.equal(of(run(across, { green: (x, z) => z > at[1] })), 0, 'a wood');
  assert.ok(run([...across, [rect(-20, 30, 40, 20), 5]]).houses.filter(own).every((b) => Math.abs(b.cx - at[0]) > 40), 'the yard of a school');
  assert.equal(run([]).houses.length, 0, 'the country');
  assert.equal(kindAt(-3000, 1500), null);
});

test('a front tells how deep its yard is, and the wall round it stops a cab', () => {
  for (const [sort, busy, back] of [[1, 0, 0], [1, 3, 2.4], [2, 1, 3.1]]) {
    const v = sort + busy * 4 + (1 + Math.round(back * 10)) * 16;
    assert.deepEqual([wall(v), yard(v)], [[sort, busy], back]);
    assert.deepEqual([wall(sort + busy * 4), yard(sort + busy * 4) < 0], [[sort, busy], true]);
  }
  const b = { levels: 2, style: 0, homely: false, seed: 5, own: { i: 0, back: 2.5 }, rings: [[[0, 0, 1, 0], [8, 0, 2, 0], [8, 9, 0, 0], [0, 9, 0, 0]]] };
  settle(b);
  assert.ok(b.low && b.height > 6 && b.height < 6.8 && b.paint);
  assert.deepEqual(walls(b).map((l) => l.flat()), [[0, -2.5, 8, -2.5], [0, 0, 0, -2.5], [8, -2.5, 8, 0]].map((l) => l.map((v) => v + 0)));
  assert.ok(b.homely, 'no shop behind a gate');
  settle(b, true);
  assert.equal(walls(b).length, 0, 'the yard of a shop on the map is open');
});

test('a yard costs a phone less than half of the shapes, and has its wall, its gate and its stair there too', () => {
  const count = (fine) => {
    let n = 0;
    const P = { quad: () => n++, thin: () => (n += 3) };
    for (let seed = 0; seed < 200; seed++) court(P, { levels: 2, seed, tint: 0, y: 0, gf: 3.4, own: { i: 0, back: 2.6 }, rings: [[[0, 0, 1], [8, 0, 2], [8, 9, 0], [0, 9, 0]]] }, 8, (u, o, y) => [u, y, o], { R: [1, 0], F: [0, 1], N3: [0, 0, 1], R3: [1, 0, 0], UP: [0, 1, 0] }, () => 0, fine);
    return n / 200;
  };
  const [phone, fine] = [false, true].map(count);
  assert.ok(phone > 8 && phone < 18 && phone < fine / 2, `${phone} and ${fine}`);
});
