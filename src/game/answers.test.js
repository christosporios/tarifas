// One way to answer for everybody who asks the driver something: the keys 1 and 2, the two buttons, and words.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { Garages, UNCLEAR } = await import('./garages.js'), { plan } = await import('./stations.js');
const { Answers, agrees, means } = await import('./answers.js'), { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { ANSWERS } = await import('./workshop.js'), CHESTNUT = (await import('./chestnuts.js')).ANSWERS;

/** A cab, with a passenger or without, and a driver with a pass. */
function cab(ride = null) {
  const shown = [], notes = [], said = [], went = [], none = () => {}, f = Object.create(Fares.prototype), mic = { open: (on) => (mic.live = on), live: false, node: {}, just: [], flush: async () => {} };
  Object.assign(f, {
    ride, state: ride ? 'ride' : 'free', hush: 0, queue: [], asking: null, tape: { stop: none, heard: none, done: none }, out: () => went.push('out'), say(el, en, who) { said.push(who === 'me' ? '> ' + el : el), (this.hush = 1); },
    g: { hud: { choices: (says, silent) => shown.push(says && [...says, silent]), runs: (x) => (f.gone = x), mic: (s) => (f.bar = s), thirst: none, advice: none, toast: (t) => said.push('toast: ' + t) }, record: { note: (n, m) => notes.push([n, m]), use: none }, sound: { left: 0, listen: none }, touch: false },
  });
  Object.defineProperty(f, 'here', { value: false });
  f.answers = new Answers(f);
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, state: 'idle', can: { think: true, hear: true }, mic, tales: [], pass() { this.next = Promise.resolve({}); }, answer: async (R) => void went.push('conversation: ' + R.talk.at(-1).text) });
  const go = (secs) => { for (let i = 0; i < secs * 10; i++) f.converse(0.1), !f.ride && f.answers.now?.window && f.talk.update(0.1, 0); };
  /** Somebody at the window. */
  const window = (says = ['Το παίρνω, 3 €', 'Όχι, ευχαριστώ']) => f.answers.ask({ to: 'seller', says, silent: 1, window: true, hears: means(/παρω|δωσ/), again: () => said.push('again'), give: (i, by) => went.push(`seller ${i} ${by}`) });
  return { f, mic, shown, notes, said, went, go, window, last: () => shown.at(-1) };
}
const passenger = () => ({ p: { voice: 'anna' }, person: { name: 'x' }, talk: [], asked: [], used: new Set(), mood: 0, t: 60, dest: { el: 'στο Παγκράτι', en: 'Pangrati' } });
const small = () => [[['Ήταν πέναλτι.', 'It was.'], [['Επιτέλους!', 'At last!']], 1], [['Δεν ήταν.', 'It was not.'], [['Κατάλαβα.', 'I see.']], 0]];

