// A passenger who brings a dog: what they ask at the door, what becomes of a yes and of a no, and where the dog is meanwhile.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = String(v); }, removeItem(k) { delete this.kept[k]; } };
const { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { Tape } = await import('./tape.js'), { Answers } = await import('./answers.js'), { Refusal } = await import('./refuse.js'), { Rare } = await import('./rare.js'), { Pair } = await import('./pair.js');
const { Brought, takes } = await import('./brought.js'), { room } = await import('./space.js'), { GUESTS } = await import('./guests.js'), { Last, revive } = await import('./last.js'), THREE = await import('three');
const WHO = 'efterpi', G = GUESTS[WHO], { extra, ask, again, answers: [[YES, IN], [NO, BYE]] } = G.brings;

/** She stands on the pavement with it, and the cab stops a little way off. */
function kerb() {
  localStorage.kept = {};
  const said = [], notes = [], jobs = [], barks = [], none = () => {}, f = Object.create(Fares.prototype), car = { x: 0, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0, accel: 0 };
  const famous = [['στο Θησείο', 'Thissio', 15000, 3000, 0, 15000, 3000]], edge = { i: 0, len: 400, a: 0, b: 0, cls: 2, hw: 3 };
  const nav = { places: { famous }, edges: [edge], shut: { off: () => false }, nearest: (x, z) => ({ e: edge, s: 50, x, z, d: 0 }), under: () => null, offRoad: () => false, at: (e, s) => [s - 50, 0, 1, 0] };
  const people = { setRider: none, send: none, path: () => [0, 400, 1, 3], side: () => [900, 900, 1, 0], walkers: [], actors: [], enter: (p) => (p.mode = 'walk') };
  Object.assign(f, {
    t: 100, state: 'free', stopFor: 0, freeAt: 90, hush: 0, queue: [], heard: [], stars: [], money: 10, done: 9, good: 0, shift: 1, empty: 0, unseen: 0, signFor: 0, outside: 0, lately: [], asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false, red: () => false, expect: async () => {},
    ways: { plan: () => null }, detour: { update: none }, tape: new Tape(), save: none, guide: none, startTalk: none, addHailer: none, strikes: none,
    g: {
      car, nav, people, touch: false, first: { next: () => '', line: () => '' }, map: { ride: none }, clock: { hour: 12, now: 0 }, weather: { rain: 0 }, cabin: { drawMeter: none },
      sound: { cash: none, meter: none, door: () => said.push('door'), hushNow: none, preload: none, left: 0, recorded: () => true, dog: (...what) => what.length && barks.push(what), say(text) { said.push(text); return 2; } },
      hud: { prompt: none, toast: none, receipt: (r) => r && (f.paper = r), job: (...a) => jobs.push(a), stats: none, choices: none, runs: none, subtitle: none, promise: none, thirst: none },
      record: { note: (n, m) => notes.push([n, m]), board: none, end: none },
    },
  });
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: {}, tales: [], state: 'idle', mic: { open: none }, leave: none, stop: none, update: none, window: none, weigh: () => null, streets: async () => {}, tells: none });
  f.answers = new Answers(f), f.refusal = new Refusal(f), f.rare = new Rare(f), f.pair = new Pair(f), f.brought = new Brought(f), f.host = { board() {}, greets: () => false };
  f.workshop = { board() {}, update() {}, waits() {}, arrive() {}, end() {} }, f.smell = f.sugar = { board() {}, update() {} }, f.treat = f.admire = { update() {} }, f.pos = { pays() {}, end() {} }, f.pita = { end() {} };
  const p = { x: 6, z: 5, h: -Math.PI / 2, wave: 0, phase: 0, stride: 0, hail: true, ...f.rare.stands(WHO) };
  f.hail.push(p), people.actors.push(p);
  const go = (secs, v = 0) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (car.x += v / 20), (car.travel += v / 20), f.update(0.05), (car.hits = []); };
  const until = (is) => { for (let i = 0; i < 1200 && !is(); i++) go(0.05); assert.ok(is(), said.join(' | ')); };
  return { f, car, p, people, said, notes, jobs, barks, go, until, asks: () => until(() => f.answers.now), count: (line) => said.filter((l) => l === line).length };
}
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('it waits beside her, goes along to the cab, and she asks there before anybody gets in', () => {
  const r = kerb();
  r.go(0.1);
  assert.ok(r.p.dog.on && off(r.p, r.p.dog) < 0.7);
  r.asks();
  assert.deepEqual([r.f.state, r.f.ride ?? null, r.count(ask), r.f.answers.now.says, r.barks.length], ['boarding', null, 1, [YES, NO], 1]);
  r.go(1);
  assert.ok(off(r.p, { x: 2.6, z: 1.75 }) < 0.4 && off(r.p, r.p.dog) < 1.4 && r.f.brought.shows, 'where the driver sees both');
  const seen = ({ x, z }) => Math.atan2(z + 0.37, x + 0.24); // from EYE in src/cab/cabin.js
  assert.ok(seen(r.p.dog) - seen(r.p) > 0.08, 'and neither stands before the other');
  r.go(5);
  assert.deepEqual([r.f.state, r.count(ask)], ['boarding', 1], 'and she waits for the answer');
});
test('a yes, by key or in words: the dog gets in first, and the twenty euros stand on the note and are paid with the fare', () => {
  for (const says of [(r) => r.f.answers.give(0, 'key'), (r) => r.f.answers.hears('Ναι, αμέ!'), (r) => r.f.answers.hears('Δεν με πειράζει καθόλου.')]) {
    const r = kerb();
    r.asks(), says(r);
    r.until(() => r.p.dog.in);
    assert.ok(!r.f.ride && off(r.p, { x: -0.75, z: 1.35 }) > 0.6, 'she has made room for it');
    r.until(() => r.f.ride);
    assert.deepEqual([r.f.ride.extra, r.jobs[0][3], r.count(IN), r.f.rare.met, r.notes.find(([n]) => n === 'brings')[1]], [extra, extra, 1, [WHO], { who: WHO, comes: true }]);
    assert.ok(!r.people.actors.includes(r.p));
    const { dest } = r.f.ride;
    r.go(3), (r.car.x = dest.x), (r.car.z = dest.z), r.go(0.2, 1), r.until(() => !r.f.ride);
    assert.deepEqual([r.f.paper.extra, r.f.paper.promised], [extra, G.brings.for]);
    assert.ok(r.f.money > 10 + extra + 2);
    r.go(2);
    assert.ok(r.p.dog.on && !r.p.dog.in && off(r.p, r.p.dog) < 2, 'and it gets out after her');
  }
});
test('a no, in words, by key or by silence, costs nothing: they walk on, and do not come back today', () => {
  for (const says of [(r) => r.f.answers.give(1, 'button'), (r) => r.f.answers.hears('Όχι, συγγνώμη.'), (r) => r.f.answers.hears('Χωρίς τον σκύλο.'), (r) => r.go(30)]) {
    const r = kerb();
    r.asks(), says(r), r.go(0.1);
    assert.deepEqual([r.f.state, r.f.ride ?? null, r.f.money, r.f.stars, r.f.rare.met, r.count(BYE), r.f.hail], ['free', null, 10, [], [], 1, []]);
    assert.ok(r.people.walkers.includes(r.p) && r.p.dog.on);
    for (let i = 0; i < 400; i++) assert.notEqual(r.f.rare.next({ x: 0, z: 300 }, i / 4000)?.guest, WHO);
    r.go(20);
    assert.deepEqual([r.f.state, r.count(ask)], ['free', 1]);
  }
});
test('it walks on the side where the pavement is', () => {
  const r = kerb();
  r.car.x = 200, r.p.h = 0, r.f.g.nav.offRoad = (x, z) => z > 4.8, r.go(2); // her left is the road
  assert.ok(r.p.dog.z > 5.3);
  r.f.g.nav.offRoad = () => true, r.go(1);
  assert.ok(r.p.dog.z > 5.3, 'and where both are, it stays where it is');
});
test('beside a parked car she asks before the bonnet, steps back to where there is room, and the dog goes round the car to the door', () => {
  const r = kerb(), city = { barred: () => false, around: () => [{ solid: [], d: { spots: [], solid: [1.5, 2.55, 0] } }] };
  r.f.g.city = city, r.p.x = 6;
  const near = (q) => room(city, q.x, q.z);
  r.asks(), r.go(2);
  assert.ok(near(r.p) > 0.27 && near(r.p.dog) > 0.3, `${near(r.p)} ${near(r.p.dog)}`);
  r.f.answers.give(0, 'key');
  for (let i = 0; i < 400 && !r.p.dog.in; i++) r.go(0.05), assert.ok(near(r.p.dog) > -0.1, `${r.p.dog.x} ${r.p.dog.z}`);
  r.until(() => r.f.ride);
});
test('it whines when the cab brakes hard or hits something, and shakes itself once after it has got in', () => {
  const r = kerb(), what = () => r.barks.map(([k]) => k);
  r.asks(), r.f.answers.give(0, 'key'), r.until(() => r.f.ride);
  r.f.brought.next = r.f.brought.pant = 1e9, r.f.hush = -9, r.f.queue.length = 0, r.f.asking = null, r.barks.length = 0;
  r.car.accel = -8, r.go(1), r.car.accel = 0;
  assert.deepEqual(what().filter((k) => k !== 'shake'), ['whine']);
  for (let i = 0; i < 40; i++) r.f.hush = -9, r.f.queue.length = 0, r.f.asking = null, r.go(0.5);
  assert.equal(what().filter((k) => k === 'shake').length, 1);
});
test('what is no answer she asks once more', () => {
  const r = kerb();
  r.asks();
  assert.equal(r.f.answers.hears('Τι ράτσα είναι;'), false);
  r.f.answers.now.again();
  assert.deepEqual([r.said.at(-1), r.f.state], [again, 'boarding']);
});
test('who drives off while she asks leaves both on the pavement, and can come back', () => {
  const r = kerb();
  r.asks(), r.go(3, 9);
  assert.deepEqual([r.f.answers.now, r.f.hail.includes(r.p), r.p.dog.on, r.f.state], [undefined, true, true, 'free']);
  r.car.x = r.p.x - 3, r.car.z = 0, r.asks();
  assert.equal(r.count(ask), 2);
});
test('a dog that is in already is out again when the cab drives off without her', () => {
  const r = kerb();
  r.asks(), r.f.answers.give(0, 'key'), r.until(() => r.p.dog.in), r.go(1, 9);
  assert.ok(!r.f.ride && r.p.dog.on && !r.p.dog.in && off(r.p, r.p.dog) < 0.8);
  r.car.x = r.p.x - 3, r.car.z = 0, r.until(() => r.f.ride);
  assert.deepEqual([r.count(ask), r.f.ride.extra], [1, extra], 'she need not ask again');
});
test('it answers the horn, but not each time, and is there again after the page was opened anew', () => {
  const r = kerb();
  r.asks(), r.f.answers.give(0, 'key'), r.until(() => r.f.ride);
  const before = r.barks.length;
  r.f.brought.next = 1e9, (r.f.g.sound.h = {}), r.go(3, 5), (r.f.g.sound.h = null);
  assert.equal(r.barks.length, before + 1);
  Object.assign(r.p, { look: { ...r.p.look, ...Object.fromEntries(['top', 'legs', 'hair', 'skin'].map((k) => [k, new THREE.Color(1, 1, 1)])) } });
  const kept = JSON.parse(JSON.stringify(Last.prototype.ride(r.f.ride))), next = kerb();
  next.f.board(...revive(kept, next.f.g.nav));
  assert.ok(next.f.ride.p.dog.in && !next.said.includes(ask));
  assert.deepEqual([next.f.ride.extra, next.jobs[0][3]], [extra, extra]);
});
test('how people say yes and no to a dog', () => {
  const says = [YES, NO];
  for (const t of ['Ναι', 'Ας έρθει', 'Ας έρθει, +20 €', 'Βεβαίως, περάστε', 'Ελάτε, ελάτε', 'Δεν με πειράζει', 'Δεν πειράζει, ελάτε', 'Δεν έχω πρόβλημα', 'Κανένα πρόβλημα', 'Χωράει κι αυτός', 'Εννοείται', 'Μετά χαράς', 'Τον παίρνω']) assert.equal(takes(t, says), true, t);
  for (const t of ['Όχι', 'Δεν παίρνω σκύλο', 'Δεν τον παίρνω', 'Όχι, συγγνώμη', 'Μόνο εσείς', 'Έχω αλλεργία', 'Λερώνουν', 'Δεν γίνεται', 'Χωρίς τον Μπάμπη']) assert.equal(takes(t, says), false, t);
  for (const t of ['Τι ράτσα είναι;', 'Δαγκώνει;', 'Ωραία μέρα σήμερα έξω στην πόλη μας με τόσο ήλιο']) assert.equal(takes(t, says), undefined, t);
});
