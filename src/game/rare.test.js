// The rare passengers: who gets in when, and how a ride with each of them goes from the door to the receipt.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { mapOf } from '../cities/signs.js';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = String(v); }, removeItem(k) { delete this.kept[k]; } };
const { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { Tape } = await import('./tape.js'), { Answers } = await import('./answers.js'), { Refusal } = await import('./refuse.js'), { OFTEN, PAID, Rare } = await import('./rare.js');
const { ALL, AWAY, GUESTS, NAMES, heard, lines, opening, where } = await import('./guests.js'), { words } = await import('./remarks.js'), { plain } = await import('./out.js'), { CITIES } = await import('../cities/all.js'), { Last, revive } = await import('./last.js');

const { bought } = await import('./bought.js');
const { AIR, RULES } = await import('./wire.js');
const { CITY } = await import('#here'), { default: LONDON } = await import('../cities/london/city.js');
const HOME = NAMES.filter((id) => GUESTS[id].goes.athens?.length); // those of Athens, where the cabs of this file drive
const KERB = { x: 0, z: 300 }; // far enough from the doors that only one of them asks for
/** A cab in Athens with so many rides behind it. All that stands in the way of a ride is left out. */
function cab({ done = 5, met = [], plain = true } = {}) {
  localStorage.kept = { 'tarifas-guests': JSON.stringify(met), 'tarifas-gift': '9e15' }; // the pass of the one who leaves one is theirs already
  const said = [], notes = [], ends = [], seen = [], signs = [], none = () => {}, f = Object.create(Fares.prototype), car = { x: 0, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 };
  const row = (to, x, z) => [to, to, x * 10, z * 10, 0, x * 10, z * 10], famous = [row('στη Βουλή', 1500, 0), row('στο Θησείο', 1500, 300), row('στην Πλάκα', 1500, -300), row('στο Νιάρχος', 9000, 0), row('στο Καλλιμάρμαρο', 1500, 600), row('στην Ομόνοια', 1500, -600), row('στο Μικρολίμανο', 1500, 900)];
  const nav = { places: { famous }, edges: [{ i: 0, len: 100, a: 0, b: 0, main: 1, cls: 3, sides: [[1], [1]], pts: [[0, 0], [600, 0]] }], hash: { query: () => [{ e: { main: 1, cls: 3, sides: [[1], [1]], pts: [[-1e4, 0], [1e4, 0]] }, k: 1 }] }, shut: { off: () => false }, nearest: (x, z) => ({ e: nav.edges[0], s: 50, x, z, d: 0 }), under: () => null, offRoad: () => false, at: () => [0, 0, 1, 0] };
  Object.assign(f, {
    t: 100, state: 'free', stopFor: 0, freeAt: 90, hush: 0, queue: [], heard: [], stars: [], money: 10, done, good: 0, shift: 1, empty: 0, signFor: 0, outside: 0, lately: [], asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false, red: () => false,
    ways: { plan: () => null }, detour: { update: none }, tape: new Tape(), save: none, guide: none, startTalk: () => said.push('small talk'),
    g: {
      car, nav, people: { setRider: none, send: none, enter: none, path: () => null, walkers: [], actors: [] }, touch: false, first: {}, map: { ride: none }, clock: { hour: 12, now: 0 }, weather: { rain: 0 }, cabin: { drawMeter: none },
      sound: { cash: () => said.push('cash'), meter: none, door: none, hushNow: none, preload: none, left: 0, recorded: () => true, say(text) { said.push(text); return 2; } },
      hud: { prompt: (s) => s && signs.push(s), toast: none, receipt: (r) => r && (f.paper = r), job: none, stats: none, choices: (says) => says && seen.push(says), runs: none, subtitle: none, promise: none, thirst: none },
      record: { note: (n, m) => notes.push([n, m]), board: none, end: (R, how, paid, last, then) => ends.push([how, paid, then]) },
    },
  });
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: { plain }, tales: [], state: 'idle', mic: { open: none }, leave: none, stop: none, update: none, weigh: () => null, streets: async () => {}, tells: none });
  f.answers = new Answers(f), f.refusal = new Refusal(f), f.rare = new Rare(f), f.host = { board() {}, greets: () => false };
  f.workshop = { board: () => said.push('workshop'), update() {}, waits() {}, arrive() {}, end() {} }, f.smell = { board() {}, update() {} }, f.treat = f.admire = { update() {} }, f.pita = { board() {}, update() {}, end() {} }, f.pos = { board() {}, update() {}, pays() {} };
  const go = (secs, v = 8) => { for (let i = 0; i < secs * 10 && f.ride; i++) (car.v = v), (car.x += v / 10), (car.travel += v / 10), (f.t += 0.1), (f.stopFor = v < 0.6 ? f.stopFor + 0.1 : 0), f.converse(0.1), f.state === 'paying' ? f.paying(0.1, v) : f.riding(0.1, v), (car.hits = []); };
  /** This one is in the back, and says where to. */
  const with_ = (id, more) => { const p = { ...more, guest: id, voice: id, woman: false, tourist: !!more?.tourist, look: {} }; f.board((f.p = p)); return r; };
  const r = { f, car, said, notes, ends, seen, signs, go, with: with_, note: (what) => notes.filter(([n]) => n === what).map(([, m]) => m) };
  return r;
}

