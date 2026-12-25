import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CALM, SHOWN, Updates } from './updates.js';

const kept = new Map(), MINUTE = 60e3;
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
beforeEach(() => kept.clear());

/** A page that has been open for ten minutes, unless said otherwise, of somebody who has driven before. */
function set({ known = true, age = 10 * MINUTE } = {}) {
  const notes = [], shown = [], updates = new Updates({ note: (what, more) => notes.push([what, more]) }, (what) => shown.push(what && [what.id, what.late]), known, () => age);
  const game = { fares: { state: 'free', hush: -1, queue: [], talk: { busy: false } }, first: { on: false }, hud: { busy: false }, map: { open: false }, onair: { soon: false } };
  return { updates, notes, shown, game, drive: (secs) => { for (let t = 0; t < secs; t += 0.5) updates.update(0.5, game, game.taken); } };
}
const u = (id, minutes, reload = false) => ({ id, title: id, reload, ago: minutes * MINUTE });

test('it is said once, goes by itself, and not again after the page was loaded anew', () => {
  const s = set();
  s.drive(60), assert.deepEqual(s.shown, []);
  s.updates.hear([u('a', 1)]), s.drive(CALM - 1), assert.deepEqual(s.shown, []);
  s.drive(2), assert.deepEqual([s.shown, s.notes], [[['a', false]], [['update', { id: 'a' }]]]);
  s.drive(SHOWN), assert.deepEqual(s.shown, [['a', false], null]);
  s.updates.hear([u('a', 2)]), s.drive(60), assert.equal(s.shown.length, 2);
  const next = set({ age: 0 });
  next.updates.hear([u('b', 1), u('a', 3)]), next.drive(60), assert.deepEqual(next.shown, [['b', false], null]);
});
test('only a page that was open before a change that needs it is asked to load again', () => {
  for (const [ago, reload, late] of [[9, true, true], [11, true, false], [9, false, false]]) {
    const s = set();
    s.updates.hear([u('a', ago, reload)]), s.drive(CALM), assert.deepEqual(s.shown, [['a', late]]), kept.clear();
  }
});
test('of several the last one is named, and one that needs the page anew is not lost behind it', () => {
  const s = set();
  s.updates.hear([u('b', 1), u('a', 5, true)]), s.drive(60);
  assert.deepEqual([s.shown, s.notes], [[['b', true], null], [['update', { id: 'b', late: true }]]]);
});
test('to somebody new only that is new which comes while they are there', () => {
  const s = set({ known: false });
  s.updates.hear([u('a', 60)]), s.drive(60), assert.deepEqual(s.shown, []);
  s.updates.hear([u('b', 1), u('a', 61)]), s.game.first.on = true, s.drive(60), assert.deepEqual(s.shown, []); // nobody has paid yet
  s.game.first.on = false, s.drive(CALM), assert.deepEqual(s.shown, [['b', false]]);
});
test('it waits for the end of the ride and until nothing else is there to read or to hear', () => {
  const s = set(), { fares, hud, first, map, onair } = s.game;
  s.updates.hear([u('a', 1)]);
  for (const [o, k, on, off] of [[fares, 'state', 'ride', 'free'], [hud, 'busy', true, false], [first, 'on', true, false], [map, 'open', true, false], [onair, 'soon', true, false], [fares, 'queue', [1], []], [fares.talk, 'busy', true, false], [s.game, 'taken', true, false]])
    (o[k] = on), s.drive(60), assert.deepEqual(s.shown, [], k), (o[k] = off), s.drive(CALM / 2);
  s.drive(CALM), assert.deepEqual(s.shown, [['a', false]]);
  onair.soon = true, s.drive(1), assert.deepEqual(s.shown.at(-1), null); // an advert needs its place
});
test('whoever presses it is written down, and it goes', () => {
  const s = set();
  s.updates.open(), assert.deepEqual(s.notes, []);
  s.updates.hear([u('a', 1, true)]), s.drive(CALM), s.updates.open();
  assert.deepEqual([s.shown, s.notes.at(-1)], [[['a', true], null], ['update', { id: 'a', late: true, opened: true }]]);
});
test('what the browser has kept may be nonsense', () => {
  for (const v of ['null', '{', '{"a":1}', '7']) {
    kept.set('tarifas-updates', v);
    const s = set();
    s.updates.hear([u('a', 1)]), s.drive(CALM), assert.deepEqual(s.shown, [['a', false]], v);
  }
});
