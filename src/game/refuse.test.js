// «Δεν πάω»: the first seconds after somebody has said where to go.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { HALT } = await import('./out.js'), { Tape } = await import('./tape.js'), { Workshop } = await import('./workshop.js');
const { DEAL, LEAVE, LINES, MORE, OFFERS, Refusal, STILL, declines, stays } = await import('./refuse.js'), { Answers } = await import('./answers.js');
const { asks, asksEn } = await import('./asks.js'), { nextTalk } = await import('./chat.js');
const el = (list) => list.map((l) => l[0] ?? l.el);

/** Somebody has just got in and says where to go. luck: what Math.random gives, one after the other, then always the last. */
function ride(t, { luck = [0.99], rain = 0, hour = 12, dist = 2000, tourist = false } = {}) {
  t.mock.method(Math, 'random', () => (luck.length > 1 ? luck.shift() : luck[0]));
  const said = [], notes = [], ends = [], toasts = [], seen = [], promises = [], none = () => {}, f = Object.create(Fares.prototype);
  const car = { x: 0, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 }, people = { setRider: none, send: none, enter: none, path: () => null, walkers: [], actors: [] };
  Object.assign(f, {
    t: 100, state: 'ride', stopFor: 1, hush: 0, queue: [], stars: [], money: 10, done: 5, good: 0, shift: 0, empty: 0, signFor: 0, asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false,
    detour: { update: none }, tape: new Tape(), guide: none, save: none, startTalk: () => said.push('small talk'),
    say(line, en, who) { said.push(line); this.hush = 1; who === 'me' && (this.mine = line); },
    g: {
      car, people, touch: false, nav: { nearest: () => null, under: () => null, offRoad: () => false }, map: { ride: none }, clock: { hour }, weather: { rain }, cabin: { drawMeter: none }, first: {}, sound: { meter: none, cash: none, door: none, hushNow: none, left: 0 },
      hud: { prompt: none, toast: (m) => toasts.push(m), receipt: (r) => (f.paper = r), job: none, stats: none, choices: (says) => seen.push(says), runs: (gone) => seen.push(gone), subtitle: none, promise: (n) => promises.push(n) },
      record: { note: (n, m) => notes.push([n, m]), end: (R, how, paid) => ends.push([how, paid]) },
    },
    talk: { state: 'idle', get busy() { return this.state !== 'idle'; }, on: false, plain: true, stop() { this.state = 'idle'; }, update: none, leave: none, keep: none, tells: none, weigh: () => null, note: none, bring: () => false },
  });
  f.answers = new Answers(f), f.refusal = new Refusal(f), f.workshop = new Workshop(f), f.treat = f.smell = f.sugar = f.admire = { update() {} }, f.pita = { board() {}, update() {}, end() {} }, f.pos = { board() {}, update() {}, pays() {} };
  f.ride = { key: 'r', p: { woman: false, voice: 'anna' }, tourist, t: 0, travel: 0, wait: 0, held: 0, expect: 600, most: 9, km: 1, dist, left: dist, best: dist, hits: 0, help: 0, asks: 0, mood: 0, moan: 99, chat: 17, chats: 0, guide: 99, turns: 0, worth: 0, dest: { x: 900, z: 0, px: 900, pz: 0, radius: 34, el: 'στο Παγκράτι, Αθήνα', en: 'Pangrati', ask: ['Στο Παγκράτι', 'Pangrati'] } };
  const go = (secs, v = 0) => {
    for (let i = 0; i < secs * 10 && f.state === 'ride'; i++) (car.v = v), (f.t += 0.1), (f.stopFor = v < 0.6 ? f.stopFor + 0.1 : 0), (f.hush -= 0.1), f.answers.update(0.1), f.riding(0.1, v);
  };
  /** They have said it: from now on the time runs. */
  const begin = () => (f.say('Στο Παγκράτι, παρακαλώ.'), f.refusal.begin(), f);
  return { f, car, said, notes, ends, toasts, seen, promises, go, begin, no: (by = 'key') => f.answers.give(1, by), last: (what) => notes.findLast(([n]) => n === what)?.[1] };
}

