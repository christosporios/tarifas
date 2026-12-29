// Whoever comes to a cab at the pumps, and whoever comes with a can to one that has run dry, without a picture.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null, kept = {};
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, document: { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 9 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : nothing), set: () => true }), style: {} }), body: { classList: { add() {} } }, addEventListener() {} } });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { petrolModels, Pumps } = await import('./petrol.js'), { bought } = await import('../game/bought.js'), { Fares } = await import('../game/fares.js'), { Answers } = await import('../game/answers.js');
const { AVERAGE, CAN, Petrol, RIDER, SAY, TANK } = await import('../game/petrol.js'), { euro } = await import('../ui/bits.js');

const ROW = [500, -300, 700, 26, 14.5], NARROW = [500, -300, 700, 19, 10.5], PAVED = [500, -300, 700, 10, 4, 1]; // one with a shop, one with a hut, and one on the pavement before a house
/** A cab at the pumps, u metres along them and v away from the kerb, or beyond the end of the plot. */
function stop({ row = ROW, u = 0, v = -3, turn = 0, fuel = 0.2, finer = 0, money = 100, clear = () => true, ...fares } = {}) {
  bought.clear(), Object.assign(bought, { fuel, finer });
  const car = { v: 0, len: 4.6, h: row[2] / 1000 + turn }, notes = [], heard = [], seen = [], toasts = [], told = [], put = new Set(), actors = [], f = Object.create(Fares.prototype);
  const g = {
    car, clock: { now: 1.79e12, hour: 14 }, weather: { rain: 0 }, map: {}, cabin: {}, city: { H: () => 0, around: () => [] }, traffic: { cars: [] }, others: { solid: [] }, people: { actors, walkers: [] },
    nav: { shut: { on: [] }, nearest: () => null, called: () => 'Λιοσίων', offRoad: (x, z) => p.all[0].of(x, z)[1] > -p.all[0].kerb }, record: { note: (...m) => m[0] === 'petrol' && notes.push(m[1]) },
    hud: { busy: false, choices: (l) => seen.push(l), runs() {}, subtitle: (line, who) => heard.push([who, line]), toast: (t) => toasts.push(t), stats() {} }, sound: { say() {}, preload() {} }, fares: f,
  };
  Object.assign(f, { g, money, done: 3, state: 'free', hush: -5, queue: [], hail: [], talk: {}, stars: [], red: () => false, stuck: () => false, ride: null, save() {}, tell: (l) => told.push(l[0]), answers: new Answers(f), ...fares });
  Object.defineProperty(f, 'turning', { value: false, configurable: true });
  const p = (g.petrol = new Petrol(g, [row], 'athens')), s = p.all[0], [a, b, c, d] = s.shop;
  p.price = (finer) => (finer ? 2.4 : 2);
  [car.x, car.z] = s.at(u, v);
  // the island, the shop, and what else there is
  const solid = (x, z, r) => { const [U, V] = s.of(x, z); if (s.front) return V > s.back - r || s.pumps.some((q) => Math.abs(U - q) < 0.45 + r && Math.abs(V) < 0.3 + r); return (Math.abs(U) < 4.7 + r && Math.abs(V) < 0.6 + r) || (U > a - r && U < b + r && V > c - r && V < d + r); };
  const st = {
    t: 1e3, g, things: { put: (name, x, y, z, h) => { const t = { name, x, y, z, h, id: put.size }; return put.add(t), t; }, set() {}, drop: (t) => put.delete(t) },
    places: { nav: g.nav, clear: (x, z, r) => !solid(x, z, r) && clear(...s.of(x, z)) }, sounds: { once() {} }, folk: { hold: { who: new Set() } },
  };
  const pumps = (st.pumps = new Pumps(st));
  const go = (secs, v = 0, playing = true) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (car.x += Math.cos(car.h) * v * 0.05), (car.z += Math.sin(car.h) * v * 0.05), (g.clock.now += 50), (st.t += 0.05), (f.hush -= 0.05), f.answers.update(0.05), p.update(0.05, Math.abs(v) * 0.05, true), pumps.update(0.05, playing); };
  return { g, f, p, s, car, pumps, him: pumps.attendant, can: pumps.rescue, notes, heard, seen, toasts, told, put, go, side: ({ x, z }) => (z - car.z) * Math.cos(car.h) - (x - car.x) * Math.sin(car.h) };
}
const last = (a) => a.at(-1);

