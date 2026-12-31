// The air of the cab: when it warms and when it cools, that the key answers whoever has asked for it, and that nobody hears more than one word about it in a ride.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { Climate, cold, Comfort, LINES, REMARKS, SAY } = await import('./climate.js'), { Fares } = await import('./fares.js'), { Answers } = await import('./answers.js'), { TALKS } = await import('./chat.js'), { Sound } = await import('./audio.js');

const AUGUST = Date.UTC(2027, 7, 3, 10), JANUARY = Date.UTC(2027, 0, 9, 10), APRIL = Date.UTC(2027, 3, 9, 10);
/** Somebody in the back seat, and the cab between two turns. */
function ride(now, more = {}, hour = 12) {
  const said = [], notes = [], used = [], toasts = [], f = Object.create(Fares.prototype);
  const g = { car: { v: 11 }, clock: { hour, now }, record: { note: (...n) => notes.push(n), use: (k) => used.push(k) }, sound: { left: 0, clicks: 0, click() { this.clicks++; } }, hud: { choices() {}, toast: (t) => toasts.push(t) }, fares: f };
  const R = { t: 60, p: {}, mood: 0, ...more };
  Object.assign(f, { g, done: 3, ride: R, state: 'ride', hush: -9, queue: [], asking: null, refusal: { step: null }, talk: { busy: false }, workshop: { waits: () => false }, say: (el, en, who) => said.push(who === 'me' ? '> ' + el : el) });
  Object.defineProperty(f, 'turning', { value: false, writable: true });
  f.answers = new Answers(f), g.climate = new Climate(g);
  return { f, g, R, said, notes, used, toasts, air: g.climate, c: new Comfort(f), of: () => REMARKS.find((r) => r.say[0] === said[0])?.id };
}
const luck = (v, then) => { const { random } = Math; Math.random = () => v; try { return then(); } finally { Math.random = random; } };

test('it warms in winter and cools the rest of the year, and is missed only when it is really hot or cold', () => {
  const need = (now, hour) => ride(now, {}, hour).air.need;
  assert.deepEqual([need(JANUARY, 12), need(JANUARY, 3), need(AUGUST, 15), need(AUGUST, 4), need(APRIL, 15)], ['warm', 'warm', 'cool', null, null]);
  assert.deepEqual([cold(JANUARY), cold(APRIL), cold(AUGUST)], [true, false, false]);
});
test('the key switches it on and off, and the fan takes a moment', () => {
  const { air, g, used, toasts } = ride(AUGUST);
  air.press(), air.update(0.4);
  assert.deepEqual([air.on, g.sound.breeze, g.sound.clicks, used], [true, 0.5, 1, ['climate']]);
  air.update(9), assert.equal(g.sound.breeze, 1);
  air.press(), air.update(9), assert.deepEqual([air.on, g.sound.breeze, toasts], [false, 0, [SAY.cool, SAY.off]]);
  const cold = ride(JANUARY);
  cold.air.press(), assert.deepEqual(cold.toasts, [SAY.warm]);
});
test('whoever is cold asks for it, and the key is the same as saying yes', () => {
  for (const asking of [false, true]) {
    const r = ride(JANUARY);
    luck(0, () => { for (let i = 0; i < 50; i++) r.c.update(r.R, 900); });
    assert.equal(r.said.length, 1);
    if (asking) r.f.asks();
    r.air.press();
    assert.deepEqual([r.of(), r.air.on, r.R.mood, r.said.at(-1), r.notes.at(-1)], ['fridge', true, 1, '> Το ανάβω.', ['aired', { of: 'fridge', yes: true }]]);
    assert.deepEqual([r.f.queue.map((q) => q[0]), r.f.answers.now], [['Α, ταξί.'], undefined]);
  }
});
test('a no costs nothing, and leaves it off', () => {
  const r = ride(AUGUST);
  luck(0, () => r.c.update(r.R, 900)), r.f.asks(), r.f.answers.give(1, 'key');
  assert.deepEqual([r.air.on, r.R.mood, r.notes.at(-1)], [false, 0, ['aired', { of: 'show', yes: false }]]);
});
test('with it on they are glad, or say that the window is open, or an old one asks for it to be off', () => {
  const says = (now, more, set) => { const r = ride(now, more); r.air.set(true), set?.(r), luck(0, () => r.c.update(r.R, 900)); return r; };
  const glad = says(JANUARY); assert.deepEqual([glad.of(), glad.R.mood, glad.R.ask], ['vote', 1, undefined]);
  assert.equal(says(AUGUST).of(), 'cool');
  assert.deepEqual([AUGUST, JANUARY].map((now) => says(now, {}, (r) => (r.g.sound.open = 0.5)).of()), ['street', 'stove']);
  const old = says(AUGUST, { p: { old: true } });
  old.f.asks(), old.air.press();
  assert.deepEqual([old.of(), old.air.on, old.R.mood], ['neck', false, 1]);
});
test('nobody says anything on the first ride, in mild weather, at the start, at the end, or after a word about something else', () => {
  for (const [now, more, d, set] of [[APRIL, {}, 900], [JANUARY, { t: 5 }, 900], [JANUARY, {}, 120], [JANUARY, { admired: 'dog' }, 900], [JANUARY, { smelled: 30 }, 900], [JANUARY, {}, 900, (r) => (r.f.done = 0)], [JANUARY, {}, 900, (r) => (r.f.hush = 3)]]) {
    const r = ride(now, more);
    set?.(r), luck(0, () => r.c.update(r.R, d)), assert.deepEqual(r.said, []);
  }
  const quiet = ride(JANUARY);
  luck(0.9, () => quiet.c.update(quiet.R, 900)), luck(0, () => quiet.c.update(quiet.R, 900)), assert.deepEqual(quiet.said, [], 'whoever has nothing to say does not think of it later');
});
test('the driver who says that he turns it up does so, and with it on nobody complains of the heat', () => {
  const heat = TALKS.find((t) => t.id === 'heat'), r = ride(AUGUST);
  assert.ok(heat.when({ hot: true, rain: 0, hour: 13, air: false }) && !heat.when({ hot: true, rain: 0, hour: 13, air: true }));
  r.R.ask = heat.ask, r.f.asks(), r.f.answers.give(0, 'key');
  assert.equal(r.air.on, true);
});
test('every line is short, and there is no shouting', () => {
  for (const { line } of LINES) for (const t of line) assert.ok(t.length < 80 && !t.includes('!'), t);
});
test('the fan takes nothing away from the sounds of the cab: the horn is still there', () => {
  const r = ride(JANUARY), s = (r.g.sound = new Sound()), { blow } = s;
  r.air.press(), r.air.update(9);
  assert.deepEqual([s.breeze, s.blow === blow, typeof s.blow], [1, true, 'function']);
});
