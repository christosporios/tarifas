import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Trial } from './[login]/mic';

const all = (levels: number[]) => { const t = new Trial(); return levels.reduce((_, l) => t.hear(l), 0); };
const times = (n: number, ...l: number[]) => Array.from({ length: n }, () => l).flat();

test('whoever speaks is heard, also softly or in a room that hums', () => {
  assert.equal(all([0.002, 0.003, ...times(6, 0.2, 0.3, 0.01)]), 1);
  assert.equal(all([0.002, 0.003, ...times(6, 0.02, 0.03, 0.002)]), 1);
  assert.equal(all([0.03, 0.03, ...times(6, 0.2, 0.3, 0.03)]), 1);
});
test('a dead microphone, a quiet room and a steady noise are nobody', () => {
  assert.equal(all(times(100, 0)), 0);
  assert.equal(all(times(100, 0.004, 0.006)), 0);
  assert.equal(all(times(100, 0.2, 0.25)), 0);
});
test('a knock is not enough', () => assert.ok(all([0.002, 0.9, 0.5, ...times(50, 0.002)]) < 1));
