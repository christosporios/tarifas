// The engine: how high it hums, and how loud.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Engine, heard } from './engine.js';

test('it idles at 27 beats a second, climbs little when it is driven, and the finer cab is quieter', () => {
  const node = () => ({ gain: {}, frequency: {}, Q: {}, connect: (to) => to, start() {}, setPeriodicWave() {} });
  const e = new Engine({ createGain: node, createBiquadFilter: node, createOscillator: node, createPeriodicWave: node }, node()), set = (p, v) => (p.value = v);
  const drives = (rpm, gas, more) => e.update(set, { rpm, tune: { noise: 1 }, ...more }, gas);
  drives(0.82, 0);
  assert.equal(Math.round(e.o.frequency.value), 27);
  drives(3.12, 1);
  const loud = e.loud.gain.value;
  assert.ok(heard(3.12) > 1.9 && heard(3.12) < 2.1, 'twice the usual turns, and a quarter higher');
  drives(3.12, 1, { tune: { noise: 0.72 } });
  assert.ok(e.loud.gain.value < loud);
  drives(0, 0, { dry: true });
  assert.equal(e.loud.gain.value, 0, 'without petrol it is silent');
  assert.ok(heard(4.5, true) / heard(2.7, true) > 1.3 && heard(4.5) / heard(2.7) < 1.25, 'whoever changes gears hears that they have');
});

test('a phone gets what its speaker can play on top, and the hum stays as loud as it is elsewhere', () => {
  const waves = [], node = () => ({ gain: {}, frequency: {}, Q: {}, connect: (to) => to, start() {}, setPeriodicWave() {} });
  const A = { createGain: node, createBiquadFilter: node, createOscillator: node, createPeriodicWave: (cos, sin, how) => waves.push({ cos, sin, how }) };
  new Engine(A, node()), new Engine(A, node(), true);
  const [usual, phone] = waves, size = (w, n) => Math.hypot(w.cos[n], w.sin[n]), turns = Array.from({ length: 2000 }, (_, i) => (i / 2000) * 2 * Math.PI);
  const highest = Math.max(...turns.map((t) => Math.abs(usual.sin.reduce((a, v, n) => a + v * Math.sin(n * t), 0))));
  assert.ok(Math.abs(size(phone, 1) - 1 / highest) < 0.01, 'a browser evens out the one, and we the other');
  assert.ok(phone.how.disableNormalization && !usual.how.disableNormalization);
  assert.equal(size(usual, 5), 0);
  for (let n = 5; n < 25; n++) assert.ok(size(phone, n) > 0.05 && size(phone, n) < 0.15, 'the ' + n + 'th');
});
