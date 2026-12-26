// The engine: how high it hums, and how loud.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Engine, heard } from './engine.js';

test('it idles at 27 beats a second, climbs little when it is driven, and the finer cab is quieter', () => {
  const node = () => ({ gain: {}, frequency: {}, Q: {}, connect: (to) => to, start() {}, setPeriodicWave() {} });
  const e = new Engine({ createGain: node, createBiquadFilter: node, createOscillator: node, createPeriodicWave: node }, node()), set = (p, v) => (p.value = v);
  e.update(set, 0.82, 0, 1);
  assert.equal(Math.round(e.o.frequency.value), 27);
  e.update(set, 3.12, 1, 1);
  const loud = e.loud.gain.value;
  assert.ok(heard(3.12) > 1.9 && heard(3.12) < 2.1, 'twice the usual turns, and a quarter higher');
  e.update(set, 3.12, 1, 0.72);
  assert.ok(e.loud.gain.value < loud);
});
