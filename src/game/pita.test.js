// The cake of the New Year: when somebody has one with them, whose piece the coin is in, and what a yes, a no and no answer do.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] };
const { Bought, LUCKY, bought } = await import('./bought.js'), { ANSWERS, ASK, COIN, LINES, Pita, REPLY, has, knows, lucky } = await import('./pita.js'), { Fares } = await import('./fares.js'), { Answers } = await import('./answers.js');

const NOW = Date.parse('2027-01-02T12:00:00+02:00');
/** luck: what Math.random says, one after the other, and 0.9 from then on. The first of them is where the coin is. */
function ride(luck = [], more = {}) {
  const said = [], notes = [], toasts = [], f = Object.create(Fares.prototype), real = Math.random;
  Object.assign(f, {
    state: 'ride', hush: -9, queue: [], asking: null, refusal: { step: null }, talk: { busy: false, note() {} }, workshop: { waits: () => false }, say(el, en, who) { said.push(who === 'me' ? '> ' + el : el), (this.hush = 1); },
    ride: { t: 0, p: {}, mood: 0, pita: {}, ...more }, g: { clock: { now: NOW }, record: { note: (...n) => n[0] !== 'reply' && notes.push(n) }, hud: { choices: (l) => (f.shown = l), runs() {}, toast: (t) => toasts.push(t) }, sound: { left: 0 } },
  });
  Object.defineProperty(f, 'turning', { value: false });
  f.answers = new Answers(f), f.pita = new Pita(f);
  const go = (secs, d = 2000) => {
    Math.random = () => luck.shift() ?? 0.9;
    for (let i = 0; i < secs * 10; i++) (f.ride.t += 0.1), f.converse(0.1), f.pita.update(f.ride, d);
    Math.random = real;
  };
  return { f, said, notes, toasts, go };
}

test('only in January, mostly in its first week, not again and again, and not to a driver who still has luck', () => {
  bought.clear();
  const at = (day, luck = 0) => has({ now: Date.parse(`${day}T12:00:00+02:00`), luck });
  assert.deepEqual(['2026-12-31', '2027-01-01', '2027-01-31', '2027-02-01'].map((d) => at(d)), [false, true, true, false]);
  assert.deepEqual(['2027-01-07', '2027-01-08'].map((d) => at(d, 0.2)), [true, false]);
  bought.luck(1), assert.equal(at('2027-01-02'), false);
  bought.luck(0), bought.call('pita', NOW);
  assert.deepEqual([60e3, 41 * 60e3].map((ms) => has({ now: NOW + ms, luck: 0 })), [false, true]);
});
test('the luck of the coin is over after so many rides, and with January', () => {
  bought.clear(), assert.equal(lucky(NOW), false);
  bought.luck(1);
  assert.deepEqual(['2027-01-31', '2027-02-01'].map((d) => lucky(Date.parse(`${d}T12:00:00+02:00`))), [true, false]);
  bought.luck(0), assert.equal(lucky(NOW), false);
});
test('the coin is in the piece of the driver, in that of the passenger, or in none', () => {
  for (const [luck, is, note] of [[0, 'coin', { yes: true, coin: true }], [COIN, 'mine', { yes: true, theirs: true }], [COIN * 2, 'piece', { yes: true }]]) {
    bought.clear();
    const r = ride([luck]);
    r.go(15), assert.deepEqual(r.said, []);
    r.go(5), assert.deepEqual([r.said, r.f.shown.length], [[ASK.work[0]], 2]);
    r.f.answers.give(0, 'key'), r.go(5);
    assert.deepEqual([r.said.slice(1), r.notes, r.f.ride.mood, bought.charm, r.toasts.length], [['> ' + ANSWERS.yes[0], REPLY[is][0]], [['pita', note]], 1, is === 'coin' ? LUCKY : 0, +(is === 'coin')]);
    r.go(90), r.f.pita.end(r.f.ride), assert.deepEqual([r.said.length, r.notes.length], [3, 1], 'once is enough');
  }
});
test('a no costs nothing, and whoever gets out without an answer is written down as well', () => {
  bought.clear();
  const r = ride([0]), late = ride([0]);
  r.go(20), r.f.answers.give(1, 'key'), r.go(5);
  assert.deepEqual([r.said.at(-1), r.notes, r.f.ride.mood, bought.charm], [REPLY.no[0], [['pita', { yes: false }]], 0, 0]);
  late.go(20), late.f.pita.end(late.f.ride);
  assert.deepEqual([late.notes, bought.charm], [[['pita', { yes: false, late: true }]], 0]);
});
test('whoever talks to them may answer in words', () => {
  for (const [words, charm] of [['Ναι, ευχαριστώ', LUCKY], ['Κόψτε μου ένα', LUCKY], ['Όχι', 0]]) {
    bought.clear();
    const r = ride([0]);
    r.go(20), assert.equal(r.f.answers.hears(words), true, words);
    r.go(5), assert.equal(bought.charm, charm, words);
  }
});
test('nobody offers any without a cake, near the end, or before the mechanic has spoken, and a tourist has theirs from the hotel', () => {
  bought.clear();
  const none = ride([], { pita: undefined }), near = ride(), later = ride(), abroad = ride([], { tourist: true });
  none.go(60), near.go(60, 100), (later.f.workshop.waits = () => true), later.go(60), abroad.go(20);
  none.f.pita.end(none.f.ride);
  assert.deepEqual([none.said, none.notes, near.said, later.said, abroad.said], [[], [], [], [], [ASK.tourist[0]]]);
});
test('whoever talks with the driver knows of the cake once it was offered, and what came of it', () => {
  assert.deepEqual([knows(), knows({}), knows({ pita: {} })], ['', '', '']);
  assert.match(knows({ pita: { at: 20 } }), /vasilopita/);
  assert.match(knows({ pita: { at: 20, is: 'coin' } }), /the coin was in it/);
});
test('the luck is still there the next time, nonsense is not, and the lines are short', () => {
  bought.clear(), bought.luck(3);
  assert.equal(new Bought().charm, 3);
  const [key] = Object.keys(kept), was = JSON.parse(kept[key]);
  for (const [charm, is] of [[-1, 0], ['5', 0], [2.5, 0], [1e6, LUCKY]]) (kept[key] = JSON.stringify({ ...was, charm })), assert.equal(new Bought().charm, is);
  bought.clear(), assert.deepEqual([bought.charm, new Bought().charm], [0, 0]);
  for (const l of [...LINES, ...Object.values(ANSWERS)].flat()) assert.ok(l.length < 92 && !l.includes('!'), l);
});
