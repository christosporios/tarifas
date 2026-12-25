// What a coffee costs, when there is one, and what counts as a yes.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] };
const { Bought, bought } = await import('./bought.js'), { awake, may, offer, REFUSE, SAY, TAKE, YES } = await import('./coffee.js'), { means } = await import('./answers.js');

test('each costs a euro more than the last, up to seven, and she says so', () => {
  bought.clear();
  const seen = [];
  for (let i = 0; i < 5; i++) seen.push([bought.price('coffee'), offer(bought.cups)]), bought.add('coffee');
  assert.deepEqual(seen, [[5, 'first'], [6, 'second'], [7, 'third'], [7, 'steady'], [7, 'steady']]);
  for (const [euros, id] of seen) for (const line of SAY[id]) assert.match(line, { 5: /πέντε ευρώ/, 6: /Έξι/, 7: /Επτά/ }[euros]);
  assert.deepEqual([bought.has.size, new Bought().cups, new Bought().price('coffee')], [0, 5, 7], 'nothing that one has, but nobody forgets how many');
  bought.clear();
  assert.equal(new Bought().price('coffee'), 5);
});
test('she comes to an empty cab at any hour, and not at a light while there is coffee left, right after somebody else or after a no', () => {
  bought.clear();
  const now = { money: 5, red: false, since: Infinity, still: 3, done: 1, learning: false, busy: false, alone: Infinity, state: 'free', ride: 0, left: 1e9, hailer: 1e9, hour: 12, rain: 1 };
  for (const hour of [3, 5.9, 12, 20, 23.5]) assert.equal(may({ ...now, hour }), '');
  for (const [more, why] of [[{ money: 4.9 }, 'no money'], [{ red: true }, 'red'], [{ since: 100 }, 'too soon'], [{ alone: 10 }, 'somebody was just there'], [{ still: 1 }, 'moving'], [{ hailer: 20 }, 'somebody waits'], [{ busy: true }, 'busy'], [{ done: 0 }, 'first ride']]) assert.equal(may({ ...now, ...more }), why);
  bought.add('coffee');
  assert.equal(may(now), 'no money', 'the second one is dearer');
  assert.deepEqual([5.9, 6, 19.9, 20].map(awake), [false, true, true, false]);
});
test('however one takes it, it is a yes', () => {
  for (const yes of ['Σκέτο', 'Έναν μέτριο', 'Γλυκό παρακαλώ', 'Φέρε έναν', 'Ναι']) assert.equal(means(YES)(yes, [TAKE, REFUSE]), true, yes);
  for (const no of [REFUSE, 'Όχι, έχω νερό', 'Όχι ευχαριστώ']) assert.equal(means(YES)(no, [TAKE, REFUSE]), false, no);
});