test('wherever a cab stands at the pumps, and whichever way it looks, somebody comes to a window and asks', () => {
  for (const row of [ROW, NARROW]) for (const v of [-3, -2.3, 2.6]) for (const u of [-3, 0, 4]) for (const turn of [0, Math.PI, 0.2]) {
    const s = stop({ row, u, v, turn });
    s.go(14);
    const where = `${row[3]} m, at ${u}, ${v}, turned by ${turn}`;
    assert.equal(s.him.step, 'ask', where);
    assert.deepEqual(last(s.heard), ['Βενζινάς', SAY.ask[0]]), assert.ok(s.him.who.length, `${where}: he is there`);
    assert.ok(Math.abs(s.side(s.him.who[0])) < 1.8, where);
    assert.deepEqual(last(s.seen), [`Απλή, ${euro(24)}`, `Premium, ${euro(28.8)}`]);
  }
});
test('whoever stands before the sign of a real station, or beside our pumps, is told where there is petrol', () => {
  const sign = (at, more) => { const s = stop({ u: 200, v: -8, ...more }), [x, z] = s.s.at(200 + at, -2); s.f.stuck = () => !!more?.stuck; s.g.city.around = () => [{ detail: 'on', d: { fuels: [x, z, 0, 1] } }]; return s; };
  const s = sign(5);
  s.go(4), assert.equal(s.toasts.length, 0);
  s.go(30), assert.equal(s.toasts.length, 1, 'once for each time that they stop');
  assert.match(s.toasts[0], /^Εδώ δεν έχει βενζίνη\. Βενζίνη βάζουν μόνο τα «ΓΚΑΖ»\. Το πιο κοντινό: Λιοσίων, /);
  for (let i = 0; i < 6; i++) s.go(0.5, 1), s.go(8);
  assert.equal(s.toasts.length, 3, 'and three times at most');
  for (const [at, more] of [[60], [5, { fuel: 0.9 }], [5, { stuck: true }]]) { const q = sign(at, more); q.go(12), assert.deepEqual(q.toasts, []); }
  const near = stop({ v: -9 });
  near.f.stuck = () => false, near.go(12);
  assert.deepEqual(near.toasts, ['Για βενζίνη σταματήστε δίπλα στις αντλίες και έρχεται ο βενζινάς.']);
  const there = stop();
  there.go(12), assert.deepEqual([there.toasts, there.him.step], [[], 'ask']);
});
test('on the pavement he comes out of the house to whoever has pulled in, but not to whoever only waits there with a full tank', () => {
  for (const v of [-2.1, -2.7]) for (const u of [-3, 0, 3]) for (const turn of [0, 0.1]) {
    const s = stop({ row: PAVED, u, v, turn }), where = `at ${u}, ${v}, turned by ${turn}`;
    s.go(1.5), assert.equal(s.him.step, null, 'he takes his time: it may be a light');
    assert.equal(s.can.engaged, 'at the pumps', 'and no one else comes');
    s.go(12), assert.equal(s.him.step, 'ask', where), assert.ok(s.him.who.length, `${where}: he is there`);
    assert.ok(s.side(s.him.who[0]) > 0.8, `${where}: on the side of the pavement`);
  }
  const past = stop({ row: PAVED, v: -5.5 });
  past.go(20), assert.equal(past.him.step, null, 'nor to one in the next lane');
  const whole = stop({ row: PAVED, v: -2.2, fuel: 0.95 });
  whole.go(5), assert.deepEqual([whole.him.step, whole.can.engaged], [null, '']);
  whole.go(12), assert.equal(whole.him.step, 'ask', 'whoever stays wants something');
});
test('whoever drives up onto that pavement, among the pumps or up to the house, gets petrol as well', () => {
  for (const [u, v] of [[0.3, 1.6], [-4.7, 1.5], [-5.7, 0.6], [2, 1.9], [6.5, -2.2]]) for (const turn of [0, 0.6, Math.PI]) {
    const s = stop({ row: PAVED, u, v, turn });
    s.go(14), assert.equal(s.him.step, 'ask', `at ${u}, ${v}, turned by ${turn}`);
  }
});
test('he comes to whoever smokes or drinks a coffee, and to whoever looks at the map, but asks only when that is closed again', () => {
  for (const row of [ROW, PAVED]) for (const hand of [{ smoker: { on: true } }, { rightBusy: true }]) {
    const s = stop({ row, v: row === ROW ? -3 : -2.2 });
    Object.assign(s.g.cabin, hand), s.go(14), assert.equal(s.him.step, 'ask');
  }
  const reads = stop();
  reads.g.map.open = true, reads.go(14), assert.equal(reads.him.step, 'come'), assert.ok(reads.him.who.length), assert.equal(reads.heard.length, 0);
  reads.g.map.open = false, reads.go(1), assert.equal(reads.him.step, 'ask');
  const held = stop();
  held.pumps.attendant.st.police = { holds: true }, held.go(14), assert.equal(held.him.step, null, 'not while the police are at the window');
});
test('whoever pulls up to the next pump, or opens the menu, does not have to wait from the start', () => {
  // as a driver did it on 28 Dec 2026: ten seconds, a few metres, fifteen seconds, a few metres, and nobody had asked
  const { g, him, go, notes, car, side } = stop({ u: -2, v: -2.2, ride: { p: { voice: 'stavros' }, mood: 0 }, state: 'ride' });
  go(3), assert.equal(him.step, 'come');
  const [man] = him.who, was = [man.x, man.z];
  go(3, 1), assert.equal(him.step, 'come'), assert.equal(him.who[0], man, 'the same one, who has not gone back in');
  assert.ok(Math.hypot(man.x - was[0], man.z - was[1]) < 3, 'and waits where he is');
  go(6), assert.equal(him.step, 'ask'), assert.ok(Math.abs(side(man)) < 1.8 && Math.hypot(man.x - car.x, man.z - car.z) < 3, 'he is at the window');
  go(0.5, 1), assert.equal(him.step, 'ask', 'a foot that slips is nothing');
  go(2, 1.2), assert.equal(him.step, 'come'), assert.equal(g.fares.answers.now, undefined, 'nobody is asked while they drive');
  go(6), assert.equal(him.step, 'ask'), assert.deepEqual(notes, []);
  go(3, 8), go(20, 8), assert.deepEqual([him.step, him.who, notes], [null, [], [{ left: true }]]);
  const menu = stop();
  menu.go(2), menu.go(40, 0, false), assert.deepEqual([menu.him.step, menu.heard.length], ['come', 0]);
  menu.go(1), assert.equal(menu.him.step, 'ask', 'he has waited at the window');
  menu.go(150, 0, false), assert.deepEqual([menu.him.step, menu.him.who], [null, []], 'but not for ever');
  const past = stop();
  past.go(2), past.go(3, 9), assert.deepEqual(past.notes, [{ missed: 'drove', secs: 1 }]);
  const alone = stop({ clear: (u, v) => v > 1.4 });
  alone.go(4), alone.go(2, 1), alone.go(9), assert.deepEqual([alone.him.step, alone.him.who], ['ask', []], 'and also where there is no way to the cab');
});
test('on foot he is there within seven seconds of the stop, wherever that is, and goes home by the way he has come', () => {
  for (const row of [ROW, NARROW]) for (const v of [-3, 2.6]) for (const u of [-4, 0, 4]) {
    const s = stop({ row, u, v });
    s.go(7), assert.equal(s.him.step, 'ask', `${row[3]} m, at ${u}, ${v}`);
    const [man] = s.him.who, [a, , c] = s.s.shop;
    s.f.answers.hears('όχι'), s.go(14), assert.deepEqual(s.him.who, []);
    const [U, V] = s.s.of(man.x, man.z);
    assert.ok(V > c - 1 && U > a - 1, 'in his shop');
  }
});
test('the tank fills while one watches, he says a word and goes, and does not come again', () => {
  const s = stop();
  s.go(14), assert.ok(s.f.answers.give(0, 'key'));
  assert.deepEqual([s.f.money, bought.fuel, bought.finer, last(s.toasts)], [76, 1, 0, 'Βενζίνη: −24,00 €']);
  s.go(2), assert.ok(s.p.shown > 0.3 && s.p.shown < 0.9, `${s.p.shown}`);
  s.go(5), assert.ok(SAY.plain.includes(last(s.heard)[1]));
  s.go(90), assert.deepEqual([s.him.step, s.him.who, s.g.people.actors, s.heard.length], [null, [], [], 2]);
  assert.deepEqual(s.notes, [{ filled: true, euros: 24, litres: 12, had: 20 }]);
  s.go(4, 8), s.go(4, -8), s.go(14), assert.equal(last(s.heard)[1], SAY.full[0], 'whoever comes back with a full one hears that it is full');
  assert.equal(s.f.money, 76);
});
test('the finer one, and as much as there is money for', () => {
  const s = stop();
  s.go(14), s.f.answers.give(1, 'key');
  assert.deepEqual([s.f.money, bought.fuel, Math.round(bought.finer * 100)], [71.2, 1, 80]);
  s.go(1), assert.equal(s.car.finer, true);
  const poor = stop({ money: 7.4 });
  poor.go(14), assert.deepEqual(last(poor.seen), ['Απλή με όσα έχω, 7,40 €', 'Premium με όσα έχω, 7,40 €']);
  poor.f.answers.give(0, 'key'), assert.equal(poor.f.money, 0), assert.ok(Math.abs(bought.fuel - 0.2 - 7.4 / 2 / TANK) < 1e-9);
  poor.go(7), assert.equal(last(poor.heard)[1], SAY.short[0]);
  const none = stop({ money: 0.4 });
  none.go(14), assert.deepEqual([last(none.heard)[1], none.seen.filter(Boolean)], [SAY.broke[0], []]);
});
test('a no, no answer, and driving off cost nothing', () => {
  const no = stop();
  no.go(14), assert.ok(no.f.answers.hears('όχι')), no.go(90);
  assert.deepEqual([no.f.money, no.notes, no.heard.length], [100, [{ no: 'no' }], 1]);
  const late = stop();
  late.go(50), assert.deepEqual([late.f.money, late.notes], [100, [{ no: 'silence' }]]);
  late.go(58), assert.equal(late.him.step, 'ask', 'somebody who has not answered is asked again after a while');
  const left = stop();
  left.go(14), left.go(6, 7), assert.deepEqual([left.f.money, left.notes, last(left.seen)], [100, [{ left: true }], null]);
  left.go(30, 7), assert.deepEqual(left.him.who, []);
});
test('if there is no way to the cab he calls out, and one gets petrol all the same', () => {
  const s = stop({ clear: (u, v) => v > 1.4 });
  s.go(14), assert.deepEqual([s.him.step, s.him.who], ['ask', []]);
  s.f.answers.give(0, 'key'), s.go(12), assert.deepEqual([bought.fuel, s.him.step], [1, null]);
});
test('whoever runs dry gets a can and pays double, or all they have', () => {
  const far = { u: 60, v: -8, fuel: 0 }, s = stop(far);
  s.go(1), assert.equal(s.car.dry, true);
  s.go(20), assert.deepEqual([s.f.money, bought.fuel, last(s.toasts), s.heard], [40, 1, 'Βενζίνη στον δρόμο, διπλή: −60,00 €', [['Ο άνθρωπος με το μπιτόνι', SAY.can[0]]]]);
  s.go(1), assert.equal(s.car.dry, false);
  s.go(60), assert.deepEqual([s.can.step, s.can.who, s.put.size], [null, [], 20], 'only the digits on the post are left');
  assert.deepEqual(s.notes, [{ dry: true, euros: 60, litres: 15, had: 0 }]);
  for (const [money, part] of [[33, 33 / 60], [2, CAN], [0, CAN]]) {
    const p = stop({ ...far, money });
    p.go(24), assert.equal(p.f.money, 0), assert.ok(Math.abs(bought.fuel - part) < 1e-9, `${money} euros: ${bought.fuel}`), assert.equal(p.heard[0][1], SAY.empty[0]);
  }
  const alone = stop({ ...far, clear: () => false });
  alone.go(32), assert.deepEqual([alone.f.money, bought.fuel, alone.can.who], [40, 1, []], 'and also where nobody can stand');
});
test('with the last drop to the pumps it costs what it costs, but nobody is left there without money', () => {
  const s = stop({ fuel: 0 });
  s.go(14), assert.deepEqual([s.him.step, s.can.step], ['ask', null]);
  s.f.answers.give(0, 'key'), assert.equal(s.f.money, 70);
  const none = stop({ fuel: 0, money: 0 });
  none.go(40), assert.ok(bought.fuel >= CAN && none.f.money === 0);
});
test('the passenger has a word to say about it, once', () => {
  const ride = { p: { voice: 'stavros' }, mood: 0 }, s = stop({ u: 60, v: -8, fuel: 0, ride, state: 'riding' });
  s.go(30), assert.deepEqual([s.told, ride.mood], [[RIDER.dry[0]], -1]);
  assert.equal(s.can.voice, 'miltiadis', 'and nobody else speaks with the voice of the passenger');
});
test('the posts near the cab show what a litre costs, on both sides', () => {
  const s = stop({ fuel: 1 });
  s.go(1);
  const read = [...s.put].map((t) => t.name.replace('led', '')).join('');
  assert.equal(read, '2000Dot2400Dot'.repeat(2));
  s.p.price = () => AVERAGE, s.go(1), assert.equal([...s.put].map((t) => t.name.replace('led', '')).join(''), '1881Dot1881Dot'.repeat(2));
  const low = [...s.put][0].y;
  s.g.city.H = () => 7, s.go(1), assert.ok(Math.abs([...s.put][0].y - low - 7) < 1e-9 && s.put.size === 20, 'they follow the ground, whose heights may come after the cab');
  s.go(30, 10), assert.equal(s.put.size, 0);
});
test('its models are small', () => {
  const m = petrolModels();
  assert.equal(Object.keys(m).length, 12);
  for (const [name, g] of Object.entries(m)) assert.ok(g.index.count / 3 < (name === 'can' ? 600 : 15), `${name}: ${g.index.count / 3} triangles`);
});
test('what the station sells at that moment is what goes into the tank', () => {
  for (const [is, word] of [[0.7, 'cut'], [1.1, 'good']]) {
    const s = stop();
    s.p.sells = (at) => (assert.equal(at, s.s), is);
    s.go(14), s.f.answers.give(0, 'key'), s.go(7);
    assert.ok(SAY[word].includes(last(s.heard)[1]), last(s.heard)[1]);
    assert.ok(Math.abs(bought.mix - (0.2 + 0.8 * is)) < 1e-9 && s.notes[0].batch === Math.round(is * 100), `${bought.mix}`);
  }
});
