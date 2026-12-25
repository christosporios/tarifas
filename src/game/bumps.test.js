// What crashes cost, and when a passenger has had enough of them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cost, feel, patience } from './bumps.js';

const wall = (own) => ({ own, force: own, kind: 'wall' });
/** A ride with crashes at the given seconds: [when, how fast]. What was said to each of them, and the ride. */
function drive(crashes, { limit = 1, stays = false, secs = 120 } = {}) {
  const R = { t: 0, hits: 0 }, said = [];
  for (let i = 0; i < secs * 20 && said.at(-1) !== 'enough'; i++) {
    R.t = i / 20;
    const b = feel(R, crashes.filter(([at]) => Math.round(at * 20) === i).map(([, v]) => (typeof v === 'number' ? wall(v) : v)), 1 / 20, limit, stays);
    if (b) said.push(b.says);
  }
  return { R, said };
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a}, not ${b}`);

test('a scratch costs little, a real crash a lot, and never more than so much', () => {
  near(cost(1.7), 0.05), near(cost(3), 0.1), near(cost(5.5), 0.15), near(cost(10), 0.3), near(cost(14), 0.4), near(cost(30), 0.4);
});
test('leaning on something is no crash, and neither is what comes out of a colleague running into the cab', () => {
  assert.deepEqual(drive([[1, 1.2]]).said, []);
  const { R, said } = drive([[1, { own: 0, force: 9, kind: 'car' }], [1.5, 8], [20, 3]]);
  assert.deepEqual([said, R.hits], [['light'], 1]);
});
test('a scrape and the wall behind it are one crash, by the harder of the two', () => {
  const { R, said } = drive([[1, 2], [1.2, 14], [2, 3]]);
  assert.deepEqual([said, R.hits], [['heavy'], 1]), near(R.hurt, 0.4);
  const late = drive([[1, 2], [3, 14]]); // the wall comes later: the rest is paid then
  assert.deepEqual([late.said, late.R.hits], [['light', 'heavy'], 1]), near(late.R.hurt, 0.4);
});
test('they warn once before they get out, however hard it was', () => {
  assert.deepEqual(drive([[1, 30], [10, 30], [20, 30], [30, 30]]).said, ['heavy', 'last', 'enough']);
});
test('small ones, or a long way between two, make nobody get out', () => {
  assert.ok(!drive(Array.from({ length: 8 }, (_, i) => [5 + i * 14, 2])).said.includes('enough'));
  assert.deepEqual(drive([[1, 14], [90, 14], [180, 14], [270, 14]], { secs: 300 }).said, ['heavy', 'heavy', 'heavy', 'heavy']);
});
test('on the first ride and close to the destination they stay, but it costs the same', () => {
  const { R, said } = drive([[1, 30], [10, 30], [20, 30], [30, 30]], { stays: true });
  assert.deepEqual(said, ['heavy', 'heavy', 'heavy', 'heavy']), near(R.hurt, 1.6);
});
test('on a phone it takes more', () => {
  const crashes = [[1, 14], [10, 14], [20, 11]];
  assert.ok(drive(crashes, { limit: patience(false) }).said.includes('enough'));
  assert.ok(!drive(crashes, { limit: patience(true) }).said.includes('enough'));
});
