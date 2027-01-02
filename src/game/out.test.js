// Getting out of the cab: at the destination, a little short of it, and when the driver says so.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { Fares } = await import('./fares.js'), { ENOUGH, STOP } = await import('./bumps.js'), { HALT, MAYBE, PUTOUT, doubts, sends } = await import('./out.js'), { PARTING, PAYING } = await import('./tales.js'), { Tape } = await import('./tape.js'), { Refusal } = await import('./refuse.js'), { Answers } = await import('./answers.js'), { yesNo } = await import('./workshop.js'), { Talk } = await import('./talk.js'), { bought } = await import('./bought.js');

test('a plain order to get out is understood, a story with the same words is not', () => {
  for (const t of ['Κατέβα!', 'Κατέβα κάτω.', 'Κατεβείτε, παρακαλώ.', 'Άντε, κατέβα τώρα.', 'Εδώ κατεβαίνετε.', 'Βγες έξω!', 'Έξω!', 'Έξω από το ταξί μου.', 'Κατέβα σου λέω!', 'Θέλω να κατέβεις.', 'Get out!', 'Please get out of my cab.', 'Out!', 'This is your stop.']) assert.ok(sends(t) && MAYBE.test(t.replace('Out!', 'get out')), t);
  for (const t of ['Και του λέω κατέβα.', 'Μην κατέβεις ακόμα.', 'Πού θα κατεβείτε;', 'Κατεβαίνετε εδώ;', 'Έξω βρέχει.', 'Κατέβηκε ένας πράκτορας από το ελικόπτερο.', 'Κατέβασε το παράθυρο.', 'Κατεβαίνουμε τη Συγγρού.', 'Όταν κατέβεις, πρόσεχε.', 'I told him to get out.', 'Καλησπέρα, πού πάμε;', '', 'Ένας πελάτης μια φορά ήθελε να κατέβετε όλοι μαζί στη θάλασσα και να πετάξετε.']) assert.ok(!sends(t), t);
  assert.ok(MAYBE.test('Λοιπόν, άκου να δεις, με κούρασες πάρα πολύ, οπότε κατέβα από το αμάξι μου'), 'a longer one is for the server');
  for (const t of ['Καλησπέρα σας.', 'Χθες είδα έναν πράκτορα.', 'Θα πάμε από τη Σταδίου.', 'Το πλέξω εγώ.']) assert.ok(!MAYBE.test(t), t);
});
test('among other sentences it is still an order, unless they are about somebody else', () => {
  for (const t of ['Λοιπόν, πολύ ωραία η κουβέντα και σας ευχαριστώ. Κατεβείτε τώρα.', 'Κατέβα κάτω! Έχω και άλλη δουλειά σήμερα, με περιμένει κόσμος.', 'It was very nice to meet you, really. Get out of my cab.']) assert.ok(sends(t), t);
  for (const t of ['Είχα έναν πελάτη χθες το βράδυ και του λέω. Κατέβα κάτω!', 'Και φώναζε ο άνθρωπος μέσα στη νύχτα, που λέτε. Έξω! Όλοι έξω!', 'So he looked at me for a while. Get out of my cab!', 'Τι ωραία μέρα που είναι σήμερα στην Αθήνα. Εδώ θα κατεβείτε;']) assert.ok(!sends(t), t);
  assert.deepEqual([true, false].map((near) => sends('Και έτσι τελείωσε η ιστορία με τον πράκτορα στην Ομόνοια. Φτάσαμε!', near)), [true, false]);
});
test('«φτάσαμε» is an order only near the destination', () => {
  for (const t of ['Φτάσαμε!', 'Ωραία, φτάσαμε.', 'Εδώ είμαστε.', "We're here."]) assert.deepEqual([sends(t, true), sends(t)], [true, false], t);
  assert.ok(!sends('Δεν φτάσαμε ακόμα.', true));
});
test('what may be an order is only worth a question: a kinder one, and what the machine makes of a soft «κατέβα»', () => {
  for (const t of ['Θα σας αφήσω λίγο εδώ.', 'Καλησπέρα, θα σας αφήσω εδώ. Δεν μπορώ να προχωρήσω.', 'Να σας αφήσω εδώ;', 'Θα σ’ αφήσω εδώ έξω από τον ναό.', 'Εδώ θα σε κατεβάσω.', 'Σας αφήνουμε εδώ πέρα, ε;', 'Μέχρι εδώ.', 'Λοιπόν, ως εδώ ήταν.', 'Δεν πάω άλλο.', 'Τέλος διαδρομής!', 'I will drop you off here.']) assert.ok(doubts(t) && !sends(t), t);
  for (const t of ['Κατευθείαν εδώ.', 'Κατευθείαν, μπορείς τώρα.', 'Κατευθείαν!', 'Άντε, κατευθείαν ρε.']) assert.deepEqual([doubts(t, true), doubts(t), sends(t)], [true, false, false], t);
  for (const t of ['Δε θα σε αφήσω εδώ.', 'Δεν σας αφήνω εδώ, μην ανησυχείτε.', 'Πού θέλετε να σας αφήσω εδώ πέρα;', 'Και του λέω, θα σας αφήσω εδώ.', 'Θα σας αφήσω εκεί.', 'Αφήστε την τσάντα εδώ.', 'Μέχρι εδώ καλά τα πήγαμε.', 'Δεν πάει άλλο η κατάσταση.', 'Κατευθείαν;', 'Θα πάμε κατευθείαν.', 'Κατευθείαν στην Ομόνοια.', 'Κατευθείαν μπαμ κι έξω.', 'Ναι.', '', 'They said I will leave you here.']) assert.ok(!doubts(t, true), t);
  for (const t of ['Αν είναι έτσι, τότε να σας αφήσω εδώ, τώρα που είναι κόκκινο και το φανάρι.', 'Is it all right if I leave you at the corner?']) assert.ok(MAYBE.test(t), 'a longer one is for the server');
});