test('one in ten who wait is one of them, but never on the first ride, and each once to a player', () => {
  const { f } = cab(), count = (n = 6000) => { const c = {}; for (let i = 0; i < n; i++) { const g = f.rare.next(KERB)?.guest ?? 'none'; c[g] = (c[g] || 0) + 1; } return c; }, c = count();
  assert.ok(Math.abs(c.none / 6000 - 0.9) < 0.03, JSON.stringify(c));
  for (const id of HOME) assert.ok(Math.abs(c[id] / 6000 - 0.1 / HOME.length) < 0.009, JSON.stringify(c));
  f.hail = [{ guest: 'frapes' }];
  assert.equal(count().frapes, undefined, 'he stands there already');
  f.hail = [], (f.rare.met = HOME.filter((id) => id !== 'influencer'));
  assert.deepEqual(Object.keys(count()).sort(), ['influencer', 'none']);
  f.rare.met = [...HOME];
  assert.deepEqual(Object.keys(count(200)), ['none']);
  assert.deepEqual(Object.keys((() => { const { f } = cab({ done: 0 }), c = {}; for (let i = 0; i < 200; i++) c[f.rare.next(KERB)?.guest ?? 'none'] = 1; return c; })()), ['none']);
});
test('with the coin of a vasilopita they come twice as often, each still once, and those of advertisers as rarely as ever', (t) => {
  t.after(() => bought.luck(0));
  const { f } = cab(), comes = (luck, paying = 1) => f.rare.next(KERB, luck, paying)?.guest, jan = Date.UTC(2027, 0, 5);
  f.g.clock.now = jan;
  assert.deepEqual([comes(OFTEN * 1.01), comes(OFTEN * 1.99)], [undefined, undefined]);
  bought.luck(3);
  assert.deepEqual([comes(OFTEN * 1.99), comes(OFTEN * 2.01)], [HOME.at(-1), undefined]);
  assert.deepEqual([...new Set(Array.from({ length: 400 }, (_, i) => comes((i / 400) * OFTEN * 2)))], HOME);
  const paid = Object.keys(GUESTS).find((id) => GUESTS[id].sponsor);
  f.g.record.sponsors = [{ guest: paid, pack: 1 }], f.rare.places = () => [1];
  assert.deepEqual([comes(1, PAID * 0.99), comes(1, PAID * 1.01)], [paid, undefined]);
  f.g.record.sponsors = [], (f.rare.met = [...NAMES]);
  assert.equal(comes(0), undefined, 'nobody twice');
  (f.rare.met = []), (f.g.clock.now = Date.UTC(2027, 1, 1));
  assert.equal(comes(OFTEN * 1.01), undefined, 'in February the luck is gone');
});
test('each of them can be told to stay away, and the others come all the same', () => {
  const { f } = cab(), come = () => [...new Set(Array.from({ length: 400 }, () => f.rare.next(KERB, Math.random() * OFTEN)?.guest))].sort();
  for (const id of HOME) {
    AWAY.push(id);
    assert.deepEqual(come(), HOME.filter((n) => n !== id).sort());
    AWAY.pop();
  }
  AWAY.push(...HOME);
  assert.deepEqual(come(), [undefined]);
  AWAY.length = 0;
});
test('they only come where one of their places is within reach, and where their voice is there', () => {
  const { f } = cab();
  assert.equal(f.rare.next({ x: -9000, z: 0 }, 0.01), undefined);
  assert.equal(f.rare.next(KERB, 0.0001).guest, HOME[0]);
  f.g.sound.recorded = () => false;
  assert.equal(f.rare.next(KERB, 0.001), undefined);
});
test('whoever has met one meets nobody of that name again, also on another day, until a new game', () => {
  const r = cab().with('airbnb');
  assert.deepEqual([r.f.rare.met, new Rare(r.f).met, r.note('guest')], [['airbnb'], ['airbnb'], [{ who: 'airbnb' }]]);
  r.f.rare.forget();
  assert.deepEqual(new Rare(r.f).met, []);
});
test('each goes to a place of their own, and says it their way. Asked again, only where to', () => {
  for (const [id, to] of [['frapes', 'στη Βουλή'], ['airbnb', 'στην Πλάκα'], ['pateras', 'στη Βουλή'], ['astrologos', 'στο Θησείο'], ['marathonios', 'στο Καλλιμάρμαρο'], ['reporter', 'στην Ομόνοια']]) {
    const r = cab().with(id), { dest, person } = r.f.ride;
    r.go(1);
    assert.deepEqual([dest.el, r.said, person.name], [to, [opening(id, to)], GUESTS[id].person.name]);
    r.go(5), r.f.repeat();
    assert.equal(r.said.at(-1), where(id, to));
    assert.ok(r.f.lately.includes(dest.en) && !r.said.includes('workshop') && !r.f.refusal.on, 'no other business with them');
  }
});
test('on the way they say what they have to say, once each and in turn, and nothing that others say', () => {
  for (const id of NAMES) {
    const r = cab().with(id), all = new Set(lines(id, 'athens'));
    r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = 3000);
    r.go(30), (r.car.h = 1.6), r.go(230); // round one corner
    const on = r.said.slice(1);
    assert.ok(on.length >= 4 && new Set(on).size === on.length && on.every((l) => all.has(l)), `${id}: ${on.join(' | ')}`);
  }
});
test('the question has two answers, on the keys and in words, and each has its own reply', () => {
  const ask = (id, how) => { const r = cab().with(id); r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = 3000); for (let i = 0; i < 300 && !r.f.asking; i++) r.go(1); how(r), r.go(4); return r.said.at(-1); };
  const [yes, no] = GUESTS.frapes.road.find((l) => l.ask).answers.map((a) => a[1]), [none, four] = GUESTS.airbnb.road.find((l) => l.ask).answers.map((a) => a[1]);
  assert.equal(ask('frapes', (r) => r.f.answers.give(0, 'key')), yes);
  assert.equal(ask('frapes', (r) => r.f.answers.give(1, 'key')), no);
  for (const [id, text, reply] of [['frapes', 'Ναι, στην Κρήτη.', yes], ['frapes', 'Όχι, δεν έχω δει.', no], ['airbnb', 'Κανέναν, βρε παιδί μου.', none], ['airbnb', 'Κανένα.', none], ['airbnb', 'Τέσσερις άνετα.', four], ['airbnb', '4', four], ['airbnb', 'Πέντε, αν στριμωχτούν.', four]])
    assert.equal(ask(id, (r) => assert.ok(r.f.answers.hears(text), text)), reply, text);
  for (const [id, ...said] of [['pateras', 'Έδωσα εξετάσεις για το δίπλωμα.', 'Από έναν θείο μου.'], ['pateras', 'Δεν ήξερα κανέναν.', 'Είχα μέσον.'], ['astrologos', 'Ταύρος είναι.', 'Λέω τοξότης.'], ['astrologos', 'Λέων!', 'Ζυγός.'],
    ['marathonios', 'Λίγο.', 'Όχι, καθόλου.'], ['reporter', 'Μια χαρά.', 'Όχι και τόσο καλά.'], ['reporter', 'Πολύ καλά, ευχαριστώ.', 'Κουρασμένος.'], ['proedros', 'Δύο εκατομμύρια.', 'Δεν θέλω τίποτα.'], ['proedros', 'Πολλά λεφτά.', 'Δωρεάν.']])
    said.forEach((text, i) => assert.equal(ask(id, (r) => assert.ok(r.f.answers.hears(text), text)), GUESTS[id].road.find((l) => l.ask).answers[i][1], text));
  assert.equal(ask('airbnb', (r) => assert.ok(!r.f.answers.hears('Χθες είδα έναν ελέφαντα στην Πατησίων.'))) === none, false);
});
test('nobody of them gets out for a crash, and each has one thing to say to it', () => {
  for (const id of NAMES) {
    const r = cab().with(id);
    r.go(8);
    for (let i = 0; i < 9; i++) (r.car.hits = [{ own: 14, kind: 'wall' }]), r.go(6);
    assert.equal(r.f.ride?.hits, 9);
    assert.equal(r.said.filter((l) => l === GUESTS[id].crash).length, 2, 'in a minute, and not nine times');
  }
});
const near = (r) => ((r.car.x = r.f.ride.dest.x - Math.min(60, r.f.ride.dest.radius * 0.7)), (r.car.z = r.f.ride.dest.z), r.go(3)), arrive = (r) => (near(r), r.go(30, 0), r);
test('they say where to stop, pay, and leave their own word on the receipt', () => {
  for (const id of NAMES.filter((n) => !GUESTS[n].pays)) {
    const r = arrive(cab().with(id)), G = GUESTS[id], [[how, paid]] = r.ends;
    assert.ok(r.said.includes(G.here) && r.said.includes(G.bye) && r.signs.some((s) => /σας$/.test(s)), r.said.join(' | '));
    assert.deepEqual([how, r.f.ride, r.f.paper.remark, r.f.paper.swap], ['paid', null, words(`${id}0`), undefined]);
    assert.ok(r.f.money > 10 && paid.tip >= (G.tip ?? 0) && paid.stars >= (G.stars ?? 1) && r.said.includes('cash'));
  }
});
test('she asks how to pay: in money, or with a story, and then there is none', () => {
  const pay = (how) => { const r = cab().with('influencer'); near(r), r.go(6.5, 0); assert.ok(r.f.asking && r.f.ride && r.f.state === 'paying'); how(r), r.go(30, 0); return r; }, [cash, story] = GUESTS.influencer.pays.answers.map((a) => a[1]);
  for (const how of [(r) => r.f.answers.give(0, 'key'), () => {}, (r) => r.f.answers.hears('Με μετρητά, αν γίνεται.'), (r) => r.f.answers.hears('Όχι στόρι, λεφτά.')]) {
    const r = pay(how);
    assert.ok(r.said.includes(cash) && !r.said.includes(story) && r.f.money > 10 && r.said.includes('cash') && !r.f.paper.swap, r.said.join(' | '));
    assert.equal(r.f.paper.remark, words('influencer0'));
  }
  for (const how of [(r) => r.f.answers.give(1, 'button'), (r) => r.f.answers.hears('Βάλτε με σε ένα στόρι.')]) {
    const r = pay(how), [[, paid]] = r.ends, { paper: p } = r.f;
    assert.ok(r.said.includes(story) && !r.said.includes(cash) && !r.said.includes('cash'));
    assert.deepEqual([r.f.money, p.swap, p.tip + p.proper, p.remark, p.stars, r.f.stars], [10, p.fare, 0, words('influencer1'), 5, [5]]);
    assert.ok(Math.abs(paid.fare + paid.tip + paid.story - paid.cut) < 0.01, 'nor on the server');
  }
});
test('he asks how to pay too, but what he pays is the same, and he answers before he says goodbye', () => {
  const { pays, bye, tip } = GUESTS.dionysis, pay = (how) => { const r = cab().with('dionysis'); near(r), r.go(6.5, 0); assert.ok(r.f.asking && r.f.state === 'paying'); how(r), r.go(40, 0); return r; };
  const rides = [() => {}, (r) => r.f.answers.give(0, 'key'), (r) => r.f.answers.give(1, 'key')].map(pay);
  assert.deepEqual(['dionysis', 'influencer'].map((guest) => rides[0].f.rare.trades({ p: { guest } })), [false, true], 'so he knows what the meter says, if the driver speaks of money');
  for (const [i, r] of rides.entries()) {
    const reply = pays.answers[+(i === 2)][1], p = r.f.paper;
    assert.deepEqual(r.said.filter((l) => l === reply || l === bye), [reply, bye]);
    assert.deepEqual([p.swap, p.remark, p.stars], [undefined, words('dionysis0'), 5]);
    const without = (o) => o.f.money - o.f.paper.tip; // how much anybody tips is left to chance
    assert.ok(p.tip >= tip && r.f.money > 10 + tip && Math.abs(without(r) - without(rides[0])) < 0.3, 'only the meter has run on while he thought');
  }
});
test('whether one has any, and how one is paid, is understood in words', () => {
  const { road, pays } = GUESTS.dionysis, ask = road.find((q) => q.ask), says = (q) => (t) => (q.yes ? q.yes.test(plain(t)) : q.first.test(plain(t)) ? 'cash' : q.second.test(plain(t)) ? 'crypto' : undefined);
  for (const t of ['Έχω', 'Ναι, έχω λίγα', 'Είχα ένα']) assert.ok(says(ask)(t), t);
  for (const t of ['Δεν έχω', 'Όχι, δεν έχω', 'Ούτε ένα']) assert.ok(!says(ask)(t), t);
  for (const t of ['Μετρητά', 'Μετρητά παρακαλώ', 'Όχι κρύπτο', 'Όχι Bitcoin', 'Με κάρτα']) assert.equal(says(pays)(t), 'cash', t);
  for (const t of ['Bitcoin', 'Κρύπτο', 'Με κρύπτο', 'Σε Bitcoin', 'Μπιτκόιν', 'Όχι μετρητά', 'Δεν θέλω μετρητά']) assert.equal(says(pays)(t), 'crypto', t);
});
test('who drives on while she asks is paid in money at the next stop', () => {
  const r = cab().with('influencer');
  near(r), r.go(6.5, 0), r.go(12, 4), near(r), r.go(20, 0);
  assert.equal(r.said.filter((l) => l === GUESTS.influencer.pays.ask).length, 1);
  assert.ok(r.f.money > 10 && !r.f.ride);
});
test('put out on the way they have a last word of their own, and leave one star like anybody', () => {
  for (const id of NAMES) {
    const r = cab().with(id);
    r.go(5), r.f.out(), r.go(2), r.go(2, 0);
    assert.ok([GUESTS[id].mum, GUESTS[id].again].includes(r.said.at(-1)), r.said.at(-1)), assert.deepEqual([r.ends[0][0], r.said.at(-1), r.f.ride, r.f.stars], ['left', r.said.at(-1), null, [1]]);
  }
});
test('the arrow has a word with it, once, and he who gives directions whispers them', () => {
  const r = cab().with('frapes'), turn = [['Δεξιά στο φανάρι.', 'Right at the lights.']];
  r.go(9), r.f.arrow();
  assert.equal(r.said.at(-1), GUESTS.frapes.way[0]);
  assert.deepEqual(r.f.rare.way(r.f.ride, turn).map((l) => l[0]), ['[whispers] Δεξιά στο φανάρι.']);
  assert.deepEqual(cab().f.rare.way({ p: { guest: 'frapes' }, rare: {} }, turn).map((l) => l[0]), [GUESTS.frapes.way[0], '[whispers] Δεξιά στο φανάρι.', GUESTS.frapes.way[1]]);
  assert.deepEqual(cab().f.rare.way({ p: { guest: 'influencer' }, rare: {} }, turn).map((l) => l[0]), ['Δεξιά στο φανάρι.', GUESTS.influencer.way[1]]);
});
test('a page that was closed in the middle goes on with the same one, and with what has not been said yet', async () => {
  const THREE = await import('three'), r = cab().with('airbnb'), look = Object.fromEntries(['top', 'legs', 'hair', 'skin'].map((k) => [k, new THREE.Color(1, 1, 1)]));
  Object.assign(r.f.ride.p, { look: { ...look, guest: 'airbnb' } }), (r.f.ride.dest.x = r.f.ride.dest.px = 1e4), r.go(40);
  const kept = JSON.parse(JSON.stringify(Last.prototype.ride(r.f.ride))), next = cab({ met: ['airbnb'] }), was = r.said.slice(1);
  next.f.board(...revive(kept, next.f.g.nav));
  next.f.ride.dest.x = next.f.ride.dest.px = 1e4, next.go(60);
  assert.ok(was.length && next.said.length > 1 && !next.said.slice(1).some((l) => was.includes(l)), `${was.join(' | ')} || ${next.said.join(' | ')}`);
  assert.deepEqual([next.f.ride.p.look.guest, next.f.ride.person.name, next.note('guest')], ['airbnb', GUESTS.airbnb.person.name, []]);
});

