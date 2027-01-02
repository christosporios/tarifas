import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Trial, deaf } from './[login]/mic';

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

test('a quiet microphone and a noisy room are enough, and nothing at all is not', () => {
  assert.equal(all([0.001, 0.001, ...times(6, 0.01, 0.012, 0.002)]), 1);
  assert.equal(all([0.05, 0.05, ...times(6, 0.13, 0.15, 0.05)]), 1);
  assert.ok(all(times(100, 0)) === 0 && all(times(60, 0.05, 0.06, 0.045)) === 0);
});
test('why there is no microphone', () => {
  const e = (name: string) => Object.assign(new Error(), { name }), chrome = 'Mozilla/5.0 Chrome/140', insta = 'Mozilla/5.0 (iPhone) Instagram 300';
  assert.deepEqual(['NotAllowedError', 'NotFoundError', 'NotReadableError', 'TypeError'].map((n) => deaf(e(n), chrome, true)), ['denied', 'none', 'busy', 'other']);
  assert.deepEqual([deaf(e('NotAllowedError'), insta, true), deaf(e('TypeError'), chrome, false)], ['browser', 'browser']);
});
