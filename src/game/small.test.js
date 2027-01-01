// A grown-up's live voice as a child's.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Small } from './small.js';

const RATE = 24000;
/** A voice that sings «α»: pulses through two resonances. */
function voice(secs, hz) {
  const d = new Float32Array(secs * RATE);
  for (let t = 0; t < d.length; t += RATE / hz) for (let i = 0; i < 700 && Math.ceil(t) + i < d.length; i++) { const s = (Math.ceil(t) + i - t) / RATE; d[Math.ceil(t) + i] += Math.exp(-s * 500) * (0.2 * Math.sin(2 * Math.PI * 700 * s) + 0.12 * Math.sin(2 * Math.PI * 1500 * s)); }
  return d;
}
function through(d, note, mouth, piece = 1777) {
  const s = new Small(RATE, note, mouth), out = [];
  for (let i = 0; i < d.length; i += piece) out.push(...s.push(d.subarray(i, i + piece)));
  return Float32Array.from([...out, ...s.end()]);
}
/** How strong a tone is in the middle of it. */
const at = (d, hz) => { let a = 0, b = 0; const from = RATE / 4, n = RATE / 2; for (let i = from; i < from + n; i++) { const w = 1 - Math.cos((2 * Math.PI * (i - from)) / n), p = (2 * Math.PI * hz * i) / RATE; (a += d[i] * w * Math.cos(p)), (b += d[i] * w * Math.sin(p)); } return Math.hypot(a, b) / n; };

test('the note goes up and nothing gets faster, whatever the pieces it comes in', () => {
  const d = voice(1, 200), child = through(d, 1.4, 1.2);
  assert.equal(child.length, d.length);
  assert.ok(at(child, 280) > at(child, 200) * 8, 'sung at 280 now, and hardly at 200 any more');
  assert.ok(at(d, 200) > at(d, 280) * 8);
  assert.deepEqual(through(d, 1.4, 1.2, 300).slice(0, 20000).map((v) => Math.round(v * 500)), child.slice(0, 20000).map((v) => Math.round(v * 500)));
});
test('it comes out while the rest still goes in, and as loud', () => {
  const s = new Small(RATE, 1.42, 1.2), d = voice(1, 210), first = s.push(d.subarray(0, 4800)), loud = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length);
  assert.ok(first.length > 4800 - 0.06 * RATE, `${first.length} of 4800`);
  const child = through(d, 1.42, 1.2);
  assert.ok(Math.abs(20 * Math.log10(loud(child.slice(4000, 20000)) / loud(d.slice(4000, 20000)))) < 6);
});
test('silence stays silent, noise stays noise, and next to nothing is no trouble', () => {
  assert.ok(through(new Float32Array(9000), 1.4, 1.2).every((v) => v === 0));
  const noise = Float32Array.from({ length: 24000 }, (_, i) => Math.sin(i * i * 12.9898) * 0.3), out = through(noise, 1.4, 1.2);
  assert.ok(out.length === 24000 && out.every((v) => Number.isFinite(v) && Math.abs(v) < 2));
  assert.equal(through(new Float32Array(5), 1.4, 1.2).length, 5);
});
