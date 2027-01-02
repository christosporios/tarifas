// The toll stations of Αττική Οδός: the driver pays, and the passenger gives it back (law 4070/2012, article 105, 3), except inside the one price of the airport and with a friend.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null, setItem() {} } });
const { Fares } = await import('./fares.js');

/** Drives through so many stations. Gives what was spent, the ride, and what was noted. */
function through(n, state, ride) {
  const spent = [], notes = [], f = Object.assign(Object.create(Fares.prototype), { state, ride, spend: (euros, text) => spent.push([euros, text]), g: { record: { note: (what, more) => notes.push([what, more]) } } });
  while (n-- > 0) f.toll(2.6);
  return { spent, notes, ride };
}

test('with a passenger it goes onto the receipt, and two stations add up', () => {
  const { spent, ride, notes } = through(2, 'ride', { p: {} });
  assert.equal(ride.tolls, 5.2);
  assert.deepEqual(spent.map(([euros]) => euros), [2.6, 2.6]);
  assert.match(spent[0][1], /2,60 €.*απόδειξη/);
  assert.deepEqual(notes[0], ['toll', { euros: 2.6, back: true }]);
});
test('the one price of the airport has it in it, and the passenger hears nothing of it', () => {
  const { spent, notes } = through(1, 'ride', { p: {}, air: 'flat' });
  assert.match(spent[0][1], /ενιαία τιμή/);
  assert.equal(notes[0][1].back, false);
});
test('nobody in the cab, or only on the way to somebody: the driver pays', () => {
  for (const state of ['free', 'pickup']) {
    const { spent, notes, ride } = through(1, state, { p: {} });
    assert.equal(ride.tolls, undefined);
    assert.ok(!/απόδειξη|ενιαία/.test(spent[0][1]));
    assert.deepEqual(notes[0], ['toll', { euros: 2.6 }]);
  }
});
test('one in ten of the others has an e-PASS, and at every hour a booth for cash is open beside the lanes for those', async () => {
  const { hasPass, opened } = await import('./tolls.js'), { ROADS } = await import('#here');
  const share = Array.from({ length: 20000 }, (_, n) => hasPass(n)).filter(Boolean).length / 20000;
  assert.ok(share > 0.09 && share < 0.11, `${share}`);
  for (const [id, t] of ROADS.tolls.entries()) for (let h = 0; h < 200; h++) assert.ok(opened(t.lanes.length, t.pass.length, id, 1.8e12 + h * 77_777) > t.pass.length);
});
test('the e-PASS costs ten euros in the garage, in a city that has tolls', async () => {
  const { GOODS } = await import('../ui/bench.js');
  const [, name, price] = GOODS.works.all.find(([id]) => id === 'epass');
  assert.deepEqual([name, price], ['e-PASS', 10]);
});