/** A ride to a place at 0, 0, and the cab standing or moving somewhere on the way. talk: what the conversation is doing. */
function ride({ x = 0, radius = 34, more, turns = 0, talk = 'idle', verdict = Promise.resolve(null), stuck = false } = {}) {
  const said = [], notes = [], ends = [], signs = [], toasts = [], none = () => {}, car = { x, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 };
  const people = { setRider: none, send: none, enter: none, path: () => null, walkers: [], actors: [] };
  const f = Object.create(Fares.prototype);
  Object.assign(f, {
    t: 100, state: 'ride', stopFor: 0, hush: 0, queue: [], stars: [], money: 10, done: 5, good: 0, shift: 0, empty: 0, signFor: 0, asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => stuck,
    detour: { update: none }, tape: new Tape(), refusal: { update: none, end: none, settle: none }, workshop: { update: none, waits: none, arrive: none, end: none }, treat: { update: none }, pita: { update: none, board: none, end: none }, pos: { update: none, board: none, pays: (R) => R.card?.is }, admire: { update: none }, sugar: { update: none }, smell: { update: none, board: none }, guide: none, save: none, converse(dt) { this.hush -= dt; },
    say(...l) { said.push(l[0]); this.hush = 1; },
    g: {
      car, people, touch: false, nav: { nearest: () => null, under: () => null, offRoad: () => false }, map: { ride: none }, clock: { hour: 12 }, weather: { rain: 0 }, cabin: { drawMeter: none }, sound: { meter: none, cash: none, door: none, hushNow: none, say: none, left: 0 },
      hud: { prompt: (t) => t && signs.push(t), toast: (t) => toasts.push(t), receipt: none, job: none, stats: none, choices: none, runs: none, subtitle: none },
      record: { note: (n, m) => notes.push([n, m]), end: (R, how, paid) => ends.push([how, paid]) },
    },
    talk: { state: talk, get busy() { return this.state !== 'idle'; }, on: true, stop() { this.state = 'idle'; }, update: none, leave: none, keep: none, tells: none, weigh: () => (turns ? verdict : null), note: none },
  });
  f.answers = new Answers(f);
  const p = { woman: false, voice: 'anna' };
  f.ride = { key: 'r', p, t: 60, travel: 0, wait: 0, held: 0, expect: 60, most: 9, km: 1, dist: 900, left: 100, best: 100, hits: 0, help: 0, asks: 0, mood: 0, moan: 99, chat: 99, chats: 9, guide: 99, turns, worth: 0, dest: { x: 0, z: 0, px: 0, pz: 0, radius, more, el: 'στο Σύνταγμα', en: 'Syntagma', ask: ['Στο Σύνταγμα', 'Syntagma'] }, fares: 0 };
  /** Lets the cab stand, or roll at v, for so many seconds. until: stops when it is true, and says after how long. */
  const go = async (secs, { v = 0, until = () => false } = {}) => {
    for (let t = 0; t < secs; t += 0.1) {
      if (until()) return Math.round(t * 10) / 10;
      car.v = v, (f.t += 0.1), (f.stopFor = v < 0.6 ? f.stopFor + 0.1 : 0), (f.hush -= 0.1), f.answers.update(0.1);
      if (f.state === 'ride') f.riding(0.1, v);
      else if (f.state === 'paying') f.paying(0.1, v);
      await null, await null;
    }
    return until() ? secs : null;
  };
  return { f, car, said, notes, ends, signs, toasts, go, left: () => f.state === 'leaving' };
}
const paid = (r) => r.ends.length === 1 && r.ends[0][0] === 'paid' && r.f.money > 10;

