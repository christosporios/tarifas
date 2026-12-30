// Whose signs promise petrol: those of real stations, on shops of the map and on photographed houses, where nobody sells any.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { promises, rivals } from './brands.js';
import { pumps } from './portrait.js';

test('the signs of real stations promise petrol, and those that are only called alike do not', () => {
  for (const s of ['BP', 'Revoil', 'EKO Πλυντήριο', 'nrg - Shell 135', 'ΕΚΟ Μικρή Αγορά', 'Silk Oil', 'Ελιν']) assert.ok(promises(s), s);
  for (const s of ['Aegean College', 'Aegean Baltic Bank', 'Argo Exchange', 'Coral Hotel Athens', 'Σέλλινας', 'Bpm', undefined]) assert.ok(!promises(s), s);
});
test('each is where its shop is', () => {
  const shop = (name) => ({ name, u0: 2, u1: 6, n: [0, 1], at: (u, o) => [100 + u, 50 + o] });
  assert.deepEqual(rivals([shop('BP'), shop('Κάβα'), shop()]), [[104, 50, 0, 1]]);
});
test('and those on a photographed house, once for each front', () => {
  const wall = { at: (u, o) => [u, 0, o], n: [0, 1] }, sign = (s) => [10, 10, (g) => g.fillText(s, 0, 0)];
  const b = { portrait: { frames: { S: wall, N: wall }, pictures: { a: sign('revoil'), b: sign('ΦΑΡΜΑΚΕΙΟ') }, boards: [['S', 0, 4, 4, 5, 0, 'a'], ['S', 6, 8, 6, 9, 0, 'a'], ['N', 0, 2, 3, 4, 0, 'b']] } };
  assert.deepEqual(pumps(b), [[2, 0, 0, 1]]);
});
