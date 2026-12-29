import test from 'node:test';
import assert from 'node:assert/strict';
import { Tips } from './tips.js';
import { bought } from './bought.js';

const game = () => {
  const g = { said: [], notes: [], car: { v: 0, x: 0, z: 0, against: 'tree' }, freed: [], free: (by) => g.freed.push(by) > 0, hud: { tip: (key, text) => g.said.push([key, text]), toast() {} }, record: { note: (...n) => g.notes.push(n), use() {} } };
  return g;
};
test('without a pass the talk key shows the way to one, where there is one, and that is written down once a shift', () => {
  const g = Object.assign(game(), { used: 0 }), shown = [];
  g.record.use = () => g.used++;
  const tips = new Tips(g, null), talk = (is) => ({ offers: (secs) => is && shown.push(secs) > 0 });
  tips.unheard(talk(false)); // no passenger, or nothing for sale
  assert.deepEqual([g.notes.length, g.used], [0, 1]);
  for (let n = 0; n < 5; n++) tips.unheard(talk(true));
  assert.deepEqual([shown.length, g.used, g.notes], [5, 6, [['pass', { at: 'key' }]]]);
  new Tips(g, {}).unheard(talk(true));
  assert.deepEqual(g.notes.at(-1), ['pass', { at: 'button' }], 'on a phone');
});
test('the button says in words that one can talk with the first three passengers, or until they have opened the page about it', () => {
  const tips = new Tips(game(), null), ride = {}, rides = (n) => Array.from({ length: n }, () => tips.shows({}));
  for (let n = 0; n < 9; n++) assert.equal(tips.shows(ride), true, 'one passenger, however often we ask');
  assert.deepEqual(rides(3), [true, true, false]);
  assert.equal(tips.shows(ride), true, 'it does not go in the middle of a ride');
  const other = new Tips(game(), null);
  assert.equal(other.shows({}), true);
  other.knows();
  assert.equal(other.shows({}), false);
});

const push = (tips, secs, gas = 1) => {
  let stuck;
  for (let t = 0; t < secs; t += 0.03) stuck = tips.blocked(0.03, gas);
  return stuck;
};

