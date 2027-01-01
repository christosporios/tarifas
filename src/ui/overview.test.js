// The big map of /admin without a page: what one points at, and that a place stays where it is while the map grows.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.matchMedia ??= () => ({ matches: false }); // what touch.js asks of a browser
globalThis.location ??= { search: '?q=light' };
globalThis.devicePixelRatio ??= 1;
globalThis.document ??= { body: { classList: { add() {}, contains: () => false } }, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const { Overview, aside, waiting } = await import('./overview.js'), { PaperMap, lost } = await import('./hud.js');

const W = 800, H = 600;
/** A map of 800 by 600 pixels, one to a metre, with these cabs on it. */
function map(...cabs) {
  const m = Object.create(Overview.prototype), told = [];
  return Object.assign(m, {
    nav: { towns: null, nearest: () => null, shut: { off: () => false } }, c: { clientWidth: W, clientHeight: H, getBoundingClientRect: () => ({ x: 0, y: 0, width: W, height: H }) },
    view: { x: 0, z: 0, k: 1 }, taxis: new Map(cabs.map(([id, x, z, trip]) => [id, { id, x, z, at: [x, z], trip }])), day: -1, all: [], picked: null, mouse: null, trip: '', gliding: 0, held: true, fingers: new Map(),
    tell: { hold: (on) => told.push(on) }, told, went: [], draw() {}, halt() {}, go(to) { this.went.push(to); this.view = to; },
  });
}
Object.defineProperty(Overview.prototype, 'events', { get: () => [] });
const press = (m, x, z) => (m.picked = m.find(...m.put([x, z]), 0));

test('of cabs that hide each other every press picks the next one', () => {
  const m = map(['a', 100, 100], ['b', 104, 100], ['c', 300, 0]);
  assert.deepEqual([1, 2, 3].map(() => press(m, 101, 100).taxi), ['a', 'b', 'a']);
  assert.equal(press(m, 300, 0).taxi, 'c');
});
test('an empty place first lets go of what was picked, and only then is picked itself', () => {
  const m = map(['a', 100, 100]);
  press(m, 100, 100);
  assert.equal(press(m, -200, 0), null);
  assert.deepEqual(press(m, -200, 0), { x: -200, z: 0, spot: null });
  assert.equal(press(m, -100, 50).x, -100, 'and the next one takes its place');
});
test('a finger does not have to be as exact as a mouse', () => {
  const m = map(['a', 0, 0]), [a, b] = m.put([22, 0]);
  assert.equal(m.near(a, b).length, 0);
  assert.equal(m.near(a, b, 9).length, 1);
});
test('what is under the mouse stays under it when the wheel turns', () => {
  const m = map(), e = { clientX: 650, clientY: 90 }, at = () => [(650 - W / 2) / m.view.k + m.view.x, (90 - H / 2) / m.view.k + m.view.z].map(Math.round), was = at();
  for (const by of [1.3, 0.4, 0.9]) m.zoom(by, e), assert.deepEqual(at(), was);
});
test('a cab that is picked is brought into sight, with both ends of its ride', () => {
  const m = map(['a', 5000, 0], ['b', 900, 0, { from: [-3000, 0], to: [900, 2000] }]);
  m.picked = { taxi: 'a' }, m.follow();
  assert.ok(m.sees([[5000, 0]]));
  m.picked = { taxi: 'b' }, m.follow();
  assert.ok(m.sees([[-3000, 0], [900, 2000], [900, 0]], 60));
});
test('it stays in sight as it drives, until somebody drags the map away from it', () => {
  const m = map(['a', 0, 0]), a = m.taxis.get('a');
  m.picked = { taxi: 'a' }, m.follow();
  assert.equal(m.went.length, 0, 'it was in sight already');
  a.x = 390, m.follow();
  assert.equal(m.went.length, 1);
  assert.equal(m.view.x, 390);
  m.hold(false), (a.x = 2000), m.follow();
  assert.equal(m.went.length, 1);
  m.back();
  assert.deepEqual([m.view.x, m.held, ...m.told], [2000, true, false, true]);
});
/** What a map says when it is drawn, and how it stands then. */
const drawn = (more) => {
  const said = [], g = new Proxy({}, { get: (_, k) => (k === 'fillText' ? (t) => said.push(t) : k === 'measureText' ? () => ({ width: 50 }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  const nav = { boundary: [], edges: [], names: [], places: { famous: [] }, shut: { on: [], turn: 0 } };
  const m = Object.assign(Object.create(PaperMap.prototype), { c: { clientWidth: W, clientHeight: H }, g, nav, view: { x: 0, z: 0, k: 1 }, sea: [], known: { on: new Map() }, guide: null, here: null, paper: { getContext: () => g }, fetch: async () => false, over() {} }, more);
  m.draw();
  return { m, said, has: (t) => said.some((s) => s.includes(t)) };
};
test('only the map of somebody who drives says roughly where they are, and what shows it exactly', () => {
  const car = { x: 0, z: 0, h: 0 }, both = ({ has }) => [has('Είστε κάπου εδώ'), has('ακριβώς')];
  assert.deepEqual(both(drawn({ car })), [true, true]);
  assert.deepEqual(both(drawn({})), [false, false], 'the one in /admin');
  assert.deepEqual(both(drawn({ car, here: car })), [false, false], 'the first map of a shift shows the cab');
  assert.deepEqual(both(drawn({ car, guide: { line: () => [] } })), [false, false], 'and so does a GPS');
});
test('a ride opens with both its ends and the circle on it', () => {
  const car = { x: 100, z: 100, h: 0 }, { m } = drawn({ car, from: { x: 100, z: 100 }, mark: { x: 100, z: 900 } }), { x, z, k } = m.both(), c = m.ring;
  for (const [a, b] of [[100, 100], [100, 900], [c.x - c.r, c.z - c.r], [c.x + c.r, c.z + c.r]]) assert.ok(Math.abs(a - x) * k <= W / 2 && Math.abs(b - z) * k <= H / 2, `${a} ${b}`);
});
test('the map stays as they left it, until they are in another circle that it does not show', () => {
  const car = { x: 0, z: 0, h: 0 }, { m } = drawn({ car, mark: { x: 3000, z: 0 } }), view = (m.view = { x: 0, z: 0, k: 0.3 });
  car.x = m.ring.x, car.z = m.ring.z, m.turn(); // in the same one still
  assert.equal(m.view, view);
  car.x = 9000, m.turn();
  assert.equal(m.view, null);
});
test('an alcohol test is on the map only while the police stop cars there', () => {
  const m = map(), at = (ms) => (Object.defineProperty(m, 'now', { value: ms, configurable: true }), m.checks.map((c) => c.id));
  m.nav.checks = { on: [{ id: 1, from: 100, to: 200 }, { id: 2, from: 150, to: 300 }] };
  assert.deepEqual([99, 100, 199, 200, 300].map(at), [[], [1], [1, 2], [2], []]);
});
test('a taxi rank says who waits there', () => {
  assert.deepEqual([[[4, 7], 1], [[4], 0], [[], 3]].map(([cabs, folk]) => waiting({ cabs, folk })), ['2 ταξί · 1 πελάτης', '1 ταξί', '3 πελάτες']);
  const m = map();
  m.hear({ now: 0, taxis: [], ranks: [{ key: 'a', cabs: [4], folk: 0 }] });
  assert.equal(m.queues.length, 1);
  m.hear({ now: 0, taxis: [] }), assert.deepEqual(m.queues, [], 'a city server that does not know them yet');
});
test('a jam is picked where it stands, and a cab that is caught in it before it', () => {
  const m = map(['a', 100, 100]);
  m.traffic = { jams: [{ id: 4, x: 104, z: 100 }, { id: 5, x: -200, z: 0 }] };
  assert.deepEqual([press(m, -200, 0), press(m, 101, 100)], [{ jam: 5 }, { taxi: 'a' }]);
});
test('a slow street is drawn on the side on which they drive', () => {
  assert.deepEqual(aside([[0, 0], [10, 0]], 2), [[0, 2], [10, 2]]); // to the east: the south is on the right
  assert.deepEqual(aside([[10, 0], [0, 0]], 2).map((p) => p.map((v) => v + 0)), [[10, -2], [0, -2]]);
});

test('a tap on the map that leads nowhere says why', async () => {
  const { bought } = await import('../game/bought.js'), had = bought.has;
  try {
    bought.has = new Set();
    assert.match(lost(null), /GPS.*στα γκαράζ/, 'on 30 Dec 2026 a driver without one tapped a garage and took the map for broken');
    bought.has = new Set(['gps']);
    assert.deepEqual([lost(null), lost({ free: true })], ['', '']); // it is on its way, and it is there
    assert.match(lost({ free: false }), /ο πελάτης/);
    bought.off = true;
    assert.match(lost(null), /σβηστό/);
  } finally {
    bought.has = had, (bought.off = false);
  }
});
