import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.CITY_ID = 'drama';
await import('./enter-ground.js');

const { GROUND } = await import('#ground');
const { street } = await import('../../world/streets.js');

test('Drama chunks can be processed with no custom street markings', () => {
  assert.deepEqual(GROUND.streets, []);
  assert.equal(street(0, 0, 1), null);
});
