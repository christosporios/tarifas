// What the GPS draws of the petrol stations: a sign where one stands, and else how far the nearest one is and on which side.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KINDS } from '../ui/atlas.js';
import { paint } from './gps-screen.js';

globalThis.Path2D ??= class { constructor(d) { this.d = d; } };
/** Paints, and returns the signs with a pump and the text, as places on the screen, and how far round each thing was turned. */
function drawn(s, small) {
  const signs = [], wrenches = [], texts = [], turns = [], stack = [];
  let at = [0, 0];
  const does = {
    save: () => stack.push(at), restore: () => (at = stack.pop()), setTransform: () => (at = [0, 0]), translate: (x, y) => stack.length && (at = at[2] ? at : [at[0] + x, at[1] + y]), scale: () => (at = [...at, true]),
    rotate: (a) => turns.push(a), fill: (path) => path?.d === KINDS.fuel.sign ? signs.push(at.slice(0, 2)) : path?.d === KINDS.garage.sign && wrenches.push(at.slice(0, 2)), fillText: (t, x, y, w) => texts.push({ t, x, w }), measureText: (t) => ({ width: t.length * 14 }), createLinearGradient: () => ({ addColorStop() {} }),
  };
  const g = new Proxy({}, { get: (o, k) => does[k] ?? o[k] ?? (() => {}), set: (o, k, v) => ((o[k] = v), true) }), [W, H] = small ? [352, 198] : [640, 360];
  paint(g, W, H, { nav: { hash: { query: () => [] } }, x: 0, z: 0, h: 0, line: [], end: null, shows: 'idle', says: '', left: 500, time: 60, ...s }, small);
  return { signs, wrenches, texts: texts.map(({ t }) => t), turns, W, H };
}
const near = (x, z) => ({ fuel: [{ x, z }], next: { s: { x, z }, metres: Math.hypot(x, z) } });

for (const small of [false, true]) for (const shows of ['idle', 'way']) test(`petrol on the GPS, ${small ? 'phone' : 'computer'}, ${shows}`, () => {
  const ahead = drawn({ shows, ...near(120, 8) }, small), [[x, y]] = ahead.signs, mid = shows === 'way' ? (ahead.W * (1 + (small ? 0.47 : 0.3))) / 2 : ahead.W / 2;
  assert.ok(ahead.signs.length === 1 && x > mid && x < ahead.W && y > 0 && y < ahead.H * 0.6, `${ahead.signs}`);
  assert.ok(!ahead.texts.includes('140 μ'), 'it is in sight, so nothing else is said');
  assert.ok(drawn({ shows, ...near(200, -560) }, small).texts.includes('700 μ'), 'a long way off to the side it says how far');
  const right = drawn({ shows, ...near(0, 1000) }, small);
  assert.equal(right.signs.length, 1);
  assert.ok(right.texts.includes('1,2 χλμ'), `${right.texts}`);
  assert.ok(right.turns.some((a) => Math.abs(a - Math.PI / 2) < 0.01), 'the arrow points to the right');
  assert.ok(right.signs[0][0] > (shows === 'way' ? right.W * (small ? 0.47 : 0.3) : 0), 'not under the blue sign');
});
test('a garage in sight has its own sign, and the nearest petrol station is still in the corner', () => {
  for (const small of [false, true]) {
    const { signs, wrenches, texts } = drawn({ ...near(200, -560), garages: [{ x: 120, z: 8 }, { x: 4000, z: 0 }] }, small);
    assert.deepEqual([signs.length, wrenches.length, texts.includes('700 μ')], [1, 1, true]);
  }
});
test('no petrol while it is off, or looks for its satellites', () => {
  for (const shows of ['off', 'sky', 'bye']) assert.equal(drawn({ shows, ...near(120, 8) }).signs.length, 0);
});
