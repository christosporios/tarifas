import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing, style: {} }), addEventListener() {} } });
const { Moutza, Palm } = await import('./moutza.js'), { Loose } = await import('./loose.js'), { MOUTZA_ABROAD, MOUTZA_LINES } = await import('./lines.js');

/** A driver whose hands are only lists of steps. gaze: how far they look to the left. cars: around them, who all stay as they are. */
function driver({ gaze = 0, smoking = false, drinking = false, cars = [] } = {}) {
  const used = [], hurried = [], fingers = { ready: true, let() {}, finish() {}, hurry() { this.ready = true; } };
  const cabin = { smoker: { on: smoking }, drinker: { on: drinking, hurry: () => hurried.push(1) }, get leftBusy() { return this.smoker.on || this.palms[0].on; }, get rightBusy() { return this.drinker.on || this.palms[1].on; } };
  const g = { cabin, car: { h: 1, gaze: 1 - gaze }, fares: { ride: null }, record: { use: (what) => used.push(what) }, traffic: { cars } };
  const palm = (k) => Object.assign(Object.create(Palm.prototype), { g, k, fingers, pose() {}, back() { this.steps = null; } });
  const m = (g.moutza = Object.assign(Object.create(Moutza.prototype), { g, hands: (cabin.palms = [palm(0), palm(1)]), wish: 0, word: 0 }));
  for (const h of m.hands) h.given = () => m.given();
  return { g, m, cabin, fingers, used, hurried, up: () => m.hands.map((h) => +h.on).join(''), go: (secs) => { for (let t = 0; t < secs - 1e-6; t += 0.05) m.update(0.05, true); } };
}

test('the right hand goes up for about a second and comes back', () => {
  const d = driver();
  d.m.ask(), d.go(0.1);
  assert.deepEqual([d.up(), d.m.out, d.used], ['01', false, []]);
  let out = 0;
  for (let t = 0; t < 3; t += 0.05) d.go(0.05), (out += d.m.out ? 0.05 : 0);
  assert.ok(out > 0.8 && out < 1.6, `${out} s`);
  assert.deepEqual([d.up(), d.used], ['00', ['palm']]);
});
test('it is the left one when they look out to the left, or when the right one has the freddo', () => {
  for (const how of [{ gaze: 1 }, { drinking: true }]) {
    const d = driver(how);
    d.m.ask(), d.go(0.1);
    assert.equal(d.up(), '10');
  }
  const d = driver({ gaze: 1, smoking: true });
  d.m.ask(), d.go(0.1);
  assert.equal(d.up(), '01');
});
test('asked again while one is up, the other goes up as well', () => {
  const d = driver();
  d.m.ask(), d.go(0.6), d.m.ask(), d.go(0.6);
  assert.equal(d.up(), '11');
  assert.ok(d.m.both);
  d.go(3);
  assert.equal(d.up(), '00');
});
test('with a cigarette in one hand and the freddo in the other the freddo is put down first, but not for ever', () => {
  const d = driver({ smoking: true, drinking: true });
  d.m.ask(), d.go(1);
  assert.deepEqual([d.up(), d.hurried.length > 0], ['00', true]);
  d.cabin.drinker.on = false, d.go(0.1);
  assert.equal(d.up(), '01');
  const late = driver({ smoking: true, drinking: true });
  late.m.ask(), late.go(5), (late.cabin.drinker.on = false), late.go(1);
  assert.equal(late.up(), '00');
});
test('one of the hands of before may have to be made first', () => {
  const d = driver();
  d.fingers.ready = false;
  d.m.ask(), d.go(0.05);
  assert.deepEqual([d.up(), d.fingers.ready], ['00', true]);
  d.go(0.1);
  assert.equal(d.up(), '01');
});
test('the one in the back says something once in a ride at the most, and a tourist takes it for a greeting', (t) => {
  t.mock.method(Math, 'random', () => 0.1);
  for (const [tourist, lines] of [[false, MOUTZA_LINES], [true, MOUTZA_ABROAD]]) {
    const d = driver(), said = [];
    d.g.fares.ride = { tourist };
    t.mock.method(Loose.prototype, 'remark', (from) => said.push(from));
    for (let i = 0; i < 3; i++) d.m.ask(), d.go(6);
    assert.equal(d.used.length, 3);
    assert.deepEqual(said, [lines]);
  }
  for (const { el } of MOUTZA_LINES) assert.doesNotMatch(el, /φίλε|μάστορα|κύριε|οδηγέ/i); // the driver may be a woman
});
test('whether it was for somebody is for the one in the back to say, and leaves everybody else alone', () => {
  const at = (ahead, left) => Object.freeze({ x: Math.cos(1) * ahead + Math.sin(1) * left, z: Math.sin(1) * ahead - Math.cos(1) * left });
  for (const [cars, met] of [[[], false], [[at(25, 2)], true], [[at(-10, 0)], true], [[at(-30, 0)], false], [[at(60, 0)], false]]) {
    const d = driver({ cars });
    Object.assign(d.g.car, { x: 0, z: 0 });
    d.m.ask(), d.go(1);
    assert.equal(d.m.met, met);
  }
});
test('the hand opens all at once, and trembles where it stops', () => {
  const d = driver();
  d.m.ask(), d.go(0.1);
  const h = d.m.hands[1], snap = h.steps.filter((s) => s.bend === 'burst');
  assert.equal(snap.length, 2, 'as if once had not been enough');
  for (const s of snap) assert.ok(s.secs <= 0.12);
  const n = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  h.hit = 1, (h.t = 0.9), h.jolt(n);
  assert.equal(n.p.length(), 0);
  h.t = 1.03, h.jolt(n);
  assert.ok(n.p.length() > 0.002 && n.p.length() < 0.01);
  n.p.set(0, 0, 0), (h.t = 1.55), h.jolt(n);
  assert.ok(n.p.length() < 0.0002);
});