test('key 1 is the first and key 2 the second, whoever asks, and with nobody asking they do nothing', () => {
  const c = cab(passenger());
  assert.equal(c.f.answers.give(0, 'key'), false);
  c.f.ride.ask = small(), c.go(0.2);
  assert.deepEqual(c.last(), ['Ήταν πέναλτι.', 'Δεν ήταν.', null]);
  assert.equal(c.f.answers.give(1, 'key'), true);
  c.go(2);
  assert.deepEqual([c.said, c.last(), c.f.asking, c.f.ride.mood, c.notes], [['> Δεν ήταν.', 'Κατάλαβα.'], null, null, 0, [['reply', { to: 'small talk', first: false, by: 'key' }]]]);
});
test('who says nothing has given the answer with the line under it, and the line runs only once the question has been heard', () => {
  const c = cab();
  c.window(), c.go(5.5);
  assert.ok(Math.abs(c.f.gone - 0.5) < 0.02, `${c.f.gone}`);
  c.go(6);
  assert.deepEqual([c.went, c.last(), c.notes], [['seller 1 silence'], null, []]);
  const p = cab(passenger()), yes = { to: 'x', says: ['Ναι', 'Όχι'], secs: 5, most: 18, silent: 0, give: (...how) => p.went.push(how) };
  p.f.hush = 4, p.f.answers.ask({ ...yes }), p.go(8);
  assert.deepEqual(p.went, []);
  p.go(1.5), assert.deepEqual(p.went, [[0, 'silence']]);
  p.f.answers.ask({ ...yes });
  for (let i = 0; i < 22; i++) (p.f.hush = 2), p.go(1);
  assert.equal(p.went.length, 1), p.go(2), assert.equal(p.went.length, 2, 'however long the others talk');
});
test('the time stands still while the map lies over the buttons', () => {
  const c = cab();
  c.window(), c.go(5), (c.f.g.map = { open: true }), c.go(60);
  assert.ok(c.last()), (c.f.g.map.open = false), c.go(5), assert.ok(c.last()), c.go(2), assert.equal(c.last(), null);
});
test('somebody at the window comes first, and the passenger waits for as long as that takes', () => {
  const c = cab(passenger());
  c.f.ride.ask = small(), c.go(5), c.window();
  assert.equal(c.last()[0], 'Το παίρνω, 3 €');
  c.go(9), c.f.answers.give(0, 'button');
  assert.deepEqual([c.went, c.last()[0]], [['seller 0 button'], 'Ήταν πέναλτι.']);
  c.go(5), assert.ok(c.last()), c.go(2), assert.equal(c.last(), null);
});
test('to somebody at the window of an empty cab one can talk, and the microphone is open only meanwhile', async () => {
  const c = cab(), { talk } = c.f;
  talk.press(), assert.match(c.said.pop(), /Δεν έχετε κανέναν/);
  c.window(), c.go(0.1);
  assert.deepEqual([c.mic.live, c.f.bar], [true, 'idle']);
  talk.press(), c.go(30);
  assert.deepEqual([talk.state, c.f.bar, c.last()?.length], ['listening', 'listening', 3], 'the buttons stay, and the time stands still');
  await talk.turn('Πόσο κάνει;', 0, []);
  assert.deepEqual([c.said, talk.state, c.last()?.length], [['again'], 'idle', 3], 'he says it once more');
  talk.press(), await talk.turn('Ναι, δώσ’ μου ένα.', 0, []);
  assert.deepEqual([c.went, c.last(), c.mic.live, c.f.bar, talk.state, c.notes.at(-1)], [['seller 0 voice'], null, false, null, 'idle', ['reply', { to: 'seller', first: true, by: 'voice' }]]);
  c.window(), talk.press(), c.f.answers.give(1, 'key');
  assert.deepEqual([c.went.at(-1), talk.state, c.mic.live], ['seller 1 key', 'idle', false], 'or a button, in the middle of it');
  c.window(), talk.press(), c.f.answers.drop(c.f.answers.now);
  assert.deepEqual([talk.state, c.mic.live], ['idle', false], 'they have gone');
});
test('what is said to somebody at the window is not said to the passenger, and the other way round', async () => {
  const c = cab(passenger()), { talk, ride: R } = c.f;
  c.mic.live = true, c.window();
  talk.press(), await talk.turn('Όχι, ευχαριστώ', 0, []);
  assert.deepEqual([c.went, R.talk, c.mic.live], [['seller 1 voice'], [], true]);
  R.ask = Object.assign(small(), { hears: means(), to: 'mechanic' }), R.t = 9;
  talk.press(), assert.equal(c.last()?.length, 3, 'who answers before the buttons are there finds them');
  await talk.turn('Να σας πω τι έγινε χθες στην Ομόνοια με έναν πράκτορα.', 0, []);
  assert.deepEqual([c.went.at(-1), !!c.last()], ['conversation: Να σας πω τι έγινε χθες στην Ομόνοια με έναν πράκτορα.', true], 'a story is a story, and the question is still there');
  talk.state = 'idle', talk.press(), await talk.turn('Ναι', 0, []), c.go(1);
  assert.deepEqual([R.mood, c.last(), c.said], [1, null, ['Επιτέλους!']], 'nobody repeats what the driver has said');
  R.ask = small(), c.go(2), assert.ok(c.last());
  talk.press(), assert.equal(c.last(), null, 'small talk goes on in words');
});
test('what a passenger asks while somebody is at the window comes after that, and a yes is not one to both', async () => {
  const c = cab(passenger()), { talk, ride: R } = c.f;
  c.mic.live = true, c.window(), R.ask = Object.assign(small(), { hears: means(), to: 'mechanic' });
  talk.press(), assert.equal(c.last()[0], 'Το παίρνω, 3 €', 'the talk key brings up what the passenger has asked, but not on top');
  await talk.turn('Ναι', 0, []);
  assert.deepEqual([c.went, R.mood, c.last()[0]], [['seller 0 voice'], 0, 'Ήταν πέναλτι.']);
  c.f.answers.give(0, 'key'), assert.deepEqual([R.mood, c.last()], [1, null]);
});
test('whoever reads out a button means that button', () => {
  const pairs = [['Το παίρνω, 3 €', 'Όχι, ευχαριστώ'], ['Ένα χωνάκι, 2 €', 'Όχι, ευχαριστώ'], ['Πείτε τα!', 'Όχι τώρα'], ['Πάμε, +5 €', 'Δεν πάω'], ...[ANSWERS, CHESTNUT].flatMap((a) => [0, 1].map((i) => [a.yes[i], a.no[i]]))];
  for (const says of pairs) for (const [i, s] of says.entries()) for (const words of [s, s.split(',')[0], s.toUpperCase()]) assert.equal(means()(words, says), !i, `${words} of ${says}`);
});
test('to a seller one says it in other words as well, which to a passenger are no answer', () => {
  const take = /(^| )(παιρνω|παρω|δωσ\S*|φερ\S*)( |$)/;
  for (const t of ['Θα το πάρω.', 'Δώσε μου ένα.', 'Δώσ’ το', 'Φέρ’ το']) assert.deepEqual([agrees(t, take), agrees(t)], [true, undefined], t);
  for (const t of ['Τίποτα, φίλε.', 'Δεν παίρνω τίποτα', 'Φύγε από δω', 'Πάρε δρόμο', 'Άσε με', 'Ακριβό είναι']) assert.equal(agrees(t, take), false, t);
  for (const t of ['Πόσο το δίνεις;', 'Ένα λεπτό', 'Τι μυρίζει', 'Καλημέρα', 'Πάμε από Συγγρού.']) assert.equal(agrees(t, take), undefined, t);
  assert.equal(agrees('Φύγαμε!'), true);
});
test('whoever says something else to a garage hears what it asks, and can still say yes', async () => {
  const c = cab(), { f } = c, row = [100, 50, 0, 10, 4, 1], s = plan(row), [x, z] = s.at(0, -s.kerb - 1.4);
  let went = 0;
  Object.assign(f.g, { fares: f, car: { x, z, h: s.a, v: 0 } }), Object.assign(f, { hail: [], stuck: () => false });
  const all = new Garages(f.g, [row], () => went++), go = () => { for (let i = 0; i < 10; i++) all.update(0.1, true); };
  go();
  for (const text of ['Καλησπέρα, πού πάμε;', 'Τι λέτε τώρα']) f.talk.press(), await f.talk.turn(text, 0, []);
  assert.deepEqual([c.said, f.talk.state, went], [['toast: ' + UNCLEAR, 'toast: ' + UNCLEAR], 'idle', 0]);
  f.talk.press(), await f.talk.turn('Ναι', 0, []);
  assert.equal(went, 1);
});
