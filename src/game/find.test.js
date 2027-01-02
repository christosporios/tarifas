// How long it takes to find a passenger.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Fares, RANKS } = await import('./fares.js');
const { First } = await import('./first.js');
const { gaps } = await import('../world/halfup.js');

const PAVED = [[0, 0, 1, 1], [0, 0, 1, 1]], TOWN = { query: (x, z, X, Z) => Array.from({ length: 4 }, () => ({ e: { main: 1, cls: 3, sides: PAVED, pts: [[(x + X) / 2 - 100, (z + Z) / 2], [(x + X) / 2 + 100, (z + Z) / 2]] }, k: 1 })) }; // streets with houses, wherever one looks
/** An empty cab on a plain where a street is wherever one looks for it. done: rides so far. */
function cab(done, state = 'free') {
  const none = () => {}, car = { x: 0, z: 0, h: 0, v: 0, travel: 500 }, people = { actors: [], side: (e) => [e.x, e.z, 1, 0] };
  const nav = { nearest: (x, z, _, ok) => { const e = { x, z, len: 100, one: 1, name: 1, sides: PAVED, main: 1, cls: 3, hw: 3 }; return !ok || ok(e) ? { e, s: 50, x, z, d: 0 } : null; }, names: {}, hash: TOWN, shut: { off: () => false } };
  const f = Object.assign(Object.create(Fares.prototype), { t: 10, state, stopFor: 0, stars: [], done, good: done, hail: [], empty: 0, unseen: 0, wait: 99, bound: null, shift: 0, lately: ['Syntagma'], answers: {}, detour: { update: none }, converse: none, riding: none, expect: none });
  f.g = { car, nav, people, hud: { prompt: none }, sound: { say: none }, weather: { rain: 0 }, cabin: {}, record: { note: none }, first: { on: false, next: none } };
  return f;
}
/** So many seconds in which nobody comes into sight. Returns when somebody new stood close by. */
function pass(f, secs) {
  const at = [];
  for (let t = 0.05; t < secs; t += 0.05) {
    f.update(0.05);
    for (const p of [...f.hail]) if (Math.hypot(p.x, p.z) < 175 && !p.old) (p.old = true), Math.abs(p.z) < p.x && at.push(t), f.drop(p);
  }
  return at;
}
const alone = (f) => ((f.waving = function (p, ahead, d, dt) { this.unseen += dt; }), f); // whoever is there is not seen

