import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { AFTER, CALM, Follow, SHOWN } from './follow.js';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
beforeEach(() => kept.clear());

/** A shift. drive(secs): that long at the wheel. */
function set() {
  const notes = [], shown = [], record = { there: true, note: (what, more) => notes.push([what, more]) };
  const game = { fares: { state: 'free', hush: -1, queue: [], talk: { busy: false } }, first: { on: false }, hud: { busy: false }, map: { open: false }, onair: { soon: false } };
  const follow = new Follow(record, (on) => shown.push(on));
  return { follow, notes, shown, record, game, drive: (secs) => { for (let t = 0; t < secs; t += 0.5) follow.update(0.5, game, game.taken); } };
}
const DRIVE = ['insta', { at: 'drive' }];

test('it comes after twenty minutes of driving, goes by itself, and never comes again', () => {
  const s = set();
  s.drive(AFTER - 1), assert.deepEqual(s.shown, []);
  s.drive(CALM + 1), assert.deepEqual([s.shown, s.notes], [[true], [DRIVE]]);
  s.drive(SHOWN), assert.deepEqual(s.shown, [true, false]);
  s.drive(2 * AFTER), assert.equal(s.shown.length, 2);
  const next = set();
  next.drive(2 * AFTER), assert.deepEqual([next.shown, next.notes], [[], []]);
});
test('the minutes of all shifts count, but not those when nobody is there', () => {
  const a = set();
  a.drive(AFTER / 2), (a.record.there = false), a.drive(AFTER);
  assert.deepEqual(a.shown, []);
  const b = set();
  b.drive(AFTER / 2 - 30), assert.deepEqual(b.shown, []);
  b.drive(45), assert.deepEqual(b.shown, [true]);
});
test('what is new in the game takes its place', () => {
  const s = set();
  s.drive(AFTER + CALM), assert.deepEqual(s.shown, [true]);
  s.game.taken = true, s.drive(1), assert.deepEqual(s.shown, [true, false]);
});
test('it waits for the end of the ride and until nothing else is there to read or to hear', () => {
  const s = set(), { fares, hud, first, map, onair } = s.game;
  fares.state = 'ride', s.drive(AFTER + 60);
  fares.state = 'free';
  for (const [o, k, on, off] of [[hud, 'busy', true, false], [first, 'on', true, false], [map, 'open', true, false], [onair, 'soon', true, false], [fares, 'hush', 1, -1], [fares, 'queue', [1], []], [fares.talk, 'busy', true, false], [s.game, 'taken', true, false]])
    (o[k] = on), s.drive(60), assert.deepEqual(s.shown, [], k), (o[k] = off), s.drive(CALM / 2);
  s.drive(CALM), assert.deepEqual(s.shown, [true]);
  onair.soon = true, s.drive(1), assert.deepEqual(s.shown, [true, false]); // an advert needs its place
});
test('whoever has opened it, from anywhere, does not hear of it again', () => {
  const s = set();
  s.follow.open('foot');
  s.drive(2 * AFTER), assert.deepEqual([s.shown, s.notes], [[], [['insta', { at: 'foot', opened: true }]]]);
  assert.equal(set().follow.opened, true);
  kept.clear();
  const t = set();
  t.drive(AFTER + CALM), t.follow.open('drive'), assert.deepEqual(t.shown, [true, false]);
});
test('what the browser has kept may be nonsense', () => {
  for (const v of ['null', '{', '{"secs":"x"}', '7']) kept.set('tarifas-instagram', v), assert.deepEqual([set().follow.secs, set().follow.told], [0, false]);
});
