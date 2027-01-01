// The map with every shop: which of them have a sign, which only a dot, and who is offered it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { packed } from '../../tools/atlas.mjs';
import { PRICES } from '../game/bought.js';
import { stock } from '../world/stock.js';
import { Atlas, KINDS, aside, laid, unpack } from './atlas.js';

const row = (n, kind = 'coffee', step = 9) => Array.from({ length: n }, (_, i) => ({ kind, x: i * step, z: 0, name: '', turn: i }));
const screen = [400, 300], at = (k, x = 0, z = 0) => ({ x, z, k });

test('the list comes out of its file as it went in, the rare ones first', () => {
  const kinds = { coffee: Array.from({ length: 500 }, (_, i) => [i * 3 - 700, (i * 37) % 90, i % 3 ? '' : `Καφέ ${i}`]), kiosk: [[-20, 4, ''], [-20, 9, ''], [31, -7, '']] }, all = unpack(packed(kinds));
  assert.equal(all.length, 503);
  assert.deepEqual(new Set(all.slice(0, 3).map((p) => p.kind)), new Set(['kiosk']));
  for (const [kind, list] of Object.entries(kinds)) assert.deepEqual(all.filter((p) => p.kind === kind).map((p) => [p.x, p.z, p.name]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), list);
  assert.deepEqual(unpack({ balloons: [[0], [0], ''] }), [], 'an older page leaves out what it has no sign for');
});
test('whatever is sold has a sign and a word', () => {
  for (const kind of Object.keys(stock([], [], 0, 0))) assert.ok(KINDS[kind]?.word && KINDS[kind].sign, kind);
});
test('no sign lies on another or on a name, and nothing in sight gets lost', () => {
  for (const k of [0.1, 0.5, 1, 1.6]) {
    const name = [0, 0, 40, 7, 0.4], { signs, dots } = laid(row(60), at(k, 200), screen, { words: [name] }, 25), seen = row(60).filter((p) => Math.abs(p.x - 200) * k <= 210);
    assert.equal(signs.length + dots.length, seen.length);
    signs.forEach(([, a, u], i) => signs.slice(i + 1).forEach(([, b, v]) => assert.ok(Math.hypot(a - b, u - v) >= 25)));
  }
  assert.equal(laid(row(1), at(1), screen, { words: [[200, 150, 30, 7]] }, 25).signs[0][2], 167, 'beside the word');
  assert.deepEqual(laid(row(1), at(1), screen, { words: [[200, 150, 30, 7], [200, 170, 30, 7]] }, 25).signs, [], 'and where another one is, only a dot');
});
test('a petrol station has its sign on a street name too, but not on that of a taxi rank', () => {
  const words = [[200, 150, 30, 7], [200, 167, 30, 7]], [pump] = row(1, 'fuel').map((p) => ({ ...p, few: true }));
  assert.equal(laid([pump], at(1), screen, { words }, 25).signs.length, 1);
  assert.equal(laid([pump], at(1), screen, { posts: words }, 25).signs.length, 0);
});
test('the first of them keep their signs while the map grows', () => {
  const small = laid(row(40), at(0.5, 100), screen, {}, 25).signs.map(([p]) => p.x), large = laid(row(40), at(1, 100), screen, {}, 25).signs.map(([p]) => p.x);
  assert.ok(small.filter((x) => Math.abs(x - 100) < 200).every((x) => large.includes(x)));
});
test('a dot on a word goes to its own side of it', () => {
  assert.deepEqual(aside([[100, 100, 40, 7]], 110, 103, 3), [110, 110]);
  assert.deepEqual(aside([[100, 100, 40, 7]], 110, 98, 3), [110, 90]);
  assert.deepEqual(aside([[100, 100, 40, 7]], 110, 130, 3), [110, 130]);
  const [a, b] = aside([[100, 100, 40, 7, Math.PI / 2]], 104, 90, 3);
  assert.deepEqual([Math.round(a), Math.round(b)], [110, 90]);
});

