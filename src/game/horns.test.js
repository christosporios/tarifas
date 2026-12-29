// The horns: that each of them sounds, stops when one lets go, and that a tune ends with its part.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Sound } from './audio.js';
import { bought, HORNS } from './bought.js';
import { sound, SOUNDS } from './horns.js';

/** An audio context that only writes down. on: what has been started, with when it stops. gains: all that was asked of each. */
function deaf() {
  const A = { currentTime: 0, on: [], gains: [] };
  const param = () => { const p = { value: 1, asked: [] }; for (const k of ['setValueAtTime', 'setTargetAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime']) p[k] = (v, at) => p.asked.push([v, at]); p.cancelScheduledValues = (at) => (p.asked = p.asked.filter((a) => a[1] < at)); return p; };
  const node = (more) => Object.assign({ connect: (to) => to }, more), source = () => node({ frequency: param(), start() { A.on.push(this); }, stop(at) { this.end = at; } });
  return Object.assign(A, { createOscillator: source, createBufferSource: source, createBiquadFilter: () => node({ frequency: param() }), createGain: () => { const g = node({ gain: param() }); return A.gains.push(g.gain), g; } });
}
const over = (A) => Math.max(...A.on.map((o) => o.end ?? Infinity));

test('there is a sound for every horn that is sold, and each of them ends soon after one lets go', () => {
  assert.deepEqual(Object.keys(SOUNDS), Object.keys(HORNS).filter(Boolean));
  for (const id of Object.keys(HORNS)) {
    const A = deaf(), h = sound(A, {}, {}, id);
    assert.ok(A.on.length && A.gains.every((g) => g.value !== 1), id);
    if (!SOUNDS[id]?.tune) assert.equal(over(A), Infinity, `${id} sounds for as long as it is pressed`);
    A.currentTime = 0.4, h.end();
    assert.ok(over(A) > 0.4 && over(A) < 1.1, `${id} ${over(A)}`);
  }
});
test('a tune is heard to the end of the part in which one lets go, or as a whole, and a new press does not wait for that', () => {
  const of = (at) => { const A = deaf(), h = sound(A, {}, {}, 'melody'); (A.currentTime = at), h.end(); return { A, h, over: over(A), notes: A.gains[0].asked.length / 2 }; }; // each comes and goes
  const [tap, second, whole] = [0.1, 1.2, 60].map(of);
  assert.deepEqual([tap.notes, second.notes, whole.notes], [5, 10, 17]);
  assert.ok(tap.over < second.over && second.over < whole.over && whole.over < 5, `${tap.over} ${second.over} ${whole.over}`);
  tap.A.currentTime = 0.3, tap.h.cut(), assert.ok(over(tap.A) < 0.4);
  whole.h.cut(), assert.equal(over(whole.A), whole.over, 'nothing is left to stop');
});
test('the cab has the horn that was chosen, one at a time, and to hear one in the garage is not to honk', () => {
  const s = new Sound(), A = deaf();
  Object.assign(s, { ctx: Object.assign(A, { destination: {} }), exterior: {}, noise: {} });
  s.horn(true), s.horn(true);
  assert.deepEqual([A.on.length, !!s.h], [2, true]);
  s.horn(false), assert.equal(s.h, null);
  bought.add('melody'), s.horn(true), s.horn(false), s.horn(true);
  assert.deepEqual([A.on.length, A.on[2].end < 0.1], [4, true]);
  s.horn(false), s.sample(), assert.equal(s.h, null);
  bought.clear();
});
test('others hear which horn it is, softer from afar, not again and again, and never from whoever is muted', () => {
  const s = new Sound(), A = deaf(), heard = [], toots = [];
  Object.assign(s, { ctx: A, exterior: {}, noise: {}, toot: (d) => toots.push(d) });
  const make = A.createOscillator, c = { fit: { horn: 'truck' } }, other = { fit: { horn: 'limo' } };
  A.createOscillator = () => (heard.push(A.currentTime), make());
  s.honks({}, 10), s.honks({ fit: {} }, 10), s.honks({ ...c, muted: true }, 10), s.honks({ ...c }, 300);
  assert.deepEqual([heard.length, toots], [0, [10, 10, 10, 300]]);
  s.honks(c, 5), assert.equal(heard.length, 3, 'its three notes');
  const near = A.gains[0].value;
  s.honks(other, 5), A.currentTime = 3, s.honks(c, 5), assert.deepEqual([heard.length, toots.length], [3, 6], 'at the same time, and too soon');
  s.honks(other, 60), assert.equal(heard.length, 5), assert.ok(near < 1 && A.gains.find((g, i) => i && g.value < near / 3 && g.value > 0));
  A.currentTime = 7, s.honks(c, 5), assert.equal(heard.length, 8);
});
