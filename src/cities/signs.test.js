import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CITIES } from './all.js';
import { FIRST, SIGNS, isCity, passed, way } from './signs.js';

const ids = Object.keys(SIGNS);
test('every city has its sign, its page and a road to every other', () => {
  assert.deepEqual(ids.toSorted(), Object.keys(CITIES).toSorted());
  assert.equal(SIGNS[FIRST].path, '/');
  for (const id of ids) {
    assert.ok(id === FIRST || (SIGNS[id].path === `/${id}` && existsSync(new URL(`../../app/(game)/${id}/page.tsx`, import.meta.url))), id);
    assert.equal(SIGNS[id].sign, SIGNS[id].is.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase());
    for (const to of ids) assert.equal(!!way(id, to), id !== to);
  }
  const short = ids.map((id) => SIGNS[id].short);
  assert.ok(new Set(short).size === ids.length && short.every((s) => /^[a-z]{3}$/.test(s) && !existsSync(new URL(`../../app/${s}`, import.meta.url))));
  assert.ok(isCity('athens') && !isCity('constructor') && !isCity('') && !isCity('lamia'));
});
test('the road back passes the same towns the other way round', () => {
  const up = way('athens', 'thessaloniki'), down = way('thessaloniki', 'athens');
  assert.equal(up.km, down.km);
  assert.deepEqual(up.past.map(([town]) => town), down.past.map(([town]) => town).reverse());
  for (const w of [up, down]) assert.ok(w.past.every(([, at], k) => at > (w.past[k - 1]?.[1] ?? 0) && at < w.km));
  assert.deepEqual([0, 0.17, 0.18, 0.5, 0.99].map((done) => passed(up, done)), ['', '', 'Θήβα', 'Λαμία', 'Κατερίνη']);
  assert.deepEqual([0.1, 0.14, 0.99].map((done) => passed(down, done)), ['', 'Κατερίνη', 'Θήβα']);
});
