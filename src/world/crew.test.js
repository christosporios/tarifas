import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY } from '#here';

globalThis.location ??= { search: '?q=light' };
Object.defineProperty(globalThis, 'navigator', { value: { vendor: 'Apple Computer, Inc.', platform: 'iPhone' } });
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }), documentElement: { style: {} } };
CITY.worker = () => new FakeWorker();
class FakeWorker {
  heard = [];
  postMessage(m) { this.heard.push(m.type); }
  terminate() { this.over = true; }
  answers(data) { this.onmessage({ data }); }
}
const { City } = await import('./city.js');

/** A city of which there is nothing but who builds it. */
function crew(n) {
  const c = Object.assign(Object.create(City.prototype), { workers: [], round: [], ready: [], missed: () => {}, faults: [], first: { type: 'init' }, exists: new Map([['1_2', 'map']]), chunks: new Map() });
  c.onMissed = (e) => c.faults.push(e);
  const all = Array.from({ length: n }, () => new FakeWorker());
  for (const W of all) c.hire({ W });
  return [c, all];
}
const ask = (c) => { const chunk = {}; c.chunks.set('1_2', chunk); return c.request(1, 2, 'base', chunk); };

test('a worker that is only slow to come is not stopped, and builds once it is there', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A]] = crew(1);
  CITY.alone = () => new Promise(() => {});
  assert.ok(ask(c));
  t.mock.timers.tick(20e3), t.mock.timers.tick(1000);
  assert.deepEqual([c.workers.length, A.over, c.faults], [0, undefined, ['worker: silent']]);
  assert.equal(c.chunks.has('1_2'), false, 'somebody else is asked for it');
  A.answers({ up: true });
  assert.deepEqual([c.workers.length, A.heard], [1, ['init', 'base', 'south', 'dytika']]);
  A.answers({ type: 'base', i: 1, j: 2, from: 'map' });
  assert.equal(c.ready.length, 0, 'nobody waits for that one any more');
  assert.ok(ask(c)), A.answers({ type: 'base', i: 1, j: 2, from: 'map' });
  assert.equal(c.ready.length, 1);
});

test('without any worker the page builds the city, and tries again until it can', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A]] = crew(1), quiet = async () => { for (let i = 0; i < 9; i++) await null; };
  let tries = 0;
  CITY.alone = async () => { if (++tries < 3) throw new Error('no connection'); return { work() {} }; };
  A.onerror({ message: 'blocked' });
  assert.equal(A.over, true);
  for (const ms of [0, 3e3, 6e3]) t.mock.timers.tick(ms), await quiet();
  assert.deepEqual([tries, c.workers.length, c.workers[0].page], [3, 1, true]);
  assert.deepEqual(c.faults, ['worker: blocked', 'no workers: no connection', 'no workers: no connection']);
  // one of the others comes after all: the page does no more than it has begun
  assert.ok(ask(c));
  const [page] = c.workers, B = { asked: new Map(), most: 3, say() {} };
  c.late(B);
  c.exists.set('3_4', 'map'), c.chunks.set('3_4', {});
  assert.ok(c.request(3, 4, 'base', c.chunks.get('3_4')));
  c.hear(page, { type: 'base', i: 1, j: 2, from: 'map' });
  assert.deepEqual([c.ready.length, page.asked.size, B.asked.size], [1, 0, 1]);
  assert.ok(c.request(3, 4, 'detail', c.chunks.get('3_4')) && c.request(1, 2, 'detail', c.chunks.get('1_2')));
  assert.deepEqual([page.asked.size, B.asked.size], [0, 3]);
});

test('when the connection of a silent one breaks, another one is sent for', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A]] = crew(1), sent = [];
  CITY.alone = () => new Promise(() => {}), CITY.worker = () => (sent.push(new FakeWorker()), sent.at(-1));
  t.mock.timers.tick(20e3), t.mock.timers.tick(1000);
  A.onerror({ message: 'NetworkError' }), t.mock.timers.tick(5e3);
  assert.deepEqual([sent.length, c.workers.length], [1, 0]);
  sent[0].answers({ up: true });
  assert.equal(c.workers.length, 1);
});

test('of two that are sent for the same work only the first to come stays', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A, B]] = crew(2), [a, b] = c.workers, more = [new FakeWorker(), new FakeWorker()];
  c.hire({ W: more[0], twin: a }, true), c.hire({ W: more[1], twin: b }, true);
  assert.ok(ask(c)), assert.equal(a.asked.size, 1);
  more[0].answers({ up: true });
  assert.deepEqual([A.over, c.workers.length, c.workers.includes(a), c.chunks.has('1_2')], [true, 2, false, false], 'what the silent one was asked for is asked for again');
  B.answers({ up: true });
  assert.deepEqual([B.over, more[1].over, c.workers.includes(b), c.workers.length, c.faults], [undefined, true, true, 2, []]);
  t.mock.timers.tick(20e3), t.mock.timers.tick(1000);
  assert.deepEqual([c.workers.length, c.faults], [2, []]);
});

