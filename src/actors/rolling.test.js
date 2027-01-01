import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { mix, PIECES, Rolling } from './rolling.js';

test('a tram is silent far away, only hums while it stands, and is louder and quicker the faster it goes', () => {
  assert.deepEqual([mix(9, 95).roll, mix(9, Infinity).hum, mix(0, 5).roll], [0, 0, 0]);
  assert.ok(mix(0, 5).hum > mix(9, 5).hum && mix(0, 5).hum > 0);
  assert.ok(mix(9, 5).roll > 2 * mix(9, 30).roll && mix(9, 5).roll > mix(3, 5).roll);
  assert.ok(mix(9, 5).rate > mix(3, 5).rate && mix(9, 5).high > mix(9, 50).high && mix(9, Infinity).high > 0);
});
test('the file is fetched when one comes near, and all of it stops when none is left', async () => {
  const on = new Set(), param = () => ({ value: 0, setTargetAtTime(v) { this.value = v; } });
  const node = () => { const o = { gain: param(), pan: param(), frequency: param(), playbackRate: param(), connect: (to) => to, disconnect() {}, start: () => on.add(o), stop: () => on.delete(o) }; return o; };
  let asked = 0;
  globalThis.fetch = async () => (asked++, new Response(readFileSync(new URL('./rolling.mp3', import.meta.url))));
  const ctx = { state: 'running', currentTime: 0, decodeAudioData: async () => ({}) }, r = new Rolling(), car = { x: 0, z: 0, h: 0 }, sound = { ctx, out: {} };
  for (const k of ['Gain', 'StereoPanner', 'BiquadFilter', 'BufferSource']) ctx['create' + k] = node;
  const step = (near, n = 1) => { for (let i = 0; i < n; i++) r.update(0.2, car, near, sound); };
  step(null), step({ x: 300, z: 0, v: 9 });
  assert.equal(asked, 0);
  step({ x: 0, z: 8, v: 9 }, 3), await new Promise((go) => setTimeout(go, 50)), step({ x: 0, z: 8, v: 9 });
  assert.equal(asked, 1);
  assert.deepEqual([on.size, [...on].map((s) => [s.loopStart, s.loopEnd])], [2, Object.values(PIECES)]);
  assert.ok(r.parts.roll.gain.value > 0 && r.parts.pan.pan.value > 0, 'on the right');
  sound.listening = true, step({ x: 0, z: 8, v: 9 });
  assert.equal(r.parts.roll.gain.value, 0, 'not while the driver talks');
  step(null, 30);
  assert.deepEqual([on.size, r.parts], [0, null]);
});
