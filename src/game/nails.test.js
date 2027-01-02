// What a nail salon sells: what it costs, that it stays, and that nobody has anything on their nails who has not been there.
import assert from 'node:assert/strict';
import test from 'node:test';

const kept = {};
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, location: { search: '' }, document: { createElement: () => ({ getContext: () => null }) } });
const { ART, ARTS, COAT, COLOURS, cost, EACH, five, has, painted, put, same } = await import('./nails.js'), { Bought } = await import('./bought.js'), { Chair, SAYS } = await import('../ui/salon.js'), { Salons } = await import('./salons.js'), { plan } = await import('./stations.js');
const red = { colour: 'red', art: '' }, taxi = { colour: 'red', art: 'taxi' };

test('only what is new is paid for, and taking it off is free', () => {
  assert.deepEqual([cost(null, red), cost(null, taxi), cost(red, taxi), cost(taxi, red), cost(taxi, null), cost(taxi, taxi), cost(null, { colour: '', art: 'eye' })], [COAT, COAT + ART, ART, 0, 0, 0, ART]);
  assert.equal(cost(taxi, { colour: 'mint', art: 'taxi' }), COAT + ART, 'a new coat covers the picture');
});
test('what is not on sale is nothing', () => {
  assert.equal(painted(null), null), assert.equal(painted({ colour: 'mud', art: 7 }), null);
  assert.deepEqual(painted({ colour: 'red', art: 'x' }), red);
  for (const all of [COLOURS, ARTS]) assert.equal(new Set(all.map(([id]) => id)).size, all.length);
});
test('a picture goes on two fingers, French on all, and one finger can have what it likes', () => {
  const arts = (l) => five(l).map((n) => n[1]), two = put(red, null, 'art', 'taxi');
  assert.deepEqual([arts(two), five(two).map((n) => n[0]), two.colour, two.art], [['', '', 'taxi', '', 'taxi'], Array(5).fill('red'), 'red', 'taxi']);
  assert.deepEqual(put(red, null, 'art', 'french'), { colour: 'red', art: 'french' });
  const own = put(put(two, 3, 'art', 'eye'), 0, 'colour', 'mint');
  assert.deepEqual(five(own), [['mint', ''], ['red', ''], ['red', 'taxi'], ['red', 'eye'], ['red', 'taxi']]);
  assert.deepEqual(arts(put(own, null, 'art', 'leopard')), ['', '', 'leopard', '', 'leopard']);
  assert.deepEqual(put(two, null, 'art', ''), red), assert.deepEqual(arts(put(two, null, 'colour', 'navy')), arts(two));
  assert.deepEqual([has(two, null, 'art', 'taxi'), has(two, null, 'art', ''), has(two, 0, 'art', ''), has(taxi, null, 'art', 'taxi'), has(own, null, 'colour', 'red')], [true, false, true, false, false]);
  assert.deepEqual([cost(null, two), cost(red, two), cost(two, own), cost(taxi, two), cost(two, null)], [COAT + ART, ART, EACH.coat + EACH.art, 0, 0]);
});
test('who had the same on all ten keeps it, and what is on each finger stays after the page has been opened again', () => {
  new Bought().paint(taxi), assert.deepEqual([new Bought().nails, five(new Bought().nails)], [taxi, Array(5).fill(['red', 'taxi'])]);
  const two = put(red, null, 'art', 'taxi');
  new Bought().paint(two), assert.ok(same(new Bought().nails, two) && !same(two, taxi));
  assert.deepEqual(five(painted({ each: [['mud', 'eye'], 7, null, ['red', 'x']] })), [['', 'eye'], ['', ''], ['', ''], ['red', ''], ['', '']]);
  assert.equal(painted({ each: [] }), null), new Bought().paint(null);
});
test('the nails stay after the page has been opened again, and nobody has any from the start', () => {
  assert.equal(new Bought().nails, null);
  new Bought().paint(taxi);
  assert.deepEqual(new Bought().nails, taxi);
  new Bought().paint(null), assert.equal(new Bought().nails, null);
});
test('one looks for nothing, pays once, and not with what one does not have', () => {
  const notes = [], goods = { nails: null, paint(l) { this.nails = painted(l); } }, fares = { money: 10, spend(e) { this.money -= e; } }, chair = new Chair({ fares, goods, note: (n) => notes.push(n) });
  assert.ok(chair.offer.off), assert.equal(chair.press(), null);
  chair.look = { ...taxi }, assert.deepEqual([chair.offer.off, chair.offer.short, chair.press(), goods.nails, fares.money], [true, 4, 'poor', null, 10]);
  fares.money = 20, assert.equal(chair.press(), 'done');
  assert.deepEqual([fares.money, goods.nails, notes], [6, taxi, [{ nails: 'red:taxi', euros: 14 }]]);
  assert.equal(chair.press(), null), assert.equal(fares.money, 6, 'twice is not paid twice');
  chair.look = { colour: '', art: '' }, assert.equal(chair.press(), 'off'), assert.deepEqual([fares.money, goods.nails], [6, null]);
});
test('she never says anything that only fits a man or a woman', () => { for (const l of Object.values(SAYS).flat()) assert.ok(!/\b(κύριε|κυρία|αγόρι|κορίτσι|κούκλα|φίλε)/i.test(l), l); });
test('one is asked in before a salon, and does not get in by driving into the door', () => {
  const ROW = [100, 50, 0, 10, 4, 1], S = plan(ROW), asks = []; let went = 0;
  const answers = { now: null, show() {}, ask: (q) => ((answers.now = q), asks.push(q), q), drop() { answers.now = null; } }, g = { car: { v: 0 }, fares: { ride: null, hail: [], state: 'free', answers, stuck: () => false }, hud: { full: false, toast() {} } };
  const all = new Salons(g, [ROW], () => went++), put = (v, h) => { const [x, z] = S.at(0, v); Object.assign(g.car, { x, z, h: S.a + h }); for (let t = 0; t < 2; t += 0.1) all.update(0.1, true); };
  put(S.back - 2.4, Math.PI / 2), assert.equal(went, 0);
  put(-S.kerb - 1.4, 0), assert.deepEqual([asks.length, asks[0].to, asks[0].says[0]], [1, 'salon', 'Μπαίνω στο νυχάδικο']);
  answers.now = null, asks[0].give(0), assert.equal(went, 1);
  put(-S.kerb - 1.4, 0), assert.equal(asks.length, 1, 'not while they still stand where they came out');
  const [x, z] = S.at(6, -S.kerb - 1.4);
  Object.assign(g.car, { x, z, v: 3.5 }), all.update(0.1, true), (g.car.v = 0);
  for (let t = 0; t < 2; t += 0.1) all.update(0.1, true);
  assert.equal(asks.length, 2, 'but a little further on they can go in again'), asks[1].give(0), assert.equal(went, 2);
});
