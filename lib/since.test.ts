import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', ANTHROPIC_API_KEY: '' });
const { db } = await import('./db'), { saveUpdate, pinUpdate, dropUpdate, out } = await import('./updates'), { LONGEST, away, fit, make, since, stands, summaries, told, unseen } = await import('./since'), { settle } = await import('./settings'), { players, sessions } = await import('../db/schema');
before(() => fresh());

type News = Awaited<ReturnType<typeof out>>;
const NOW = Date.parse('2026-12-29T18:00:00+02:00'), HOUR = 3600e3, SAID = ['Άνοιξαν τα γκαράζ.', 'Άνοιξε και η Πάτρα.', 'Το μενού μπήκε σε τάξη.'];
const piece = (id: string, hours: number, more = {}) => ({ id, title: id, text: '', at: new Date(NOW - hours * HOUR), updatedAt: new Date(NOW - hours * HOUR), city: null, ...more }) as News[number];
const LIST = [1, 2, 3, 20, 30, 40, 50, 60].map((h) => piece(`h${h}`, h));

test('whoever last drove before the same piece of news has the same summary, and after a day it goes by the day', () => {
  const start = (hours: number) => unseen(LIST, NOW - hours * HOUR, NOW)?.start;
  assert.deepEqual([start(0.5), start(2.5), start(3.5), start(19)], [undefined, undefined, 'h3', 'h3']);
  assert.deepEqual([start(43), start(56)], ['h40', 'h40']); // on the 27th, at 23:00 and at 10:00, and h40 is from the 28th
  assert.deepEqual([start(100), unseen(LIST, 1, NOW)?.news.length], ['all', LIST.length]);
  assert.equal(unseen([piece('a', 1), piece('b', 12), piece('c', 25), piece('d', 90)], NOW - 26 * HOUR, NOW)?.start, 'c'); // by the day there would be too few
});
test('a summary goes when what it says is no longer so, and gets old when there is more', () => {
  const news = LIST.slice(0, 4), row = { text: 'x', of: news.map((u) => ({ id: u.id, at: +u.at!, updated: +u.updatedAt })), pin: null, madeAt: new Date(NOW - HOUR) };
  const is = (list: News, pin?: string, now = NOW) => stands(row, list, pin, now), more = [piece('new', 0), ...news];
  assert.deepEqual([is(news), is(news, undefined, NOW + 50 * HOUR), is(more), is(more, undefined, NOW + 2 * HOUR)], ['good', 'good', 'good', 'old']);
  assert.deepEqual([is(news.slice(1)), is([{ ...news[0], updatedAt: new Date(NOW) }, ...news.slice(1)]), is(more, 'new'), is(news, 'h2'), is(news, 'elsewhere')], ['gone', 'gone', 'gone', 'gone', 'good']);
  assert.deepEqual([is(news.slice(0, 3)), stands(undefined, news), stands({ ...row, text: null }, news)], ['good', 'gone', 'gone']); // the first ones fall off the end of the list
});
test('only three or four plain sentences may stand there', () => {
  assert.equal(fit([' Ένα.', 'Δύο\nτρία. ', 'Τέσσερα.']), 'Ένα. Δύο τρία. Τέσσερα.');
  for (const bad of [[], ['Α.', 'Β.'], ['Α.', 'Β.', 'Γ.', 'Δ.', 'Ε.'], ['Α.', 'Β.', 'x'.repeat(LONGEST)], ['Α.', 'Β.', 'Δείτε https://a.gr.'], ['Α.', 'Β.', '**Γ**.'], ['Α.', 'Β.', 'Γ 🚕.'], ['Α.', 'Β.', 'Γ στο hello@tarifas.cab.']]) assert.throws(() => fit(bad));
  assert.equal(told([piece('Τίτλος', 1, { text: 'Στον [οδηγό](/odigos).' })], 'Τίτλος'), '<news at="2026-12-29 17:00" pinned="yes">\nΤίτλος\nΣτον οδηγό.\n</news>');
});
test('who comes back reads it once it is written, and it is written once for all', async (t) => {
  const d = await db(), ids: string[] = [], [me, other, late] = await d.insert(players).values([{}, {}, {}].map(() => ({ id: crypto.randomUUID() }))).returning();
  const at = (hours: number) => new Date(Date.now() - hours * HOUR);
  const was = (id: string, hours: number) => d.insert(sessions).values({ playerId: id, city: 'athens', startedAt: at(hours + 1), seenAt: at(hours) });
  for (const h of [5, 4, 3]) ids.push(((await saveUpdate({ title: `Πριν ${h}`, at: at(h).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16) })) as { id: string }).id);
  await saveUpdate({ title: 'Παλιό', at: '2026-01-02 12:00' });
  await was(me.id, 9), await was(other.id, 7), await was(late.id, 1);
  let jobs: (() => Promise<void>)[] = [], calls = 0;
  const by = async (news: News) => (calls++, assert.deepEqual(news.map((u) => u.id), [...ids].reverse()), SAID), ask = (id: string) => since(id, (job) => void jobs.push(job), by);
  const settles = async () => { const all = jobs; jobs = []; await Promise.all(all.map((j) => j())); t.mock.timers.tick(6e3); await ask(late.id), await ask(me.id), jobs = []; await new Promise((r) => setTimeout(r, 50)); }; // what was kept for some seconds is asked for again
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  assert.deepEqual([await ask(me.id), await ask(other.id), await ask(late.id), await ask(crypto.randomUUID()), jobs.length], [undefined, undefined, undefined, undefined, 2]);
  await settles();
  assert.deepEqual([calls, (await ask(me.id))?.text, (await ask(other.id))?.text, await ask(late.id), jobs.length], [1, SAID.join(' '), SAID.join(' '), undefined, 0]);
  const { at: then, from } = (await ask(me.id))!;
  assert.deepEqual([Math.abs(then - +at(9)) < 60e3, from], [true, away(then)]);
  assert.deepEqual((await summaries()).map((s) => [s.start, s.text]), [[ids[0], SAID.join(' ')]]);
  await saveUpdate({ id: ids[1], text: 'Άλλα λόγια' }), await settles();
  assert.deepEqual([await ask(me.id), jobs.length], [undefined, 1]); // it waits: one was tried a moment ago
  await settle({ since: 'off' }), jobs = [], await settles();
  assert.deepEqual([await ask(me.id), jobs.length], [undefined, 0]);
  await settle({ since: 'on' });
});
test('one that does not fit is not kept, and is not tried again at once', async () => {
  const news = await out();
  let calls = 0;
  const bad = async () => (calls++, ['Μία μόνο.']);
  await make('bad', news, undefined, bad), await make('bad', news, undefined, bad);
  assert.deepEqual([calls, (await summaries()).find((s) => s.start === 'bad')?.text], [1, null]);
  await pinUpdate(news[0].id), await make('good', news, news[0].id, async () => SAID);
  assert.equal((await summaries()).find((s) => s.start === 'good')?.pin, news[0].id);
  for (const u of news) await dropUpdate(u.id);
});
test('since when they were away is said as one says it', () => {
  const now = Date.parse('2026-12-29T18:00:00+02:00'); // a Tuesday
  for (const [seen, says] of [['12-29T09:10', 'από τις 9 το πρωί'], ['12-29T13:05', 'από τη 1'], ['12-29T12:00', 'από τις 12'], ['12-29T00:10', 'από τα μεσάνυχτα'], ['12-28T18:50', 'από χθες στις 7'], ['12-28T19:20', 'από χθες στις 7'], ['12-28T01:00', 'από χθες στη 1 το πρωί'], ['12-28T23:45', 'από χθες αργά το βράδυ'], ['12-28T00:05', 'από χθες τα μεσάνυχτα'],
    ['12-27T23:50', 'από την Κυριακή'], ['12-26T10:00', 'από το Σάββατο'], ['12-23T10:00', 'από την Τετάρτη'], ['12-22T10:00', 'από τις 22 Δεκεμβρίου'], ['12-01T10:00', 'από την 1η Δεκεμβρίου']]) assert.equal(away(Date.parse(`2026-${seen}:00+02:00`), now), says);
});
