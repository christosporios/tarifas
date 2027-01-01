// The ring road goes over the streets that it crosses without a bump: bridges.mjs alone lifts it and lets it down again within a few metres.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const { bumps, rests } = await import('../../../tools/rounds.mjs');
test('nobody is thrown up at a bridge of the ring road at 90 km/h', () => {
  const { nav, H } = rests(), all = bumps(nav, H), hard = all.filter(([g]) => g > 0.3);
  assert.ok(all.length > 5000);
  assert.ok(all[0][0] < 1 && hard.length / all.length < 0.012, `${hard.length} of ${all.length}, the worst ${all[0]}: CITY_ID=thessaloniki node tools/rounds.mjs`);
});
