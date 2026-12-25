import assert from 'node:assert/strict';
import test from 'node:test';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing, style: {} }), addEventListener() {} } });
const { Dial } = await import('./dial.js');
const { Freddo } = await import('./freddo.js');

/** A driver whose hand is only a list of steps. */
function driver({ free = true } = {}) {
  const heard = [], hand = { ready: false, twin: { ready: true }, make() {}, finish() {}, let() {} }, toasts = [], state = { free };
  const cabin = { smoker: {}, tuner: { rotation: { z: 0 } }, get rightBusy() { return !!(this.tuning.on || this.drinker.on); } };
  const g = { cabin, clock: { hour: 11 }, hud: { toast: (t) => toasts.push(t) }, sound: {}, record: { use() {} } };
  const make = (C, more) => Object.assign(Object.create(C.prototype), { g, k: 1, fingers: hand, now: {}, pose() {}, back() { this.steps = null; }, free: () => state.free, ...more });
  cabin.tuning = make(Dial, { todo: [], twist: 0, along: 0 });
  cabin.drinker = make(Freddo, { level: 1, wait: 1e9, wish: 0, load() {}, stand: 0, cup: { position: { copy() {} }, quaternion: { identity() {} }, liquid: { userData: { fill() {} } } }, seen: () => ({ decompose() {} }), palm: { clone: () => ({ multiply() {} }) } });
  const go = (secs) => { for (let t = 0; t < secs - 1e-6; t += 0.05) cabin.drinker.update(0.05, true), cabin.tuning.update(0.05, true); };
  return { cabin, dial: cabin.tuning, freddo: cabin.drinker, heard, toasts, state, go, press: (knob, name = knob, way = 1) => cabin.tuning.ask(knob, way, () => heard.push(name)) };
}

test('it happens when the hand is there, and the hand goes home', () => {
  const d = driver();
  d.press('tuner');
  d.go(0.4);
  assert.deepEqual([d.heard, d.dial.on], [[], true]);
  d.go(0.3);
  assert.deepEqual(d.heard, ['tuner']);
  d.go(2);
  assert.ok(!d.dial.on);
});
test('nothing that was pressed gets lost, and all of it in its order', () => {
  const d = driver(), all = [];
  for (let i = 0; i < 12; i++) {
    const knob = i % 5 < 3 ? 'volume' : 'tuner';
    all.push(i), d.press(knob, i), d.go(0.1 + (i % 4) * 0.4);
  }
  d.go(5);
  assert.deepEqual(d.heard, all);
  assert.ok(!d.dial.on);
});
test('early in a shift the radio waits for the hand', () => {
  const d = driver(), hand = d.dial.fingers;
  let work = 5;
  hand.twin.ready = false;
  hand.hurry = () => (hand.twin.ready = !--work);
  d.press('tuner', 1), d.press('volume', 2);
  d.go(0.2);
  assert.deepEqual([d.heard, d.dial.on], [[], false]);
  d.go(2);
  assert.deepEqual(d.heard, [1, 2]);
});
test('while people get in, pay or talk the hand still goes to the radio, but not in a turn', () => {
  const { dial } = driver(), can = (g) => Dial.prototype.free.call({ g: { ...dial.g, ...g } });
  assert.ok(can({ car: { steer: 0, lateral: 0 }, fares: { state: 'boarding', talk: { state: 'listening' } }, sound: { listening: true } }));
  assert.ok(!can({ car: { steer: 0.5, lateral: 0 } }));
});
test('in a turn the radio does not wait for a hand', () => {
  const d = driver({ free: false });
  d.press('volume');
  assert.deepEqual([d.heard, d.dial.on], [['volume'], false]);
});
test('the freddo is put down first, wherever it is just then, and both are never in one hand', () => {
  for (let at = 0.05; at < 12; at += 0.25) {
    const d = driver();
    d.freddo.start();
    d.go(at);
    const drinking = d.freddo.on;
    d.press('tuner', 1), d.press('volume', 2);
    let secs = 0;
    for (; d.heard.length < 2 && secs < 9; secs += 0.05) {
      d.go(0.05);
      assert.ok(!(d.dial.on && d.freddo.on));
      if (d.dial.on) assert.ok(!d.freddo.taken, 'the cup stands');
    }
    assert.deepEqual(d.heard, [1, 2]);
    assert.ok(secs < 4.8, `${secs} s, from ${at}`);
    assert.equal(d.toasts.length, +drinking);
    d.go(4);
    assert.ok(!d.dial.on && !d.freddo.on);
  }
});
test('who asks for a sip with the hand on the radio gets it afterwards', () => {
  const d = driver();
  d.press('volume');
  d.go(0.3);
  assert.equal(d.freddo.ask(), false);
  d.go(1);
  assert.ok(d.dial.on && !d.freddo.on);
  d.go(1.5);
  assert.ok(d.freddo.on && !d.dial.on);
});