test('the old cabbie gets in and out at the front door, everybody else behind it', () => {
  const at = (id) => { const r = cab().with(id), { f, car } = r; car.x = 40, car.z = 7, car.h = 0.6; f.goodbye(f.ride); const x = f.p.x - 40, z = f.p.z - 7; return [x * Math.cos(0.6) + z * Math.sin(0.6), z * Math.cos(0.6) - x * Math.sin(0.6)].map((v) => Math.round(v * 100) / 100); };
  assert.deepEqual([at('veteranos'), at('airbnb')], [[0.15, 1.45], [-0.75, 1.45]]);
  for (const [id, sat] of [['veteranos', 0.15], ['airbnb', -0.75]]) {
    const { f, car } = cab(), p = { guest: id, voice: id, look: { size: 1, kind: [1, 0, 0, 0] }, x: 6, z: 6, phase: 0 };
    f.g.people.side = () => [500, 500, 1, 0]; // where the next ones wait
    Object.assign(f, { state: 'boarding', p, wait: 0, hail: [], expect: async () => {}, board: () => (f.state = 'in') });
    for (let i = 0; i < 100 && f.state === 'boarding'; i++) f.update(0.05);
    assert.ok(f.state === 'in' && Math.hypot(p.x - car.x - sat, p.z - car.z - 1.35) < 0.36, `${id}: ${p.x}, ${p.z}`);
  }
});
test('he remarks on what the cab does: a brake, a light that is about to change, a long wait, but a wall has its own line', () => {
  const line = (bit) => GUESTS.veteranos.road.find((l) => l.says?.includes(bit)).says, braked = line('Πάτησα κι εγώ'), light = line('Τώρα θα ανάψει'), waits = line('ταξίμετρο');
  const ride = () => { const r = cab().with('veteranos'); r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = r.f.ride.best = 3000), r.go(26); assert.ok(![braked, light, waits].some((l) => r.said.includes(l)), r.said.join(' | ')); return r; };
  const hard = ride();
  hard.car.accel = -8, hard.go(0.5), hard.car.accel = 0, hard.go(1);
  assert.equal(hard.said.at(-1), braked);
  const wall = ride();
  wall.f.ride.rare.hit = wall.f.ride.t, wall.car.accel = -20, wall.go(0.2), wall.car.accel = 0, wall.go(4);
  assert.ok(!wall.said.includes(braked), wall.said.join(' | '));
  const red = ride();
  let left = 12;
  red.f.red = (secs = 0) => left > secs;
  red.go(4, 0), assert.ok(!red.said.includes(light), 'too early');
  left = 3, red.go(1, 0), assert.equal(red.said.at(-1), light);
  left = 0, red.go(20, 0), assert.ok(red.said.includes(waits), red.said.join(' | '));
});
test('he points at the road after a turn and when the light is about to change, and nobody on the back seat does', () => {
  const ride = (id) => { const r = cab().with(id); r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = r.f.ride.best = 3000), r.go(26); return r; }, on = ({ f: { ride } }) => ride.shows > ride.t;
  const r = ride('veteranos');
  assert.ok(!on(r));
  r.car.h += 1.5, r.go(0.3), assert.ok(on(r));
  r.go(4), assert.ok(!on(r));
  r.go(20), r.f.red = (secs = 0) => secs < 3, r.go(1.5, 0), assert.ok(on(r) && r.said.at(-1).startsWith('Τώρα θα ανάψει'), r.said.at(-1));
  const back = ride('airbnb');
  back.car.h += 1.5, back.go(0.3), assert.ok(!on(back));
});
test('for how long one has driven is understood, in years and in words', () => {
  const { first, second } = GUESTS.veteranos.road.find((l) => l.first), says = (t) => { const p = [plain(t), ...(t.match(/\d+/g) || [])].join(' '); return first.test(p) ? 'many' : second.test(p) ? 'few' : null; };
  for (const [t, is] of [['Πολλά χρόνια', 'many'], ['Είκοσι χρόνια', 'many'], ['25 χρόνια', 'many'], ['Μια ζωή', 'many'], ['Λίγα', 'few'], ['Δύο χρόνια', 'few'], ['3 χρόνια', 'few'], ['Σήμερα ξεκίνησα', 'few'], ['Πέντε μήνες', 'few'], ['Ωραίος καιρός', null]]) assert.equal(says(t), is, t);
  const { yes } = GUESTS.veteranos.road.find((l) => l.yes);
  for (const t of ['Δείξε μου', 'Ναι, δείξε μου', 'Γιατί όχι', 'Θέλω']) assert.ok(yes.test(plain(t)), t);
  for (const t of ['Δεν θέλω', 'Άσε, καλύτερα', 'Όχι, θέλω να φτάσουμε']) assert.ok(!yes.test(plain(t)), t);
});
test('every place that they go to is on the map of that city, and in each city there are at least three of them', () => {
  for (const [city, { files, south, roads }] of Object.entries(CITIES)) {
    const of = ['map', ...(south ? ['south'] : [])].map((m) => `public/${files}${m}/places.json`).filter(existsSync);
    const known = new Set([...of.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).famous || []), ...roads.doors, ...roads.places, ...roads.southern].filter((p) => !roads.sights.includes(p[1])).map((p) => p[0]));
    for (const id of ALL) assert.deepEqual((GUESTS[id].goes[city] ?? []).filter((to) => !known.has(to) && !GUESTS[id].doors?.[city]?.some((d) => d[0] === to)), [], `${city}, ${id}`);
    assert.ok(NAMES.filter((id) => GUESTS[id].goes[mapOf(city)]?.length).length >= 3, city);
  }
});
test('a door that only one of them asks for is in the street that it says, and nobody else knows of it', async () => {
  const { Nav } = await import('./nav.js'), read = (k) => JSON.parse(readFileSync(`public/map/${k}.json`, 'utf8')), nav = new Nav().read(read('graph'), read('places')), rare = new Rare({ g: { nav }, rank: 1, least: 900 });
  for (const id of ALL) for (const [to, , street] of GUESTS[id].doors?.athens ?? []) {
    const [f] = rare.places(id, { x: 100, z: 900 }), e = nav.edges[rare.street(id, f)];
    assert.deepEqual([f[0], nav.names[e.name][0], e.main], [to, street, 1]);
    assert.ok(!nav.places.famous.some((p) => p[0] === to));
    assert.deepEqual(rare.places(id, { x: f[2] / 10 + 500, z: f[3] / 10 }), [], 'too close by');
  }
});
test('of the lines that hint at something one is said in a ride, never two', () => {
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    const r = cab({ plain: true }).with('dimotis'), hints = GUESTS.dimotis.road.filter((l) => l.hint).map((l) => l.says);
    r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = 3000);
    r.go(30), (r.car.h = 1.6), r.go(260);
    const on = r.said.filter((l) => hints.includes(l));
    assert.equal(on.length, 1, r.said.join(' | ')), seen.add(on[0]);
  }
  assert.equal(seen.size, 2);
});
test('in a long ride he says all that he has, never two about the same in a row, and in a short one the first of it', () => {
  const { road, here } = GUESTS.dionysis, text = (l) => l.ask ?? l.says ?? l;
  for (const fast of [10, 40, 90, 150, 300]) {
    const r = cab().with('dionysis');
    r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = r.f.ride.best = 3000);
    const { ride } = r.f, lost = (m) => (ride.left = ride.best + m);
    r.go(fast), r.go(40, 17), r.go(20, 0), assert.ok(!r.said.some((l) => l.includes('Δεν πειράζει')), 'nothing has gone wrong yet');
    lost(500), r.go(30), lost(0), r.go(400);
    const on = r.said.flatMap((l) => road.filter((q) => text(q) === l));
    assert.equal(on.length, road.length, r.said.join(' | '));
    assert.ok(!on.some((l, i) => i && l.about && l.about === on[i - 1].about), on.map(text).join(' | '));
  }
  const short = cab().with('dionysis'), before = short.said.length;
  short.go(14), near(short), short.go(6.5, 0);
  assert.deepEqual(short.said.slice(before).filter((l) => road.some((q) => text(q) === l)), [road[0]]);
  assert.ok(short.said.includes(here) && short.f.asking, short.said.join(' | '));
});
test('whether one wants his advice is understood', () => {
  const { yes } = GUESTS.dionysis.road.find((l) => l.ask?.includes('συμβουλή'));
  for (const t of ['Θέλω', 'Ναι, θέλω', 'Γιατί όχι', 'Για πείτε']) assert.ok(yes.test(plain(t)), t);
  for (const t of ['Δεν θέλω', 'Όχι, δεν θέλω', 'Ούτε που θέλω']) assert.ok(!yes.test(plain(t)), t);
});
test('what is asked for about the town hall is understood', () => {
  const ask = (text) => { const r = cab().with('dimotis'); r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = 3000); for (let i = 0; i < 300 && !r.f.asking; i++) r.go(1); assert.ok(r.f.answers.hears(text), text); r.go(4); return r.said.at(-1); }, [reads, not] = GUESTS.dimotis.road[0].answers.map((a) => a[1]);
  for (const [text, reply] of [['Από το ίντερνετ.', reads], ['Διαβάζω εφημερίδες.', reads], ['Δεν ενημερώνομαι.', not], ['Από πουθενά.', not], ['Δεν διαβάζω νέα.', not]]) assert.equal(ask(text), reply, text);
});
test('one whose voice is a real person\'s says what was recorded, and nothing that is written on the way', async () => {
  const { mum, recorded, road } = GUESTS.dionysis, asked = [], was = globalThis.fetch;
  globalThis.fetch = async (url) => (asked.push(url), new Response('{}', { status: 500 }));
  try {
    const r = cab().with('dionysis'), { talk } = r.f, say = async (text) => { r.said.length = 0; await talk.turn(text, 1, []); return r.said.slice(); };
    Object.assign(talk.can, { think: true, speak: true, hear: true }), r.f.g.sound.ctx = {}, r.f.ride.talk ??= [];
    assert.ok(recorded);
    assert.deepEqual([await say('Πες μου ένα ανέκδοτο για τον καιρό.'), await say('Ναι ναι.'), talk.state], [[mum], [], 'idle']);
    assert.equal(talk.speak([['Δεξιά στη Σταδίου.', '']]), false, 'nor the names of streets');
    r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = 3000);
    for (let i = 0; i < 300 && !r.f.asking; i++) r.go(1);
    assert.ok(road.some((l) => l.ask === r.said.at(-1))), await say('Δεν έχω.'), r.go(4);
    assert.ok(road.some((l) => l.answers?.[1][1] === r.said.at(-1)), 'what he has asked can be answered by voice');
    assert.deepEqual(asked, []);
  } finally {
    globalThis.fetch = was;
  }
});
test('what stands on a button fits on it, and what they say is short enough for a cab', () => {
  for (const id of NAMES) for (const l of lines(id)) assert.ok(l.length < 100, l);
  for (const { road, pays } of Object.values(GUESTS)) for (const l of [...road, pays].filter((q) => q?.ask)) assert.ok(l.answers.length === 2 && l.answers.every(([mine]) => mine.length < 26));
});
test('one of them leaves a pass for two hours: only who gets it hears of it, and whoever got none may meet him again', async () => {
  const id = NAMES.find((n) => GUESTS[n].gift), { gift } = GUESTS[id], comes = (r) => r.f.rare.next({ x: 0, z: 0 }, 0.01)?.guest === id;
  /** He has paid, and the server says that. */
  const told = async (is) => {
    const r = arrive(cab({ met: NAMES.filter((n) => n !== id) }).with(id));
    r.f.g.hud.onPaid = async () => ((r.paid = true), { paid: { until: Date.now() + 2 * 3600e3 } });
    r.f.g.updates = { tell: (what) => (r.told = what) };
    assert.ok(!comes(r), 'not on the same day, whatever the server says');
    r.f.hush = 0;
    await r.ends[0][2](is && { gift: is });
    return r;
  };
  const made = await told('made');
  assert.match(made.told.title, /2 ώρες πάσο.+επόμενο πελάτη/);
  assert.deepEqual([made.said.at(-1), made.paid, made.note('gift'), comes(made)], [gift, true, [{ is: 'made' }], false]);
  for (const is of ['had', 'off', 'late', 'no', undefined]) {
    const r = await told(is);
    assert.deepEqual([r.said.includes(gift), r.paid, r.told, comes(r)], [false, undefined, undefined, false], is);
  }
  const has = await told('has');
  assert.ok(!has.said.includes(gift) && comes(has));
  has.f.talk.can = { paid: true };
  assert.ok(!comes(has), 'while theirs lasts');
  const late = await told('late'), { now } = Date;
  Date.now = () => now() + 25 * 3600e3;
  assert.ok(comes(late), 'on the next day');
  Date.now = now;
  const other = arrive(cab().with('pateras'));
  assert.ok(!other.ends[0][2], 'the others leave nothing');
});

