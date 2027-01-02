import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { matchMedia: () => ({ matches: false }), location: { search: '?q=light' }, devicePixelRatio: 1, document: { body: { classList: { add() {}, contains: () => false } }, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} } }); // as in overview.test.js
const { Hud } = await import('./hud.js');
const line = () => Object.assign(Object.create(Hud.prototype), { whose() {} }), AD = { name: 'Κουλούρια', link: 'https://koulouria.gr', small: 'Με σουσάμι' };

test('the × of an advertiser\'s passenger makes the line small while they sit there, and all of it goes when they get out', () => {
  const h = line();
  h.sponsor(AD, () => {}), h.fold();
  assert.deepEqual([h.slim, h.rider.name, h.rider.small], [true, AD.name, AD.small], 'it still says what it has to say');
  h.parted(), assert.deepEqual([h.rider, h.slim], [null, false]);
  h.sponsor(AD, () => {}), assert.equal(h.slim, false, 'the next one begins with all of it');
});
test('after the ride the × takes away the whole line at once, and without it the line waits for its time', () => {
  const h = line();
  h.sponsor(AD, () => {}), h.parted(), assert.ok(h.rider);
  h.fold(), assert.equal(h.rider, null);
  h.parted(), assert.equal(h.rider, null);
});
