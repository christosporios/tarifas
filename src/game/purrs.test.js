// The recordings of the small animals: that each piece is where the code looks for it, and that the purring goes round without an end.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MORE, PIECES, Purrs } from './purrs.js';

const LONG = 15.7; // seconds: lap.mp3, by ffprobe
const played = [], node = (more) => ({ connect: (to) => to, frequency: {}, pan: {}, playbackRate: {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} }, ...more });
const ctx = { currentTime: 3, createBufferSource: () => { const s = node({ start: (_, from) => (s.from = from), stop: (at) => (s.to = at) }); return played.push(s), s; }, createBiquadFilter: () => node(), createGain: () => node(), createStereoPanner: () => node() };

test('the pieces follow one another in the file, with silence between them', () => {
  const all = Object.values(PIECES).flat();
  all.forEach(([from, long], n) => assert.ok(from + long + 0.2 < (all[n + 1]?.[0] ?? LONG) + 0.01 && long > 0.2, `${from}`));
});
test('it purrs once however often it is told, round and round inside its piece, and stops', () => {
  const cat = new Purrs({ ctx, out: {} });
  let asked = 0;
  cat.fetch = () => asked++;
  cat.purr(true), cat.purr(false);
  assert.deepEqual([asked, played.length], [1, 0], 'not before the file is here');
  cat.tape = {};
  for (let i = 0; i < 5; i++) cat.purr(true);
  const [[from, long]] = PIECES.purr, [s] = played;
  assert.ok(played.length === 1 && s.loop && s.loopStart === from + MORE && s.loopEnd === from + long - MORE && s.from === s.loopStart);
  cat.purr(false), cat.purr(false);
  assert.ok(s.to > ctx.currentTime);
  cat.purr(true);
  assert.equal(played.length, 2);
});
