// The help with the way: five times in all, and as often as they like for whoever has a GPS.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const kept = new Map();
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, String(v)), removeItem: (k) => void kept.delete(k) };
const { MOST, help, helps } = await import('./helps.js'), { bought } = await import('./bought.js'), { Fares } = await import('./fares.js');

test('five in all, and a new day brings none back', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-31T12:00:00+02:00') });
  assert.deepEqual(Array.from({ length: 6 }, () => help()), [true, true, true, true, true, false]);
  t.mock.timers.tick(40 * 24 * 3600e3), assert.equal(helps(), 0);
});
test('whoever has a GPS may ask as often as they like, also while it is off', () => {
  bought.add('gps'), (bought.off = true);
  assert.deepEqual([helps(), help()], [Infinity, true]);
  bought.clear(), assert.equal(helps(), 0);
});
test('what was counted by the day no longer counts', () => {
  const had = kept.get('tarifas-helps');
  kept.set('tarifas-helps', '{"day":"2026-12-31","n":5}'), assert.equal(helps(), MOST);
  help(), assert.equal(helps(), MOST - 1), kept.set('tarifas-helps', had);
});
test('something odd in the browser takes nothing away', () => {
  for (const v of ['no', 'null', '{"n":"x"}', '{"n":-3}']) kept.set('tarifas-helps', v), assert.equal(helps(), MOST, v);
});

/** Presses the button on a ride. */
function press(ride, given) {
  const said = [], jobs = [], f = Object.assign(Object.create(Fares.prototype), {
    state: 'ride', refusal: {}, ride: { dest: {}, t: 0, left: 0, ...ride }, g: { record: { note() {} }, hud: { job: (...a) => jobs.push(a), toast: (t) => said.push(t) } },
  });
  f.guided(), f.arrow(given);
  return { on: !!f.ride.arrow, left: jobs[0][4], said };
}
test('on a ride: the button says how many are left, after the fifth there is none, and the first ride is free', () => {
  kept.clear();
  assert.deepEqual(Array.from({ length: 5 }, () => { const { on, left } = press(); return [on, left]; }), [[true, 5], [true, 4], [true, 3], [true, 2], [true, 1]]);
  const no = press();
  assert.deepEqual([no.on, no.left, no.said.length], [false, 0, 1]);
  assert.match(no.said[0], /και με πάσο.*GPS.*γκαράζ.*λεφτά του παιχνιδιού/, 'on 30 Dec 2026 somebody who had paid took it for a fault');
  assert.deepEqual([press({ first: true }).on, press({}, true).on], [true, true]);
});
