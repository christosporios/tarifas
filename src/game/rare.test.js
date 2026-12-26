// The rare passengers: who gets in when, and how a ride with each of them goes from the door to the receipt.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = String(v); }, removeItem(k) { delete this.kept[k]; } };
const { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { Tape } = await import('./tape.js'), { Answers } = await import('./answers.js'), { Refusal } = await import('./refuse.js'), { Rare } = await import('./rare.js');
const { AWAY, GUESTS, NAMES, lines, opening, where } = await import('./guests.js'), { words } = await import('./remarks.js'), { CITIES } = await import('../cities/all.js'), { Last, revive } = await import('./last.js');

/** A cab in Athens with so many rides behind it. All that stands in the way of a ride is left out. */
function cab({ done = 5, met = [], plain = true } = {}) {
  localStorage.kept = { 'tarifas-guests': JSON.stringify(met) };
  const said = [], notes = [], ends = [], seen = [], signs = [], none = () => {}, f = Object.create(Fares.prototype), car = { x: 0, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 };
  const row = (to, x, z) => [to, to, x * 10, z * 10, 0, x * 10, z * 10], famous = [row('στη Βουλή', 1500, 0), row('στο Θησείο', 1500, 300), row('στην Πλάκα', 1500, -300), row('στο Νιάρχος', 9000, 0)];
  const nav = { places: { famous }, edges: [{ i: 0, len: 100, a: 0, b: 0 }], shut: { off: () => false }, nearest: (x, z) => ({ e: nav.edges[0], s: 50, x, z, d: 0 }), at: () => [0, 0, 1, 0] };
  Object.assign(f, {
    t: 100, state: 'free', stopFor: 0, freeAt: 90, hush: 0, queue: [], heard: [], stars: [], money: 10, done, good: 0, shift: 1, empty: 0, signFor: 0, outside: 0, lately: [], asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false,
    ways: { plan: () => null }, detour: { update: none }, tape: new Tape(), save: none, guide: none, startTalk: () => said.push('small talk'),
    g: {
      car, nav, people: { setRider: none, send: none, enter: none, path: () => null, walkers: [], actors: [] }, touch: false, first: {}, map: { ride: none }, clock: { hour: 12, now: 0 }, weather: { rain: 0 }, cabin: { drawMeter: none },
      sound: { cash: () => said.push('cash'), meter: none, door: none, hushNow: none, preload: none, left: 0, recorded: () => true, say(text) { said.push(text); return 2; } },
      hud: { prompt: (s) => s && signs.push(s), toast: none, receipt: (r) => r && (f.paper = r), job: none, stats: none, choices: (says) => says && seen.push(says), runs: none, subtitle: none, promise: none, thirst: none },
      record: { note: (n, m) => notes.push([n, m]), board: none, end: (R, how, paid) => ends.push([how, paid]) },
    },
  });
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: { plain }, tales: [], state: 'idle', mic: { open: none }, leave: none, stop: none, update: none, weigh: () => null, streets: async () => {}, tells: none });
  f.answers = new Answers(f), f.refusal = new Refusal(f), f.rare = new Rare(f);
  f.workshop = { board: () => said.push('workshop'), update() {}, waits() {}, arrive() {}, end() {} }, f.smell = { board() {}, update() {} }, f.treat = f.admire = { update() {} };
  const go = (secs, v = 8) => { for (let i = 0; i < secs * 10 && f.ride; i++) (car.v = v), (car.x += v / 10), (car.travel += v / 10), (f.t += 0.1), (f.stopFor = v < 0.6 ? f.stopFor + 0.1 : 0), f.converse(0.1), f.state === 'paying' ? f.paying(0.1, v) : f.riding(0.1, v), (car.hits = []); };
  /** This one is in the back, and says where to. */
  const with_ = (id) => { const p = { guest: id, voice: id, woman: false, tourist: false, look: {} }; f.board((f.p = p)); return r; };
  const r = { f, car, said, notes, ends, seen, signs, go, with: with_, note: (what) => notes.filter(([n]) => n === what).map(([, m]) => m) };
  return r;
}

