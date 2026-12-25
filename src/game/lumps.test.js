import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pieces } from './lumps.js';

const LUMP = 0.2; // seconds
/** Two seconds of a tone, in lumps. */
function hear(rate, hz) {
  const got = [], p = new Pieces((d) => got.push(d)), n = rate * LUMP;
  for (let k = 0; k < 10; k++) p.put(Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * hz * (k * n + i)) / rate)), rate);
  p.send(true);
  return got;
}
test('all that comes in lumps comes out, in tenths of a second and without a hole', () => {
  for (const rate of [16000, 44100, 48000]) {
    const got = hear(rate, 300), all = got.flatMap((d) => [...d.pcm]);
    assert.ok(Math.abs(all.length - 32000) <= 1, `${rate}: ${all.length}`);
    assert.ok(got.slice(0, 19).every((d) => d.pcm.length === 1600 && !d.last && d.level > 0.45 && d.level < 0.55));
    assert.equal(got.at(-1).last, true);
    for (let i = 160; i + 160 < all.length; i += 160) assert.ok(Math.max(...all.slice(i, i + 160).map(Math.abs)) > 14000);
  }
});
test('what 16 kHz cannot hold does not come back as a hiss', () => {
  assert.ok(hear(48000, 13000).slice(1, 19).every((d) => d.level < 0.05));
});
