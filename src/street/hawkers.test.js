import assert from 'node:assert/strict';
import test from 'node:test';
import { out } from './hawkers.js';

const PLACES = [[79, 1], [-610, -984], [262, -345], [-10, 5], [279, -331], [2, 60]], DAYS = Array.from({ length: 900 }, (_, k) => 7000 + k);

test('whoever sells koulouria is there on two days out of three, and not all of them on the same ones', () => {
  for (const [x, z] of PLACES) {
    const n = DAYS.filter((d) => out('koulouri', x, z, d)).length / DAYS.length;
    assert.ok(n > 0.6 && n < 0.73, `${n} at ${x} ${z}`);
  }
  const many = DAYS.map((d) => PLACES.filter(([x, z]) => out('koulouri', x, z, d)).length);
  assert.ok(new Set(many).size > 3);
});

test('chestnuts and lottery tickets are there every day', () => {
  for (const kind of ['brazier', 'lottery']) for (const d of DAYS) assert.ok(out(kind, 79, 1, d));
});
