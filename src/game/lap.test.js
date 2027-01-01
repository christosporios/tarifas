// A small dog or a cat in somebody's arms: who has one, what it makes of the ride, what a calm one is worth, and what the passenger knows of it.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = String(v); }, removeItem(k) { delete this.kept[k]; } };
const { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { Tape } = await import('./tape.js'), { Answers } = await import('./answers.js'), { Refusal } = await import('./refuse.js'), { Rare, OFTEN: RARE } = await import('./rare.js'), { Pair, OFTEN: PAIRS } = await import('./pair.js');
const { Lap, NAMES, OFTEN } = await import('./lap.js'), { Last, revive } = await import('./last.js'), { MOTO } = await import('./flow.js'), { look } = await import('../actors/people.js');
const none = () => {}, TUESDAY = Date.UTC(2026, 11, 29, 9);

function page({ done = 9 } = {}) {
  localStorage.kept = {};
  const heard = [], car = { x: 0, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0, accel: 0 }, f = Object.create(Fares.prototype), edge = { i: 0, len: 400, a: 0, b: 0, cls: 2, hw: 3 }, purrs = { on: false, kept: true };
  const row = (to, x, z) => [to, to, x * 10, z * 10, 0, x * 10, z * 10];
  const nav = { places: { famous: [row('στη Βουλή', 1500, 0), row('στο Θησείο', 1500, 300)], landmarks: [] }, edges: [edge], shut: { off: () => false }, nearest: (x, z) => ({ e: edge, s: 50, x, z, d: 0 }), under: () => null, offRoad: () => false, at: (e, s) => [s - 50, 0, 1, 0] };
  const people = { setRider: none, send: none, path: () => [0, 400, 1, 3], walkers: [], actors: [], enter: none };
  Object.assign(f, {
    t: 100, state: 'free', stopFor: 0, freeAt: 90, hush: -9, queue: [], heard: [], stars: [], money: 10, done, good: 0, shift: 1, empty: 0, unseen: 0, signFor: 0, outside: 0, lately: [1], asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false, red: () => false, expect: async () => {},
    ways: { plan: () => null }, detour: { update: none }, tape: new Tape(), save: none, guide: none, startTalk: none, addHailer: none, strikes: none,
    g: {
      car, nav, people, touch: false, first: { next: () => '', line: () => '' }, map: { ride: none }, clock: { hour: 12, now: TUESDAY }, weather: { rain: 0 }, cabin: { drawMeter: none }, traffic: { cars: [] },
      sound: { cash: none, meter: none, door: none, hushNow: none, preload: none, left: 0, recorded: () => true, pet: (...what) => (what.length ? heard.push(what) : (purrs.kept = true)), purr: (on) => (purrs.on = on), petless: () => (purrs.kept = false), say: () => 1 },
      hud: { prompt: none, toast: none, receipt: (r) => r && (f.paper = r), job: none, stats: none, choices: none, runs: none, subtitle: none, promise: none, thirst: none }, record: { note: none, board: none, end: none },
    },
  });
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: {}, tales: [], state: 'idle', mic: { open: none }, leave: none, stop: none, update: none, window: none, weigh: () => null, streets: async () => {}, tells: none });
  Object.defineProperties(f.talk, { on: { value: false }, busy: { value: false } });
  f.answers = new Answers(f), f.refusal = new Refusal(f), f.rare = new Rare(f), f.pair = new Pair(f), f.lap = new Lap(f), f.host = { board: none, greets: () => false };
  f.workshop = { board: none, update: none, waits: none, arrive: none, end: none }, f.smell = f.sugar = { board: none, update: none }, f.treat = f.admire = { update: none }, f.pita = f.pos = { board: none, update: none, pays: none, end: none };
  const r = { f, car, heard, purrs, people, what: () => heard.map(([k]) => k) };
  /** So many seconds with the one who holds it, at that speed. */
  r.go = (secs, v = 8, accel = 0) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (car.accel = accel), (f.t += 0.05), (f.hush = -9), (f.queue.length = 0), f.lap.ride(f.ride, 0.05), f.lap.update(0.05), (car.hits = []); };
  r.with = (kind, more = {}) => {
    const p = { x: 0, z: 0, h: 0, look: look(), voice: 'anna', woman: true, tourist: false, ...more };
    f.lap.always = kind, f.lap.gives(p), (f.lap.always = null);
    f.board((f.p = p), { dest: { x: 900, z: 0, px: 900, pz: 0, radius: 34, el: 'στο Σύνταγμα', en: 'Syntagma', ask: ['Στο Σύνταγμα.', 'To Syntagma.'] } });
    return r;
  };
  return r;
}
const CLEAN = { look: look(), voice: 'anna' };

