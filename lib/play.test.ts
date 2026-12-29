import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EDGE } from './city';
import { Beat, line } from './play';

test('a report keeps the place it comes from, also from the far end of the southern suburbs', () => {
  const from = (x?: number, z?: number) => { const b = Beat.parse({ session: '00000000-0000-4000-8000-000000000001', seconds: 30, km: 0.2, frameMs: 33, x, z }); return [b.x, b.z]; };
  assert.deepEqual(from(-11_255.5, 15_152.3), [-11_255, 15_152]);
  assert.deepEqual(from(1e9, -1e9), [EDGE, -EDGE]);
  assert.deepEqual(from(), [undefined, undefined]); // a page from before places were sent
});

test('a cab that has all but stopped is standing: the database has no room for so small a number', () => {
  const km = (n: number) => Beat.parse({ session: '00000000-0000-4000-8000-000000000001', seconds: 30, km: n, frameMs: 33 }).km;
  assert.deepEqual([5e-108, -1, 0, 0.2, 99].map(km), [0, 0, 0, 0.2, 10]);
});

test('what a page says a question is called is only taken if it can be the name of one', () => {
  const name = (prompt?: string) => line.parse({ who: 'p', text: 'Γιατί;', prompt }).prompt;
  for (const id of ['taps', 'e8', 'nab9744446d6b', 'q0123456789ab', undefined]) assert.equal(name(id), id);
  for (const id of ['', 'two words', '<b>', 'Αθήνα', 'a'.repeat(41)]) assert.equal(name(id), undefined); // and what was said is kept all the same
});