test('the driver has five seconds from when the address has been said, and whoever says nothing takes them', (t) => {
  const r = ride(t);
  r.begin(), r.go(5.8);
  assert.ok(r.f.refusal.on && r.seen.at(-1) > 0.8 && r.seen.at(-1) < 1, `${r.seen.at(-1)}`);
  r.go(0.5);
  assert.deepEqual([r.f.refusal.on, r.seen.at(-1), r.no(), r.f.state, r.f.ride.extra, r.said.length, r.notes, r.seen[0]], [false, null, false, 'ride', undefined, 1, [], ['Πάμε', 'Δεν πάω']]);
});
test('most get out when they are refused, where the cab stands, and nobody pays or gives stars', (t) => {
  const r = ride(t);
  r.begin(), r.go(2);
  assert.equal(r.no(), true);
  assert.deepEqual([r.f.mine, r.seen.at(-1), r.no()], ['Παγκράτι δεν πάω.', null, false], 'once');
  r.go(2);
  assert.deepEqual([r.f.state, r.f.ride, r.ends, r.f.money, r.f.stars, r.toasts], ['leaving', null, [['left', undefined]], 10, [], []]);
  assert.ok(el(LEAVE).includes(r.said.at(-1)));
  assert.deepEqual([r.last('refuse'), !!r.last('refused')], [{ by: 'key', no: 1 }, true]);
});
test('refused on the way they get out at the first stop', (t) => {
  const r = ride(t);
  r.begin(), r.go(2, 8), r.no('button'), r.go(70, 8);
  assert.deepEqual([r.f.state, r.said.includes(HALT[0]), r.said.includes('small talk')], ['ride', true, false]);
  r.go(1);
  assert.equal(r.f.state, 'leaving');
});
test('one who stays promises more, and pays it at the end, beside the tip', (t) => {
  const r = ride(t, { luck: [0.1, 0, 0] });
  r.begin(), r.go(2), r.no(), r.go(1.6);
  assert.deepEqual([r.said.at(-1), r.promises, r.f.refusal.on, r.f.ride.extra], [OFFERS[0].el, [3], true, undefined], 'and the driver can think about it again');
  r.go(7);
  assert.ok(el(DEAL).includes(r.said.at(-1)));
  assert.deepEqual([r.f.ride.extra, r.f.refusal.on, r.last('deal'), r.f.state], [3, false, { extra: 3 }, 'ride']);
  Object.assign(r.car, { x: 900 }), r.go(2);
  const { fare, tip, proper, extra } = r.f.paper, [how, paid] = r.ends[0];
  assert.deepEqual([how, extra, paid.tip], ['paid', 3, tip + proper + 3]);
  assert.ok(Math.abs(r.f.money - 10 - fare - tip - proper - 3) < 1e-9);
});
test('whoever is in a hurry, by what they offer or by how they asked for the place, does not say later on that they are in none', (t) => {
  const plain = ride(t).begin(), r = ride(t, { luck: [0.1, 0.8, 0] }), asked = (tourist) => { const { f } = ride(t, { tourist }); return (f.ride.dest.ask = [asks('στο Παγκράτι')[2], asksEn('Pangrati')]), f; };
  r.begin(), r.go(2), r.no(), r.go(1.6);
  assert.match(r.said.at(-1), /Βιάζομαι/);
  assert.deepEqual([plain, r.f, asked(false), asked(true)].map((f) => f.hurry), [false, true, true, false], 'a tourist has said it in English, without a word about time');
  const heard = (hurry) => { const ids = new Set(); t.mock.method(Math, 'random', () => 0.5); for (let old = []; ; ) { const line = nextTalk({ hour: 15, rain: 0, speed: 20, stopped: 0, near: () => 1e9, hurry }, old); if (!line) return ids; ids.add(line.id), old.push(line.id); } };
  assert.deepEqual([heard(false).has('fast'), heard(true).has('fast')], [true, false]);
});
test('a second no is the end of it, or they go up once more. After that it is the end', (t) => {
  const r = ride(t, { luck: [0.1, 0, 0.99] });
  r.begin(), r.go(2), r.no(), r.go(3), r.no();
  assert.equal(r.f.mine, 'Ούτε με τρία.');
  r.go(2);
  assert.ok(r.f.state === 'leaving' && el(STILL).includes(r.said.at(-1)));
  t.mock.restoreAll();
  const up = ride(t, { luck: [0.1, 0, 0.1] });
  up.begin(), up.go(2), up.no(), up.go(3), up.no(), up.go(1.5);
  assert.deepEqual([up.said.at(-1), up.promises], [MORE[3].el, [3, 5]]);
  up.go(1), up.no(), up.go(3), up.no(), up.go(3);
  assert.ok(up.f.refusal.nos <= 4 && [5, 10, 15].every((n) => up.promises.filter((p) => p === n).length < 2));
});
test('from the second passenger in a row on, each who gets out leaves a star, and the button says so', (t) => {
  const r = ride(t), { f } = r, again = () => Object.assign(f, { state: 'ride', stopFor: 1, ride: ride(t).f.ride });
  f.stars = [5, 5, 4];
  r.begin(), r.go(2), assert.deepEqual(r.seen.at(0), ['Πάμε', 'Δεν πάω']), r.no(), r.go(2);
  assert.deepEqual([f.stars, r.toasts, r.last('refused').stars], [[5, 5, 4], [], undefined], 'the first is free');
  r.seen.length = 0, again(), r.begin(), r.go(2), assert.deepEqual(r.seen.at(0), ['Πάμε', 'Δεν πάω, ★ 4,7 → 3,8']), r.no(), r.go(2);
  assert.deepEqual([f.stars, r.toasts, r.last('refused').stars, r.last('refused').rating], [[5, 5, 4, 1], ['Ο πελάτης σάς έβαλε ένα αστέρι'], 1, 3.75]);
  again(), r.begin(), r.go(2), f.out('voice'), r.go(2);
  assert.deepEqual([f.stars, r.last('put out').stars], [[5, 5, 4, 1, 1], 1], 'in other words it is the same');
  again(), r.begin(), r.go(8), assert.equal(f.refusal.on, false), again(), r.seen.length = 0, r.begin(), r.go(2), assert.deepEqual(r.seen.at(0), ['Πάμε', 'Δεν πάω']), r.no(), r.go(2);
  assert.equal(f.stars.length, 5, 'whoever takes somebody begins again');
});
test('more stay in the rain, at night and when it is far, and say so. Fewer do for a driver who refuses everybody', (t) => {
  assert.deepEqual([stays({}), stays({ rain: true }), stays({ rain: true, night: true, far: true })].map((n) => +n.toFixed(2)), [0.3, 0.5, 0.6]);
  assert.ok(stays({ rain: true }, 3) < 0.12);
  for (const [when, how] of [['rain', { rain: 1 }], ['night', { hour: 3 }], ['far', { dist: 5000 }]]) {
    const r = ride(t, { luck: [0.35, 0], ...how });
    r.begin(), r.go(2), r.no(), r.go(1.6);
    assert.equal(r.said.at(-1), OFFERS.find((o) => o.when === when).el);
    t.mock.restoreAll();
  }
  const r = ride(t);
  for (const hard of [1, 2, 3]) r.begin(), r.go(2), r.no(), r.go(1.31 + 0.1), assert.equal(r.f.refusal.hard, hard), Object.assign(r.f, { state: 'ride', ride: ride(t).f.ride });
  r.begin(), r.go(8);
  assert.equal(r.f.refusal.hard, 0, 'until the driver takes somebody at once');
});
test('while the driver is talking the time stands still, and nobody chats in between', (t) => {
  const r = ride(t);
  r.begin(), r.go(3), (r.f.talk.state = 'listening'), r.go(30), assert.ok(r.f.refusal.on);
  (r.f.talk.state = 'idle'), assert.ok(!r.said.includes('small talk')), r.go(4), assert.ok(!r.f.refusal.on);
});
test('haggling does not make them late', (t) => {
  const r = ride(t, { luck: [0.1, 0, 0] }), { expect } = r.f.ride;
  r.begin(), r.go(2), assert.equal(r.f.ride.expect, expect), r.no(), r.go(5);
  assert.ok(Math.abs(r.f.ride.expect - expect - 5) < 0.2);
});

