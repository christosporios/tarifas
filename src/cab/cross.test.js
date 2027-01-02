// The driver crosses themself at a church only while the road can do without them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Hash } from '../../tools/geo.mjs';
import { Ahead } from './aid.js';
import { Car } from './drive.js';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' } });
globalThis.document ??= { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing, style: {} }), addEventListener() {} };
const { Cross } = await import('./cross.js');

const NONE = { gas: 0, brake: 0, steer: 0, hand: false };
/** A street that goes east for so many metres, and a cab on it at so many km/h with a church beside it. */
function driver(kmh, { long = 500, movers = [], does = NONE } = {}) {
  const city = { H: () => 0, rocks: null, around: () => [{ walls: new Hash(12), solid: [], d: { solid: [] } }] }, nav = { churches: [[15, 8, 6]], offRoad: (x, z) => x > long || Math.abs(z) > 5 }, car = new Car(city, null), used = [];
  car.place(0, 0, 0), (car.v = kmh / 3.6);
  const g = { car, nav, cabin: { smoker: {} }, record: { use: (what) => used.push(what) }, fares: { ride: null } };
  const c = Object.assign(Object.create(Cross.prototype), { g, ahead: new Ahead(city, nav), done: new Set(), wait: 0, t: 0, fingers: { twin: { ready: true }, finish() {}, let() {} }, pose() {}, back() { this.steps = null; } });
  return { c, car, used, look: (more = {}, dt = 0.05) => c.update(dt, true, { ...does, ...more }, 0, movers) };
}
const ahead = (x, v = 0) => [{ x, z: 0, h: 0, v, len: 4.4 }];

test('on a clear and straight road once, and at a standstill three times', () => {
  const moving = driver(40), still = driver(0);
  moving.look(), still.look();
  assert.deepEqual([moving.c.on, moving.c.times, moving.used], [true, 1, ['cross']]);
  assert.deepEqual([still.c.on, still.c.times], [true, 3]);
  assert.ok(moving.c.end < 3.2 && still.c.end > 6, `${moving.c.end} ${still.c.end}`);
});
test('not before a bend, behind somebody who stands, in a turn or with a foot on the brake, and the church waits', () => {
  for (const d of [driver(40, { long: 25 }), driver(40, { movers: ahead(30) }), driver(40, { does: { ...NONE, brake: 1 } }), driver(-10), driver(0, { does: { ...NONE, gas: 1 } })]) {
    d.look();
    assert.deepEqual([d.c.on, d.c.done.size], [false, 0]);
  }
  const bent = driver(40);
  bent.car.steer = 0.4, bent.look();
  assert.equal(bent.c.on, false);
});
test('behind somebody who drives as fast it does not matter', () => {
  const d = driver(40, { movers: ahead(20, 11.2) });
  d.look();
  assert.equal(d.c.on, true);
});
test('the hand goes back at once when something comes up, and when the cab drives off', () => {
  const d = driver(40), movers = [];
  d.look();
  for (let k = 0; k < 20; k++) d.c.update(0.05, true, NONE, 0, movers);
  assert.ok(d.c.on && d.c.end > 2.9);
  for (let k = 0; k < 8; k++) d.c.update(0.05, true, NONE, 0, ahead(14));
  assert.ok(d.c.end - d.c.t < 1 && d.c.steps.at(-1).back, `${d.c.end - d.c.t} s more`);
  const off = driver(0);
  off.look();
  for (let k = 0; k < 20; k++) off.look();
  off.car.v = 3;
  for (let k = 0; k < 8; k++) off.look({ gas: 1 });
  assert.ok(off.c.end - off.c.t < 1, `${off.c.end - off.c.t} s more`);
});
test('with the right hand everywhere, and the shoulder beside it first', async () => {
  const { hand } = await import('../here/hand.js'), { V } = await import('./kit.js'), was = hand.of;
  const THREE = await import('three'), group = () => Object.assign(new THREE.Group(), {});
  const made = (left) => {
    hand.of = { ...was, left };
    const first = {}, camera = new THREE.PerspectiveCamera();
    camera.rotation.y = -Math.PI / 2;
    class Fingers { constructor(g, few, twin) { Object.assign(this, { g, twin }); } }
    const cabin = { view: { q: {} }, hands: [group(), group()], hold: { Fingers }, camera }, c = new Cross({ cabin }, first);
    c.rim = () => null, c.aim = (_, at) => at;
    return { c, first, cabin, P: c.places() };
  };
  try {
    const athens = made(false), london = made(true);
    assert.deepEqual([athens.c.k, london.c.k], [1, 0]); // the picture of London is turned round: what is the left hand in the game is the right one there
    assert.ok(athens.P.right.z > 0.1 && athens.P.left.z < -0.1 && london.P.right.z < -0.1 && london.P.left.z > 0.1);
    for (const at of ['brow', 'belly', 'right', 'left']) assert.ok(london.P[at].distanceTo(V(athens.P[at].x, athens.P[at].y, -athens.P[at].z)) < 1e-6, at);
    assert.equal(london.c.fingers, london.first);
    for (const { c, cabin, first } of [athens, london]) assert.ok(c.inner.g === cabin.hands[1] && c.inner.twin === first); // and the other one has the coffee and the radio, as always
  } finally { hand.of = was; }
});
