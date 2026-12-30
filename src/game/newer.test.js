import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { older, secure } from '../apps.js';
import { AGAIN, DAY, Newer, SOON, heard, quiet } from './newer.js';

mock.timers.enable({ apis: ['setTimeout'] }); // for all of them: a question that failed would keep the tests waiting for the next one
const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)) };
beforeEach(() => kept.clear());
const FROM = 'https://example.com/a.dmg', LAST = { version: '1.10.0', url: FROM, news: 'Νέο γκαράζ', lowest: null }, MENU = { at: 'menu' }, STREET = { at: 'street', still: true, calm: true, quiet: true, free: true, done: 3 };

/** An app of this version. says: what the server answers. steps(n, is): so many seconds there. */
async function set(says = { mac: LAST }, version = '1.9.0') {
  const s = { notes: [], shown: [], time: 1e12, is: MENU, says };
  s.newer = new Newer({ shell: { app: 'mac', version }, record: { note: (...a) => s.notes.push(a) }, where: () => s.is, show: (w) => s.shown.push(w), ask: async () => { if (s.says instanceof Error) throw s.says; return s.says; }, now: () => s.time });
  s.steps = (n, is = s.is) => { s.is = is; for (let i = 0; i < n; i++) s.newer.step(); };
  await s.newer.look();
  return s;
}

