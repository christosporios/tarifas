// The grill on the pavement and its man at the window of a cab, without a picture.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null, kept = {};
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, document: { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 9 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : nothing), set: () => true }), style: {} }), body: { classList: { add() {} } }, addEventListener() {} } });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { grillModels, Grills, Souvlaki } = await import('./souvlaki.js'), { bought, BITES } = await import('../game/bought.js'), { Fares } = await import('../game/fares.js'), { Answers } = await import('../game/answers.js'), { SAY } = await import('../game/souvlaki.js'), { look } = await import('../actors/people.js');

/** A cab in the right lane, and a grill u metres ahead of it at the wall of the pavement on its right. door: or only a shop that sells them, so many metres ahead, and wall: how far to the right. */
function street({ u = 1, door, wall = 6, hour = 14, rain = 0, k = 1, room = () => true, ...fares } = {}) {
  bought.clear();
  const car = { x: 100, z: 50, h: 0.7, v: 0, len: 4.6 }, c = Math.cos(car.h), n = Math.sin(car.h), at = (a, b) => [car.x + c * a - n * b, car.z + n * a + c * b], right = (x, z) => (z - car.z) * c - (x - car.x) * n;
  const notes = [], heard = [], seen = [], toasts = [], put = new Set(), smoke = new Set(), actors = [], f = Object.create(Fares.prototype), S = [...at(u, 6), n, -c], piece = { detail: 'on', d: door === undefined ? { grills: Float32Array.from([...S, ...at(u + 90, 6), n, -c]) } : { hatches: Float32Array.from([door + 20, door].flatMap((a) => [...at(a, wall), n, -c])) } };
  const g = {
    car, clock: { now: 1e12, hour }, weather: { rain }, map: {}, cabin: {}, city: { H: () => 0, version: 1, chunks: new Map([[1, piece]]), around: () => [{ detail: 'far' }, piece] }, traffic: { cars: [] }, others: { solid: [] }, people: { actors, walkers: [] },
    nav: { shut: { on: [] }, nearest: (x, z) => ({ d: Math.abs(right(x, z)), e: { hw: 2, main: true, cls: 3 } }), offRoad: (x, z) => right(x, z) > Math.min(2, wall - 4) || right(x, z) < -5 }, record: { note: (...m) => m[0] !== 'reply' && notes.push(m) },
    hud: { choices: (l) => seen.push(l), runs() {}, subtitle: (line, who) => heard.push(`${who}: ${line}`), toast: (t) => toasts.push(t), stats() {} }, sound: { say() {}, preload() {} }, fares: f,
  };
  Object.assign(f, { g, money: 20, done: 3, state: 'free', hush: -5, queue: [], hail: [], talk: {}, stars: [], red: () => false, stuck: () => false, ride: null, answers: new Answers(f), ...fares });
  Object.defineProperty(f, 'turning', { value: false, configurable: true });
  const st = {
    t: 1e3, k, g, things: { put: (name, x, y, z, h) => { const t = { name, x, y, z, h, id: put.size }; return put.add(t), t; }, set() {}, drop: (t) => put.delete(t) }, puffs: { add: () => { const p = {}; return smoke.add(p), p; }, drop: (p) => smoke.delete(p) },
    places: { nav: g.nav, clear: room, paved: () => true, y: () => 0, spot() {} }, sounds: { once() {}, keep() {} },
    folk: { hold: { who: new Set() }, add: (pose, x, y, z, h) => { const m = { x, y, z, h, look: look(), away: false }; return st.men.add(m), m; }, drop: (m) => st.men.delete(m) }, men: new Set(),
  };
  st.grills = new Grills(st);
  const him = (st.souvlaki = new Souvlaki(st));
  let frame = 0;
  const go = (secs, v = 0) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (car.x += c * v * 0.05), (car.z += n * v * 0.05), (g.clock.now += 50), (st.t += 0.05), (f.hush -= 0.05), f.answers.update(0.05), st.grills.update(0.05, frame++), him.update(0.05, true); };
  return { st, g, f, car, him, notes, heard, seen, toasts, put, smoke, go, names: () => [...put].map((t) => t.name).sort(), where: (w) => [(w.x - car.x) * c + (w.z - car.z) * n, right(w.x, w.z)] };
}

