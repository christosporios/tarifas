// Whoever drives almost alone on one server of a city is asked once whether they want to go to the other one.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { AGAIN, FEW, Livelier, ROOM, SOON, livelier } from './livelier.js';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)) };
beforeEach(() => kept.clear());
const A = 'thessaloniki', B = 'thessaloniki2', says = (here, there, free = 27, queue = 0) => ({ [B]: free, patra: 90, queue: { [B]: queue, patra: 0 }, driving: { [A]: here, [B]: there } }); // the quiet one rests, and is not among those with seats
const STAND = { at: 'street', still: true, calm: true, quiet: true, free: true, done: 4 };

/** A driver on the quiet server. run(n, is): so many seconds like that. */
function set(answer = says(12, 223)) {
  const s = { shown: [], went: [], notes: [], asks: 0, time: 1e12, is: STAND, answer, here: A };
  s.l = new Livelier({ where: () => s.is, here: () => s.here, show: (w) => s.shown.push(w), go: (id) => s.went.push(id), note: (w) => s.notes.push(w), ask: async () => (s.asks++, s.answer), now: () => s.time });
  s.run = async (n, is = s.is) => { s.is = is; for (let i = 0; i < n; i++) (s.time += 1000), await s.l.step(); };
  return s;
}

test('from the one with few to the one with many, in both directions and in both cities', () => {
  assert.deepEqual(livelier(says(12, 223), A), { id: B, n: 223, free: 27 });
  assert.equal(livelier({ [A]: 30, driving: { [A]: 70, [B]: 5 } }, B).id, A);
  assert.equal(livelier({ athens: 90, driving: { athens: 260, athens2: 9 } }, 'athens2').id, 'athens');
  assert.equal(livelier(says(12, 223), B), null, 'nobody is sent to the quiet one');
});
test('not where enough drive, nor to one without room, with a queue or hardly more people, nor if we do not know', () => {
  for (const free of [says(FEW + 1, 223), says(12, 223, ROOM - 1), says(12, 223, 27, 1), says(3, 39), says(20, 59), { ...says(12, 223), driving: undefined }, { ...says(12, 223), driving: { [B]: 223 } }, {}, null]) assert.equal(livelier(free, A), null);
});
test('only after a ride, in an empty cab that stands, when nothing else wants them', async () => {
  const s = set();
  await s.run(9), assert.equal(s.asks, 0, 'no ride yet');
  for (const not of [{ still: false }, { calm: false }, { quiet: false }, { free: false }, { at: 'menu' }]) await s.run(9, { ...STAND, done: 5, ...not });
  assert.equal(s.asks, 0);
  await s.run(1, { ...STAND, done: 5 }), assert.equal(s.asks, 0);
  await s.run(1), assert.deepEqual([s.asks, s.shown], [1, [{ id: B, n: 223, free: 27 }]]);
  await s.run(9), assert.equal(s.shown.length, 1, 'once');
});
test('whoever goes is taken there, whoever stays hears nothing of it for hours', async () => {
  const s = set(), on = { ...STAND, done: 5 };
  await s.run(1), await s.run(2, on), s.l.yes(), s.l.yes();
  assert.deepEqual([s.went, s.shown.at(-1)], [[B], null]);
  kept.clear();
  const t = set();
  await t.run(1), await t.run(2, on), t.l.no();
  assert.deepEqual([t.went, t.shown.at(-1), t.notes.at(-1)], [[], null, { to: B, stays: true }]);
  t.time += AGAIN - 60e3, await t.run(9), assert.equal(t.shown.length, 2);
  t.time += 60e3, await t.run(9), assert.equal(t.shown.length, 3);
});
test('the web is asked every five minutes at most, and nothing comes over a street in which they drive again', async () => {
  const s = set(says(90, 223)), on = { ...STAND, done: 5 };
  await s.run(1), await s.run(200, on), assert.deepEqual([s.asks, s.shown], [1, []]);
  s.answer = says(12, 223), s.time += SOON;
  s.l.ask = async () => ((s.is = { ...on, still: false }), s.answer);
  await s.run(2), assert.deepEqual(s.shown, []);
  s.l.ask = async () => { throw new Error('offline'); };
  s.time += SOON, await s.run(5, on), assert.deepEqual(s.shown, []);
});
test('a city with one server never asks', async () => {
  const s = set();
  s.here = 'patra', await s.run(1), await s.run(9, { ...STAND, done: 5 });
  s.here = null, await s.run(9), assert.equal(s.asks, 0);
});
