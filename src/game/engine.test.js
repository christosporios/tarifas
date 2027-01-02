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

test('a phone gets the knock at the pace of the hum, and nobody else does', () => {
  const made = [], node = (kind) => () => { const n = { kind, gain: {}, frequency: {}, Q: {}, connect: (to) => to, start() {}, setPeriodicWave() {} }; return made.push(n), n; };
  const A = { sampleRate: 800, createGain: node('gain'), createBiquadFilter: node('filter'), createOscillator: node('hum'), createBufferSource: node('noise'), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }), createPeriodicWave() {} };
  new Engine(A, {});
  assert.ok(!made.some((n) => n.kind === 'noise'));
  const e = new Engine(A, {}, true);
  assert.ok(made.some((n) => n.kind === 'noise'));
  e.update((p, v) => (p.value = v), { rpm: 2.5, tune: { noise: 1 } }, 1);
  assert.equal(e.beat.value, e.o.frequency.value);
});