/** A page with as much of a browser as these two boxes need. */
function shown(shop, here = null) {
  const node = () => ({ children: [], dataset: {}, setAttribute(k, v) { this[k] = v; }, append(...l) { this.children.push(...l); }, replaceChildren(...l) { this.children = l; }, blur() {} });
  globalThis.document = { createElement: node };
  const drawn = [], map = { here, open: true, view: { x: 0, z: 0, k: 1 }, c: { clientWidth: 400, clientHeight: 600 }, draw() { drawn.push(this.view.k); }, zoom(by) { this.view.k *= by; } };
  const a = new Atlas(node(), map, { price: PRICES.atlas, has: false, ready: true, money: 0, use() {}, buy() { return (this.has = this.money >= this.price); }, ...shop });
  a.coming = Promise.resolve([...row(3), { kind: 'kiosk', x: 1000, z: 0, name: '', turn: 0 }]);
  return a.show(), { a, map, drawn };
}
test('the offer comes after the first ride, says what is missing, and makes room for the map', async () => {
  assert.equal(shown({ ready: false }).a.offer.hidden, true);
  assert.equal(shown({}, { x: 0, z: 0 }).a.offer.hidden, true, 'not on the first page of a shift');
  const poor = shown({ money: PRICES.atlas - 5.3 }).a;
  assert.deepEqual([poor.offer.hidden, poor.offer.disabled, /λείπουν 6 €/.test(poor.offer.innerHTML)], [false, true, true]);
  const { a } = shown({ money: PRICES.atlas });
  assert.deepEqual([a.offer.disabled, a.legend.hidden], [false, true]);
  a.offer.onclick();
  await a.fetch();
  assert.deepEqual([a.offer.hidden, a.legend.hidden, a.legend.children.map((b) => b.dataset.kind)], [true, false, ['coffee', 'kiosk']], 'and only what there is in this city');
});
const some = (...at) => () => at.map(([x, z]) => ({ x, z }));
test('garages and ranks are buttons for everybody, before one pays for the shops and after', async () => {
  const { a, map } = shown({}), kinds = () => a.legend.children.map((b) => b.dataset.kind);
  assert.equal(a.legend.hidden, true, 'nothing to pick');
  Object.assign(map, { garages: some([5, 5]), ranks: some([9, 9]) }), a.show();
  assert.deepEqual([a.legend.hidden, a.offer.hidden, kinds()], [false, false, ['garage', 'rank']]);
  map.here = {}, a.show(), assert.equal(a.legend.hidden, true, 'not on the first page of a shift');
  const all = shown({ has: true });
  Object.assign(all.map, { garages: some([5, 5]) }), await all.a.fetch();
  assert.deepEqual(all.a.legend.children.map((b) => b.dataset.kind), ['garage', 'coffee', 'kiosk']);
});
test('whoever picks the garages sees all of them, and no shop with them', async () => {
  const { a, map } = shown({ has: true }), at = [[-4000, 100], [3000, -2000], [500, 6000]];
  map.garages = some(...at), await a.fetch();
  a.legend.children[0].onclick({ detail: 1 });
  assert.equal(a.only, 'garage');
  for (const [x, z] of at) assert.ok(Math.abs(x - map.view.x) * map.view.k <= 200 && Math.abs(z - map.view.z) * map.view.k <= 300);
  a.draw(new Proxy({}, { get: () => assert.fail('a shop') }), map.view, [400, 600], { words: [], posts: [] });
});
test('friends who drive here are a button for everybody, and all of them are shown, no nearer than before', async () => {
  const { a, map } = shown({}), k = map.view.k;
  map.garages = some([5, 5]), map.mates = some([300, 40]), a.show();
  assert.deepEqual(a.legend.children.map((b) => b.dataset.kind), ['garage', 'mate']);
  a.legend.children[1].onclick({ detail: 1 });
  assert.deepEqual([a.only, map.view.k], ['mate', k]);
  assert.ok(Math.abs(300 - map.view.x) * k <= 200 && Math.abs(40 - map.view.z) * k <= 300);
  map.mates = some([-4000, 0], [4000, 0]), a.pick('mate'), a.pick('mate'), assert.ok(map.view.k < k);
  map.mates = some(), a.list();
  assert.deepEqual([a.only, a.legend.children.map((b) => b.dataset.kind)], [null, ['garage']], 'the last one has gone home');
});
test('the other cabs go off the map and come back, the friends stay, and the next time it is the same', () => {
  const kept = new Map(), was = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) } });
  try {
    const open = () => { const s = shown({}); return (s.map.garages = some([5, 5])), (s.map.mates = some([300, 40])), (s.map.rest = some([9, 9])), s.a.show(), s; };
    const { a, drawn } = open(), [garage, mate, cab] = a.legend.children, press = (b) => b.onclick({ detail: 1 });
    assert.deepEqual([cab.dataset.kind, cab.role, cab['aria-checked'], a.cabs], ['cab', 'switch', 'true', true]);
    press(garage), press(cab);
    assert.deepEqual([a.cabs, a.only, cab['aria-checked'], garage['aria-pressed'], drawn.length], [false, 'garage', 'false', 'true', 2], 'what is picked stays');
    assert.equal(open().a.cabs, false, 'the next time too');
    press(cab), assert.deepEqual([a.cabs, open().a.cabs], [true, true]);
    press(mate), assert.deepEqual([a.cabs, cab['aria-checked']], [false, 'false'], 'friends alone');
    press(cab), assert.deepEqual([a.cabs, a.only], [true, null], 'and one tap brings the others back');
    a.map.rest = some(), a.list(), assert.ok(!a.legend.children.some((b) => b.dataset.kind === 'cab'), 'nobody else drives here');
  } finally {
    if (was) Object.defineProperty(globalThis, 'localStorage', was);
    else delete globalThis.localStorage;
  }
});
test('whoever has it with the pass sees it at once, picks a kind, and gets all of them back', async () => {
  const { a, map } = shown({ has: true }), [coffee, kiosk] = (await a.fetch(), a.legend.children), press = (b) => b.onclick({ detail: 1 });
  assert.equal(a.offer.hidden, true);
  press(coffee), assert.deepEqual([a.only, map.view.k, coffee['aria-pressed'], kiosk['aria-pressed']], ['coffee', 1, 'true', 'false']);
  press(kiosk), assert.equal(a.only, 'kiosk'), assert.ok(1000 * map.view.k <= 170 + 1e-6 && map.view.k > 0.1, 'the nearest one comes into sight');
  press(kiosk), assert.equal(a.only, null);
});
