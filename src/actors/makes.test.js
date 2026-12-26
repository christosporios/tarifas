import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { MERCEDES, MODELS, REAL, SKODA, file, made, painter, realOf } from './makes.js';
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
test('every real car can be met, the common ones more often, and a cab is one that is used as such', () => {
  for (const kind of [0, 1]) {
    const n = {}, all = REAL.filter((m) => m.as === kind), sum = all.reduce((t, m) => t + m.often, 0);
    for (let no = 0; no < 20000; no++) { const { id } = REAL[realOf(REAL, kind, no)]; n[id] = (n[id] || 0) + 1; }
    for (const m of all) assert.ok(Math.abs(n[m.id] / 20000 / (m.often / sum) - 1) < 0.35, `${m.id} ${n[m.id]}`);
    assert.equal(Object.keys(n).length, all.length);
  }
  for (let i = 1; i < 120; i++) {
    assert.match(REAL[realOf(REAL, 0, plate(i, CAB), { taxi: true, fine: true })].id, /^e2/);
    assert.match(REAL[realOf(REAL, 0, plate(i, CAB), { taxi: true })].id, /octavia|prius/);
  }
  assert.equal(realOf(REAL, 2, 7), -1);
  assert.equal(realOf([], 0, 5), -1);
});
test('all versions of every real car are there, and under the names that the page asks for', () => {
  for (const { id } of REAL) for (const v of [0, 1, 2, 3]) assert.ok(existsSync(`public/${file(id, v)}`), `${id} ${v}: node tools/cars.mjs ${id}`);
});
