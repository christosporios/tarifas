// The recordings of the passenger's dog: that each piece is where the code looks for it, and how they are played.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Hound, heard, PIECES, SECOND } from './dog.js';

const LONG = 15.45; // seconds: dog.mp3, by ffprobe

test('the pieces follow one another in the file, with silence between them', () => {
  const all = Object.values(PIECES).flat();
  all.forEach(([from, long], n) => assert.ok(from + long + 0.2 < (all[n + 1]?.[0] ?? LONG) + 0.01 && long > 0.3, `${from}`));
  for (const [, long] of PIECES.barks) assert.ok(SECOND < long - 0.3);
});
test('never the same bark twice in a row, near and bright in the cab, duller and softer the further off it is', () => {
  const played = [], node = (more) => ({ connect: (to) => to, frequency: {}, gain: {}, pan: {}, playbackRate: {}, ...more }), ctx = { createBufferSource: () => node({ start: (_, from) => played.push(from) }), createBiquadFilter: () => node(), createGain: () => node(), createStereoPanner: () => node() };
  const dog = new Hound({ ctx, out: {}, exterior: {} });
  dog.fetch = () => played.push('asks');
  dog.play('bark');
  assert.deepEqual(played.splice(0), ['asks'], 'before the file is here there is no sound, and no error');
  dog.tape = {};
  for (let i = 0; i < 6; i++) dog.play('bark', i % 2 ? 4 : null);
  assert.ok(played.every((from, n) => !n || from !== played[n - 1]));
  const [cab, near, far] = [null, 3, 16].map(heard);
  assert.ok(cab.vol > near.vol && near.vol > 1.5 * far.vol && cab.high > near.high && near.high > far.high);
});