test('when nobody has come for long, their code is brought for as many as are missing', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A, B]] = crew(2), started = [], quiet = async () => { for (let i = 0; i < 40; i++) await new Promise(setImmediate); };
  Object.assign(globalThis.location, { origin: 'https://taxi.gr', href: 'https://taxi.gr/' });
  globalThis.Worker = class extends FakeWorker { constructor(url) { super(), started.push([url, this]); } };
  globalThis.fetch = async () => new Response('');
  CITY.worker = () => new Worker(new URL('/w.js#params=' + encodeURIComponent('[["/a.js"]]'), location.href));
  void c.watch(9);
  A.answers({ up: true });
  for (let s = 0; s < 9; s++) t.mock.timers.tick(1000), await quiet();
  assert.equal(started.length, 1);
  assert.deepEqual(started[0][1].heard, ['init']);
  started[0][1].answers({ up: true });
  assert.deepEqual([B.over, c.workers.length, c.faults], [true, 2, []]);
});

test('on an iPhone a worker that has built its share goes for a fresh one, once that is there and it has nothing left to do', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, all] = crew(2), sent = [];
  CITY.worker = () => (sent.push(new FakeWorker()), sent.at(-1));
  c.south = { message: { type: 'south' } }, c.letters = { type: 'letters' };
  for (const W of all) W.answers({ up: true });
  let n = 0;
  /** One more piece, with all that is on it. Says who builds it. */
  const more = () => { const k = `${++n}_0`, chunk = {}; c.exists.set(k, 'map'), c.chunks.set(k, chunk); assert.ok(c.request(n, 0, 'detail', chunk)); return [n, c.workers.find((w) => w.asked.has('detail' + k))]; };
  const built = ([i, w]) => w.W.answers({ type: 'detail', i, j: 0, from: 'map' });
  const first = [more(), more(), more()];
  for (let k = 0; k < 30; k++) built(more());
  assert.equal(sent.length, 0, 'not as long as there is work');
  first.forEach(built);
  for (let k = 0; k < 9; k++) built(more());
  assert.equal(sent.length, 1, 'and one at a time');
  const old = c.workers.find((w) => w.spent), last = [more(), more()].find(([, w]) => w === old);
  sent[0].answers({ up: true });
  assert.deepEqual([c.workers.length, old.W.over, sent[0].heard], [3, undefined, ['init', 'south', 'dytika', 'letters']], 'it finishes what it has begun');
  for (let k = 0; k < 4; k++) assert.notEqual(more()[1], old, 'and gets nothing new');
  const ready = c.ready.length;
  built(last);
  assert.deepEqual([c.workers.length, old.W.over, c.ready.length, c.faults], [2, true, ready + 1, []]);
});

test('if the fresh one does not come, the old one goes on', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A]] = crew(1), sent = [];
  CITY.worker = () => (sent.push(new FakeWorker()), sent.at(-1)), A.answers({ up: true });
  const build = (i) => { const chunk = {}; c.exists.set(`${i}_0`, 'map'), c.chunks.set(`${i}_0`, chunk); assert.ok(c.request(i, 0, 'detail', chunk)), A.answers({ type: 'detail', i, j: 0, from: 'map' }); };
  for (let i = 0; i < 20; i++) build(i);
  sent[0].onerror({ message: 'NetworkError' }), t.mock.timers.tick(60e3);
  for (let i = 20; i < 40; i++) build(i);
  assert.deepEqual([sent.length, c.workers.length, A.over, c.ready.length], [1, 1, undefined, 40]);
});

test('in the place of a worker that is gone without a word comes another one, and one that waits for a file stays', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [c, [A, B]] = crew(2), sent = [];
  let now = 0;
  const pass = (s, each = () => {}) => { for (let k = 0; k < s * 10; k++) c.check((now += 100)), each(); };
  CITY.worker = () => (sent.push(new FakeWorker()), sent.at(-1));
  A.answers({ up: true }), B.answers({ up: true });
  pass(100);
  assert.deepEqual([A.heard, B.heard], [['init'], ['init']], 'who has nothing to do is left alone');
  assert.ok(ask(c));
  const says = () => A.heard.at(-1) === 'here' && (A.heard.push('said'), A.answers({ here: true }));
  pass(200, says);
  assert.deepEqual([c.workers.length, A.over, c.faults, c.chunks.has('1_2')], [2, undefined, [], true]);
  c.check((now += 3600e3));
  assert.equal(A.over, undefined, 'the page was asleep, and the worker too');
  pass(40);
  assert.deepEqual([A.over, B.over, c.faults, c.chunks.has('1_2'), sent.length], [true, undefined, ['worker: gone'], false, 1], 'what it was asked for is asked for again');
  sent[0].answers({ up: true });
  assert.equal(c.workers.length, 2);
});