test('one in five who wait is one of them, but never on the first ride, and each once to a player', () => {
  const { f } = cab(), count = (n = 4000) => { const c = {}; for (let i = 0; i < n; i++) { const g = f.rare.next({ x: 0, z: 0 })?.guest ?? 'none'; c[g] = (c[g] || 0) + 1; } return c; }, c = count();
  assert.ok(Math.abs(c.none / 4000 - 0.8) < 0.04, JSON.stringify(c));
  for (const id of NAMES) assert.ok(Math.abs(c[id] / 4000 - 0.2 / 3) < 0.025, JSON.stringify(c));
  f.hail = [{ guest: 'frapes' }];
  assert.equal(count().frapes, undefined, 'he stands there already');
  f.hail = [], (f.rare.met = ['frapes', 'airbnb']);
  assert.deepEqual(Object.keys(count()).sort(), ['influencer', 'none']);
  f.rare.met = [...NAMES];
  assert.deepEqual(Object.keys(count(200)), ['none']);
  assert.deepEqual(Object.keys((() => { const { f } = cab({ done: 0 }), c = {}; for (let i = 0; i < 200; i++) c[f.rare.next({ x: 0, z: 0 })?.guest ?? 'none'] = 1; return c; })()), ['none']);
});
test('each of them can be told to stay away, and the others come all the same', () => {
  const { f } = cab(), come = () => [...new Set(Array.from({ length: 400 }, () => f.rare.next({ x: 0, z: 0 }, Math.random() / 5)?.guest))].sort();
  for (const id of NAMES) {
    AWAY.push(id);
    assert.deepEqual(come(), NAMES.filter((n) => n !== id).sort());
    AWAY.pop();
  }
  AWAY.push(...NAMES);
  assert.deepEqual(come(), [undefined]);
  AWAY.length = 0;
});
test('they only come where one of their places is within reach, and where their voice is there', () => {
  const { f } = cab();
  assert.equal(f.rare.next({ x: -9000, z: 0 }, 0.01), undefined);
  assert.equal(f.rare.next({ x: 0, z: 0 }, 0.01).guest, 'frapes');
  f.g.sound.recorded = () => false;
  assert.equal(f.rare.next({ x: 0, z: 0 }, 0.01), undefined);
});
test('whoever has met one meets nobody of that name again, also on another day, until a new game', () => {
  const r = cab().with('airbnb');
  assert.deepEqual([r.f.rare.met, new Rare(r.f).met, r.note('guest')], [['airbnb'], ['airbnb'], [{ who: 'airbnb' }]]);
  r.f.rare.forget();
  assert.deepEqual(new Rare(r.f).met, []);
});
test('each goes to a place of their own, and says it their way. Asked again, only where to', () => {
  for (const [id, to] of [['frapes', 'στη Βουλή'], ['influencer', 'στο Θησείο'], ['airbnb', 'στην Πλάκα']]) {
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
const near = (r) => ((r.car.x = r.f.ride.dest.x - 60), (r.car.z = r.f.ride.dest.z), r.go(3)), arrive = (r) => (near(r), r.go(30, 0), r);
test('they say where to stop, pay, and leave their own word on the receipt', () => {
  for (const id of ['frapes', 'airbnb']) {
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
    assert.deepEqual([r.f.money, p.swap, p.tip, p.remark, p.stars, r.f.stars], [10, p.fare, 0, words('influencer1'), 5, [5]]);
    assert.ok(Math.abs(paid.fare + paid.tip + paid.story - paid.cut) < 0.01, 'nor on the server');
  }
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
    assert.deepEqual([r.ends[0][0], r.said.at(-1), r.f.ride, r.f.stars], ['left', GUESTS[id].mum, null, [1]]);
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

test('every place that they go to is on the map of that city, and each of them has some in both', () => {
  for (const [city, { files, south, roads, talk }] of Object.entries(CITIES)) {
    // A draft city has no voice pack of its own yet, and the rare passengers come only with their recorded voices (src/game/rare.js): they have no places there.
    if (talk?.draft) {
      for (const id of NAMES) assert.equal(GUESTS[id].goes[city], undefined, `${city}, ${id}: a draft city has no rare passenger destinations without recordings`);
      continue;
    }
    const of = ['map', ...(south ? ['south'] : [])].map((m) => `public/${files}${m}/places.json`).filter(existsSync);
    const known = new Set([...of.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).famous || []), ...roads.doors, ...roads.places, ...roads.southern].filter((p) => !roads.sights.includes(p[1])).map((p) => p[0]));
    for (const id of NAMES) assert.ok(GUESTS[id].goes[city]?.length > 2 && GUESTS[id].goes[city].every((to) => known.has(to)), `${city}, ${id}: ${GUESTS[id].goes[city]?.filter((to) => !known.has(to))}`);
  }
});
test('what stands on a button fits on it, and what they say is short enough for a cab', () => {
  for (const id of NAMES) for (const l of lines(id)) assert.ok(l.length < 100, l);
  for (const { road, pays } of Object.values(GUESTS)) for (const l of [...road, pays].filter((q) => q?.ask)) assert.ok(l.answers.length === 2 && l.answers.every(([mine]) => mine.length < 26));
});
