import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Box, lent, look, meter, pulse, stroll, swapped, worries } from './box';

const fine: Box = { memory: 1500, memoryOf: 3900, swap: 100, swapOf: 4096, disk: 20_000, diskOf: 78_000, processors: 2, hours: 30 }, now = Date.now(), copy = { at: now - 20 * 3600e3, mb: 5, trouble: '' };
const calm = { cpu: 0.2, busy: 0.2, late: 80 };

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
test('it only speaks up when something runs short', () => {
  assert.deepEqual(worries(fine, calm, copy), []);
  assert.deepEqual(worries({ ...fine, swap: 0, swapOf: 0 }, { cpu: null, busy: null, late: null }, copy), []);
  assert.match(worries({ ...fine, memory: 3500 }, calm, copy).join(), /^memory is 90% full$/);
  assert.match(worries({ ...fine, swap: 3000 }, calm, copy).join(), /^73% of the swap/);
  assert.match(worries({ ...fine, disk: 70_000 }, calm, copy).join(), /^the disk is 90% full$/);
  assert.match(worries(fine, { ...calm, cpu: 0.8 }, copy).join(), /^the processors were 80% busy/);
  assert.match(worries(fine, { ...calm, busy: 0.86 }, copy).join(), /^the city server was at work 86% of/);
  assert.match(worries(fine, { ...calm, late: 1240 }, copy).join(), /^all other cabs and cars stood still for 1.2 s/);
  assert.match(worries(fine, calm, {}).join(), /^there is no copy of the database outside this machine$/);
  assert.match(worries(fine, calm, { ...copy, at: now - 40 * 3600e3, trouble: 'it went wrong' }).join(), /^the last copy .* is 40 hours old: it went wrong$/);
  assert.deepEqual(worries(fine, calm, { ...copy, trouble: 'it went wrong' }), [], 'it is tried again every hour');
  const both = { at: now - 3600e3, tried: now - 20 * 3600e3, hour_trouble: 'by the hour', trouble: 'at night' };
  assert.deepEqual(worries(fine, calm, both), []);
  assert.match(worries(fine, calm, { ...both, at: now - 5 * 3600e3 }).join(), /^the last copy of .* is 5 hours old: by the hour$/, 'one comes every hour');
  assert.match(worries(fine, calm, { ...both, tried: now - 40 * 3600e3 }).join(), /^the last copy that was tried .* is 40 hours old: at night$/);
});
test('the machine that this runs on', async () => {
  const b = await look(), busy = meter();
  assert.ok(b.memory > 0 && b.memory < b.memoryOf && b.disk > 0 && b.disk < b.diskOf && b.processors > 0 && b.hours > 0, JSON.stringify(b));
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
