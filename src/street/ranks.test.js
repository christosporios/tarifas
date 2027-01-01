import test from 'node:test';
import assert from 'node:assert/strict';
import { whole } from '../../tools/halfup.mjs';
import { ROADS } from '#here';
import { RankCabs } from './ranks.js';

const nav = whole(), [row] = ROADS.cabs, run = (car, seconds, each = () => {}) => {
  const g = { nav, car, traffic: { cars: [] }, others: { near: [] } }, r = new RankCabs({ g });
  for (let t = 0; t < seconds * 20; t++) r.update(0.05, true), each(r.solid, t / 20);
  return r;
};
const far = { x: row.at[0] + 90, z: row.at[1] + 30, len: 4.5 };
test('the cabs of a rank move up as the first one leaves, and none runs into another', () => {
  const left = new Set();
  let least = Infinity;
  const r = run(far, 240, (all) => {
    for (const c of all) { assert.ok(Number.isFinite(c.x + c.z + c.h)); if (c.gone) left.add(c.licence); for (const o of all) if (o !== c) least = Math.min(least, Math.hypot(o.x - c.x, o.z - c.z)); }
  });
  assert.ok(left.size >= 5, `${left.size} left`);
  assert.ok(least > 4.6, `${least} m from one to the next`);
  assert.ok(r.solid.filter((c) => !c.gone).length > row.spots.length / 2);
});
test('they wait behind a car that stands in their way', () => {
  const [a, b] = row.spots, l = Math.hypot(a[0] - b[0], a[1] - b[1]), car = { x: a[0] + ((a[0] - b[0]) * 14) / l, z: a[1] + ((a[1] - b[1]) * 14) / l, len: 4.5, deck: 0 };
  run(car, 60, (all) => { for (const c of all) { const u = ((c.x - car.x) * (a[0] - b[0]) + (c.z - car.z) * (a[1] - b[1])) / l, v = ((c.z - car.z) * (a[0] - b[0]) - (c.x - car.x) * (a[1] - b[1])) / l; assert.ok(Math.abs(u) > 4.5 || Math.abs(v) > 1.85, `${u} ${v}`); } });
});
test('nobody is there for a player who is far away', () => assert.equal(run({ x: 0, z: 0 }, 1).solid.length, 0));
