// Kiosks that OpenStreetMap draws with their awning are kiosks, and no blocks of flats.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const { KIOSKS, wrong } = await import('../../../tools/large-kiosks.mjs');
test('no kiosk is a house', () => {
  assert.ok(KIOSKS.length);
  assert.deepEqual(wrong().map(({ id, at }) => `${id} at ${at.map(Math.round)}`), [], 'CITY_ID=thessaloniki node tools/large-kiosks.mjs');
});
