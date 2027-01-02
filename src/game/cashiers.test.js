import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOARDS, SAY, says } from './cashiers.js';
test('a cashier says what suits the hour and the cab, and nothing twice within sixteen', () => {
  const last = [], all = Array.from({ length: 400 }, () => says({ hour: 12, passenger: true }, last)), of = (w) => SAY.filter((l) => l.when === w).map((l) => l.text);
  for (const [i, l] of all.entries()) assert.ok(!all.slice(Math.max(0, i - 16), i).includes(l), l);
  for (const w of ['night', 'rush', 'empty']) assert.ok(!of(w).some((l) => all.includes(l)), w);
  assert.ok(of('full').every((l) => all.includes(l)));
  for (const hour of [2, 8, 12]) for (const passenger of [true, false]) for (let i = 0; i < 40; i++) assert.ok(says({ hour, passenger }, last));
  assert.ok(SAY.every((l) => l.text.length < 75) && BOARDS.every((b) => b.length < 62));
});
