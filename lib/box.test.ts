import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Box, type Machines, ails, heaps, lent, look, meter, pulse, stroll, swapped, whole, worries } from './box';

const fine: Box = { id: 'front', memory: 1500, memoryOf: 3900, swap: 100, swapOf: 4096, disk: 20_000, diskOf: 78_000, processors: 2, hours: 30 }, now = Date.now(), copy = { at: now - 20 * 3600e3, mb: 5, trouble: '' };
const calm = { cpu: 0.2, busy: 0.2, late: 80 }, quiet = { cpu: 0.1, busy: 0.3, connections: 20, connectionsOf: 100 };
const its = { at: now, cpu: 0.2, lent: 0, memory: 3000, swap: 0, disk: 9000, whole: { id: 'athens', processors: 4, memory: 8000, swap: 0, disk: 80_000 } };
type One = Machines['cities'][number];
const both = ({ its: i = its, city = calm, one = false, ...o }: Partial<Machines> & { its?: One['its']; city?: One['last']; one?: One['one'] } = {}): Machines => ({ b: fine, front: quiet, copy, cities: [{ town: 'athens', its: i, last: city, one }, { town: 'patra', its, last: calm, one: false }], ...o });

test('swap in megabytes, and none where nobody says anything about it', () => {
  assert.deepEqual(swapped('MemTotal:        4015000 kB\nSwapCached:        900 kB\nSwapTotal:       4194304 kB\nSwapFree:        4091904 kB\n'), [100, 4096]);
  assert.deepEqual(swapped(''), [0, 0]);
});
test('how long others had our processors', () => {
  const was = 'cpu  100 0 50 800 40 0 10 40 0 0\ncpu0 1 1 1 1 1 1 1 1 1 1\n';
  assert.equal(lent(was), 0.2);
  assert.equal(lent('cpu  130 0 60 900 90 0 10 100 0 0\n', was), 0.6);
  assert.deepEqual([lent(was, was), lent('')], [null, null]);
});
test('the same small piece of work each time', () => {
  const walk = stroll(2 ** 16, 1000), took = [walk(), walk(), walk()];
  assert.ok(took.every((ms) => ms > 0 && ms < 50), `${took}`);
});
test('it only speaks up when something runs short, and says of which machine or city', () => {
  const says = (o: Parameters<typeof both>[0]) => worries(both(o)).join();
  assert.deepEqual(worries(both()), []);
  assert.deepEqual(worries(both({ b: { ...fine, swap: 0, swapOf: 0 }, front: { cpu: null, busy: null, connections: null, connectionsOf: null }, its: null, city: { cpu: null, busy: null, late: null }, one: null })), []);
  assert.match(says({ b: { ...fine, memory: 3500 } }), /^the front: memory is 90% full$/);
  assert.match(says({ b: { ...fine, swap: 3000 } }), /^the front: 73% of the swap/);
  assert.match(says({ b: { ...fine, disk: 70_000 } }), /^the front: the disk is 90% full$/);
  assert.match(says({ front: { ...quiet, cpu: 0.8 } }), /^the front: the processors were 80% busy/);
  assert.match(says({ front: { ...quiet, busy: 0.9 } }), /^the busiest copy of the web was at work 90% of/);
  assert.match(says({ front: { ...quiet, connections: 85 } }), /^85% of the connections that the database allows/);
  assert.match(says({ its: { ...its, memory: 7200 } }), /^the machine of athens: memory is 90% full$/);
  assert.match(says({ its: { ...its, disk: 72_000 } }), /^the machine of athens: the disk is 90% full$/);
  assert.match(says({ city: { ...calm, cpu: 0.8 } }), /^the machine of athens: the processors were 80% busy/);
  assert.match(says({ city: { ...calm, busy: 0.86 } }), /^the city server of athens was at work 86% of/);
  assert.match(says({ city: { ...calm, late: 1240 } }), /^in athens all other cabs and cars stood still for 1.2 s/);
  assert.match(says({ copy: {} }), /^there is no copy of the database outside this machine$/);
  assert.match(says({ copy: { ...copy, at: now - 40 * 3600e3, trouble: 'it went wrong' } }), /^the last copy .* is 40 hours old: it went wrong$/);
  assert.equal(says({ copy: { ...copy, trouble: 'it went wrong' } }), '', 'it is tried again every hour');
  const two = { at: now - 3600e3, tried: now - 20 * 3600e3, hour_trouble: 'by the hour', trouble: 'at night' };
  assert.equal(says({ copy: two }), '');
  assert.match(says({ copy: { ...two, at: now - 5 * 3600e3 } }), /^the last copy of .* is 5 hours old: by the hour$/, 'one comes every hour');
  assert.match(says({ copy: { ...two, tried: now - 40 * 3600e3 } }), /^the last copy that was tried .* is 40 hours old: at night$/);
});
test('what is short on the one is not said of the other, and with both on one machine only once', () => {
  const hot = { city: { cpu: 0.9, busy: 0.9, late: 80 }, its: { ...its, memory: 7200 } };
  assert.deepEqual(ails(both(hot)), { athens: { memory: 90, cpu: 90, busy: 90 } });
  assert.deepEqual(ails(both({ front: { ...quiet, cpu: 0.9 } })), { front: { cpu: 90 } });
  assert.deepEqual(ails(both({ ...hot, b: { ...fine, memory: 3510 }, front: { ...quiet, cpu: 0.9 }, one: true })), { front: { memory: 90, cpu: 90 }, athens: { busy: 90 } });
  assert.match(worries(both({ front: { ...quiet, cpu: 0.9 }, one: true })).join(), /^the front, where the city server of athens runs too: /);
  assert.deepEqual(ails(both({ ...hot, its: { ...hot.its, whole: null }, one: null })), { athens: { cpu: 90, busy: 90 } }, 'of a server that does not say how much its machine has');
});
test('the machine that this runs on', async () => {
  const b = await look(), busy = meter();
  assert.ok(b.memory > 0 && b.memory < b.memoryOf && b.disk > 0 && b.disk < b.diskOf && b.processors > 0 && b.hours > 0 && b.id, JSON.stringify(b));
  assert.deepEqual([(await look()).id, whole(b).memory], [b.id, b.memoryOf]);
  for (const until = Date.now() + 300; Date.now() < until; );
  const share = busy();
  assert.ok(share > 0 && share <= 1, `${share}`); // one of them had something to do just now
});
test('the slowest step of the city since it was last asked', () => {
  let t = 5000;
  const p = pulse(100, () => t);
  for (const wait of [0, 100, 340, 90]) (t += wait), p.step();
  const one = p.since();
  assert.deepEqual([one.late, one.city! > 10, one.busy! >= 0 && one.busy! <= 1], [240, true, true]);
  (t += 130), p.step();
  assert.equal(p.since().late, 30);
  for (const until = performance.now() + 30; performance.now() < until; );
  (t += 1100), p.step();
  const { worst, busy } = p.since();
  assert.ok(worst > 0 && worst <= 1 && busy > 0, `${worst} ${busy}`);
  assert.equal(p.since().worst, 0);
  assert.equal(pulse(100, () => t, () => null).since().queue, null); // where the machine does not say
});
test('of a long one it says what the city did meanwhile', async () => {
  let t = 5000, turns: [number, number] = [70, 7];
  const p = pulse(100, () => t, () => turns, () => ({ words: 240 })), step = (ms: number, had: number, waited: number) => ((t += ms), (turns = [turns[0] + had, turns[1] + waited]), p.step());
  step(0, 0, 0), step(100, 40, 1), step(1400, 300, 900), step(800, 700, 5), step(100, 30, 2);
  const { stood, queue } = p.since();
  assert.equal(queue!.toFixed(3), (908 / 2400).toFixed(3)); // of all the time since it was last asked
  assert.ok(Math.abs(Date.now() - stood!.at) < 5000);
  assert.deepEqual({ ...stood, at: 0 }, { at: 0, ms: 1300, open: 2, work: 300, queue: 900, clearing: 0, what: { words: 240 } });
  step(300, 200, 0);
  assert.equal(p.since().stood, null); // a short one
});
test('Node clearing up its memory counts, and the machine says for how long it had a processor', { skip: process.platform !== 'linux' }, async () => {
  const p = pulse(0), lots: object[] = [];
  p.step();
  for (const until = Date.now() + 1200; Date.now() < until; ) lots.push({ a: [lots.length], b: {} });
  p.step();
  await new Promise((ok) => setTimeout(ok, 50));
  const s = p.since().stood!;
  assert.ok(lots.length && s.ms >= 1190 && s.work! + s.queue! > 0.7 * s.ms && s.clearing > 20 && s.clearing <= s.ms, JSON.stringify(s));
});

test('heaps: megabytes of the main thread and of the threads for the traffic', () => {
  const mb = 2 ** 20;
  assert.deepEqual(heaps([[300 * mb, 400 * mb], [500 * mb, 650 * mb]], { heapUsed: 900 * mb, heapTotal: 1200 * mb, external: 64 * mb }), { main: 900, held: 1200, out: 64, thread: 500, threads: 800, kept: 1050 });
  assert.deepEqual(heaps([], { heapUsed: 10 * mb, heapTotal: 20 * mb, external: 0 }), { main: 10, held: 20, out: 0, thread: 0, threads: 0, kept: 0 });
});
