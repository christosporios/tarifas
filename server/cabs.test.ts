import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unpackCabs } from '../src/game/wire.js';
import { Cabs, older } from './cabs';
import type { Cab } from './city';

const read = (b: Uint8Array | null) => {
  const m = b && (unpackCabs(b.slice().buffer) as unknown as { now: number; cabs: Cab[]; near?: true; every?: true; trams?: number[][] });
  m?.cabs.sort((a, b) => a[0] - b[0]); // they come in any order
  return m;
};
/** One every ten metres to the east. */
const row = (n: number): Cab[] => Array.from({ length: n }, (_, i) => [i + 1, i * 10, -5.25, -3.142, -12.3, 129, 40]);

test('a page hears of the close cabs at every beat, of all those nearby within three, and once a second which these are', () => {
  const cabs = new Cabs(), all = row(200), at = [500, 0], near = all.filter((c) => Math.hypot(c[1] - 500, c[2]) < 800), close = near.filter((c) => Math.hypot(c[1] - 500, c[2]) < 300);
  const heard = Array.from({ length: 30 }, (_, k) => { cabs.set(k + 1, 1000 + k, all, undefined); return read(cabs.tell(at, 4))!; });
  heard.forEach(({ cabs, near: some, every, now }, k) => {
    assert.equal(now, 1000 + k);
    const names = new Set(cabs.map((c) => c[0]));
    assert.ok(close.every((c) => names.has(c[0])), `one that is close is missing at beat ${k}`);
    if (!some) return assert.deepEqual(cabs, all);
    assert.equal(names.size, cabs.length);
    if (every) assert.deepEqual(cabs, near);
    if (k > 1) assert.ok(near.every((c) => heard.slice(k - 2, k + 1).some((h) => h.cabs.some((o) => o[0] === c[0]))), 'nobody nearby is left out for more than three beats');
  });
  assert.deepEqual(heard.flatMap((h, k) => (h.near ? [] : [(k + 5) % 10])), [0, 0, 0]);
});

test('in a full city a page hears of all of it more seldom, but every second of all that are nearby', () => {
  const cabs = new Cabs(), all = row(900);
  const kinds = Array.from({ length: 60 }, (_, k) => { cabs.set(k, 0, all, undefined); const h = read(cabs.tell([0, 0], 0))!; return !h.near ? 'all' : h.every ? 'every' : ''; }).filter(Boolean);
  assert.deepEqual(kinds, ['all', 'every', 'every', 'all', 'every', 'every']);
});

test('who waits hears of the whole city once a second, and who has no place yet all the time', () => {
  const cabs = new Cabs(), many = (drives: boolean) => Array.from({ length: 20 }, (_, k) => { cabs.set(k, 0, row(3), [[3, 512, 8.2, 14]]); return read(cabs.tell(null, 7, drives)); }).filter(Boolean);
  assert.deepEqual([many(false).length, many(true).length], [2, 20]);
  assert.deepEqual(many(false)[0], { t: 'cabs', now: 0, cabs: row(3), trams: [[3, 512, 8.2, 14]] });
});

test('a page from before hears of the numbers that it cannot draw with a minus, and without the open hand', () => {
  const low: Cab[] = [[7, 1, 2, 3, 4, 63, 5], [220, 1, 2, 3, 4, 63, 5]];
  assert.equal(older(low), low); // the very same, so that such a page gets the short form as long as it can
  assert.deepEqual(older([...low, [221, 1, 2, 3, 4, 63, 5], [660, 1, 2, 3, 4, 129, 5]]), [...low, [-221, 1, 2, 3, 4, 31, 5], [-660, 1, 2, 3, 4, 129, 5]]);
});
test('the roof sign of such a cab is blank on that page: neither the police nor a number', () => {
  // as the shaders read the last number of iState, before 30 Dec 2026 and since
  for (const n of [221, 254, 255, 256, 660, 1100]) for (const bits of [0, 8, 16, 24, 30]) {
    const w = 1 + 32 * -n + bits, licence = Math.floor(w / 32), mod = (a: number, b: number) => a - b * Math.floor(a / b);
    assert.deepEqual([licence, mod(w, 2), mod(Math.floor(w / 8), 2) * 8 + mod(Math.floor(w / 16), 2) * 16], [-n, 1, bits & 24]);
    assert.ok(w < 31.5 && licence < 0.5);
  }
});
