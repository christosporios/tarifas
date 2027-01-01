// Passengers who want to pay by card: when they ask, what each answer does to the money, and when the police may ask for the machine.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] };
const { PRICES, bought } = await import('./bought.js'), { ANSWERS, ASK, BYE, FEE, LINES, Pos, REPLY, hears, knows, lacks } = await import('./pos.js'), { Fares } = await import('./fares.js'), { Answers } = await import('./answers.js');

const NOW = Date.parse('2027-01-02T12:00:00+02:00');
const chance = (luck, run) => { const real = Math.random; Math.random = () => luck; try { return run(); } finally { Math.random = real; } };
/** luck: what Math.random says all the time: 0 and they believe everything. */
function ride(luck = 0.9) {
  const said = [], toasts = [], f = Object.create(Fares.prototype);
  Object.assign(f, {
    state: 'ride', done: 9, hush: -9, queue: [], asking: null, refusal: { step: null }, talk: { busy: false, note() {} }, workshop: { waits: () => false }, say(el, en, who) { said.push(who === 'me' ? '> ' + el : el), (this.hush = 1); },
    ride: { t: 0, p: {}, mood: 0, card: {} }, g: { clock: { now: NOW }, record: { note() {} }, hud: { choices: (l) => (f.shown = l), runs() {}, toast: (t) => toasts.push(t) }, sound: { left: 0 } },
  });
  Object.defineProperty(f, 'turning', { value: false });
  f.answers = new Answers(f), f.pos = new Pos(f);
  const go = (secs, d = 2000) => chance(luck, () => { for (let i = 0; i < secs * 10; i++) (f.ride.t += 0.1), f.converse(0.1), f.pos.update(f.ride, d); });
  return { f, R: f.ride, said, toasts, go };
}

test('one passenger in five, and none of the first five', () => {
  const { f } = ride(), wants = (done, luck) => { const R = {}; f.done = done; chance(luck, () => f.pos.board(R)); return !!R.card; };
  assert.deepEqual([[4, 0], [5, 0], [5, 0.19], [5, 0.2]].map((a) => wants(...a)), [false, true, true, false]);
});
test('they ask once, whoever has no POS reads the first time where there is one, and only from then on the police may mind', () => {
  bought.clear(), assert.equal(lacks(), false);
  const r = ride();
  r.go(13), assert.deepEqual(r.said, []);
  r.go(3), assert.deepEqual([r.said, r.f.shown, r.toasts, lacks()], [[ASK[1][0]], [ANSWERS.none[0], ANSWERS.broken[0]], [`POS έχουν τα γκαράζ, ${PRICES.pos} €`], true]);
  r.f.answers.give(0, 'key'), r.go(60);
  assert.deepEqual([r.said.slice(1), r.R.card.is, r.R.mood], [['> ' + ANSWERS.none[0], REPLY.none[0]], 'none', 0]);
  const next = ride(); next.go(16), assert.deepEqual(next.toasts, []);
  bought.add('pos'), assert.equal(lacks(), false);
});
test('the machine is broken: some believe it, and the others are cross', () => {
  for (const has of [false, true]) for (const [luck, is, mood] of [[0, 'fooled', 0], [0.9, 'caught', -2]]) {
    bought.clear(), has && bought.add('pos');
    const r = ride(luck);
    r.go(16), r.f.answers.give(1, 'key'), r.go(3);
    assert.deepEqual([r.said.at(-1), r.f.pos.pays(r.R), r.R.mood], [REPLY[is][0], is, mood]);
  }
});
test('whoever says nothing takes the card, or has no machine', () => {
  for (const [has, is] of [[true, 'card'], [false, 'none']]) {
    bought.clear(), has && bought.add('pos');
    const r = ride(), late = ride();
    r.go(40), assert.deepEqual([r.R.card.is, r.said.length], [is, 2]);
    late.go(40, 100), assert.deepEqual([late.said, late.f.pos.pays(late.R), lacks()], [[], is, !has], 'nor was there time to ask');
  }
  assert.equal(ride().f.pos.pays({}), undefined);
});
test('in words', () => {
  const both = (t) => [hears(t, true), hears(t, false)];
  for (const t of ['Χάλασε το μηχάνημα', 'Δεν δουλεύει, δυστυχώς', 'Δεν έχω σήμα', "It doesn't work"]) assert.deepEqual(both(t), [1, 1], t);
  for (const t of ['Ναι', 'Φυσικά', 'Έχω μηχάνημα', 'Παίρνω κάρτα']) assert.deepEqual(both(t), [0, 0], t);
  for (const t of ['Όχι', 'Μόνο μετρητά', 'Δεν έχω POS']) assert.deepEqual(both(t), [1, 0], t);
  assert.deepEqual(both('Τι καιρό θα κάνει αύριο;'), [undefined, undefined]);
});
test('whoever talks for them knows of it once they have asked', () => {
  assert.deepEqual([knows({}), knows({ card: {} })], ['', '']);
  for (const is of [undefined, ...Object.keys(REPLY)]) assert.ok(/ by card/.test(knows({ card: { at: 20, is } })) && knows({ card: { at: 20, is } }).length < 260);
  assert.ok(LINES.every((l) => l.length === 2 && l.every(Boolean)) && LINES.includes(BYE) && FEE === 0.05);
});
