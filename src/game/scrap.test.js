// The scrap collector goes round in Greece, and not in London.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITY } from '#here';
import { Round } from './errands.js';
test('a scrap collector sets out near a cab by day, but not in a city that has none', () => {
  const asked = [], flow = { nav: { nearest: (...a) => void asked.push(a) }, cars: [], around: () => [] }, round = new Round(flow, 0), was = CITY.scrap;
  round.update(1, { x: 0, z: 0 }, 12, []);
  assert.equal(asked.length, 1);
  CITY.scrap = false;
  try { for (let k = 0; k < 9; k++) round.update(9, { x: 0, z: 0 }, 12, []); } finally { CITY.scrap = was; }
  assert.equal(asked.length, 1);
});
test('London has none', async () => assert.equal((await import('../cities/london/city.js')).default.scrap, false));