test('whoever stops beside a grill has its man at the window with a pita, and he is back at the spit afterwards', () => {
  const s = street();
  s.go(12);
  assert.equal(s.him.step, 'ask');
  const [u, v] = s.where(s.him.who[0]);
  assert.ok(u > 0.5 && u < 3 && v > 1 && v < 2.2, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
  assert.deepEqual([s.heard, s.seen.at(-1)], [["Ψήστης: Πίτα γύρο, απ' όλα; Τέσσερα ευρώ."], ["Απ' όλα, 4 €", 'Κάνω δίαιτα']]);
  assert.ok(s.names().includes('pita'));
  assert.equal(s.f.answers.give(0, 'key'), true);
  assert.deepEqual([s.f.money, bought.bites, s.toasts, s.notes, s.names().includes('pita')], [16, BITES, ['Σουβλάκι: −4 €'], [['seller', { ware: 'souvlaki', yes: true }]], false]);
  s.go(20);
  assert.deepEqual([s.him.who, s.him.step, s.g.people.actors, [...s.st.men].filter((m) => m.away), s.heard.at(-1)], [[], null, [], [], `Ψήστης: ${SAY.souvlaki_sold[0]}`]);
  assert.equal(s.names().filter((n) => n === 'apron').length, s.st.men.size, 'every man has his apron on again');
  s.go(60), assert.equal(s.notes.length, 1, 'there is one in the cab');
  bought.bite(Infinity), s.go(400), assert.equal(s.notes.length, 1, 'nobody asks twice at the same stop');
});
test('before a nail salon or a garage next to a grill it is the salon that asks first, and the man with the pita comes after that', () => {
  for (const which of ['salons', 'garages']) {
    const s = street(), place = (s.g[which] = { near: {}, told: false });
    s.go(12);
    assert.deepEqual([s.him.step, s.heard], [null, []], which);
    place.told = true;
    s.go(12);
    assert.equal(s.him.step, 'ask', which);
  }
});

test('a no, no answer and driving off cost nothing, and each has its own word', () => {
  const no = street();
  no.go(12), no.f.answers.give(1, 'key'), no.go(1);
  assert.deepEqual([no.f.money, no.heard.at(-1), no.notes], [20, `Ψήστης: ${SAY.no[0]}`, [['seller', { ware: 'souvlaki', yes: false }]]]);
  assert.deepEqual(bought.nos, { souvlaki: 1 }, 'and is none to the street seller');
  const late = street();
  late.go(30);
  assert.deepEqual([late.f.money, late.heard.at(-1), late.notes[0][1].late], [20, `Ψήστης: ${SAY.late[0]}`, true]);
  const left = street();
  left.go(12), left.go(2, 6);
  assert.deepEqual([left.f.money, left.notes.at(-1), left.seen.at(-1)], [20, ['seller', { ware: 'souvlaki', left: true }], null]);
  left.go(60, 6);
  assert.deepEqual([left.him.who, left.g.people.actors], [[], []]);
});
test('before a shop without a spit he comes out of the door, at any hour, in the rain and at a red light, and goes back in', () => {
  for (const more of [{}, { hour: 8 }, { rain: 0.9 }, { red: () => true }]) {
    const s = street({ door: 1, ...more });
    s.go(12);
    assert.equal(s.him.step, 'ask');
    const [u, v] = s.where(s.him.who[0]);
    assert.ok(u > 0.5 && u < 3 && v > 1 && v < 2.2, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
    assert.deepEqual([s.heard, s.names()], [["Ψήστης: Πίτα γύρο, απ' όλα; Τέσσερα ευρώ."], ['apron', 'papercap', 'pita']]);
    s.f.answers.give(0, 'key'), s.go(20);
    assert.deepEqual([s.f.money, bought.bites, s.him.who, s.him.step, s.g.people.actors, s.put.size, s.notes], [16, BITES, [], null, [], 0, [['seller', { ware: 'souvlaki', yes: true, door: true }]]]);
  }
});
test('he comes as well when the cab has stopped a few houses further along, and is there before anybody loses patience', () => {
  for (const more of [{ door: 17 }, { door: 23 }, { door: -20 }, { u: 23 }]) {
    const s = street(more);
    let secs = 0;
    while (s.him.step !== 'ask' && secs < 20) s.go(0.5), (secs += 0.5);
    assert.ok(secs <= 14, `${JSON.stringify(more)}: ${secs} s`);
    const [u, v] = s.where(s.him.who[0]);
    assert.ok(u > 0.5 && u < 3 && v > 1 && v < 2.2, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
    s.f.answers.give(1, 'key'), s.go(4);
    assert.ok(s.him.who[0].v < 2, 'and he does not run back');
    s.go(30), assert.deepEqual([s.him.who, s.notes.length], [[], 1], 'nor comes again');
  }
});
test('he finds a way round what stands on the pavement, and comes out where there is no pavement at all', () => {
  // a tree before the door, next to where he turns: from there he cannot go along the pavement, but straight over he can
  const tree = street({ door: 14, room: (x, z) => { const [u, v] = tree.where({ x, z }); return Math.hypot(u - 11, v - 5) > 1.2; } });
  tree.go(16), assert.equal(tree.him.step, 'ask');
  const narrow = street({ door: 8, wall: 3.5 });
  narrow.g.nav.offRoad = () => false;
  narrow.go(14), assert.equal(narrow.him.step, 'ask');
  narrow.f.answers.give(0, 'key'), narrow.go(20), assert.deepEqual([narrow.f.money, narrow.him.who], [16, []]);
  const busy = street({ door: 8, wall: 3.5 });
  busy.g.nav.offRoad = () => false;
  const [x, z] = [busy.car.x + 20 * Math.cos(0.7) - 2.8 * Math.sin(0.7), busy.car.z + 20 * Math.sin(0.7) + 2.8 * Math.cos(0.7)];
  busy.g.traffic.cars.push({ x, z, h: 0.7 + Math.PI, v: 8, len: 4.4, hw: 0.9 });
  busy.go(10), assert.equal(busy.him.who.length, 0, 'not under a car that comes');
});
test('when the cab stands right at the glass he hands it out of the window, and never stands in the cab', () => {
  for (const wall of [1.2, 1.4, 1.7]) {
    const s = street({ door: -0.5, wall, room: (x, z) => s.where({ x, z })[1] < wall - 0.3 });
    s.go(8);
    assert.equal(s.him.step, 'ask', `${wall} m`);
    const [u, v] = s.where(s.him.who[0]);
    assert.ok(Math.abs(u + 0.5) < 0.2 && v > 1.2 && v < wall + 0.35, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
    s.f.answers.give(0, 'key'), s.go(12);
    assert.deepEqual([s.f.money, s.him.who, s.put.size], [16, [], 0]);
  }
  const far = street({ door: 1, room: () => false });
  far.go(25), assert.equal(far.him.who.length + far.notes.length, 0, 'no way there');
});
test('with a passenger he comes as well, once the cab stands there on purpose, and also while somebody waves further on', () => {
  const ride = { t: 60, p: { voice: 'chrysa' }, dest: { x: 900, z: 50, px: 900, pz: 50 } };
  for (const more of [{ state: 'ride', ride }, { state: 'ride', ride, door: 1 }, { hail: [{ x: 125, z: 50 }] }]) {
    const s = street(more);
    s.go(14), assert.equal(s.him.step, 'ask');
  }
  const s = street({ state: 'ride', ride, stuck: () => true });
  s.go(30), assert.equal(s.him.who.length + s.notes.length, 0, 'at a light or in a queue nobody has stopped for him');
});
test('he stays at the spit when the cab is too far or has no money', () => {
  for (const [more, why] of [[{ money: 3 }, 'no money'], [{ u: 27 }, 'too far'], [{ hour: 8 }, 'closed'], [{ rain: 0.9 }, 'rain']]) {
    const s = street(more);
    s.go(25), assert.equal(s.him.who.length + s.notes.length, 0, why);
  }
});
test('the grills close at night and in the rain, one smokes at a time, and nothing is left when a piece of the city goes', () => {
  const s = street({ money: 0 });
  s.go(2);
  assert.deepEqual([s.st.men.size, s.names().filter((n) => n === 'counter').length, s.smoke.size], [2, 2, 1]);
  s.g.clock.hour = 5, s.go(2);
  assert.deepEqual([s.st.men.size, s.put.size, s.smoke.size], [0, 0, 0]);
  s.g.clock.hour = 23, s.go(2), assert.equal(s.st.men.size, 2);
  s.g.weather.rain = 0.8, s.go(2), assert.equal(s.st.men.size, 0);
  s.g.weather.rain = 0, s.go(2), s.g.city.chunks.clear(), s.g.city.version++, s.go(2);
  assert.deepEqual([s.st.men.size, s.put.size, s.smoke.size, s.st.grills.all.length], [0, 0, 0, 0]);
  const out = street();
  out.go(12), assert.equal(out.him.step, 'ask');
  out.g.city.chunks.clear(), out.g.city.version++, out.go(1), out.f.answers.give(0, 'key'), out.go(20);
  assert.deepEqual([out.f.money, out.him.who, out.g.people.actors, out.put.size, out.st.men.size], [16, [], [], 0, 0], 'even with its man at the window');
  const phone = street({ k: 0.5 });
  phone.go(2), assert.equal(phone.st.men.size, 1);
  const full = street({ room: () => false });
  full.go(2), assert.equal(full.st.men.size, 0, 'where something stands already there is none');
});
test('a passenger sees the next one ahead, and none that is behind, far off, across a square or closed', () => {
  const ahead = (more) => { const s = street({ money: 0, ...more }); return s.go(2), !!s.st.grills.ahead; };
  assert.deepEqual([ahead({ u: 20 }), ahead({ u: 2 }), ahead({ u: 45 }), ahead({ u: 20, hour: 7 })], [true, false, false, false]);
});
test('what stands there costs little to draw', () => {
  const m = grillModels(), n = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
  for (const [name, most] of [['counter', 3200], ['gyros', 900], ['pita', 700], ['papercap', 200], ['apron', 400]]) assert.ok(m[name] && n(m[name].geometry ?? m[name]) < most, `${name}: ${m[name] && n(m[name].geometry ?? m[name])}`);
});