test('whoever pushes against a tree hears how to back out, once each time and three times in all', () => {
  const g = game(), tips = new Tips(g, null);
  assert.equal(push(tips, 1), false, 'not at once: anybody starts slowly');
  assert.equal(push(tips, 5), true);
  assert.deepEqual([g.said.length, g.said[0][0]], [1, 'S']);
  for (let n = 0; n < 4; n++) push(tips, 0.1, 0), push(tips, 2);
  assert.deepEqual([g.said.length, g.notes.length, g.notes.at(-1)[1].told], [3, 5, false]);
});
test('nobody hears it who moves, stands without gas, or goes backwards', () => {
  const g = game(), tips = new Tips(g, {});
  assert.equal(push(tips, 9, 0), false);
  g.car.v = 3;
  assert.equal(push(tips, 9), false);
  g.car.v = -3;
  assert.equal(push(tips, 9), false);
  g.car.v = 0.1;
  assert.equal(push(tips, 2), true);
  assert.deepEqual(g.said.map(([key]) => !!key), [false], 'with thumbs there is no key');
});
test('whoever stays stuck is put back on the road, and behind other cars that takes longer: it may be a red light', () => {
  const g = game(), tips = new Tips(g, {}), tries = (secs) => { for (let t = 0; t < secs; t += 5) push(tips, 2.5), push(tips, 2.5, 0); };
  tries(20);
  assert.equal(g.freed.length, 0);
  tries(10);
  assert.deepEqual(g.freed, ['tree']);
  (g.car.against = 'car'), (g.car.x += 50); // somewhere else
  tries(60);
  assert.equal(g.freed.length, 1);
  tries(25);
  assert.deepEqual([g.freed, g.notes.filter(([n]) => n === 'freed').length], [['tree', 'car'], 2]);
});
test('whoever is held by somebody who stands across their way does not wait as long as in a queue', () => {
  const tries = (across, secs) => {
    const g = game(), tips = new Tips(g, {});
    (g.car.against = 'car'), (g.car.across = across);
    for (let t = 0; t < secs; t += 5) push(tips, 2.5), push(tips, 2.5, 0);
    return [g.freed, g.notes.filter(([n]) => n === 'freed').map(([, it]) => it.across)];
  };
  assert.deepEqual(tries(true, 20), [[], []]);
  assert.deepEqual(tries(true, 30), [['car'], [true]]);
  assert.deepEqual(tries(false, 60), [[], []], 'a red light');
});
test('but not whoever gets on, if only slowly, or has stopped trying', () => {
  const g = game(), tips = new Tips(g, {});
  for (let n = 0; n < 30; n++) push(tips, 2), (g.car.x += 5);
  push(tips, 3), push(tips, 60, 0);
  assert.equal(g.freed.length, 0);
});
/** Back and forth between two things that stand `room` metres apart, as somebody does who is boxed in: never still, never on the gas for long. */
const rock = (g, tips, secs, room, ends, step = 2) => {
  for (let t = 0; t < secs; t += 0.03) {
    const on = Math.floor(t / step) % 2, part = (t % step) / step;
    g.car.x = room * (on ? 1 - part : part), g.car.v = on ? -room / step : room / step;
    g.car.against = part > 0.9 ? ends[on] : null;
    tips.blocked(0.03, on ? 0 : 1, on ? 1 : 0);
  }
};
test('whoever goes back and forth between a tree and a lorry is helped as soon as one who only pushes', () => {
  const g = game(), tips = new Tips(g, {});
  rock(g, tips, 24, 6, ['tree', 'car']);
  assert.equal(g.freed.length, 0);
  rock(g, tips, 6, 6, ['tree', 'car']);
  assert.deepEqual([g.freed, g.notes.at(-1)[0], g.notes.at(-1)[1].by], [['tree'], 'freed', 'tree']);
});
test('between two cars it may be a queue, but not on the pavement', () => {
  const g = Object.assign(game(), { nav: { offRoad: () => false } }), tips = new Tips(g, {});
  rock(g, tips, 60, 3, ['car', 'car']);
  assert.equal(g.freed.length, 0);
  rock(g, tips, 20, 3, ['car', 'car']);
  assert.deepEqual(g.freed, ['car']);
  g.nav.offRoad = () => true;
  rock(g, tips, 30, 3, ['car', 'car']);
  assert.deepEqual(g.freed, ['car', null]);
});
test('nobody is moved who turns without touching anything, or while somebody gets in, and if there is no empty road it is tried again', () => {
  const g = Object.assign(game(), { fares: { state: 'free' } }), tips = new Tips(g, {});
  rock(g, tips, 90, 6, [null, null]);
  g.fares.state = 'boarding', rock(g, tips, 40, 6, ['tree', 'wall']);
  assert.equal(g.freed.length, 0);
  g.fares.state = 'free', (g.free = (by) => g.freed.push(by) > 1);
  rock(g, tips, 24, 6, ['tree', 'wall']);
  assert.deepEqual([g.freed.length, g.notes.map(([n, m]) => n === 'freed' && m.free)], [2, [false, true]]);
});
test('whoever is in a house is brought out after a few seconds, also without trying, but not while somebody gets in', () => {
  const g = Object.assign(game(), { fares: { state: 'free' } }), tips = new Tips(g, {});
  g.car.against = null, (g.car.indoors = true);
  push(tips, 1.5, 0);
  assert.equal(g.freed.length, 0, 'not at once');
  g.fares.state = 'boarding', push(tips, 10, 0);
  assert.equal(g.freed.length, 0);
  g.fares.state = 'free', push(tips, 4, 0);
  assert.deepEqual([g.freed, g.notes.at(-1)], [['house'], ['freed', { by: 'house', free: true, at: [0, 0] }]]);
  g.car.indoors = false, push(tips, 30, 0);
  assert.equal(g.freed.length, 1);
  g.car.indoors = true, (g.free = (by) => g.freed.push(by) < 0); // no empty road near by: tried again in a while, not every second
  push(tips, 40, 0);
  assert.equal(g.freed.length, 3);
});
test('whoever drives off the map is brought back at once, and again only when there was a road for it', () => {
  const g = Object.assign(game(), { fares: { state: 'ride' }, ended: (x) => x > 100 }), tips = new Tips(g, {});
  g.car.against = null, (g.car.x = 99);
  push(tips, 5, 1);
  assert.equal(g.freed.length, 0);
  g.car.x = 120, (g.free = (by) => (g.car.x = 0, g.freed.push(by) > 0));
  push(tips, 1, 1);
  assert.deepEqual([g.freed, g.notes.at(-1)], [['map'], ['freed', { by: 'map', free: true, at: [120, 0] }]]);
  g.car.x = 120, (g.free = (by) => g.freed.push(by) < 0);
  push(tips, 11, 1);
  assert.equal(g.freed.length, 4);
});
test('a GPS that is switched off says at once how it comes on again, in three shifts and once in each', () => {
  const store = {}, shift = (touch) => {
    const g = Object.assign(game(), { fares: { talk: {}, queue: [], hush: 0 }, first: {} }), tips = new Tips(g, touch);
    for (let t = 0; t < 30; t++) tips.update(1);
    return g.said.map(([, text]) => text).filter((text) => /σβηστό/.test(text));
  };
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) }, globalThis.innerHeight = 1, globalThis.innerWidth = 2;
  bought.add('gps');
  assert.deepEqual(shift(true), [], 'it is on');
  bought.off = true;
  assert.deepEqual([1, 2, 3, 4].map(() => shift(true).length), [1, 1, 1, 0]);
  bought.clear(), delete globalThis.localStorage, delete globalThis.innerHeight, delete globalThis.innerWidth;
});
