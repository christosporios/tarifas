// The street seller at the window, without a picture: when he comes, what a yes does, and that he never gets in the way of the children.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const nothing = () => null, kept = {};
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Seller, tray } = await import('./seller.js'), { bought } = await import('../game/bought.js'), { Fares } = await import('../game/fares.js'), { driver } = await import('../game/driver.js'), { Chestnuts, cone } = await import('./chestnuts.js'), { Admire } = await import('../game/admire.js'), { WARES } = await import('../game/seller.js'), { SHOUTS } = await import('./lines.js'), { look } = await import('../actors/people.js'), { Answers } = await import('../game/answers.js'), { Waits } = await import('./waits.js');

/** An empty street with a cab in its right lane, at a light that stays red for so many seconds. */
function street({ money = 20, red = 1e4, ...fares } = {}) {
  bought.clear();
  const car = { x: 100, z: 50, h: 0.7, v: 0, len: 4.6 }, notes = [], heard = [], seen = [], toasts = [], put = new Set();
  const right = (x, z) => (z - car.z) * Math.cos(car.h) - (x - car.x) * Math.sin(car.h), f = Object.create(Fares.prototype);
  const g = {
    car, clock: { now: 1e12, hour: 12 }, weather: { rain: 0 }, map: {}, cabin: {}, city: { H: () => 0 }, traffic: { cars: [] }, others: { solid: [] }, people: { actors: [], walkers: [] },
    nav: { shut: { on: [] }, nearest: nothing, offRoad: (x, z) => right(x, z) > 2 || right(x, z) < -5 }, record: { note: (...n) => n[0] !== 'reply' && notes.push(n) },
    hud: { choices: (l) => seen.push(l), runs() {}, subtitle: (line, who) => heard.push(`${who}: ${line}`), toast: (t) => toasts.push(t), stats() {} }, sound: { say: (line, voice) => heard.push(voice), preload() {} }, fares: f,
  };
  Object.assign(f, { g, money, done: 3, state: 'free', hush: -5, queue: [], hail: [], talk: {}, stars: [], red: (secs = 0) => red > secs, stuck: () => red > 0, ride: null, answers: new Answers(f), admire: new Admire(f), ...fares });
  Object.defineProperty(f, 'turning', { value: false, configurable: true });
  const st = { t: 1e3, g, things: { put: (name) => { const t = { name, id: put.size }; return put.add(t), t; }, set() {}, drop: (t) => put.delete(t) }, places: { clear: () => true }, folk: { hold: { who: new Set() } }, sounds: { once() {} } }, seller = (st.seller = new Seller(st));
  const go = (secs, v = 0) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (g.clock.now += 50), (st.t += 0.05), (f.hush -= 0.05), f.answers.update(0.05), seller.update(0.05, true); };
  seller.shift = 500;
  return { st, g, f, car, seller, notes, heard, seen, toasts, put, go };
}

