// The garages in the streets: when one is asked in.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Garages, LATER, STOP, UNCLEAR } from './garages.js';
import { plan } from './stations.js';

const ROW = [100, 50, 0, 10, 4, 1], S = plan(ROW), KERB = -S.kerb;
/** A cab u metres along the street from the door and v from the kerb, on the street if that is less than 0. */
function game({ ride = null, u = 0, v = -1.4, h = 0, speed = 0, stuck = false, hail = [] } = {}) {
  const is = { asks: [], said: [], went: 0 };
  const answers = { now: null, show() {}, ask: (q) => ((answers.now = q), is.asks.push(q), q), drop: (q) => answers.now === q && (answers.now = null) };
  const g = { car: {}, fares: { ride, hail, state: 'free', answers, stuck: () => stuck }, hud: { full: false, toast: (t) => is.said.push(t) } };
  const all = new Garages(g, [ROW], () => is.went++);
  is.put = (u, v, h = 0, speed = 0) => { const [x, z] = S.at(u, KERB + v); Object.assign(g.car, { x, z, h: S.a + h, v: speed }); return is; };
  is.go = (secs) => { for (let t = 0; t < secs; t += 0.1) all.update(0.1, true); return is; };
  is.press = (i) => { const q = answers.now; (answers.now = null), q.give(i, 'button'); return is; };
  return Object.assign(is.put(u, v, h, speed), { g, all, answers });
}

test('whoever is near and slow is asked in, on either side of the street and wherever they stand', () => {
  for (const at of [{}, { u: 14 }, { u: -15 }, { v: -5 }, { v: -11, h: Math.PI }, { v: 1 }, { u: 6, v: 0.5, h: 0.4 }, { speed: 2 }]) assert.equal(game(at).go(1).asks.length, 1, JSON.stringify(at));
});
test('whoever drives past, waits at a light or in a queue, or is somewhere else is not', () => {
  for (const at of [{ speed: 8 }, { speed: 4 }, { v: -5, stuck: true }, { u: 30 }, { v: -25 }]) assert.equal(game(at).go(20).asks.length, 0, JSON.stringify(at));
  assert.equal(game().go(0.3).asks.length, 0, 'nor at once');
  assert.equal(game({ stuck: true }).go(1).asks.length, 1, 'but on the yellow place they are');
  assert.deepEqual([3, 5].map((secs) => game({ u: 12, stuck: true }).go(secs).asks.length), [0, 1], 'and after a while by the kerb');
});
test('the question stays for as long as they are there, and a yes opens it', () => {
  const is = game().go(300);
  assert.deepEqual([is.asks.length, !!is.answers.now, is.asks[0].secs], [1, true, Infinity]);
  assert.equal(is.asks[0].window, false, 'the microphone is not open all that time');
  is.put(10, -4).go(5), assert.ok(is.answers.now, 'also when they move a little');
  assert.equal(is.press(0).went, 1);
  assert.equal(is.go(30).asks.length, 1, 'nor is it put again when they come out');
});
test('it goes when they drive off, and comes when they are back', () => {
  const is = game().go(1);
  is.put(5, -3, 0, 9).go(0.2), assert.equal(is.answers.now, null);
  is.put(8, -3).go(1), assert.equal(is.asks.length, 2, 'they have only turned round');
  is.press(1).go(60), assert.equal(is.asks.length, 2, 'a no is a no');
  is.put(60, -3).go(1), is.put(0, -3).go(1), assert.equal(is.asks.length, 3, 'until they have been away');
  is.put(200, -3).go(0.2), assert.equal(is.answers.now, null);
});
test('whoever drives into the door is in', () => {
  const nose = Math.PI / 2, deep = S.back - KERB - 2.4;
  assert.equal(game({ v: deep, h: nose, speed: 1 }).go(0.5).went, 1);
  assert.equal(game({ v: deep, h: -nose }).go(0.5).went, 1, 'backwards too');
  const is = game({ v: deep, h: nose }).go(0.5);
  is.go(60), assert.deepEqual([is.went, is.asks.length, is.answers.now], [1, 0, null], 'once: they stand there still when they come out');
  const thin = game();
  thin.all.all = [plan([100, 50, 0, 10, 2.5, 1])], Object.assign(thin.g.car, { h: nose, z: thin.all.all[0].at(0, thin.all.all[0].back - 3.1)[1], x: 100 });
  assert.equal(thin.go(0.5).went, 1, 'where the pavement is narrow the tail is still on the street');
  is.put(0, -5).go(1), is.put(0, deep, nose).go(0.5), assert.equal(is.went, 2);
  for (const at of [{ v: deep, h: 0 }, { v: deep, h: nose, u: 6 }, { v: -4, h: nose }, { v: deep, h: nose, ride: {} }]) assert.equal(game(at).go(3).went, 0, JSON.stringify(at));
});
test('with a passenger it says once why nobody asks', () => {
  const is = game({ ride: {} }).go(3);
  assert.deepEqual(is.said, [], 'most stop for a moment');
  is.go(30), assert.deepEqual([is.asks.length, is.said], [0, [LATER]]);
  assert.deepEqual(game({ ride: {}, v: 1 }).go(1.5).said, [LATER], 'sooner on the pavement');
  assert.deepEqual(game({ ride: {}, v: -4, stuck: true }).go(30).said, []);
  is.g.fares.ride = null, is.g.fares.state = 'paying', is.go(3), assert.equal(is.asks.length, 0);
  is.g.fares.state = 'free', is.go(1), assert.equal(is.asks.length, 1, 'and when they have got out it is asked');
});
test('somebody who waves there gets in first', () => {
  const is = game({ u: 8, hail: [{ x: 110, z: 47 }] }).go(1.5);
  assert.equal(is.asks.length, 0);
  is.go(2), assert.equal(is.asks.length, 1);
  is.g.fares.state = 'boarding', is.go(0.2), assert.equal(is.answers.now, null);
});
test('whoever comes by and has never been inside is told that one can go in, three times at most', () => {
  const is = game({ u: 30, speed: 9 }), by = () => (is.put(30, -3, 0, 9).go(0.2), is.put(500, -3, 0, 9).go(0.2));
  is.g.tips = { seen: {}, save() {} };
  for (let i = 0; i < 6; i++) by();
  assert.deepEqual(is.said, [STOP, STOP, STOP]);
  const been = game();
  (been.g.tips = { seen: {}, save() {} }), been.go(1).press(0), (been.said.length = 0);
  been.put(500, -3).go(0.2), been.put(30, -3, 0, 9).go(0.2), assert.deepEqual(been.said, []);
});
test('to words that are neither yes nor no it says what it wants to hear, and nobody is cut off', () => {
  const is = game().go(10), [q] = is.asks;
  is.g.fares.talk = { busy: true };
  is.go(20), assert.equal(q.window, true, 'they are still speaking');
  is.g.fares.talk.busy = false;
  q.again(), is.go(10), assert.deepEqual([is.said, q.window, is.answers.now], [[UNCLEAR], true, q]);
  is.go(2), assert.equal(q.window, false);
});
