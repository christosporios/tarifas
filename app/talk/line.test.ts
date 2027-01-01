import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Voice } from '@/lib/talk/services';
import { patient } from './line';

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
/** A voice service with nobody behind it. */
function service() {
  const did: string[] = [], made: { v: Voice; finish: () => void }[] = [];
  const open = () => {
    let finish = () => {};
    const over = new Promise<void>((ok) => (finish = ok)), v = { onaudio: null, error: undefined, whole: false, over, write: async (t: string) => void did.push(t), now: async () => {}, end: async () => void did.push('end'), close: () => void did.push('close') } as Voice;
    made.push({ v, finish });
    return v;
  };
  const counts: Record<string, number> = {};
  return { did, made, open, counts, count: (k: string, n: number) => void (counts[k] = (counts[k] || 0) + n) };
}

test('an answer for which a recorded word will do takes no line at the voice service', async () => {
  const s = service(), v = patient(s.open, s.count, 10);
  v.close();
  await wait(30);
  await v.write('Καλησπέρα');
  await v.over;
  assert.deepEqual([s.made.length, s.did, s.counts], [0, [], {}]);
});
test('it takes one as soon as it is needed, or at the first word, or after a while, and never two', async () => {
  const s = service(), a = patient(s.open, s.count, 1000), heard: string[] = [];
  a.onaudio = (x) => heard.push(x);
  assert.equal(s.made.length, 0);
  a.need(), a.need();
  await a.write('Έλα '), await a.end();
  assert.deepEqual([s.made.length, s.did], [1, ['Έλα ', 'end']]);
  s.made[0].v.onaudio!('sound');
  s.made[0].v.error = 'quota';
  s.made[0].finish();
  await a.over;
  assert.deepEqual([heard, a.error], [['sound'], 'quota']);
  const b = patient(s.open, s.count, 1000);
  await b.write('Ναι');
  const c = patient(s.open, s.count, 5);
  await wait(20);
  assert.equal(s.made.length, 3);
  for (const v of [a, b, c]) v.close(), v.close();
  assert.deepEqual(s.counts, { 'lines:0': 3 });
});
test('those that are open are counted in fives, and each only until it is closed', () => {
  const s = service(), all = Array.from({ length: 7 }, () => patient(s.open, s.count));
  for (const v of all) v.need();
  for (const v of all) v.close();
  const next = patient(s.open, s.count);
  next.need(), next.close();
  assert.deepEqual(s.counts, { 'lines:0': 6, 'lines:5': 2 });
});
test('sound that has run dry is gathered before it goes on, and what keeps up is passed on at once', async () => {
  const s = service(), v = patient(s.open, s.count), heard: string[] = [], piece = (ms: number, c: number) => Buffer.alloc(ms * 48, c).toString('base64'), [a, b, c, d, e, f] = [[50, 1], [50, 2], [300, 3], [300, 4], [200, 5], [100, 6]].map(([ms, k]) => piece(ms, k));
  v.onaudio = (x) => heard.push(x);
  v.need();
  const comes = s.made[0].v.onaudio!;
  comes(a), comes(b);
  assert.deepEqual(heard, [a, b]);
  await wait(300);
  comes(c), comes(d);
  assert.equal(heard.length, 2, 'not enough yet');
  comes(e);
  assert.deepEqual(heard, [a, b, c, d, e], 'in their order');
  await wait(900);
  comes(f);
  assert.equal(heard.length, 5);
  s.made[0].finish();
  await v.over;
  assert.equal(heard.at(-1), f, 'the end is never lost');
  v.close();
});
test('for a page that gathers by itself nothing is held back', async () => {
  const s = service(), v = patient(s.open, s.count, undefined, false), heard: string[] = [];
  v.onaudio = (x) => heard.push(x);
  v.need();
  s.made[0].v.onaudio!('a');
  await wait(100);
  s.made[0].v.onaudio!('b');
  assert.deepEqual(heard, ['a', 'b']);
  v.close();
});
