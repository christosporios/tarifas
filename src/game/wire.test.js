import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAB, headCabs, packCab, unpackCabs } from './wire.js';

test('the short form of where the cabs are says the same as the long one', () => {
  const cabs = [[1, 0, 0, 0, 0, 0, 0], [220, -7212.34, 6999.99, 3.142, -70, 255, 9999], [1200, 12.05, -0.01, -3.142, 13.9, 64, 65535]], b = new Uint8Array(12 + cabs.length * CAB);
  b.set(headCabs(1767000000123)), (b[1] = 1), new DataView(b.buffer).setUint16(10, cabs.length);
  cabs.forEach((c, k) => packCab(b, 12 + k * CAB, c));
  assert.deepEqual(unpackCabs(b.buffer), { t: 'cabs', now: 1767000000123, cabs, near: true, every: true });
});
