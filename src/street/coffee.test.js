// The barista at the window of a cab, without a picture.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null, kept = {};
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, document: { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 9 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : nothing), set: () => true }), style: {} }), body: { classList: { add() {} } }, addEventListener() {} } });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Coffee, coffeeModels } = await import('./coffee.js'), { bought } = await import('../game/bought.js'), { Fares } = await import('../game/fares.js'), { Answers } = await import('../game/answers.js'), { HINT, SAY } = await import('../game/coffee.js');

/** A cab at the kerb, and the door of a café u metres ahead of it in the wall of the pavement on its right, wall metres from its middle, or with side -1 on its left. */
function street({ u = 1, side = 1, wall = 6, level = 0.1, hour = 14, rain = 0, room = () => true, ...fares } = {}) {
  bought.clear();
  const car = { x: 100, z: 50, h: 0.7, v: 0, len: 4.6 }, c = Math.cos(car.h), n = Math.sin(car.h), at = (a, b) => [car.x + c * a - n * b, car.z + n * a + c * b], right = (x, z) => (z - car.z) * c - (x - car.x) * n;
  const notes = [], heard = [], seen = [], toasts = [], put = new Set(), actors = [], f = Object.create(Fares.prototype), piece = { detail: 'on', d: { cafes: Float32Array.from([u + 30, u].flatMap((a) => [...at(a, wall * side), n * side, -c * side])) } }, cup = { level, get empty() { return this.level < 0.12; }, get low() { return this.level < 0.75; }, on: false, fills: [], fill(paid) { (this.level = 1), this.fills.push(paid); } };
  const g = {
    car, clock: { now: 1e12, hour }, weather: { rain }, map: {}, cabin: { drinker: cup }, city: { H: () => 0, around: () => [{ detail: 'far' }, piece] }, traffic: { cars: [] }, others: { solid: [] }, people: { actors, walkers: [] },
    nav: { shut: { on: [] }, nearest: (x, z) => ({ d: Math.abs(right(x, z)), e: { hw: 2, main: true, cls: 3 } }), offRoad: (x, z) => right(x, z) * side > 2 || right(x, z) * side < -5 }, record: { note: (...m) => m[0] !== 'reply' && notes.push(m) },
    hud: { busy: false, choices: (l) => seen.push(l), runs() {}, subtitle: (line, who) => heard.push(`${who}: ${line}`), toast: (t) => toasts.push(t), stats() {} }, sound: { say() {}, preload() {} }, fares: f,
  };
  Object.assign(f, { g, money: 20, done: 3, state: 'free', hush: -5, queue: [], hail: [], talk: {}, stars: [], red: () => false, stuck: () => false, ride: null, answers: new Answers(f), ...fares });
  Object.defineProperty(f, 'turning', { value: false, configurable: true });
  const st = {
    t: 1e3, g, things: { put: (name, x, y, z, h) => { const t = { name, x, y, z, h, id: put.size }; return put.add(t), t; }, set() {}, drop: (t) => put.delete(t) },
    places: { nav: g.nav, clear: room, paved: () => true, y: () => 0, spot() {} }, sounds: { once() {}, keep() {} },
    folk: { hold: { who: new Set() } },
  };
  const her = (st.coffee = new Coffee(st));
  const go = (secs, v = 0) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (car.x += c * v * 0.05), (car.z += n * v * 0.05), (g.clock.now += 50), (st.t += 0.05), (f.hush -= 0.05), f.answers.update(0.05), her.update(0.05, true); };
  return { st, g, f, car, cup, her, notes, heard, seen, toasts, put, go, names: () => [...put].map((t) => t.name).sort(), where: (w) => [(w.x - car.x) * c + (w.z - car.z) * n, right(w.x, w.z)] };
}

