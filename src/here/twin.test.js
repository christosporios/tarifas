// The city server of the second Athens: everything of the first one, and a name of its own.
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.CITY_ID = 'athens2';
const { CITY } = await import('./node.js'), { CITY: athens } = await import('../cities/athens/city.js').then((m) => ({ CITY: m.default ?? m.CITY }));
test('it has the streets of Athens and is not Athens', () => {
  assert.equal(CITY.id, 'athens2');
  assert.deepEqual({ ...CITY, id: 0 }, { ...athens, id: 0 });
});