test('he walks up to the window, says what it costs, and a yes takes the money and leaves the thing in the cab', () => {
  const s = street({ money: 60 });
  s.go(12);
  assert.equal(s.seller.step, 'ask');
  const [him] = s.seller.who, c = Math.cos(s.car.h), n = Math.sin(s.car.h), u = (him.x - s.car.x) * c + (him.z - s.car.z) * n, v = (him.z - s.car.z) * c - (him.x - s.car.x) * n;
  assert.ok(Math.hypot(u - 1.1, v + 1.45) < 0.4, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
  assert.deepEqual([s.heard[0], s.seen.at(-1)], ['Πλανόδιος: Σεμεδάκι για το ταμπλό; Τριάντα ευρώ. Στις καινούριες τηλεοράσεις δεν στέκεται.', ['Το παίρνω, 30 €', 'Όχι, ευχαριστώ']]);
  assert.equal(s.f.answers.give(0, 'key'), true);
  assert.deepEqual([s.f.money, bought.has.has('doily'), s.toasts, s.notes, s.seen.at(-1), s.f.answers.give(0, 'key'), s.f.admire.fresh], [30, true, ['Σεμεδάκι: −30 €'], [['seller', { ware: 'doily', yes: true }]], null, false, 'doily']);
  s.go(60);
  assert.deepEqual([s.seller.who, s.seller.step, [...s.put], s.g.people.actors, s.st.folk.hold.who.size], [[], null, [], [], 0], 'and he is gone with his tray');
  s.go(380);
  assert.equal(s.notes.length, 1, 'not again so soon');
  s.go(60);
  assert.equal(s.seller.ware, 'leopard', 'but later, with something else');
  assert.ok(s.seller.step);
});
test('he stays away from a cab that has no money for it, that only stands there, or that has it all', () => {
  for (const s of [street({ money: 2 }), street({ red: 0 }), street({ red: 5 }), street({ done: 0 }), street({ ride: { repair: { part: 'brakes', yes: true }, t: 60, dest: { x: 9e3, z: 0, px: 9e3, pz: 0 } }, state: 'ride' })]) s.go(30), assert.equal(s.seller.who.length, 0);
  const all = street();
  for (const id of WARES) bought.add(id);
  all.go(30), assert.equal(all.seller.who.length, 0);
});
test('a passenger who has something to sell goes first, and once that is said and answered he may come', () => {
  const with_ = (repair, t = 60) => { const s = street({ ride: { repair, t, p: {}, dest: { x: 9e3, z: 0, px: 9e3, pz: 0 } }, state: 'ride' }); return s.go(6), s.seller.who.length; };
  for (const [why, repair, t] of [['not said yet', { part: 'brakes' }], ['just said', { part: 'brakes', at: 50 }], ['the money is promised', { part: 'tyres', at: 20, yes: true }, 300], ['the GPS, not said yet', { part: 'gps', soon: true }]]) assert.equal(with_(repair, t), 0, why);
  for (const [why, repair, t] of [['no', { part: 'brakes', at: 50, yes: false }], ['no answer', { part: 'brakes', at: 50 }, 120], ['the GPS is paid', { part: 'gps', at: 50, yes: true }], ['the GPS was only mentioned', { part: 'gps', at: 50, soon: true }]]) assert.equal(with_(repair, t), 1, why);
});
test('he needs room for one, and the children for all of them', () => {
  const s = street(), at = (u, v) => [s.car.x + u * Math.cos(s.car.h) - v * Math.sin(s.car.h), s.car.z + u * Math.sin(s.car.h) + v * Math.cos(s.car.h)], [px, pz] = at(2.75, -1.95);
  s.st.places.clear = (x, z, r) => Math.hypot(x - px, z - pz) > r + 0.1; // a post in the third of their places
  const goes = () => Array.from({ length: 9 }, (_, n) => s.seller.way(n)).filter(Boolean).filter(({ to: [[x, z]] }) => Math.hypot(x - at(1.1, -1.45)[0], z - at(1.1, -1.45)[1]) < 0.01).length;
  assert.ok(goes() > 0);
  s.seller.abreast = 3, assert.equal(goes(), 0);
});
test('he waits while the children sing, and lets the police work', () => {
  const s = street();
  s.st.kalanta = { step: 'sing' };
  s.go(10), assert.equal(s.seller.who.length, 0);
  s.st.kalanta.step = null, s.st.police = { holds: true };
  s.go(10), assert.equal(s.seller.who.length, 0);
  s.st.police.holds = false;
  s.go(3), assert.equal(s.seller.who.length, 1);
});
test('a no, no answer, and driving off cost nothing and are told apart', () => {
  const no = street();
  no.go(12), no.f.answers.give(1, 'key');
  assert.deepEqual([no.f.money, bought.nos, no.notes], [20, { dog: 1, seller: 1 }, [['seller', { ware: 'dog', yes: false }]]]);
  const late = street();
  late.go(26);
  assert.deepEqual([late.f.money, late.notes], [20, [['seller', { ware: 'dog', yes: false, late: true }]]]);
  const left = street();
  left.go(12), left.go(1, 5);
  assert.deepEqual([left.f.money, left.notes, left.seen.at(-1), left.seller.step], [20, [['seller', { ware: 'dog', left: true }]], null, 'go']);
});
test('a foot that slips on the gas sends nobody away, and rolling on slowly does', () => {
  const roll = (s, metres, v = 1.2) => { for (let on = 0; on < metres; on += v * 0.05) (s.car.x += v * 0.05), s.go(0.05, v); s.go(0.5); };
  const slip = street();
  slip.go(12), roll(slip, 1);
  assert.deepEqual([slip.notes, slip.seller.step], [[], 'ask']);
  slip.f.answers.give(0, 'key');
  assert.deepEqual(slip.notes, [['seller', { ware: 'dog', yes: true }]]);
  const on = street();
  on.go(12), roll(on, 2);
  assert.deepEqual([on.notes, on.seller.step], [[['seller', { ware: 'dog', left: true }]], 'go']);
});
test('he sets out while the passenger talks and a turn is near, and waits at the window until they are silent', () => {
  const far = { x: 100, z: 250, px: 100, pz: 250 }, s = street({ state: 'ride', ride: { t: 12, dest: far, p: {} } }), talks = (secs) => { for (let i = 0; i < secs * 20; i++) (s.f.hush = 2), s.go(0.05); };
  s.g.hud.busy = true; // a hint in the corner
  Object.defineProperty(s.f, 'turning', { value: true });
  talks(9);
  assert.deepEqual([s.seller.who[0].way.length, s.seller.step, s.heard, s.seen], [0, 'come', [], []], 'he is there and says nothing');
  s.f.asking = {}, s.go(2.5), assert.deepEqual(s.seen, [], 'nor while they wait for an answer');
  s.f.asking = null, s.go(0.1);
  assert.deepEqual([s.seller.step, s.seen.at(-1)], ['ask', ['Το παίρνω, 10 €', 'Όχι, ευχαριστώ']]);
});
test('whoever has not been asked yet sees him again after forty seconds, and whoever has only after two minutes', () => {
  const s = street();
  s.go(4), assert.equal(s.seller.step, 'come');
  s.go(1, 5);
  while (s.seller.step) s.go(0.5);
  s.go(38), assert.deepEqual([s.seller.step, s.notes, s.heard], [null, [], []]);
  s.go(15), assert.equal(s.seller.step, 'ask');
  s.f.answers.give(1, 'key');
  while (s.seller.step) s.go(0.5);
  assert.ok(s.seller.facts.alone < 1);
  // and if the passenger never stops he goes again
  const long = street();
  for (let i = 0; i < 400; i++) (long.f.hush = 2), long.go(0.05);
  assert.deepEqual([long.seller.step === 'come', long.heard, long.notes], [false, [], []]);
});
test('the magnet is for whoever sits at the wheel, and his voice is not that of the passenger', () => {
  const s = street({ money: 5, ride: { t: 60, p: { voice: 'stavros' }, dest: { x: 9e3, z: 0, px: 9e3, pz: 0 } }, state: 'ride' });
  bought.add('tree'), (driver.woman = true);
  s.go(12);
  assert.ok(s.heard[0].includes('Μην τρέχεις, μαμά'));
  assert.equal(s.heard[1], 'miltiadis');
  driver.woman = false;
});
test('cars stop for him as for anybody else on the road', () => {
  const s = street(), someone = {};
  s.g.people.walkers.push(someone), s.go(3);
  assert.deepEqual(s.g.traffic.people.walkers, [someone, s.seller.who[0]]);
  s.g.people.others = [1];
  assert.deepEqual(s.g.traffic.people.others, [1]);
});
/** The same street with a fire on its right pavement, u metres ahead of the cab, and the man behind it. */
function pavement(more, u = 1.5) {
  const s = street({ red: 0, ...more }), { car, st } = s, c = Math.cos(car.h), n = Math.sin(car.h), at = (a, b) => ({ x: car.x + c * a - n * b, z: car.z + n * a + c * b });
  const fire = { ...at(u, 3.1), h: car.h - Math.PI / 2, man: { ...at(u - 0.1, 3.82), h: car.h - Math.PI / 2, look: look(), away: false } };
  st.places = { fires: [fire], clear: (x, z, r) => Math.hypot(x - fire.x, z - fire.z) > 0.95 + r };
  s.seller = st.nuts = new Chestnuts(st), (s.seller.shift = 500);
  const go = (secs, v = 0) => { for (let i = 0; i < secs * 20; i++) (car.v = v), (car.x += c * v * 0.05), (car.z += n * v * 0.05), (s.f.hush -= 0.05), s.f.answers.update(0.05), s.seller.update(0.05, true); };
  return { ...s, fire, go, where: (k) => [(k.x - car.x) * c + (k.z - car.z) * n, (k.z - car.z) * c - (k.x - car.x) * n] };
}
test('whoever stops beside a fire has him come over with a cone, and he is back at it afterwards', () => {
  const s = pavement(), { man } = s.fire;
  s.go(2);
  assert.equal(man.away, false);
  s.go(5);
  assert.deepEqual([s.seller.step, man.away, s.put.size], ['ask', true, 2]);
  const [u, v] = s.where(s.seller.who[0]);
  assert.ok(Math.hypot(u - 1.9, v - 1.55) < 0.4, `${u.toFixed(2)} ahead, ${v.toFixed(2)} to the right`);
  assert.deepEqual([s.heard, s.seen.at(-1)], [['Καστανάς: Δύο ευρώ τα έξι. Το ένα βγαίνει πάντα χαλασμένο.', SHOUTS.chestnut[1]], ['Ένα χωνάκι, 2 €', 'Όχι, ευχαριστώ']]);
  assert.equal(s.f.answers.give(0, 'key'), true);
  assert.deepEqual([s.f.money, bought.nuts, bought.bad, s.toasts, s.notes, s.put.size], [18, 6, true, ['Κάστανα: −2 €'], [['seller', { ware: 'nuts', yes: true }]], 1]);
  s.go(12);
  assert.deepEqual([s.seller.who, s.seller.step, man.away, s.put.size, s.g.people.actors, s.st.folk.hold.who.size], [[], null, false, 0, [], 0]);
  s.go(60);
  assert.equal(s.notes.length, 1, 'there are some in the cab');
});
test('he asks once for each stop, and stays at his fire if nobody has two euros or has not stopped for him', () => {
  const s = pavement();
  s.go(7), s.f.answers.give(1, 'key'), s.go(40);
  assert.deepEqual([s.notes.length, s.f.money, s.seller.who.length], [1, 20, 0]);
  s.go(6, 5), s.go(6, -5), s.go(8);
  assert.equal(s.seller.step, 'ask', 'they came back');
  s.go(1, 5);
  assert.deepEqual([s.notes.at(-1), s.heard.length], [['seller', { ware: 'nuts', left: true }], 6], 'he calls nothing after them');
  for (const o of [pavement({ money: 1 }), pavement({ done: 0 }), pavement({}, 18)]) o.go(20), assert.equal(o.seller.who.length, 0);
  const other = pavement({ hail: [{ x: 120, z: 62 }] });
  other.go(7), assert.equal(other.seller.step, 'ask', 'whoever waves too far away to get in can wait');
});
test('he finds the way between those who have parked, from as far as he can be heard', () => {
  const s = pavement({}, 11), c = Math.cos(s.car.h), n = Math.sin(s.car.h);
  for (const u of [-1.5, 5.6]) s.g.others.solid.push({ x: s.car.x + c * u - n * 2, z: s.car.z + n * u + c * 2, h: s.car.h, len: 4.3, hw: 0.3, v: 0 });
  s.go(14);
  assert.deepEqual([s.seller.step, s.where(s.seller.who[0])[1] > 0], ['ask', true]);
  s.f.answers.give(1, 'key'), s.go(20);
  assert.deepEqual([s.seller.step, s.fire.man.away, bought.nos], [null, false, { nuts: 1 }], 'and back, and the street seller has heard no no');
});
test('what kept him from a cab at a red light is counted for the log', () => {
  const s = street(), w = new Waits(s.st), red = (secs) => { for (let i = 0; i < secs * 20; i++) s.go(0.05), w.update(true); }, on = () => { s.go(3, 5), w.update(true), (s.f.red = () => false), w.update(true), (s.f.red = () => true); while (s.seller.step) s.go(0.5); };
  s.g.map.open = true, red(4), s.g.map.open = false, on();
  red(9), assert.equal(s.f.answers.give(1, 'key'), true), on();
  for (let i = 0; i < 4; i++) red(6), s.go(1, 1), w.update(true), red(3), on(); // before each he rolls on a little
  assert.deepEqual(s.notes.at(-1), ['waits', { came: 1, reads: 1, 'too soon': 4 }]);
});
test('a cone costs little to draw', () => {
  const g = cone();
  assert.ok(g.index.count / 3 < 900, `${g.index.count / 3} triangles`);
});
test('his tray costs little to draw', () => {
  const g = tray();
  assert.ok(g.index.count / 3 < 5000, `${g.index.count / 3} triangles`);
  assert.ok(g.boundingBox.max.y < 0.35 && g.boundingBox.min.y > -0.2);
  assert.ok(THREE.REVISION);
});

test('where nobody sells in the street, nobody comes, and no passenger says that somebody will', async () => {
  const { CITY } = await import('#here'), { Workshop } = await import('../game/workshop.js');
  const hinted = (pedlars) => { const R = {}; new Workshop({ pedlars, money: 60, done: 0, g: { clock: { now: 0 } } }).board(R); return R.repair?.part; };
  CITY.pedlars = false;
  try {
    const s = street({ money: 60 });
    assert.equal(hinted(CITY.pedlars), undefined);
    s.go(700);
    assert.deepEqual([s.seller.why, s.seller.who, s.notes, s.heard], ['not here', [], [], []]);
  } finally { delete CITY.pedlars; }
  street(), assert.equal(hinted(CITY.pedlars), 'hint');
});