test('to a driver whose cup is empty she comes out of the café with a full one, and goes back in', () => {
  const s = street();
  s.go(12);
  assert.equal(s.her.step, 'ask');
  const [u, v] = s.where(s.her.who[0]);
  assert.ok(u > 0.5 && u < 3 && v > 1 && v < 2.2, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
  assert.deepEqual([s.toasts, s.heard, s.seen.at(-1), s.names()], [[HINT], [`Μπαρίστα: ${SAY.first[0]}`], ['Σκέτο, 5 €', 'Έχω νερό'], ['reader', 'smock', 'takeaway']]);
  assert.equal(s.f.answers.give(0, 'key'), true);
  assert.deepEqual([s.f.money, s.cup.fills, s.toasts.at(-1), s.notes, s.names()], [15, [true], 'Φρέντο: −5 €', [['seller', { ware: 'coffee', yes: true, euros: 5 }]], ['reader', 'smock']]);
  s.go(20);
  assert.deepEqual([s.her.who, s.her.step, s.g.people.actors, s.put.size, s.heard.at(-1)], [[], null, [], 0, `Μπαρίστα: ${SAY.coffee_sold[0]}`]);
  s.cup.level = 0.1, s.go(60), assert.equal(s.notes.length, 1, 'nobody asks twice at the same stop');
  s.go(10, 6), s.go(3, -6), s.go(2), assert.equal(s.toasts.length, 2, 'whoever has bought one knows');
  s.go(7, -6), s.go(12), assert.deepEqual(s.seen.at(-1), ['Σκέτο, 6 €', 'Έχω νερό'], 'the next one is dearer');
});
test('from a café on the left of a one-way street she comes to the window on that side', () => {
  const s = street({ side: -1 });
  s.go(12), assert.equal(s.her.step, 'ask');
  const [u, v] = s.where(s.her.who[0]);
  assert.ok(u > 0 && u < 2.2 && v < -1 && v > -2.2, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
  s.f.answers.give(0, 'key'), s.go(20);
  assert.deepEqual([s.cup.fills, s.her.who, s.put.size], [[true], [], 0]);
});
test('a no, no answer and driving off cost nothing, and each has its own word', () => {
  const no = street();
  no.go(12), no.f.answers.give(1, 'key'), no.go(1);
  assert.deepEqual([no.f.money, no.cup.fills, no.heard.at(-1), no.notes], [20, [], `Μπαρίστα: ${SAY.no[0]}`, [['seller', { ware: 'coffee', yes: false }]]]);
  const late = street();
  late.go(30);
  assert.deepEqual([late.f.money, late.heard.at(-1), late.notes[0][1].late], [20, `Μπαρίστα: ${SAY.late[0]}`, true]);
  const left = street();
  left.go(12), left.go(2, 6);
  assert.deepEqual([left.f.money, left.notes.at(-1), left.seen.at(-1)], [20, ['seller', { ware: 'coffee', left: true }], null]);
  left.go(60, 6);
  assert.deepEqual([left.her.who, left.g.people.actors, left.put.size], [[], [], 0]);
});
test('at any hour, with some coffee left in the cup, and at a light only to an empty one', () => {
  for (const more of [{ hour: 2 }, { level: 0.7 }, { level: 0.7, hour: 23 }, { red: () => true }]) {
    const s = street(more);
    s.go(12), assert.equal(s.her.step, 'ask', JSON.stringify(more));
    s.f.answers.give(0, 'key'), assert.deepEqual(s.cup.fills, [true]);
  }
});
test('where the first door has no way out she takes the next, and at the glass she hands it out of the window', () => {
  const next = street({ u: 2 }), [door] = next.her.doors('cafes', 16), outOf = next.her.outOf;
  next.her.doors = () => [{ ...door, x: door.x + 1, far: 1 }, door];
  next.her.outOf = (d) => (d === door ? outOf.call(next.her, d) : null), (next.her.window = () => null);
  next.go(12), assert.deepEqual([next.her.step, next.her.door], ['ask', door]);
  const near = street({ wall: 1.5, u: 0.4 });
  near.go(12), assert.equal(near.her.step, 'ask');
  const [, v] = near.where(near.her.who[0]);
  assert.ok(v > 1.3, `${v.toFixed(2)} to the right`);
  near.f.answers.give(0, 'key'), near.go(20);
  assert.deepEqual([near.cup.fills, near.her.who, near.put.size], [[true], [], 0]);
});
test('she stays inside while the cup is nearly full, with a passenger, too far away, without money or where there is no way', () => {
  for (const [more, why] of [[{ money: 4 }, 'no money'], [{ state: 'ride', ride: {} }, 'a passenger'], [{ u: 16 }, 'too far'], [{ level: 0.7, red: () => true }, 'a light'], [{ hail: [{ x: 110, z: 60 }] }, 'somebody hails'], [{ room: () => false }, 'no room']]) {
    const s = street(more);
    s.go(25), assert.equal(s.her.who.length + s.notes.length, 0, why);
  }
  const full = street();
  full.cup.level = 0.8, full.go(25), assert.deepEqual([full.her.who, full.toasts], [[], []]);
});
test('the hint waits until it is of use: money, no passenger and nothing else on the screen', () => {
  const s = street({ money: 3, u: 40 });
  s.go(5), assert.deepEqual(s.toasts, []);
  (s.f.money = 9), (s.g.hud.busy = true), s.go(5), assert.deepEqual(s.toasts, []);
  (s.g.hud.busy = false), s.go(60), assert.deepEqual(s.toasts, [HINT]);
});
test('what she carries costs little to draw', () => {
  const m = coffeeModels();
  for (const [name, most] of [['takeaway', 500], ['reader', 100], ['smock', 100]]) assert.ok(m[name].index.count / 3 < most, `${name}: ${m[name].index.count / 3}`);
});
