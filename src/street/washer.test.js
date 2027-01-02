// He who washes windscreens at a red light, without a picture: when he comes, that no answer stops him, and what is left on the glass of whoever drives off.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const nothing = () => null, kept = {};
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { bottle, flatcap, mop, Washer } = await import('./washer.js'), { Seller } = await import('./seller.js'), { bought } = await import('../game/bought.js'), { Fares } = await import('../game/fares.js'), { Answers } = await import('../game/answers.js');
const { ANSWERS, ASKS, DONE, hand, SAY } = await import('../game/washer.js'), { Soap } = await import('../cab/soap.js'), { WIPE } = await import('../cab/glass.js');

/** The glass of a cab without the picture: only the map of the foam. */
function glass() {
  const soap = new Soap({ screenAt: (x, y) => new THREE.Vector3(1 - y, y, x) }, null), W = 137, H = 81;
  Object.assign(soap, { made: true, map: {}, bytes: new Uint8Array(W * H), sheet: {}, tool: {}, reach: soap.reached(), hold() {} });
  Object.defineProperty(soap, 'ready', { value: true, configurable: true });
  return Object.assign(soap, { at: (x, y) => soap.foam[Math.round(y * 100) * W + Math.round(x * 100)] });
}
/** An empty street with a cab in its right lane, at a light that stays red for so many seconds. */
function street({ money = 20, red = 60, v = 2, ...fares } = {}) {
  bought.clear();
  const car = { x: 100, z: 50, h: 0.7, v: 0, len: 4.6, pos: new THREE.Vector3(100, 0, 50), quat: new THREE.Quaternion() }, notes = [], heard = [], seen = [], put = new Set(), soap = glass();
  const right = (x, z) => (z - car.z) * Math.cos(car.h) - (x - car.x) * Math.sin(car.h), f = Object.create(Fares.prototype);
  const g = {
    car, clock: { now: 1e12, hour: 12 }, weather: { rain: 0 }, map: {}, cabin: { soap }, city: { H: () => 0 }, traffic: { cars: [] }, others: { solid: [] }, people: { actors: [], walkers: [] },
    nav: { shut: { on: [] }, nearest: nothing, offRoad: (x, z) => right(x, z) > v || right(x, z) < -5 }, record: { note: (...n) => n[0] !== 'reply' && notes.push(n) },
    hud: { choices: (l) => seen.push(l), runs() {}, subtitle: (line) => heard.push(line), toast() {}, stats() {} }, sound: { say() {}, preload() {}, wipe() {} }, fares: f,
  };
  let left = red;
  Object.assign(f, { g, money, done: 3, state: 'free', hush: -5, queue: [], hail: [], talk: {}, stars: [], red: (secs = 0) => left > secs, stuck: () => true, ride: null, answers: new Answers(f), ...fares });
  Object.defineProperty(f, 'turning', { value: false, configurable: true });
  const st = { t: 1e3, g, things: { put: (name) => { const t = { name }; return put.add(t), t; }, set() {}, drop: (t) => put.delete(t) }, places: { clear: () => true }, folk: { hold: { who: new Set() } }, sounds: { once() {} } }, washer = (st.washer = new Washer(st));
  const wipers = { on: false, swing: 0 };
  const go = (secs, v = 0) => {
    for (let i = 0; i < secs * 20; i++) {
      (car.v = v), (g.clock.now += 50), (st.t += 0.05), (left -= 0.05), (f.hush -= 0.05), f.answers.update(0.05), washer.update(0.05, true);
      wipers.on = soap.update(0.05, wipers.on ? (wipers.swing = (1 - Math.cos(st.t * 5)) / 2 * WIPE.sweep) : 0, v, true);
    }
  };
  const until = (step, secs = 30) => { for (let i = 0; i < secs * 20 && washer.step !== step; i++) go(0.05); return washer.step === step; };
  washer.shift = 500;
  return { st, g, f, car, washer, soap, notes, heard, seen, put, go, until, wipers };
}