test('one in forty of all has one, dogs as often as cats, and everybody else comes as often as before', () => {
  const { f } = page(), N = 400000, c = { pet: 0, dog: 0, cat: 0, guest: 0, pair: 0, bag: 0 };
  for (let i = 0; i < N; i++) {
    // as they come about to a driver who still has rare ones to meet: rare, two together, or with luggage, before this is asked at all
    const u = Math.random(), p = { ...CLEAN, look: {}, ...(u < RARE ? { guest: 'efterpi' } : u < RARE + (1 - RARE) * PAIRS ? { pair: 'mama', mate: {} } : Math.random() < 1 / 14 ? { bag: {} } : {}) }, was = JSON.stringify(p);
    f.lap.gives(p);
    for (const k of ['guest', 'pair', 'bag']) if (p[k]) c[k]++, assert.equal(p.pet, null);
    if (p.pet) c.pet++, c[p.pet.kind]++;
    const { pet, ...rest } = p;
    if (!pet) assert.equal(JSON.stringify(rest), was, 'nothing about them is another for having been asked');
  }
  const share = (k) => c[k] / N;
  assert.ok(share('pet') > 1 / 46 && share('pet') < 1 / 36, `one in ${1 / share('pet')}`);
  assert.ok(Math.abs(c.dog - c.cat) < 0.06 * c.pet, JSON.stringify(c));
  assert.ok(Math.abs(share('guest') - RARE) < 0.003 && Math.abs(share('pair') - (1 - RARE) * PAIRS) < 0.002);
});
test('the draw takes its own luck and only after all others: who stands there is the same with it and without', () => {
  const real = Math.random;
  const crowd = (lap) => {
    const { f } = page(), out = [];
    for (let i = 0; i < 3000; i++) {
      let s = i * 7919 + 1;
      Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
      const p = { look: {}, ...(f.rare.next({ x: 900, z: 0 }) ?? f.pair.next()) };
      f.hail = [p];
      if (lap) f.lap.update(0);
      out.push([p.guest, p.pair, p.voice, p.tourist]);
    }
    return JSON.stringify(out);
  };
  try { assert.equal(crowd(true), crowd(false)); } finally { Math.random = real; }
});
test('not for a beginner\'s first ride, for two, for a rare one, with a dog or luggage, nor for a child; asked once for each who waits, at a rank too', () => {
  const { f } = page();
  for (const no of [{ guest: 'efterpi' }, { pair: 'mama' }, { mate: {} }, { dog: {} }, { bag: {} }, { look: { young: 0.5 } }]) assert.equal(f.lap.next({ ...CLEAN, ...no }, 0), null, JSON.stringify(no));
  assert.ok(f.lap.next(CLEAN, 0));
  assert.equal(page({ done: 0 }).f.lap.next(CLEAN, 0), null);
  const at = { look: {}, x: 50, z: 0 }, queue = { look: {}, x: 60, z: 0 }, asked = [];
  f.g.street = { piatsa: { folk: new Map([[1, queue]]) } }, f.hail = [at], f.lap.next = (p) => (asked.push(p), null);
  f.lap.update(0.05), f.lap.update(0.05);
  assert.deepEqual([asked.length, at.pet, queue.pet], [2, null, null]);
});
test('the cat meows once, falls asleep and purrs; a hard brake wakes her, and she stares and stays awake to the end', () => {
  const r = page().with('cat'), { pet } = r.f.ride.p;
  r.go(18);
  assert.deepEqual([pet.asleep, pet.stares, r.purrs.on, r.what()], [true, null, true, ['meow']]);
  r.go(0.3, 8, -8), r.go(0.1);
  assert.deepEqual([pet.asleep, !!pet.stares, r.purrs.on, r.what().at(-1), pet.brakes], [false, true, false, 'wail', 1]);
  r.go(120);
  assert.deepEqual([pet.asleep, !!pet.stares, r.purrs.on, r.heard.length], [false, true, false, 2]);
  r.car.hits = [{ v: 5 }], r.go(0.1);
  assert.deepEqual([r.what().at(-1), pet.frights], ['hiss', 2]);
});
test('the dog yaps now and then and at a motorbike that goes past, not over anybody\'s words, and trembles when the cab goes fast', () => {
  const r = page().with('dog'), { pet } = r.f.ride.p;
  r.go(30);
  assert.deepEqual([r.heard.length, pet.trembles], [0, 0]);
  r.f.g.traffic.cars = [{ kind: MOTO, x: 3, z: 2, v: 16 }], r.go(1);
  assert.deepEqual(r.what(), ['yaps']);
  r.f.g.traffic.cars = [], r.go(200);
  assert.ok(r.heard.length > 2 && r.heard.length < 8, `${r.heard.length}`);
  r.go(4, 24);
  assert.ok(pet.trembles > 0.9);
  const n = r.heard.length;
  for (let i = 0; i < 4000; i++) (r.f.hush = 1), (r.car.v = 8), r.f.lap.ride(r.f.ride, 0.05);
  assert.equal(r.heard.length, n);
});
test('a smooth ride gives a fifth more tip, each hard brake takes a quarter of that, a crash all of it, and without a pet nothing changes', () => {
  const r = page().with('cat'), { f } = r, { ride } = f, { pet } = ride.p, tip = () => Math.round(f.lap.tip(ride) * 100) / 100;
  assert.equal(tip(), 1.2);
  const real = Math.random;
  const paid = (p) => { const q = page().with('cat'); q.f.ride.p.pet = p, Object.assign(q.f.ride, { most: 40, best: 3, km: 3, dist: 3, expect: 400, t: 200, held: 0, mood: 0 }); Math.random = () => 0.5; try { q.f.arrive(20); } finally { Math.random = real; } return q.f.paper.tip; };
  const calm = paid({ ...pet }), plain = paid(null);
  assert.ok(plain > 1 && Math.abs(calm / plain - 1.2) < 0.03, `${calm} ${plain}`);
  for (const is of [1.15, 1.1, 1.05, 1, 1]) { r.go(0.2, 8, -8), r.go(5); assert.equal(tip(), is); }
  pet.brakes = 0, ride.hits = 1;
  assert.equal(tip(), 1);
});
test('whoever plays the passenger knows what they hold, its name and how it is, in every state; and a ride that goes on later still has it', () => {
  for (const kind of ['dog', 'cat']) {
    const r = page().with(kind), { f } = r, { pet } = f.ride.p, says = () => f.talk.ride(f.ride);
    assert.ok(NAMES[kind].some(([n]) => n === pet.name) && says().includes(pet.name) && says().includes(kind) && says().length < 700, says());
    const states = new Set([says()]);
    r.go(20, kind === 'dog' ? 25 : 8), states.add(says());
    r.go(0.2, 8, -8), states.add(says());
    f.ride.hits = 1, states.add(says());
    assert.equal(states.size, 4);
    const kept = JSON.parse(JSON.stringify(Last.prototype.ride(f.ride))), later = page();
    later.f.board(...revive(kept, later.f.g.nav)), later.go(30);
    assert.deepEqual([later.f.ride.p.pet.name, later.f.ride.p.look.pet, later.f.ride.p.pet.asleep], [pet.name, true, false], 'and is as cross as before');
  }
  const bare = page().with('cat');
  bare.f.ride.p.pet = null;
  assert.equal(bare.f.lap.scene(bare.f.ride), '');
});
test('their sounds are fetched with the first and let go after the last', () => {
  const r = page().with('cat');
  r.go(16), assert.ok(r.purrs.on);
  r.f.goodbye(r.f.ride), r.f.p = null;
  for (let i = 0; i < 20; i++) r.f.lap.update(0.05);
  assert.deepEqual([r.purrs.on, r.purrs.kept], [false, true]);
  for (let i = 0; i < 500; i++) r.f.lap.update(0.05);
  assert.equal(r.purrs.kept, false);
});
