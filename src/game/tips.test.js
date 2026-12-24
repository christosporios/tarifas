import test from 'node:test';
import assert from 'node:assert/strict';
import { Tips } from './tips.js';

const game = () => {
  const g = { said: [], notes: [], car: { v: 0 }, hud: { tip: (key, text) => g.said.push([key, text]) }, record: { note: (...n) => g.notes.push(n), use() {} } };
  return g;
};
const push = (tips, secs, gas = 1) => {
  let stuck;
  for (let t = 0; t < secs; t += 0.03) stuck = tips.blocked(0.03, gas);
  return stuck;
};

test('whoever pushes against a tree hears how to back out, once each time and three times in all', () => {
  const g = game(), tips = new Tips(g, null);
  assert.equal(push(tips, 1), false, 'not at once: anybody starts slowly');
  assert.equal(push(tips, 5), true);
  assert.deepEqual([g.said.length, g.said[0][0]], [1, 'S']);
  for (let n = 0; n < 4; n++) push(tips, 0.1, 0), push(tips, 2);
  assert.deepEqual([g.said.length, g.notes.length, g.notes.at(-1)[1].told], [3, 5, false]);
});
test('nobody hears it who moves, stands without gas, or goes backwards', () => {
  const g = game(), tips = new Tips(g, {});
  assert.equal(push(tips, 9, 0), false);
  g.car.v = 3;
  assert.equal(push(tips, 9), false);
  g.car.v = -3;
  assert.equal(push(tips, 9), false);
  g.car.v = 0.1;
  assert.equal(push(tips, 2), true);
  assert.deepEqual(g.said.map(([key]) => !!key), [false], 'with thumbs there is no key');
});