test('the glass is full of foam before he asks, and a yes costs a euro', () => {
  const s = street();
  assert.ok(s.until('wash'));
  const [him] = s.washer.who, c = Math.cos(s.car.h), n = Math.sin(s.car.h), u = (him.x - s.car.x) * c + (him.z - s.car.z) * n;
  assert.ok(u > 2.75, `${u.toFixed(2)} ahead: nearer than that and he would be pushed aside`);
  s.go(ASKS - 0.2);
  assert.ok(s.soap.left > 0.5, `${s.soap.left} of the glass`);
  assert.deepEqual([s.heard, s.seen], [[], []], 'and nobody has asked for anything');
  s.go(0.4);
  assert.deepEqual([s.heard, s.seen.at(-1), s.washer.step], [SAY.ask, ANSWERS, 'wash']);
  assert.ok(s.f.answers.give(0, 'key'));
  assert.equal(s.f.money, 19);
  assert.ok(s.until('bye'));
  assert.ok(s.soap.left < 0.05);
  assert.deepEqual([s.heard.at(-1), s.notes], [SAY.yes[0], [['washer', { yes: true }]]]);
  s.go(60);
  assert.deepEqual([s.washer.who, s.washer.step, s.put.size, s.g.people.actors, s.st.folk.hold.who.size, s.soap.left], [[], null, 0, [], 0, 0], 'and he is gone with everything he carried');
});
test('a no, or no answer, costs nothing and does not stop him', () => {
  const no = street();
  no.until('wash'), no.go(ASKS + 0.1), no.f.answers.give(1, 'key');
  assert.ok(SAY.no.includes(no.heard.at(-1)));
  assert.equal(no.washer.step, 'wash');
  no.go(DONE - ASKS + 1), assert.equal(no.washer.step, 'bye', 'he does not stand about when he is done');
  assert.ok(no.soap.left < 0.05, 'the glass is as clean as after a yes');
  assert.deepEqual([no.f.money, no.heard.at(-1), no.notes, bought.nos], [20, SAY.after[0], [['washer', { yes: false }]], { glass: 1 }]);
  const late = street();
  late.until('bye', 40);
  assert.deepEqual([late.f.money, late.heard.at(-1), late.notes], [20, SAY.late[0], [['washer', { yes: false, late: true }]]]);
});
test('whoever drives off in the middle has the wipers, and foam where they do not reach', () => {
  const s = street();
  s.until('wash'), s.go(2.2);
  const before = s.soap.left;
  s.go(0.1, 3);
  assert.deepEqual([s.heard, s.notes, s.washer.step, s.f.money], [SAY.left, [['washer', { left: true }]], 'go', 20]);
  s.go(0.1, 3), assert.ok(s.wipers.on);
  s.go(3, 3);
  assert.ok(s.soap.at(0.3, 0.35) < 0.05, 'the driver sees again');
  assert.ok(s.soap.left > 0.02 && s.soap.left < before / 2, `${s.soap.left} of ${before}`);
  s.go(20, 8);
  assert.deepEqual([s.soap.left, s.wipers.on], [0, false], 'and later the rest is gone');
});
test('the light may turn green while he is at it: then he says so', () => {
  const s = street({ red: 13 });
  assert.ok(s.until('bye', 40));
  assert.equal(s.heard.at(-1), SAY.green[0]);
});
test('foam that the graphics card has not made yet: he waits for it, and it is begun at the first red light', () => {
  const slow = (s, ready) => Object.defineProperty(s.soap, 'ready', { get: () => (s.wanted ??= s.st.t, ready(s)) });
  const s = street();
  slow(s, () => s.st.t - s.wanted > 9);
  s.go(1), assert.ok(s.wanted && !s.washer.who.length, 'before he sets out');
  s.go(7), assert.deepEqual([s.washer.step, s.washer.who[0].way.length, s.notes], ['come', 0, []], 'he stands before the cab');
  assert.ok(s.until('wash', 4));
  // never, or not as long as the light is red
  for (const [set, ready] of [[{}, () => false], [{ red: 12 }, (q) => q.st.t - q.wanted > 13]]) {
    const n = street(set);
    slow(n, ready), assert.ok(n.until('go', 20));
    assert.deepEqual([n.notes.map(([, { missed }]) => missed), n.soap.left, n.f.money, bought.since('washer', n.g.clock.now)], [['foam'], 0, 20, Infinity]);
  }
});
test('only a wash counts as a visit: whoever drives off while he walks up may see him again soon', () => {
  const s = street({ red: 1e4 });
  s.until('come'), s.go(0.5), s.go(0.1, 3);
  assert.deepEqual([s.washer.step, s.notes[0][1].missed, s.heard], ['go', 'drove', []]);
  assert.ok(s.until('wash', 180), 'after the two minutes that are between any two visits');
  s.until('go', 40), assert.ok(!s.until('come', 300));
});
test('he comes only at a light that is red for long enough, to somebody with a euro, in dry weather and by day', () => {
  for (const s of [street({ money: 0 }), street({ red: 5 }), street({ done: 0 }), street({ state: 'boarding' })]) s.go(30), assert.equal(s.washer.who.length, 0);
  for (const change of [(g) => (g.weather.rain = 0.4), (g) => (g.clock.hour = 3)]) { const s = street(); change(s.g), s.go(20), assert.equal(s.washer.who.length, 0); }
});
test('he does not wait until the passenger is silent, but he asks when they are', () => {
  const far = { x: 100, z: 250, px: 100, pz: 250 }, s = street({ state: 'ride', ride: { t: 12, dest: far, p: {} } });
  s.g.hud.busy = true; // a hint in the corner
  Object.defineProperty(s.f, 'turning', { value: true }); // a turn is near, as at most lights
  const talks = (secs) => { for (let i = 0; i < secs * 20; i++) (s.f.hush = 2), s.go(0.05); };
  talks(8);
  assert.equal(s.washer.step, 'wash');
  talks(DONE - 3 - s.washer.t + 1.5);
  assert.deepEqual([s.heard, s.seen], [[], []], 'not into their words');
  s.go(1.6);
  assert.deepEqual([s.heard, s.seen.at(-1)], [SAY.ask, ANSWERS]);
  assert.ok(s.f.answers.give(0, 'key'));
  assert.ok(s.until('bye'));
  assert.deepEqual([s.f.money, s.notes], [19, [['washer', { yes: true }]]]);
  // and if they never stop he asks when he is done
  const long = street();
  for (let i = 0; i < 400 && !long.heard.length; i++) (long.f.hush = 2), long.go(0.05);
  assert.deepEqual([long.heard, long.washer.t >= DONE, long.washer.step], [SAY.ask, true, 'wash']);
  assert.ok(long.until('bye'));
});
test('he stays away from a driver who has a question to answer, who has just set out, or who is there', () => {
  const ride = (t, z) => ({ state: 'ride', ride: { t, dest: { x: 100, z, px: 100, pz: z }, p: {} } });
  for (const s of [street(ride(3, 400)), street(ride(60, 110)), street({ asking: {} }), street({ hail: [{ x: 110, z: 60 }] })]) s.go(2.5), assert.equal(s.washer.who.length, 0);
  for (const now of [ride(9, 400), ride(60, 160), { hail: [{ x: 140, z: 60 }] }]) { const s = street(now); s.go(2.5), assert.equal(s.washer.who.length, 1); }
});
test('he and the others who come to the window take turns', () => {
  const s = street({ red: 1e4 });
  s.st.seller = new Seller(s.st), (s.st.seller.shift = 500);
  s.until('go', 40), s.go(30);
  assert.equal(s.washer.step, null);
  const both = (secs) => { for (let i = 0; i < secs * 20; i++) s.go(0.05), s.st.seller.update(0.05, true); };
  both(60), assert.equal(s.st.seller.step, null, 'nobody comes so soon after him');
  both(80), assert.equal(s.washer.step, null);
  assert.equal(s.notes.at(-1)[0], 'seller');
});
test('he washes from one side to the other, and the first strip that is clear again is the one before the driver', () => {
  let was = hand(0);
  for (let t = 0; t < DONE + 1; t += 0.02) {
    const h = hand(t);
    assert.ok(h.x > 0 && h.x < 1.36 && h.y >= 0 && h.y <= 0.8 && Math.hypot(h.x - was.x, h.y - was.y) < 0.12, `${t.toFixed(2)}: ${h.x}, ${h.y}`);
    was = h;
  }
  const s = glass();
  for (let t = 0; t < ASKS; t += 0.02) { const { x, y, does } = hand(t); if (/soap|wipe/.test(does)) s.stroke(x, y, does); }
  assert.ok(s.at(0.22, 0.4) < 0.05 && s.at(0.7, 0.4) > 0.5 && s.at(1.1, 0.4) > 0.5);
});
test('what he carries costs little to draw', () => {
  for (const [name, g] of Object.entries({ bottle: bottle(), mop: mop(), cap: flatcap() })) assert.ok(g.index.count / 3 < 700, `${name}: ${g.index.count / 3} triangles`);
});
test('he does not walk into the side of a bus that sets off beside the cab while he is on his way', () => {
  let waited = 0;
  for (let starts = 0.2; starts < 5; starts += 0.2) {
    const s = street({ v: 20 }), c = Math.cos(s.car.h), n = Math.sin(s.car.h), bus = { x: s.car.x - 14 * c + 3.3 * n, z: s.car.z - 14 * n - 3.3 * c, h: s.car.h, v: 0, len: 12, hw: 1.27 };
    s.g.traffic.cars = [bus];
    for (let i = 0; i < 100 && !s.washer.who.length; i++) s.go(0.05);
    const [him] = s.washer.who, under = () => { const dx = him.x - bus.x, dz = him.z - bus.z; return Math.abs(dx * c + dz * n) < 6 && Math.abs(dz * c - dx * n) < 1.27; };
    let first = null;
    for (let t = 0; t < 12; t += 0.05) {
      if (t >= starts) {
        first ??= s.washer.comes(him.x, him.z) || Math.abs((him.z - bus.z) * c - (him.x - bus.x) * n) < 1.7; // he was before it already: then it is the bus that waits (flow.js)
        if (first) break;
        bus.v = Math.min(8, bus.v + 0.1), (bus.x += c * bus.v * 0.05), (bus.z += n * bus.v * 0.05);
      }
      s.go(0.05);
      assert.ok(!under(), `the bus sets off after ${starts.toFixed(1)} s and is on top of him ${t.toFixed(1)} s after he has`);
    }
    if (first === false) waited++;
  }
  assert.ok(waited > 3, `${waited} times it set off before he was in front of it`);
});

test('nor does he wash where nobody sells in the street', async () => {
  const { CITY } = await import('#here');
  CITY.pedlars = false;
  try {
    const s = street();
    s.go(30);
    assert.deepEqual([s.washer.may(), s.washer.who, s.notes], [false, [], []]);
  } finally { delete CITY.pedlars; }
});