test('a plain no is understood, also with the place in it. Anything about the way is not one', () => {
  const at = 'στο Παγκράτι Pangrati';
  for (const l of ['Δεν πάω.', 'Παγκράτι δεν πάω!', 'Δεν πάω Παγκράτι.', 'Δεν πάω στο Παγκράτι, λυπάμαι.', 'Όχι.', 'Όχι, ευχαριστώ.', 'Κέντρο δεν πάω.', 'Δεν σας πάω εκεί.', 'Δεν γίνεται.', 'Συγγνώμη, δεν μπορώ.', 'Ούτε με δέκα.', 'Αποκλείεται!', "I don't go there.", 'No.', 'Sorry, no.', "I'm not going to Pangrati."]) assert.ok(declines(l, at), l);
  for (const l of ['Πάμε.', 'Ωραία, φύγαμε.', 'Δεν πάω από τη Σταδίου.', 'Δεν ξέρω πού είναι.', 'Γιατί δεν πάμε από εδώ', 'Δεν πάω γρήγορα.', 'Όχι πρόβλημα.', 'Δεν πάμε από Συγγρού;', 'Πού είναι αυτό;', 'Συγγνώμη.', 'Ευχαριστώ.', 'Αν δεν πάω από εκεί, αργούμε.', 'Let us go.', "I don't know it.", 'Thank you.', 'Χθες ένας πελάτης ήθελε να πάει εκεί και του είπα δεν πάω.', '']) assert.ok(!declines(l, at), l);
});
test('said out loud it is the same: at once if it is plain, and from the server if it is an excuse. Any other answer takes them', async (t) => {
  /** quick: what the server makes of it. */
  const says = async (text, quick) => {
    const r = ride(t), { f } = r, asked = [];
    r.begin(), r.go(2);
    const own = f.talk, talk = (f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, state: 'thinking', can: { think: true }, log: [], mic: {}, stop() { this.abort?.abort(), (this.state = 'idle'); }, note() {}, mark() {}, weigh() {}, beat: () => 'ask', ride: () => '' }));
    Object.assign(f, { facts: () => '', ask: (what) => asked.push(what) }), Object.assign(f.ride, { talk: [{ who: 'd', text }], used: new Set(), asked: [] }), Object.assign(f.g.record, { fault: (...w) => assert.fail(w.join()) });
    Object.assign(f.g.sound, { recorded: () => true });
    globalThis.fetch = async (_, { body }) => (asked.push(JSON.parse(body).fresh), new Response([{ t: 'quick', marks: null, reply: false, ...quick }, { t: 'end' }].map((m) => JSON.stringify(m) + '\n').join('')));
    await talk.turn(text, 0, []);
    f.talk = own;
    return { r, asked, step: f.refusal.step };
  };
  assert.deepEqual((({ asked, step }) => [asked, step])(await says('Παγκράτι δεν πάω.')), [[], 'no'], 'nobody has to be asked');
  const excuse = await says('Εκεί έχει φαντάσματα, άλλο ταξί να πάρετε', { way: 'no' });
  assert.deepEqual([excuse.asked, excuse.step, excuse.r.f.mine], [[true], 'no', undefined], 'the driver has said it already');
  excuse.r.go(1);
  assert.equal(excuse.r.f.state, 'leaving');
  assert.deepEqual((({ asked, step }) => [asked, step])(await says('Από πού πάμε;', { way: 'turn' })), [[true, 'turn'], null]);
  assert.equal((await says('Έχω πάρει έναν υπουργό από εκεί', { mood: 'wow', follow: 'then' })).step, null);
});
test('every line is short, in both languages, and there once', () => {
  assert.equal(new Set(LINES.flat()).size, LINES.length * 2);
  for (const l of LINES) assert.ok(l.every((s) => s && s.length < 70), l[0]);
});
test('a passenger who has agreed to seventeen pays seventeen, and the server hears of it', (t) => {
  const r = ride(t);
  r.f.ride.deal = 17;
  r.f.arrive(4.7);
  const { fare, tip, proper, extra } = r.f.paper, [how, paid] = r.ends[0];
  assert.deepEqual([how, Math.round((fare + extra) * 100) / 100], ['paid', 17]);
  assert.ok(Math.abs(paid.tip - (tip + proper + extra)) < 1e-9 && Math.abs(r.f.money - 10 - (fare + tip + proper + extra)) < 1e-9);
});