test('without a story they pay and leave a second after the cab has stopped', async () => {
  const r = ride({ x: 20 }), s = await r.go(10, { until: r.left });
  assert.ok(s <= 1.2 && paid(r), `${s} s`);
});
test('a little short of the place will do, but not at a red light', async () => {
  const r = ride({ x: 80 });
  assert.ok((await r.go(10, { until: r.left })) <= 2.4 && paid(r));
  const red = ride({ x: 80, stuck: true });
  assert.equal(await red.go(20, { until: red.left }), null);
});
test('a whole part of the city is large: they say so where it begins, and get out there, but not at a red light', async () => {
  const at = (x, stuck) => ride({ x, radius: 80, more: 200, stuck }), r = at(270);
  await r.go(1, { v: 8 }), assert.match(r.said.join() + r.signs.join(), /Εδώ είμαστε/);
  assert.ok((await r.go(10, { until: r.left })) <= 2.4 && paid(r));
  const red = at(270, true), off = at(300);
  assert.equal(await red.go(20, { until: red.left }), null), assert.deepEqual(red.signs, []);
  assert.equal(await off.go(20, { until: off.left }), null);
});
test('whoever stops further away hears how far it still is, once', async () => {
  const r = ride({ x: 180 });
  assert.equal(await r.go(12, { until: r.left }), null);
  assert.deepEqual(r.signs, ['Λίγο ακόμα: 180 μέτρα, πίσω σας']);
});
test('after a story they leave as soon as the last word is said, if the verdict is there', async () => {
  const r = ride({ x: 10, turns: 3 });
  assert.ok((await r.go(20, { until: r.left })) <= 1.4 && paid(r) && !r.said.some((l) => PAYING.some((p) => p[0] === l)));
});
test('if it is not, they look for their wallet, and not for longer than five seconds', async () => {
  const r = ride({ x: 10, turns: 3, verdict: new Promise(() => {}) }), s = await r.go(20, { until: r.left });
  assert.ok(s > 4 && s < 7 && paid(r) && r.said.some((l) => PAYING.some((p) => p[0] === l)), `${s} s`);
});
test('an answer that never ends does not keep them in the cab, but the driver may finish', async () => {
  const r = ride({ x: 10, turns: 3, talk: 'answering' }), s = await r.go(30, { until: r.left });
  assert.ok(s > 8 && s < 12 && paid(r), `${s} s`);
  const d = ride({ x: 10, turns: 3, talk: 'listening' });
  assert.equal(await d.go(30, { until: d.left }), null);
});
test('told to get out near the destination they pay, at once', async () => {
  const r = ride({ x: 130, turns: 2, talk: 'answering' });
  await r.go(1);
  r.f.out();
  assert.ok((await r.go(10, { until: r.left })) <= 0.5 && paid(r));
});
test('told to get out far from it they leave without paying', async () => {
  const r = ride({ x: 700, turns: 2 });
  await r.go(1);
  r.f.out();
  assert.ok((await r.go(10, { until: r.left })) <= 0.3);
  assert.deepEqual([r.ends, r.f.money, r.f.stars, r.f.done, r.f.ride], [[['left', undefined]], 10, [1], 5, null]);
  assert.ok(PUTOUT.some((l) => l[0] === r.said.at(-1)) && r.toasts.length === 1);
});
test('a key asks first: only a yes puts them out, and that costs one star, as it does in words', async () => {
  const r = ride({ x: 700 }), { f } = r, shown = [];
  f.stars = [5, 5, 4], f.g.hud.choices = (says) => shown.push(says), f.g.hud.prompt = (t) => t !== f.g.hud.last && r.signs.push((f.g.hud.last = t));
  const last = () => r.notes.at(-1);
  assert.ok(f.kick('key') && !f.kick('key'), 'a second press is no answer');
  assert.deepEqual([shown, r.signs, last()], [[['Να κατεβεί, ★ 4,7 → 3,8', 'Όχι']], ['Να κατεβεί εδώ; Δεν θα πληρώσει'], ['kick', { by: 'key', near: false }]]);
  await r.go(5.5), assert.ok(f.sure && f.ride);
  await r.go(1), assert.deepEqual([f.sure, f.asking, shown.at(-1), r.signs.at(-1), f.ride && f.stars.length, r.said], [null, null, null, '', 3, []], 'nothing said is a no');
  f.kick('button'), f.answers.give(1, 'button'), await r.go(3);
  assert.deepEqual([f.stars.length, f.sure, last()], [3, null, ['reply', { to: 'kick', first: false, by: 'button' }]]);
  f.kick('key'), f.answers.give(0, 'key');
  assert.ok((await r.go(3, { until: r.left })) <= 0.3);
  assert.deepEqual([f.stars, f.money, r.ends, r.notes.find(([n]) => n === 'out')[1], last()[0], last()[1].stars, last()[1].rating], [[5, 5, 4, 1], 10, [['left', undefined]], { by: 'key', near: false, left: 100 }, 'put out', 1, 3.75]);
  assert.deepEqual(r.toasts, ['Ο πελάτης κατέβηκε χωρίς να πληρώσει και σας έβαλε ένα αστέρι']);
});
test('it is asked while the cab moves and while the passenger talks, whose talk a no does not interrupt', async () => {
  const r = ride({ x: 700, talk: 'answering' }), { f } = r;
  f.kick('key'), f.answers.give(1, 'key'), assert.equal(f.talk.state, 'answering');
  f.kick('key'), await r.go(7, { v: 10 }), assert.deepEqual([f.sure, f.talk.state], [null, 'answering'], 'nor does it stay for as long as they talk');
  f.kick('key'), f.answers.give(0, 'key'), assert.equal(f.talk.state, 'idle');
  await r.go(5, { v: 10 });
  assert.deepEqual([f.stars, r.said, r.toasts], [[], [HALT[0]], ['Μόλις σταματήσετε, ο πελάτης κατεβαίνει χωρίς να πληρώσει και σας βάζει ένα αστέρι']], 'nothing is lost before they are out');
  assert.equal(f.kick('key'), false, 'they are getting out already');
  await r.go(2, { until: r.left }), assert.deepEqual(f.stars, [1]);
});
test('near the destination they get out and pay, and it costs nothing', async () => {
  const r = ride({ x: 130 });
  r.f.kick('button');
  assert.deepEqual([r.signs, r.f.answers.now.says], [['Να κατεβεί εδώ; Πληρώνει κανονικά'], ['Να κατεβεί', 'Όχι']]);
  r.f.answers.give(0, 'button');
  assert.ok((await r.go(5, { until: r.left })) <= 0.5 && paid(r) && r.f.stars[0] > 1);
});
test('in the first days of the year they wish the driver a good one as they pay, and after that no more', async () => {
  const wished = async (date, n = 0) => {
    for (let i = 0; i < 12; i++) {
      const r = ride({ x: 10 });
      (r.f.g.clock.now = Date.parse(date + 'T12:00:00+02:00')), (r.f.g.sound.recorded = () => true);
      await r.go(8, { until: r.left }), assert.ok(paid(r)), (n += /χρονιά|χρόνια|χρόνου/i.test(r.said.join(' ')));
    }
    return n;
  };
  assert.ok((await wished('2027-01-02')) > 5);
  assert.equal(await wished('2027-01-07'), 0);
});
test('nobody is asked on the first ride, while the driver can still refuse, or while somebody at the window waits', async () => {
  for (const set of [(f) => (f.ride.first = true), (f) => (f.refusal.step = 'may'), (f) => f.answers.ask({ to: 'seller', says: ['α', 'β'], window: true, give() {} }), (f) => (f.state = 'free')]) {
    const { f } = ride({ x: 700 });
    set(f), assert.ok(!f.kick('key') && !f.sure);
  }
  const { f, go, left } = ride({ x: 700 });
  f.ride.first = true, f.out('voice'), await go(3, { until: left });
  assert.deepEqual([f.stars, f.state], [[], 'leaving'], 'in words it works there too, and is free');
  const w = ride({ x: 700 });
  w.f.kick('key'), w.f.answers.ask({ to: 'seller', says: ['α', 'β'], window: true, give() {} }), await w.go(0.2);
  assert.deepEqual([w.f.sure, w.f.answers.open.length], [null, 1], 'and it is forgotten when somebody comes to the window');
});
test('said again before the cab stands, it costs what it did the first time', async () => {
  for (const [step, stars] of [['may', []], [null, [1]]]) {
    const { f, go, left } = ride({ x: 700 });
    (f.refusal.step = step), Object.assign(f.refusal, { end: () => (f.refusal.step = null), gone: () => false }), f.out('voice'), await go(1, { v: 8 }), f.out('voice');
    await go(3, { until: left }), assert.deepEqual(f.stars, stars);
  }
});
test('the question goes when the passenger does, and waits for no other one', async () => {
  const r = ride({ x: 700 }), { f } = r;
  f.ride.ask = yesNo('dealer', [true, false].map(() => [['Ναι', 'Yes'], [['Ωραία', 'Good']], 0])), f.asks();
  const theirs = f.asking;
  f.kick('key'), assert.equal(f.asking, theirs);
  f.answers.give(1, 'key'), assert.deepEqual([f.answers.now, f.asking], [theirs, theirs], 'theirs is still there after a no');
  f.kick('key'), f.quit(ENOUGH[0], 'had enough', 'x', STOP);
  assert.deepEqual([f.sure, f.answers.open, f.ride.thrown], [null, [], undefined]);
  f.out('voice'), await r.go(3, { until: r.left }), assert.deepEqual(f.stars, [], 'they were leaving already: a word that comes after that costs no star');
});
test('the answer can be spoken, and a story is none', () => {
  for (const [text, is] of [['Ναι.', true], ['Κατέβα!', true], ['Να κατεβεί.', true], ['Έξω.', true], ['Όχι.', false], ['Μην κατεβείτε.', false], ['Χθες είδα έναν πράκτορα στην Ομόνοια.', undefined]]) {
    const { f } = ride({ x: 700 }), outs = [];
    f.out = (by) => outs.push(by), f.kick('voice');
    assert.equal(f.answers.hears(text), is !== undefined, text);
    assert.deepEqual(outs, is ? ['voice'] : [], text);
  }
});
test('one that is not plain puts nobody out before the driver has said so', async () => {
  for (const [x, stopFor, text, asks] of [[700, 0, 'Θα σας αφήσω εδώ.', true], [130, 3, 'Να σας αφήσω εδώ;', true], [700, 3, 'Κατευθείαν τώρα.', true], [700, 0, 'Κατευθείαν τώρα.', false]]) {
    const { f, notes } = ride({ x }), outs = [], sent = [];
    Object.assign(f, { stopFor, out: (by) => outs.push(by) });
    const talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: {}, state: 'thinking', note() {}, beat: () => 'ask', answer: async () => sent.push(text) });
    Object.assign(f.tape, { heard: () => 0, done() {} });
    await talk.turn(text, 0, []);
    assert.deepEqual([!!f.sure, outs, sent.length, notes.filter(([n]) => n === 'kick').length], [asks, [], +!asks, +asks], text);
    if (asks) await talk.turn('Κατευθείαν ρε!', 0, []), assert.deepEqual([outs, sent], [['voice'], []], 'said again it is a yes');
  }
});
test('whoever wants to get out sells nothing any more, not even to a yes that comes late', async () => {
  for (const shown of [true, false]) {
    const r = ride({ x: 700 }), sold = [];
    r.f.ride.ask = yesNo('dealer', [true, false].map((yes) => [['Ναι', 'Yes'], [['Ωραία', 'Good']], 0, () => sold.push(yes)]));
    if (shown) r.f.asks();
    r.f.quit(ENOUGH[0], 'had enough', 'x', STOP), await r.go(2, { v: 10 });
    assert.deepEqual([r.f.ride.ask, r.f.asking, r.f.answers.now, r.f.answers.hears('Ναι'), sold], [null, null, undefined, false, []]);
  }
});
test('told so on the way they wait until the cab stands, and forget it after a minute', async () => {
  const r = ride({ x: 700 });
  r.f.out();
  assert.equal(r.said[0], HALT[0]);
  assert.equal(await r.go(5, { v: 10, until: r.left }), null);
  assert.ok((await r.go(5, { until: r.left })) <= 0.5 && r.ends[0][0] === 'left');
  const later = ride({ x: 700 });
  later.f.out();
  await later.go(62, { v: 10 });
  assert.equal(await later.go(5, { until: later.left }), null);
});
test('a passenger who quits is out at the first stop, also at the destination, and never forgets it', async () => {
  const line = ['Φτάνει. Κατεβαίνω.', 'Enough. I am getting out.'];
  const far = ride({ x: 700 });
  await far.go(1);
  far.f.quit(line, 'had enough', 'Δεν πλήρωσε');
  assert.ok((await far.go(5, { until: far.left })) <= 0.3);
  assert.deepEqual([far.ends, far.f.money, far.f.stars, far.said.at(-1), far.notes.at(-1)[0], far.toasts], [[['left', undefined]], 10, [], line[0], 'had enough', ['Δεν πλήρωσε']]);
  const there = ride({ x: 10 });
  there.f.quit(line, 'had enough');
  assert.equal(there.said[0], HALT[0]);
  assert.equal(await there.go(90, { v: 10, until: there.left }), null);
  assert.ok((await there.go(5, { until: there.left })) <= 0.5 && there.ends[0][0] === 'left' && !there.toasts.length);
});
/** Runs into something so hard, and drives or stands for a while after it. */
async function crash(r, own, v = 0, secs = 6) {
  r.car.hits = [{ own, force: own, kind: 'wall' }];
  await r.go(0.1, { v });
  r.car.hits = [];
  await r.go(secs, { v, until: r.left });
}
test('crashes come off the tip and the story, as a line of their own', async () => {
  const papers = [];
  for (const crashes of [[], [2], [14], [14, 14, 14]]) {
    const r = ride({ x: 10, turns: 3, verdict: Promise.resolve({ absurd: 9, real: 9, taxi: 9, funny: 9, mean: false, title: 'x', remark: 'y' }) });
    Object.assign(r.f.ride, { first: true, moan: 1e3 });
    r.f.g.hud.receipt = (p) => p && papers.push(p);
    for (const v of crashes) await crash(r, v, 10);
    await r.go(20, { until: r.left });
    const p = papers.at(-1), all = p.fare + p.tip + p.proper + p.story.sum;
    assert.ok(p.story.sum > 0 && Math.abs(r.f.money - 10 - (all - p.bumps)) < 1e-9);
  }
  const share = papers.map((p) => Math.round((p.bumps / (p.tip + p.story.sum)) * 20) / 20);
  assert.deepEqual(share, [0, 0.05, 0.3, 0.9]);
});
test('the best story pays twice the fare, and they still thank for it and remember it as the best', async () => {
  const r = ride({ x: 10, turns: 3, verdict: Promise.resolve({ absurd: 10, real: 10, taxi: 10, funny: 10, mean: false, title: 'x', remark: 'y' }) }), kept = [];
  Object.assign(r.f.ride, { first: true, moan: 1e3 });
  r.f.talk.keep = (v, w) => kept.push(w);
  let p;
  r.f.g.hud.receipt = (x) => x && (p = x);
  await r.go(20, { until: r.left });
  assert.deepEqual([p.story.times, p.story.sum, kept], [2, Math.round(p.fare * 20) / 10, [3]]);
  assert.ok(PARTING.great.some(([el]) => r.said.includes(el)), r.said.join());
  assert.deepEqual([0, 1.5, 3].map((w) => r.f.shown(w)), [0, 1.2, 2], 'a newcomer');
});
test('the receipt never pays less than the screen has said, and says why if it was hateful', async () => {
  const marks = (n, more) => ({ absurd: n, real: n, taxi: n, funny: n, company: 0, mean: false, title: 'x', remark: 'y', ...more }), got = [];
  for (const [worth, v] of [[3, marks(3)], [1, marks(10)], [0, marks(1, { company: 8 })], [0, marks(1, { company: 3 })], [2, null], [2, marks(9, { mean: true })]]) {
    const r = ride({ x: 10, turns: 3, verdict: Promise.resolve(v) }), kept = [];
    let p;
    Object.assign(r.f.ride, { first: true, moan: 1e3, worth });
    r.f.talk.keep = (_, w) => kept.push(w);
    r.f.g.hud.receipt = (x) => x && (p = x);
    const seen = r.f.shown(worth);
    await r.go(20, { until: r.left });
    assert.equal(p.story.sum, Math.round(p.fare * p.story.times * 10) / 10);
    got.push([p.story.times >= seen, p.story.times, !!p.story.mean, kept[0] > 0]);
  }
  assert.deepEqual(got.map((g) => g[0]), [true, true, true, true, true, false]);
  assert.deepEqual([got[0][1], got[1][1], got[3][1], got[5][1]], [2, 2, 0, 0]);
  assert.ok(got[2][1] >= 1.5 && got[2][1] < 1.8, 'the best company, for a newcomer, who is easily pleased: ' + got[2][1]);
  assert.deepEqual([got.map((g) => g[2]).indexOf(true), got[2][3]], [5, false], 'and no story goes round after good company');
});
test('a good story made for this very passenger brings 0.3 more, and a poor or a hateful one does not', async () => {
  const marks = (n, more) => ({ absurd: n, real: n, taxi: n, funny: n, mean: false, title: 'x', remark: 'y', ...more }), got = [];
  for (const v of [marks(10), marks(10, { fits: true }), marks(6, { fits: false }), marks(6, { fits: true }), marks(1, { fits: true }), marks(10, { fits: true, mean: true }), marks(1, { company: 9, fits: true })]) {
    const r = ride({ x: 10, turns: 3, verdict: Promise.resolve(v) });
    let p;
    Object.assign(r.f.ride, { first: true, moan: 1e3 });
    r.f.g.hud.receipt = (x) => x && (p = x);
    await r.go(20, { until: r.left });
    assert.equal(p.story.sum, Math.round(p.fare * p.story.times * 10) / 10);
    got.push([p.story.times, p.story.fits]);
  }
  const [best, fit, good, goodFit, poor, mean, company] = got;
  assert.deepEqual([best, fit, poor, mean], [[2, undefined], [2, undefined], [0, undefined], [0, undefined]], 'never more than the best');
  assert.ok(company[0] > 0 && company[1] === undefined, 'it takes a story');
  assert.ok(good[1] === undefined && Math.abs(goodFit[0] - good[0] - 0.3) < 1e-9 && goodFit[1] === 0.3);
});
test('a ride on the road brings a quarter of the fare more, whatever they have run into, and one over the pavements brings nothing', async () => {
  const papers = [];
  for (const [over, crashes] of [[0.04, []], [0.04, [14, 14, 14]], [0.06, []]]) {
    const r = ride({ x: 700 }), { car } = r;
    Object.assign(r.f.ride, { first: true, moan: 1e3, km: 0, most: 0 });
    r.f.g.hud.receipt = (p) => p && papers.push(p);
    r.f.g.nav.offRoad = () => car.travel > 1000 && car.travel <= 1000 + over * 2000;
    for (const v of crashes) await crash(r, v, 10);
    while (car.travel < 2000) (car.travel += 5), await r.go(0.1, { v: 10 });
    (car.x = 10), await r.go(5, { until: r.left });
    const p = papers.at(-1), [, paid] = r.notes.find(([n]) => n === 'paid');
    assert.ok(Math.abs(r.f.money - 10 - (p.fare + p.tip + p.proper - p.bumps)) < 1e-9 && Math.abs(r.ends[0][1].tip - p.tip - p.proper) < 1e-9, 'in the purse, and on the server with the tip');
    assert.deepEqual([paid.proper || 0, Math.abs(paid.kerb - over * 2000) <= 5], [p.proper, true], `${paid.kerb} metres`);
  }
  assert.deepEqual(papers.map((p) => p.proper / (Math.round(p.fare * 2.5) / 10)), [1, 1, 0]);
  assert.ok(papers[1].bumps >= papers[1].tip * 0.99);
});
test('the sign with the next turn costs half of the fare on every ride but the first, and nobody ends up with less than before', async () => {
  for (const [first, hurt] of [[false, 0], [false, 1], [true, 0]]) {
    const r = ride({ x: 700 }), papers = [];
    r.f.lead = { update() {} };
    Object.assign(r.f.ride, { first, hurt, moan: 1e3, km: 0, most: 0, arrow: true }), (r.f.g.hud.receipt = (p) => p && papers.push(p));
    (r.car.x = 10), await r.go(5, { until: r.left });
    const [p] = papers;
    assert.ok(Math.abs(p.half - (first ? 0 : p.fare / 2)) < 0.051 && r.f.money > 10, `${p.half} of ${p.fare}, ${r.f.money} in the purse`);
  }
});
test('the luck of a vasilopita lasts for so many paid rides and changes nothing of what they bring', async () => {
  const real = Math.random, papers = [];
  try {
    Math.random = () => 0.5;
    for (const charm of [0, 2]) {
      bought.luck(charm);
      const r = ride({ x: 700 });
      Object.assign(r.f.ride, { first: true, moan: 1e3, km: 0, most: 0 }), (r.f.g.hud.receipt = (p) => p && papers.push([p.fare, p.tip, r.f.money]));
      (r.car.x = 10), await r.go(5, { until: r.left });
      assert.equal(bought.charm, Math.max(0, charm - 1));
    }
  } finally { (Math.random = real), bought.luck(0); }
  assert.ok(papers.length === 2 && papers[0][1] > 0), assert.deepEqual(papers[0], papers[1]);
});
test('after one crash too many they get out where the cab stands, pay nothing and leave one star', async () => {
  const r = ride({ x: 700 });
  for (const v of [14, 14, 14, 14]) await crash(r, v, 10);
  assert.ok(r.f.ride?.quits && r.said.at(-1) === STOP[0], 'they want to, but the cab still moves');
  await r.go(13, { v: 10 });
  assert.equal(r.said.filter((l) => l === STOP[0]).length, 2, 'and say so again');
  r.f.out('voice'); // a word of the driver costs nothing more
  assert.ok((await r.go(5, { until: r.left })) <= 0.5);
  assert.deepEqual([r.ends, r.f.money, r.f.done, r.f.stars, r.notes.at(-1)[0], r.notes.at(-1)[1].stars], [[['left', undefined]], 10, 5, [1], 'had enough', 1]);
  assert.equal(r.toasts.at(-1), 'Μετά από 4 τρακαρίσματα ο πελάτης κατέβηκε χωρίς να πληρώσει και σας έβαλε ένα αστέρι', 'and the driver reads why');
  assert.ok(ENOUGH.some((l) => l[0] === r.said.at(-1)));
});
test('who gets into a dented cab leaves less of the tip, and it stands on the receipt, in the purse and on the server alike', async () => {
  const drives = async (keeps, crashes) => {
    const r = ride({ x: 160 }), papers = [];
    Object.assign(r.f.g.hud, { receipt: (p) => p && papers.push(p) }), (r.f.ride.worn = keeps);
    if (crashes) await crash(r, 14, 10);
    (r.car.x = 0), await r.go(5, { until: r.left });
    return { r, p: papers[0], paid: r.notes.find(([what]) => what === 'paid')[1] };
  };
  for (const crashes of [false, true]) {
    const { r, p, paid } = await drives(0.3, crashes);
    assert.ok(p.tip > 0 && Math.abs(p.worn - p.tip * 0.3) <= 0.051 && paid.dents === p.worn);
    assert.ok(p.bumps > 0 === crashes && p.bumps <= p.tip - p.worn + 1e-9);
    assert.ok(Math.abs(r.f.money - 10 - (p.fare + p.tip + p.proper - p.worn - p.bumps)) < 1e-9);
    assert.ok(Math.abs(r.ends[0][1].cut - p.worn - p.bumps) < 1e-9);
  }
  const { p, paid } = await drives(0);
  assert.ok(p.worn === 0 && !('dents' in paid));
});
test('a ride by card costs 5% of all of it, and who could not pay by card leaves no tip: on the receipt, in the purse and on the server alike', async () => {
  const drives = async (is) => {
    const r = ride({ x: 160 }), papers = [];
    Object.assign(r.f.g.hud, { receipt: (p) => p && papers.push(p) }), (r.f.g.sound.card = () => {}), (r.f.ride.card = is && { at: 5, is }), (r.f.ride.worn = 0.3);
    (r.car.x = 0), await r.go(5, { until: r.left });
    const p = papers[0];
    assert.ok(Math.abs(r.f.money - 10 - (p.fare + p.tip + p.proper - p.worn - (p.fee || 0) - (p.short || 0))) < 1e-9, is);
    assert.ok(Math.abs(r.ends[0][1].cut - p.worn - (p.fee || 0) - (p.short || 0)) < 0.006, is);
    return { p, paid: r.notes.find(([what]) => what === 'paid')[1] };
  };
  const card = await drives('card'), all = card.p.fare + card.p.tip + card.p.proper - card.p.worn;
  assert.ok(Math.abs(card.p.fee - all * 0.05) < 0.006 && card.paid.fee === card.p.fee && card.paid.card === 'card' && !card.p.short);
  for (const is of ['none', 'caught']) { const { p, paid } = await drives(is); assert.ok(p.tip > 0 && p.short === p.tip && p.worn === 0 && !p.fee && paid.short === p.tip && p.lied === (is === 'caught'), is); }
  for (const is of ['fooled', undefined]) { const { p, paid } = await drives(is); assert.ok(p.worn > 0 && !('fee' in p) && !('short' in p) && paid.card === is, is); }
});
test('what they promised to a driver who refused is not cut by crashes, but goes with them when they leave', async (t) => {
  const haggle = async (secs) => {
    const r = ride({ x: 700 }), { hud } = r.f.g, shown = [], papers = [];
    Object.assign(hud, { choices: (says) => shown.push(says), promise() {}, receipt: (p) => p && papers.push(p) });
    r.f.refusal = new Refusal(r.f), r.f.refusal.begin();
    const luck = t.mock.method(Math, 'random', () => 0.1);
    r.f.answers.give(1, 'key'), await r.go(2, { v: 10 }), luck.mock.restore();
    assert.ok(r.f.refusal.on, 'they have promised something');
    await r.go(secs, { v: 10 });
    return { r, shown, papers };
  };
  const { r, papers } = await haggle(8), { extra } = r.f.ride;
  assert.ok(extra > 0);
  await crash(r, 14, 10), await crash(r, 2, 10);
  (r.car.x = 0), await r.go(5, { until: r.left });
  const [p] = papers;
  assert.ok(p.bumps > 0 && p.bumps <= p.tip && p.extra === extra);
  assert.ok(Math.abs(r.f.money - 10 - (p.fare + p.tip + p.proper + extra - p.bumps)) < 1e-9);
  assert.ok(Math.abs(r.ends[0][1].tip - r.ends[0][1].cut - (p.tip + p.proper + extra - p.bumps)) < 1e-9, 'and the same goes to the server');

  const late = (await haggle(8)).r;
  for (const v of [14, 14, 14, 14]) await crash(late, v, 10);
  await late.go(5, { until: late.left });
  assert.deepEqual([late.ends, late.f.money], [[['left', undefined]], 10]);

  const soon = await haggle(0);
  soon.r.f.quit(ENOUGH[0], 'had enough', 'x', STOP);
  assert.deepEqual([soon.r.f.refusal.step, soon.shown.at(-1), soon.r.f.answers.give(1, 'key')], [null, null, false], 'there is nothing left to refuse');
  await soon.r.go(9, { v: 10 });
  assert.ok(!soon.r.notes.some(([n]) => n === 'deal') && !soon.r.f.ride.extra);
});
test('nearly there, or on the first ride, they stay in and pay', async () => {
  for (const [x, first] of [[130, false], [700, true]]) {
    const r = ride({ x });
    r.f.ride.first = first;
    for (const v of [14, 14, 14, 14, 14]) await crash(r, v, 10);
    r.car.x = 0;
    await r.go(5, { until: r.left });
    assert.ok(paid(r), `${x}`);
  }
});
test('a meter that somebody has been at shows a quarter more, the passenger pays that, and all else goes by the honest fare', async (t) => {
  const { bought, RIGGED } = await import('./bought.js'), luck = Math.random;
  t.after(() => (bought.has.delete('meter'), (Math.random = luck)));
  Math.random = () => 0.5;
  const drive = async (rigged, km = 6) => {
    bought.has[rigged ? 'add' : 'delete']('meter');
    const r = ride({ x: 0 }), papers = [];
    Object.assign(r.f.ride, { km, dist: 20000, mood: 1 }), (r.f.g.hud.receipt = (p) => p && papers.push(p));
    await r.go(10, { until: r.left });
    return { ...papers[0], shown: r.f.ride?.shown, earned: r.f.money - 10, note: r.notes.find(([n]) => n === 'paid')[1] };
  };
  const plain = await drive(false), more = await drive(true);
  assert.ok(plain.fare > 6 && Math.abs(more.fare - plain.fare * RIGGED) < 0.02, `${plain.fare} ${more.fare}`);
  assert.deepEqual([more.tip, more.proper, more.half, plain.rig, plain.note.rig], [plain.tip, plain.proper, plain.half, 0, undefined]);
  assert.ok(more.rig === more.note.rig && Math.abs(more.rig - (more.fare - plain.fare)) < 0.02 && Math.abs(more.earned - plain.earned - more.rig) < 0.02);
  bought.stow('meter', true);
  const out = ride({ x: 900 });
  await out.go(0.3), assert.equal(out.f.ride.rig, 1, 'it has been taken out');
  bought.stow('meter', false);
  const short = await drive(true, 0.5);
  assert.deepEqual([short.fare, short.rig], [4, 0], 'the least that a ride costs stays what it is');
});
test('every kilometre costs what its own hour does, also when the tariff changes on the way', () => {
  const meter = (...legs) => {
    const { f } = ride({ x: 5000 }), drawn = [];
    Object.assign(f.ride, { km: 0, dist: 20000, dest: { ...f.ride.dest, px: 0 } });
    f.g.cabin = { drawMeter: (fare, tariff) => drawn.push([fare, tariff]) };
    for (const [hour, km] of legs) {
      f.g.clock.hour = hour;
      for (let i = 0; i < 100; i++) (f.g.car.travel += km * 10), f.riding(0.1, 10);
    }
    return { most: f.ride.most, drawn, last: drawn.at(-1) };
  };
  for (const [hour, fare, tariff] of [[12, 3.6, 1], [23.9, 3.6, 1], [0, 4.3, 2], [4.9, 4.3, 2], [5, 3.6, 1]]) {
    const { last } = meter([hour, 2]);
    assert.ok(Math.abs(last[0] - fare) < 0.051 && last[1] === tariff, `${hour}: ${last}`);
  }
  const late = meter([23.9, 2], [0.1, 2]), early = meter([4.9, 2], [5, 2]);
  for (const m of [late, early]) {
    assert.ok(Math.abs(m.last[0] - 6.1) < 0.051, `${m.last[0]}`);
    assert.ok(m.drawn.every(([fare], i) => !i || (fare >= m.drawn[i - 1][0] && fare - m.drawn[i - 1][0] < 0.11)), 'it neither jumps nor goes back');
    assert.ok(Math.abs(m.most - 6.1) < 0.01);
  }
  assert.deepEqual([late.last[1], early.last[1]], [2, 1]);
  assert.deepEqual(meter([23.9, 1], [0, 0]).last[1], 2, 'the meter says so at midnight, also when the cab stands');
});
/** The same with the passenger of a first ride who says how things are done (host.js), who has only said hello so far. */
async function hosted(more) {
  const { Host, LINES } = await import('./host.js'), r = ride({ x: 10, ...more }), { f } = r;
  Object.assign(f.talk, { can: { hear: true, tasting: true }, on: true }), Object.assign(f.g.hud, { advice() {} }), Object.assign(f, { done: 0, host: new Host(f, true) });
  Object.assign(f.ride, { first: true, host: { said: ['hello'], at: 60 } });
  return { ...r, lines: ['ai', 'pass', 'city', 'others', 'bye'].map((id) => LINES[id][0]), heard: () => r.said.filter((s) => Object.values(LINES).some(([el]) => el === s)) };
}
test('who arrives before the first passenger has said what matters hears it there, and is paid then', async () => {
  const r = await hosted();
  assert.ok((await r.go(40, { until: r.left })) > 4);
  assert.deepEqual([r.heard(), r.ends[0][0], r.f.done], [r.lines, 'paid', 1]);
});
test('pulling in at the kerb cuts nothing short, and driving on is paid at once', async () => {
  const a = await hosted(), b = await hosted();
  await a.go(2.5), await a.go(1, { v: 1.5 }), await a.go(40, { until: a.left });
  assert.deepEqual([a.heard(), a.ends[0][0]], [a.lines, 'paid']);
  await b.go(2.5), assert.ok(b.heard().length > 0 && !b.left());
  assert.ok((await b.go(3, { v: 6, until: b.left })) <= 0.2);
  assert.equal(b.ends[0][0], 'paid');
});
test('and a story that they were told is judged first, also while the driver moves on', async () => {
  let is;
  const r = await hosted({ turns: 2, verdict: new Promise((yes) => (is = yes)) });
  await r.go(3), await r.go(1, { v: 6 }), assert.equal(r.left(), false);
  is({ absurd: 9, real: 9, taxi: 9, funny: 9, mean: false, title: 'x', remark: 'y' });
  assert.ok((await r.go(5, { v: 6, until: r.left })) < 3);
  assert.ok(r.ends[0][1].story > 0);
});
