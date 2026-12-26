// The big map of /admin without a page: what one points at, and that a place stays where it is while the map grows.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.matchMedia ??= () => ({ matches: false }); // what touch.js asks of a browser
globalThis.location ??= { search: '?q=light' };
globalThis.devicePixelRatio ??= 1;
globalThis.document ??= { body: { classList: { add() {}, contains: () => false } }, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const { Overview } = await import('./overview.js'), { PaperMap } = await import('./hud.js');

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
test('only the map of somebody who drives says that they are not on it', () => {
  const says = (car) => {
    const said = [], g = new Proxy({}, { get: (_, k) => (k === 'fillText' ? (t) => said.push(t) : k === 'measureText' ? () => ({ width: 50 }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
    const nav = { boundary: [], edges: [], names: [], places: { famous: [] }, shut: { on: [], turn: 0 } };
    PaperMap.prototype.draw.call({ c: { clientWidth: W, clientHeight: H }, g, nav, car, view: { x: 0, z: 0, k: 1 }, sea: [], known: { on: new Map() }, guide: null, here: null, paper: { getContext: () => g }, fetch: async () => false, over() {} });
    return said.some((t) => t.includes('πού είστε'));
  };
  assert.equal(says({ x: 0, z: 0, h: 0 }), true);
  assert.equal(says(undefined), false, 'the one in /admin');
});
test('an alcohol test is on the map only while the police stop cars there', () => {
  const m = map(), at = (ms) => (Object.defineProperty(m, 'now', { value: ms, configurable: true }), m.checks.map((c) => c.id));
  m.nav.checks = { on: [{ id: 1, from: 100, to: 200 }, { id: 2, from: 150, to: 300 }] };
  assert.deepEqual([99, 100, 199, 200, 300].map(at), [[], [1], [1, 2], [2], []]);
});
