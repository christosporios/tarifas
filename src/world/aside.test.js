// No house of the map stands on the road, where the traffic would come out of its walls and a cab could not get through. Has the map been made anew? Then run `node tools/aside.mjs` again, and `node tools/halfup.mjs` after it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aside, astray, through } from '../../tools/aside.mjs';
import { Hash } from '../../tools/geo.mjs';
import { Town } from '../../tools/halfup.mjs';

test('no house stands on a road, and between any two of them there is room for a cab', () => {
  const { out } = astray(), all = [...out.values()].flat();
  assert.equal(all.length, 0, `${all.length}, for example one at ${all[0]?.ring[0]}: run node tools/aside.mjs`);
});

test('where both halves of the map have a piece, the tools look at the one that people see', () => {
  for (const files of new Town().files.values()) assert.ok(files.length < 2 || !files[0].startsWith('public/map'), files.join()); // as src/world/city.js does: the south's, or else the one with bridges
});

/** Streets of these points, each two metres and a half to the side of its middle. */
const map = (...streets) => {
  const hash = new Hash(20);
  streets.forEach((pts, i) => { const e = { i, cls: 4, hw: 2.5, len: 60, cum: [0, 60], pts }; pts.slice(1).forEach(([bx, bz], k) => { const [ax, az] = pts[k]; hash.insert(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), { e, k: k + 1 }); }); });
  return { hash };
};
const house = (x, z, w, d) => [[x, z], [x + w, z], [x + w, z + d], [x, z + d]];
test('one that does goes back to the pavement on the side where most of it is, or to the other one if there is a street behind it', () => {
  const one = house(20, -3, 10, 12), alone = map([[0, 0], [60, 0]]), [dx, dz] = aside(alone, one);
  assert.ok(through(alone, one).size && Math.abs(dx) < 1e-9 && Math.abs(dz - 6.5) < 1e-9, `${dx} ${dz}`); // half the road and a metre
  assert.equal(aside(map([[0, 0], [60, 0]], [[0, 14], [60, 14]]), one)[1], -12.5);
  assert.equal(aside(map([[0, 0], [60, 0]], [[0, 14], [60, 14]], [[0, -14], [60, -14]]), one), null, 'and nowhere if there is one on both sides');
});
