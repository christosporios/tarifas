// Getting out of the cab: at the destination, a little short of it, and when the driver says so.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { Fares } = await import('./fares.js'), { ENOUGH, STOP } = await import('./bumps.js'), { HALT, MAYBE, PUTOUT, sends } = await import('./out.js'), { PAYING } = await import('./tales.js'), { Tape } = await import('./tape.js'), { Refusal } = await import('./refuse.js'), { Answers } = await import('./answers.js'), { yesNo } = await import('./workshop.js');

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

/** A ride to a place at 0, 0, and the cab standing or moving somewhere on the way. talk: what the conversation is doing. */
function ride({ x = 0, radius = 34, turns = 0, talk = 'idle', verdict = Promise.resolve(null), stuck = false } = {}) {
  const said = [], notes = [], ends = [], signs = [], toasts = [], none = () => {}, car = { x, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 };
  const people = { setRider: none, send: none, enter: none, path: () => null, walkers: [], actors: [] };
  const f = Object.create(Fares.prototype);
  Object.assign(f, {
    t: 100, state: 'ride', stopFor: 0, hush: 0, queue: [], stars: [], money: 10, done: 5, good: 0, shift: 0, empty: 0, signFor: 0, asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => stuck,
    detour: { update: none }, tape: new Tape(), refusal: { update: none, end: none, settle: none }, workshop: { update: none, waits: none, arrive: none, end: none }, treat: { update: none }, admire: { update: none }, smell: { update: none, board: none }, guide: none, save: none, converse(dt) { this.hush -= dt; },
    say(...l) { said.push(l[0]); this.hush = 1; },
    g: {
      car, people, touch: false, nav: { nearest: () => null }, map: { ride: none }, clock: { hour: 12 }, weather: { rain: 0 }, cabin: { drawMeter: none }, sound: { meter: none, cash: none, door: none, hushNow: none, say: none, left: 0 },
      hud: { prompt: (t) => t && signs.push(t), toast: (t) => toasts.push(t), receipt: none, job: none, stats: none, choices: none, runs: none, subtitle: none },
      record: { note: (n, m) => notes.push([n, m]), end: (R, how, paid) => ends.push([how, paid]) },
    },
    talk: { state: talk, get busy() { return this.state !== 'idle'; }, on: true, stop() { this.state = 'idle'; }, update: none, leave: none, keep: none, tells: none, weigh: () => (turns ? verdict : null), note: none },
  });
  f.answers = new Answers(f);
  const p = { woman: false, voice: 'anna' };
  f.ride = { key: 'r', p, t: 60, travel: 0, wait: 0, held: 0, expect: 60, most: 9, km: 1, dist: 900, left: 100, best: 100, hits: 0, help: 0, asks: 0, mood: 0, moan: 99, chat: 99, chats: 9, guide: 99, turns, worth: 0, dest: { x: 0, z: 0, px: 0, pz: 0, radius, el: 'στο Σύνταγμα', en: 'Syntagma', ask: ['Στο Σύνταγμα', 'Syntagma'] }, fares: 0 };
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
  assert.deepEqual([r.ends, r.f.money, r.f.stars, r.f.done, r.f.ride], [[['left', undefined]], 10, [], 5, null]);
  assert.ok(PUTOUT.some((l) => l[0] === r.said.at(-1)) && r.toasts.length === 1);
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
    const p = papers.at(-1), all = p.fare + p.tip + p.story.sum;
    assert.ok(p.story.sum > 0 && Math.abs(r.f.money - 10 - (all - p.bumps)) < 1e-9);
  }
  const share = papers.map((p) => Math.round((p.bumps / (p.tip + p.story.sum)) * 20) / 20);
  assert.deepEqual(share, [0, 0.05, 0.4, 1]);
});
test('after one crash too many they get out where the cab stands, and pay nothing', async () => {
  const r = ride({ x: 700 });
  for (const v of [14, 14, 14, 14]) await crash(r, v, 10);
  assert.ok(r.f.ride?.quits && r.said.at(-1) === STOP[0], 'they want to, but the cab still moves');
  await r.go(13, { v: 10 });
  assert.equal(r.said.filter((l) => l === STOP[0]).length, 2, 'and say so again');
  assert.ok((await r.go(5, { until: r.left })) <= 0.5);
  assert.deepEqual([r.ends, r.f.money, r.f.done, r.notes.at(-1)[0]], [[['left', undefined]], 10, 5, 'had enough']);
  assert.ok(ENOUGH.some((l) => l[0] === r.said.at(-1)));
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
  assert.ok(Math.abs(r.f.money - 10 - (p.fare + p.tip + extra - p.bumps)) < 1e-9);
  assert.ok(Math.abs(r.ends[0][1].tip - r.ends[0][1].cut - (p.tip + extra - p.bumps)) < 1e-9, 'and the same goes to the server');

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