const { LOOKS } = await import('../cab/guests.js');
/** An advertiser's passenger, who is in no release: like one of the others, and with a `sponsor`. */
const lent = (t) => { GUESTS.lent = { ...GUESTS.airbnb, sponsor: true }, LOOKS.lent = LOOKS.airbnb; NAMES.push('lent'); t.after(() => (delete GUESTS.lent, delete LOOKS.lent, NAMES.splice(NAMES.indexOf('lent'), 1))); return { guest: 'lent', pack: 'p1', name: 'Κουλούρια', link: 'https://koulouria.gr', small: 'Με σουσάμι' }; };
test('the passenger of an advertiser comes only while our server says so, and once', (t) => {
  const s = lent(t), r = cab({ met: NAMES.filter((n) => n !== 'lent') }), { f } = r, share = (n = 4800) => Array.from({ length: n }, (_, i) => f.rare.next(KERB, 1, i / n)?.guest).filter((g) => g === 'lent').length / n; // every luck once
  assert.equal(share(), 0, 'by themselves they never do');
  f.g.record.sponsors = [s];
  assert.equal(share(), PAID), assert.equal(1 / PAID, HOME.length / OFTEN, 'as rare as each of the others');
  f.done = 0, assert.equal(share(200), 0, 'not on the first ride'), (f.done = 5);
  f.g.record.sponsors = [{ ...s, until: Date.now() - 1 }], assert.equal(share(200), 0, 'over');
  f.g.record.sponsors = [{ ...s, guest: 'nobody' }], assert.equal(share(200), 0, 'one whom this page does not know');
  f.g.record.sponsors = [{ ...s, adults: true }], assert.equal(share(200), 0, 'nobody knows how old they are');
  localStorage.setItem(AIR, JSON.stringify({ rules: 0 })), assert.equal(share(200), 0);
  localStorage.setItem(AIR, JSON.stringify({ rules: RULES })), assert.equal(share(), PAID);
  const p = f.rare.next(KERB, 1, 0).sponsor;
  assert.equal(p.name, s.name, 'whose they are comes along from the kerb');
  r.with('lent', { sponsor: p });
  assert.deepEqual(f.g.record.sponsors, [], 'also for the page after this one');
  f.g.record.sponsors = [p], assert.equal(share(200), 0, 'they have been here');
  assert.ok(!f.rare.met.includes('lent'), 'and may come again with another package');
  f.g.record.sponsors = [{ ...s, pack: 'p2' }], assert.equal(share(), PAID);
});
test('whoever tries one from the panel meets them at once, and nobody else does', (t) => {
  const s = lent(t), { f } = cab(), hail = f.hail;
  t.after(() => delete globalThis.trying);
  f.drop = (p) => hail.splice(hail.indexOf(p), 1), f.addHailer = () => hail.push({ ...f.rare.next(KERB, 1, 0.99) });
  hail.push({ old: true }), (f.g.record.sponsors = [s]), f.rare.tried();
  assert.deepEqual(hail.map((p) => p.old), [true], 'on an ordinary page nothing changes');
  globalThis.trying = true, f.rare.tried();
  assert.deepEqual(hail.map((p) => p.guest), ['lent']);
});
test('for all of that ride the screen says that it is an advert and whose, also when the page was opened anew, and a little longer', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = lent(t), r = cab(), shown = [], visits = [];
  Object.assign(r.f.g.hud, { sponsor: (what, then) => (shown.push(what), then && (r.open = then)) }), (r.f.g.record.sponsors = [s]), (r.f.g.record.opened = (R) => visits.push(R));
  r.f.g.record.sponsors = []; // over since they waved
  r.with('lent', { sponsor: s });
  const { ride } = r.f, ad = { name: s.name, link: s.link, small: s.small };
  assert.deepEqual([shown, ride.rare.ad], [[ad], ad]);
  r.open(), assert.deepEqual(visits, [ride]);
  shown.length = 0, r.f.rare.board({ ...ride }, { rare: JSON.parse(JSON.stringify(ride.rare)) });
  assert.deepEqual(shown, [ad]);
  let parted = 0;
  r.f.g.hud.parted = () => parted++;
  r.f.rare.left(ride), assert.deepEqual([shown.length, parted], [1, 1], 'from now on its × takes it away');
  t.mock.timers.tick(20_001), assert.equal(shown.at(-1), null);
  shown.length = 0, r.f.ride = null, r.with('frapes'), r.f.rare.left(r.f.ride);
  assert.deepEqual(shown, [null], 'and nothing over the others');
});
test('whoever comes only when somebody pays for it never comes by chance, wherever the cab is and whomever the driver has met', () => {
  const paid = ALL.filter((id) => GUESTS[id].sponsor);
  assert.deepEqual(paid, ['kyrios']);
  assert.ok(!paid.some((id) => NAMES.includes(id)));
  for (const met of [[], NAMES]) {
    const { f } = cab({ met });
    f.g.nav.places.famous.push(['στα ΚΤΕΛ', 'the bus station', 15000, 0, 0, 15000, 0]);
    for (let i = 0; i < 4000; i++) assert.ok(!paid.includes(f.rare.next(KERB, i / 4000)?.guest));
  }
});
test('nobody meets him until a package names him, and then only who has said that they are 18', () => {
  const r = cab(), { f } = r, come = () => f.rare.next(KERB, 1, 0)?.guest === 'kyrios', s = { guest: 'kyrios', pack: 'p1', name: 'Κουλούρια', link: 'https://koulouria.gr', small: '', adults: true };
  f.g.nav.places.famous.push(['στα ΚΤΕΛ', 'the bus station', 15000, 0, 0, 15000, 0]);
  localStorage.removeItem(AIR);
  assert.ok(!come(), 'a server that names no packages'), (f.g.record.sponsors = []), assert.ok(!come());
  f.g.record.sponsors = [s], assert.ok(!come());
  localStorage.setItem(AIR, JSON.stringify({ rules: RULES })), assert.ok(come());
  r.with('kyrios', { sponsor: s }), assert.ok(!come(), 'once');
  localStorage.removeItem(AIR);
});
test('on the telephone they speak in turn, the name of the other one stands before her words, and nobody talks into it', () => {
  const r = cab().with('kyrios'), G = GUESTS.kyrios, under = [], calls = G.road.filter((l) => l.call).map((l) => l.call.map((c) => c[1]));
  r.f.g.hud.subtitle = (text, who) => under.push(text);
  r.f.ride.dest.x = r.f.ride.dest.px = 1e5, (r.f.ride.left = 3000);
  r.go(400);
  for (const call of calls) { const at = r.said.indexOf(call[0]); assert.ok(at >= 0, call[0]), assert.deepEqual(r.said.slice(at, at + call.length), call); }
  assert.ok(under.includes('Δανάη: Θείε, το Χρηματιστήριο έφυγε από εκεί το 2007.') && !under.some((t) => t.startsWith(': ')));
  assert.equal(r.said.filter((l) => l === calls[0][0]).length, 1);
});
test('whoever hears from how little one can start hears in the same breath that one can lose it', () => {
  const about = lines('kyrios').filter((l) => l.includes('ένα ευρώ'));
  assert.deepEqual(about.map((l) => l.includes('να το χάσεις')), [true]);
});
test('he says little, never two things in a row without a pause, and asks the driver as often as his niece calls', () => {
  const { road } = GUESTS.kyrios;
  assert.deepEqual(road.map((l) => (l.call ? l.call.length : 'asks')), [2, 'asks', 2, 'asks']);
  const r = cab().with('kyrios'), { rare } = r.f, R = r.f.ride;
  assert.deepEqual([1, 2, 3].map(() => rare.mum(R)[0]), [GUESTS.kyrios.mum, GUESTS.kyrios.again, GUESTS.kyrios.mum]);
});
test('he understands both questions about the one euro', () => {
  const { first, second } = GUESTS.kyrios.road.filter((l) => l.ask)[1];
  for (const t of ['Μόνο ένα ευρώ;', 'τόσα λίγα']) assert.ok(first.test(plain(t)), t);
  for (const t of ['Και θ’ ανέβει;', 'θα κερδίσω;', 'κι αν πέσει;']) assert.ok(!first.test(plain(t)) && second.test(plain(t)), t);
});
test('at the end he says what suits the place, and what he says there is recorded', () => {
  for (const to of ['στη Σοφοκλέους', 'στα ΚΤΕΛ']) assert.ok(lines('kyrios').includes(GUESTS.kyrios.here(to)) && lines('kyrios').includes(where('kyrios', to)));
  assert.notEqual(GUESTS.kyrios.here('στη Σοφοκλέους'), GUESTS.kyrios.here('στα ΚΤΕΛ'));
});
test('he understands a yes and a no about the stock exchange', () => {
  const { yes } = GUESTS.kyrios.road.find((l) => l.ask);
  for (const t of ['Το ήξερα.', 'Ναι', 'Βέβαια το ήξερα']) assert.ok(yes.test(plain(t)), t);
  for (const t of ['Δεν το ήξερα.', 'Όχι', 'Πρώτη φορά το ακούω', 'όχι, δεν ήξερα']) assert.ok(!yes.test(plain(t)), t);
});