test('few people look for a cab, but many for the first two passengers of somebody new', () => {
  const most = (done, state) => { const f = cab(done, state); let n = 0; for (let k = 0; k < 400; k++) f.t += 0.01, f.unseen = 0, f.update(0.001), (n = Math.max(n, f.hail.length)); return n; };
  assert.deepEqual([[0, 'free'], [0, 'ride'], [1, 'free'], [2, 'free'], [2, 'ride'], [3, 'free'], [20, 'free']].map((a) => most(...a)), [7, 3, 7, 3, 2, 2, 2]);
});
test('somebody new soon finds one ahead, everybody else only after a while', () => {
  const next = (done) => { const f = alone(cab(done)); f.addHailer = ((add) => function (min, ...o) { return min === 80 ? add.call(this, min, ...o) : null; })(f.addHailer); return pass(f, 260)[0]; };
  assert.ok(next(0) < 8, 'the first one');
  for (const r of RANKS) { const t = next(r.from || 2), quiet = r.quiet * (r.from ? 1.25 : 1); assert.ok(t > quiet && t < quiet + 8, `${r.el}: ${t} s`); } // a quarter longer after three rides
  assert.ok(next(2) < 40 && next(3) > 115, 'and a beginner too');
});
test('nor does somebody wait who has driven for long, but never here', () => {
  const first = (o) => { const f = alone(Object.assign(cab(40), o)); f.addHailer = ((add) => function (min, ...o) { return min === 80 ? add.call(this, min, ...o) : null; })(f.addHailer); return pass(f, 30)[0]; };
  assert.ok(first({ lately: [] }) < 8, 'the first one in a new city');
  assert.equal(first({ lately: [], shift: 1 }), undefined, 'the second one');
  assert.equal(first({}), undefined, 'where they have driven before');
});
test('the second passenger ever is as easy to find as the first', () => {
  const next = (done) => { const f = alone(cab(done)); f.addHailer = ((add) => function (min, ...o) { return min === 80 ? add.call(this, min, ...o) : null; })(f.addHailer); return pass(f, 60)[0]; };
  assert.ok(next(1) < 8 && next(2) > 30);
  assert.deepEqual([cab(1).outward().share, cab(2).outward().share], [0, RANKS[0].out], 'nor do they go far');
});
test('whoever has just been paid for the first time sees the next one at once, and the sign and the paper say where', () => {
  const f = Object.assign(cab(1, 'leaving'), { wait: 5, paper: 13 }), said = [], paper = [];
  Object.assign(f.g, { hud: { prompt: (s) => said.push(s), receipt: (r) => paper.push(r) }, first: new First({ fares: f }) });
  f.g.nav.at = () => [0, 0, 1, 0];
  const [p, seen] = f.beckon();
  assert.ok(seen && p.x > 20 && p.x < 140 && Math.abs(p.z) < p.x * 0.6, `${p.x} ${p.z}`);
  assert.match(f.whereTo(p, seen), /^\d+0 μέτρα μπροστά, (δεξιά|αριστερά)$/);
  Object.assign(p, { x: 60, z: 5 });
  f.update(0.05);
  assert.deepEqual([f.sees === p, p.wave > 0, said.at(-1)], [true, true, 'Ο επόμενος πελάτης κάνει νόημα δεξιά. Σταματήστε κοντά του'], 'while the first one is still walking away');
  f.g.car.v = 5, f.update(0.05);
  assert.deepEqual(paper, [null], 'driving on puts the paper away');
  f.g.car.v = 0, f.hail = [{ x: 0, z: 210, h: 0, wave: 0 }], f.addHailer = () => null, f.update(0.05);
  assert.equal(said.at(-1), 'Επόμενος πελάτης: 200 μέτρα από εδώ, στα δεξιά σας');
  const g = Object.assign(cab(2, 'leaving'), { wait: 5 });
  g.hail = [{ x: 60, z: 5, h: 0, wave: 0 }], g.update(0.05);
  assert.deepEqual([g.sees, g.hail[0].wave], [undefined, 0], 'after the second one they look for nobody yet');
});
test('those left over from the first search do not make the second one easy', () => {
  const f = cab(0, 'ride');
  for (const x of [100, 200, 300, 350, 400, 450, 500]) f.hail.push({ x, z: 0, h: 0, wave: 0 });
  f.update(0.05);
  assert.deepEqual(f.hail.map((p) => p.x), [100, 200, 500], 'only as many as there should be, or near enough to be seen');
});
test('where cars are parked half on the pavement they wait where there is a gap between them', () => {
  const e = { i: 7, len: 240, name: 1, main: 1, cls: 3, one: 0, fwd: [2], kerbside: 1.3, kerbleft: 1.3, sides: [[0, 0, 1, 1], [0, 0, 1, 1]] }, f = cab(20), at = new Set();
  f.g.nav = { hash: TOWN, nearest: (x, z, _, ok) => (!ok || ok(e) ? { e, s: 20 + Math.random() * 200, x, z, d: 0 } : null), at: () => [0, 0, 1, 0], names: {}, shut: { off: () => false } };
  f.g.people.side = (_, s, side) => (at.add(`${side} ${s}`), [s, side, 1, 0]);
  for (let k = 0; k < 200; k++) f.hail.length = 0, f.addHailer(0, 5);
  assert.deepEqual([...at].sort(), [1, -1].flatMap((side) => gaps(e, side).map((s) => `${side} ${s}`)).sort());
});
test('the yellow «Ταξί!» stands over whoever waves, at every rank', () => {
  const camera = { position: { x: 0, y: 1.4, z: 0 }, matrixWorld: { elements: [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0] }, projectionMatrix: { elements: [1, 0, 0, 0, 0, 1] } }; // it looks along x, as the cab does
  for (const { from, el } of RANKS) {
    const f = cab(from), at = [];
    Object.assign(f.g, { city: { H: () => 0, hides: () => false }, map: { open: false } });
    Object.assign(f.g.hud, { lead() {}, flag: (x) => at.push(x !== null) });
    f.sees = { x: 40, z: 3 };
    f.point(camera);
    f.g.map.open = true, f.point(camera);
    f.g.map.open = false, f.state = 'ride', f.ride = {}, f.point(camera);
    assert.deepEqual(at, [true, false, false], el);
  }
});
test('but not through a house', () => {
  const camera = { position: { x: 0, y: 1.4, z: 0 }, matrixWorld: { elements: [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0] }, projectionMatrix: { elements: [1, 0, 0, 0, 0, 1] } };
  const f = cab(20), at = [], asked = [];
  let house = true;
  Object.assign(f.g, { city: { H: () => 0, hides: (...a) => (asked.push(a), house) }, map: { open: false } });
  Object.assign(f.g.hud, { lead() {}, flag: (x) => at.push(x !== null) });
  f.sees = { x: 40, z: 3 };
  f.point(camera), f.point(camera), (house = false), f.point(camera), (f.t += 0.11), f.point(camera);
  assert.deepEqual([at, asked], [[false, false, false, true], [[0, 1.4, 0, 40, 2.35, 3], [0, 1.4, 0, 40, 2.35, 3]]], 'and it is not asked for every picture');
  house = true, (f.sees = { x: 50, z: 3 }), f.point(camera);
  assert.equal(at.at(-1), false, 'somebody else: at once');
});
test('on a motorway nobody waves, and nobody turns up', () => {
  const f = cab(0), said = [], far = { x: 0, z: 0, len: 100, one: 1, name: 1, cls: 0, speed: 90, main: 1, hw: 5, sides: [null, null] };
  f.g.nav.nearest = (x, z, _, ok) => (!ok || ok(far) ? { e: far, s: 50, x, z, d: 0 } : null), f.g.sound.say = (s) => said.push(s);
  f.hail = [{ x: 20, z: 8, h: 0, wave: 0 }], f.waving = (p) => said.push(p);
  for (let k = 0; k < 200; k++) f.update(0.05);
  assert.deepEqual([f.hail.length, f.hail[0].wave, said.some(Boolean)], [1, 0, false]);
  f.g.nav = cab(0).g.nav, f.hail[0].x = 60, f.askRoad = 0, f.update(0.05);
  assert.ok(said.at(-1).x > 0 && f.hail[0].wave > 0, 'as soon as the cab is off it they do');
});