test('versions are compared number by number', () => {
  for (const [a, b] of [['1.9.0', '1.10.0'], ['0.2.0', '1.0.0'], ['1.0.9', '1.1.0'], ['1.0.0', '1.0.1']]) assert.deepEqual([older(a, b), older(b, a)], [true, false]);
  for (const v of ['1.0.0', 'trial', '1.0', '01.0.0', '1.0.0-beta', undefined, null, '']) assert.deepEqual([older(v, '1.0.0'), older('1.0.0', v)], [false, false]);
  assert.deepEqual([FROM, 'http://a.b/c', 'javascript:alert(1)', 'https://a b/c', 'https://me@a.b/', 'x', null].map(secure), [true, false, false, false, false, false, false]);
});
test('only an answer that makes sense says anything', () => {
  const own = { app: 'mac', version: '1.9.0' };
  assert.deepEqual(heard({ mac: LAST }, own), { to: '1.10.0', own: '1.9.0', url: FROM, news: 'Νέο γκαράζ', must: false });
  assert.deepEqual([heard({ mac: { ...LAST, lowest: '1.9.0' } }, own).must, heard({ mac: { ...LAST, lowest: '1.9.1' } }, own).must], [false, true]);
  for (const all of [null, {}, [], 'x', { ios: LAST }, { mac: null }, { mac: { ...LAST, version: '1.9.0' } }, { mac: { ...LAST, version: 7 } }, { mac: { ...LAST, url: 'http://a.b/' } }, { mac: { version: '1.8.0', url: FROM, lowest: '1.10.0' } }]) assert.equal(heard(all, own), null);
  assert.deepEqual([heard({ mac: LAST }, { app: 'mac', version: 'trial' }), heard({ mac: LAST }, undefined), heard({ mac: LAST }, { app: 'toString', version: '1.0.0' })], [null, null, null]);
});
test('on the first page it is said once, and after «Αργότερα» not before the next day', async () => {
  const s = await set();
  s.steps(9, null), assert.deepEqual(s.shown, []); // something else is open
  s.steps(9, MENU), assert.deepEqual([s.shown.length, s.shown[0].to, s.notes], [1, '1.10.0', [['newer', { to: '1.10.0', at: 'menu' }]]]);
  s.newer.later(), s.steps(9), assert.deepEqual([s.shown.length, s.shown[1]], [2, null]);
  const next = await set();
  next.time += DAY - 1e4, next.steps(9), assert.deepEqual(next.shown, []);
  next.time += 1e4, next.steps(9), assert.equal(next.shown.length, 1);
  next.newer.open(), assert.deepEqual([next.shown[1], next.notes.at(-1)], [null, ['newer', { to: '1.10.0', at: 'menu', opened: true }]]);
});
test('in the street only where a ride has just ended, never while driving or with a passenger', async () => {
  const s = await set();
  s.steps(9, STREET), assert.deepEqual(s.shown, []); // no ride of this shift is over
  s.steps(9, { ...STREET, done: 4, calm: false }), assert.deepEqual(s.shown, []); // the receipt is there
  s.steps(9, { ...STREET, done: 4, still: false }), s.steps(9, { ...STREET, done: 4 }), assert.deepEqual(s.shown, []); // they drove off, and stand at a light
  s.steps(1, { ...STREET, done: 5 }), assert.deepEqual(s.shown, []);
  s.steps(1), assert.equal(s.shown[0].at, 'street');
});
test('whoever waves, and a call from the dispatcher, come first: it waits for a quiet moment, or for the next ride', async () => {
  const s = await set(), after = { ...STREET, done: 4 };
  s.steps(1, STREET), s.steps(9, { ...after, quiet: false }), assert.deepEqual(s.shown, []);
  s.steps(2, after), assert.equal(s.shown.length, 1);
  kept.clear();
  const next = await set();
  next.steps(1, STREET), next.steps(9, { ...after, quiet: false }), next.steps(1, { ...after, still: false }), next.steps(9, after), assert.deepEqual(next.shown, []); // they went for that one
  next.steps(2, { ...after, done: 5 }), assert.equal(next.shown.length, 1);
  const free = { fares: { sees: null, empty: 0 }, street: { piatsa: { mine: null } } };
  assert.deepEqual([free, { ...free, fares: { sees: {}, empty: 0 } }, { ...free, fares: { sees: null, empty: -18 } }, { ...free, street: { piatsa: { mine: {} } } }].map(quiet), [true, false, false, false]);
});
test('below the lowest version nobody plays on, until an admin takes it back', async () => {
  const s = await set({ mac: { ...LAST, lowest: '1.10.0' } });
  s.steps(9, { ...STREET, free: false }), assert.deepEqual([s.shown, s.newer.last], [[], true]); // the ride under way is driven to its end, and nobody else gets in
  s.steps(2, { ...STREET, still: false, calm: false, quiet: false }), assert.equal(s.shown[0].must, true); // driving on is no way round it
  s.newer.later(), s.newer.open(), assert.equal(s.shown.length, 1);
  assert.deepEqual(s.notes.at(-1)[1], { to: '1.10.0', at: 'street', must: true, opened: true });
  s.says = new Error('no network'), await s.newer.look(), assert.equal(s.shown.length, 1);
  s.says = { mac: LAST }, await s.newer.look(), assert.deepEqual([s.shown.slice(1), s.newer.last], [[null], false]);
  const next = await set({ mac: { ...LAST, lowest: '1.10.0' } });
  next.steps(2, MENU), assert.equal(next.shown.length, 1); // and every time, not once a day
});
test('whoever comes back to the app is told of what was set meanwhile, and a quick look elsewhere asks nothing', async () => {
  const s = await set({ mac: { ...LAST, version: '1.9.0' } });
  s.says = { mac: { ...LAST, lowest: '1.10.0' } };
  s.time += SOON - 1, s.newer.back(), await null, assert.equal(s.newer.asked, 1e12);
  s.time += 1, s.newer.back(), await new Promise(setImmediate);
  s.steps(2, MENU), assert.equal(s.shown[0].must, true);
});
test('a question without an answer is asked again soon, each time a little later and not by all at once, and then only every hour', async () => {
  let asks = 0, all = null, chance = 0;
  const newer = new Newer({ shell: { app: 'mac', version: '1.9.0' }, record: {}, where: () => null, show() {}, ask: async () => (asks++, all), chance: () => chance }), pass = async (ms) => { mock.timers.tick(ms); await new Promise(setImmediate); return asks; };
  await newer.look();
  for (const [k, wait] of AGAIN.entries()) assert.deepEqual([await pass(wait - 1), await pass(1)], [k + 1, k + 2]);
  assert.equal(await pass(3000e3), 5);
  all = { mac: { ...LAST, lowest: '1.10.0' } }, await newer.look(), assert.deepEqual([newer.last, await pass(3000e3)], [true, 6]);
  all = null, chance = 1, await newer.look(); // from the beginning, and this one is among the last
  assert.deepEqual([newer.last, await pass(AGAIN[0] * 1.5 - 1), await pass(1)], [true, 7, 8]); // what it knew still counts
});
test('without an answer, or with a wrong one, one plays on', async () => {
  for (const says of [new Error('no network'), null, 'x', { error: 'off' }, { mac: { version: 'x' } }]) { const s = await set(says); s.steps(9), assert.deepEqual([s.shown, s.notes], [[], []]); }
});
