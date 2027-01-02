// How near a cab has to stop for whoever waves at it.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Fares } = await import('./fares.js');

/** done: rides so far, travel: metres driven, on: the street that the cab stands in. */
const cab = (done, travel, on) => Object.assign(Object.create(Fares.prototype), { done, good: done, g: { car: { x: 0, z: 0, travel }, nav: { nearest: (x, z, R, ok) => (ok({ name: on }) ? {} : null) } } });
const p = { street: 7 };

test('the first two passengers run further than all others', () => {
  assert.deepEqual([20, 30, 40].map((d) => cab(0, 200, 7).comes(p, d)), [true, true, false]);
  assert.deepEqual([20, 30].map((d) => cab(2, 200, 7).comes(p, d)), [true, false]);
});
test('but not to a cab that has not moved yet, nor out of another street', () => {
  assert.equal(cab(0, 0, 7).comes(p, 30), false);
  assert.equal(cab(0, 200, 8).comes(p, 30), false);
  assert.equal(cab(0, 200, 8).comes(p, 20), true);
});
test('a newcomer who drives on towards them has not driven off', () => {
  const at = (done, v, x) => { const f = cab(done, 200, 7); Object.assign(f.g.car, { h: 0, v }); return f.nears({ x, z: 2 }); };
  assert.deepEqual([at(0, 5, 20), at(0, 5, -4), at(0, -5, 20), at(1, 5, 20), at(2, 5, 20)], [true, false, false, true, false]);
});
