import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MERCEDES, MODELS, SKODA, made, painter } from './makes.js';
import { CAB, POLICE, plate } from './plates.js';

test('cabs are a Skoda Octavia, and the finer ones a Mercedes', () => {
  for (let i = 1; i < 120; i++) {
    assert.equal(made(0, plate(i, CAB)).name, 'SKODA OCTAVIA');
    assert.equal(made(0, plate(i, CAB), true).make, MERCEDES);
  }
  assert.equal(made(0, plate(5, POLICE)).make, SKODA);
});
test('every model there is drives about, and all of them have a make', () => {
  MODELS.forEach((all, kind) => {
    assert.ok(all.every((m) => m.make >= 0 && m.model));
    const seen = new Set(Array.from({ length: 1024 }, (_, no) => made(kind, no)));
    assert.deepEqual(all.filter((m) => !seen.has(m)), kind ? [] : all.slice(0, 2));
  });
});
test('a real car wears only its own colours, the common ones more often', () => {
  const of = painter([['#ffffff', 0.7], ['#ff0000', 0.3]]), n = { ffffff: 0, ff0000: 0 };
  for (let v = 0; v < 1000; v++) n[of(v).getHexString()]++;
  assert.equal(n.ffffff + n.ff0000, 1000);
  assert.ok(Math.abs(n.ffffff - 700) < 20, n.ffffff);
  assert.equal(of(5), of(5));
});