// London's own: src/game/guests-london.js
const LONDONERS = NAMES.filter((id) => GUESTS[id].goes.london?.length), ENGLISH = LONDONERS.filter((id) => GUESTS[id].english);
test('in London one in seven who wait is one of them, and those of advertisers come as rarely as everywhere', (t) => {
  const was = CITY.guests, share = (f, paying) => Array.from({ length: 2100 }, (_, i) => f.rare.next(KERB, paying ? 1 : i / 2100, paying ? i / 2100 : 1)?.guest).filter(Boolean).length / 2100;
  t.after(() => (CITY.guests = was));
  assert.equal(LONDONERS.length, 10), assert.ok(Math.abs(LONDON.guests - 1 / 7) < 1e-9 && LONDON.guests > OFTEN);
  const { f } = cab();
  CITY.guests = LONDON.guests;
  assert.ok(Math.abs(share(f) - 1 / 7) < 0.002);
  f.g.record.sponsors = [{ guest: Object.keys(GUESTS).find((id) => GUESTS[id].sponsor), pack: 1 }], f.rare.places = () => [1];
  assert.ok(Math.abs(share(f, true) - PAID) < 0.001);
});
test('whoever speaks English has both for every line, each English one for one Greek one only', () => {
  const greek = /[α-ωά-ώ]/i;
  assert.equal(ENGLISH.length, 8);
  for (const id of ENGLISH) for (const el of lines(id, 'london')) assert.ok(greek.test(el) && heard(id, el) && (!greek.test(heard(id, el)) || id === 'winnie') && heard(id, el).length < 100, `${id}: ${el}`);
  for (const id of ENGLISH) for (const q of GUESTS[id].road.filter((l) => l.ask)) for (const [mine] of q.answers) assert.ok(heard(id, mine).length < 26, heard(id, mine));
  const all = ENGLISH.flatMap((id) => lines(id, 'london').map((l) => `${id} ${heard(id, l)}`)), one = ENGLISH.flatMap((id) => [...new Set(lines(id, 'london'))].map((l) => `${id} ${heard(id, l)}`));
  assert.ok(new Set(one).size === one.length && all.length >= one.length);
});
test('the statue stops in the middle of a sentence at a red light, says nothing while it is red, and ends it on green', () => {
  const r = cab().with('sterling'), halts = GUESTS.sterling.halts;
  let red = false;
  r.f.red = () => red, (r.f.ride.dest.x = r.f.ride.dest.px = 1e5), (r.f.ride.left = 3000);
  r.go(30), (red = true), r.go(3, 5);
  assert.equal(r.said.at(-1), halts[0][0]);
  const n = r.said.length;
  r.go(25, 0);
  assert.ok(r.said.length === n && r.f.ride.frozen, r.said.slice(n).join(' | '));
  (red = false), r.go(3, 8);
  assert.deepEqual([r.said[n], r.f.ride.frozen], [halts[0][1], false]);
});
test('all that the ten of London say has been recorded', () => {
  for (const id of LONDONERS) assert.ok(lines(id, 'london').length >= 20, id);
  const made = JSON.parse(readFileSync('src/game/guests-said.json', 'utf8'));
  assert.ok(Object.keys(made).every((k) => existsSync(`public/spoken/${k}.mp3`)));
});
