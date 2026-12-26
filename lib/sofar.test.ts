// The first page of /admin: today beside yesterday, what happened last, and what the pages of players and money count anew.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), s = await import('../db/schema'), { latest, sofar } = await import('./sofar'), { came, cohorts, reach, week } = await import('./back'), sold = await import('./sold'), { day } = await import('./towns'), { talk } = await import('./events'), { counted } = await import('./credits');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, [A, B, C, D] = [1, 2, 3, 4].map(id), DAY = 86400e3, MIN = 60e3, now = Date.now();
const athens = (t: number) => new Date(t).toLocaleDateString('sv', { timeZone: 'Europe/Athens' }), since = now - new Date(new Date(now).toLocaleString('sv', { timeZone: 'Europe/Athens' }).replace(' ', 'T') + 'Z').getTime() % DAY; // midnight in Athens

before(async () => {
  const d = await db(), { migrate } = await import('drizzle-orm/pglite/migrator'), ago = (ms: number) => new Date(now - ms);
  await migrate(d as never, { migrationsFolder: 'db/migrations' });
  // A: first came three days ago, and again yesterday and today. B: new yesterday, back today, in Thessaloniki too. C: new today. D: new yesterday, a minute after this time of day, and not since
  await d.insert(s.players).values([[A, 3 * DAY], [B, DAY + 5 * MIN], [C, MIN], [D, DAY - MIN]].map(([p, t]) => ({ id: p as string, createdAt: ago(t as number) })));
  await d.insert(s.sessions).values(([[10, A, 3 * DAY, 600], [11, A, DAY + 5 * MIN, 120], [12, A, MIN, 30], [13, B, DAY + 5 * MIN, 9000], [14, B, 2 * MIN, 60, 'thessaloniki'], [15, B, MIN, 60], [16, C, MIN, 60], [17, D, DAY - MIN, 60]] as [number, string, number, number, string?][])
    .map(([n, p, t, seconds, city = 'athens']) => ({ id: id(n), playerId: p, seconds, city, visit: id(500 + n), startedAt: ago(t) })));
  await d.insert(s.rides).values(([[11, A, DAY + 5 * MIN, 'paid', null], [12, A, MIN, 'paid', 3], [13, B, DAY + 5 * MIN, 'paid', null], [16, C, MIN, 'left', 3]] as const).map(([n, p, t, outcome, score], i) => ({ id: id(100 + i), sessionId: id(n), playerId: p, outcome, score, title: score ? 'Η Καρυάτιδα στο πλυσταριό' : null, startedAt: ago(t) })));
  await d.insert(s.passes).values([{ id: 'a', playerId: A, cents: 290, hours: 168, createdAt: ago(DAY + 4 * MIN) }, { id: 'b', playerId: B, cents: 350, hours: 720, createdAt: ago(30e3) }, { id: 'c', playerId: null, cents: 690, hours: 720, fine: true, createdAt: ago(20e3) },
    { id: 'd', playerId: A, cents: 100, hours: 24, createdAt: ago(10e3) }, { id: 'gone', playerId: C, cents: 430, hours: 720, createdAt: ago(10e3), refundedAt: new Date() }, { id: 'gift', playerId: C, kind: 'gift', cents: 0, createdAt: ago(10e3) }]);
  await d.insert(s.events).values([{ visit: id(513), what: 'air', how: 'spoke', t: 1, at: ago(DAY + 5 * MIN) }, { visit: id(515), what: 'air', how: 'spoke', t: 2, at: ago(30e3) }, { visit: id(516), what: 'air', how: 'spoke', t: 3, at: ago(30e3) }]);
  await d.insert(s.talks).values({ playerId: C, licence: 7, city: 'athens', at: ago(40e3), secs: 2, strike: 'hate', why: '' });
  await d.insert(s.updates).values([{ id: 'u', title: 'Άνοιξε η Θεσσαλονίκη', at: ago(50e3) }, { id: 'later', title: 'Αύριο', at: new Date(now + DAY) }, { id: 'draft', title: 'Πρόχειρο' }]);
  await d.insert(s.crowd).values([[9, 0], [8, 4], [7, 11], [6, 12], [5, 9], [4, 11], [1, 0]].map(([m, waiting]) => ({ at: new Date(Math.floor(now / MIN) * MIN - m * MIN), free: 20, paid: 1, waiting })));
  await d.insert(s.waits).values([[2, 1, 4, 3], [9, 5, 10, 12]].map(([place, from, to, minutes]) => ({ place, from, to, minutes })));
  await d.insert(s.usage).values([{ day: athens(now), key: 'open', n: 40 }, ...[[1, 500], [2, 300], [3, 900], [4, 800]].map(([back, n]) => ({ day: athens(now - back * DAY), key: 'credits:voice', n }))]);
});

test('today beside yesterday until the same time of day', async () => {
  const t = await sofar(), late = now - since < 6 * MIN; // in the first minutes of a day yesterday's shifts of five minutes ago are today's of five minutes before midnight
  if (late) return;
  assert.deepEqual([t.now.players, t.now.fresh, t.now.rides, t.now.sold, t.now.paid, t.now.spoke], [3, 1, 1, 3, 11.4, 2]);
  assert.deepEqual([t.then.players, t.then.fresh, t.then.rides, t.then.sold, t.then.paid, t.then.spoke], [2, 1, 2, 1, 2.9, 1]); // D came later in the day than it is now
  assert.ok(Math.abs(t.then.hours - (120 + 300) / 3600) < 0.01 && Math.abs(t.at - (now - since) / 3600e3) < 0.01); // of B's long shift only the five minutes until now
  assert.deepEqual([t.came[0].reduce((a, b) => a + b), t.came[1].reduce((a, b) => a + b), t.came[0].length], [3, 3, 24]);
});
test('what happened last, the latest first', async () => {
  const all = await latest([{ city: 'athens', now: { handover: { at: now - 45e3, took: 250, drove: 4, back: [100, 200, 5000] } } }, { city: 'thessaloniki', now: {} }], ['athens', 'thessaloniki']);
  assert.deepEqual(all.map((i) => i.what), ['buy', 'buy', 'buy', 'strike', 'version', 'news', 'tale', 'tale', 'queue', 'queue']); // not what went back, was given or comes tomorrow; a story only with high marks; the queue each time it grew past ten
  const [, fine, deal, , version] = all;
  assert.deepEqual([fine, deal].map((b) => b.what === 'buy' && [b.cents, b.fine, b.played]), [[690, true, null], [350, false, 9120]]);
  assert.deepEqual(version, { what: 'version', at: now - 45e3, city: 'athens', took: 250, drove: 4, back: 2 });
});
test('who is new and who had played before, day by day and first day by first day', async () => {
  const all = await came(3), there = await came(3, 'thessaloniki');
  assert.deepEqual(all.days.map((d) => [d.players, d.fresh]), [[0, 0], [3, 2], [3, 1]]);
  assert.deepEqual([all.now.players, all.now.fresh, all.now.back, all.before.players, there.now.players, there.now.fresh], [4, 3, 0.5, 1, 1, 1]);
  assert.deepEqual(await cohorts(3), [{ day: athens(now - 3 * DAY), came: 1, back: [0, 1, 1] }, { day: athens(now - DAY), came: 2, back: [0.5] }]);
  assert.deepEqual(await cohorts(3, 'thessaloniki'), []); // nobody's first day was there
  const hours = await week(3);
  assert.deepEqual([hours.length, hours[0].length, hours.flat().reduce((a, b) => a + b)], [7, 24, 7]);
});
test('how far the shifts got, and what else their players did', async () => {
  const r = await reach(2);
  assert.deepEqual([r.opened, r.started, r.boarded, r.paid, r.players, r.air, r.back, r.spoke, r.bought, r.aired, r.others], [40, 7, 4, 3, 4, 2, 2, 0, 2, 0.5, 0.5]);
  assert.deepEqual([(await reach(2, 'thessaloniki')).started, (await reach(2, 'thessaloniki')).players], [1, 1]);
});
test('what sells, and whether a queue sells', async () => {
  const list = await sold.bought(2), spans = await sold.queues(1);
  assert.deepEqual(list.map((b) => sold.kind(b)), ['short', 'deal', 'fine', null]);
  assert.deepEqual(sold.sorts(list).map((k) => [k.kind, k.n, k.paid]), [['fine', 1, 6.9], ['deal', 1, 3.5], ['short', 1, 2.9], [null, 1, 1]]);
  assert.deepEqual(sold.played(list), [0, 0, 2, 1]); // A after twelve minutes and after twelve and a half, B after two and a half hours, and one that is nobody's
  assert.deepEqual(spans.map(([a, b]) => Math.round((b - a) / MIN)), [5]); // the minute without one in the middle does not end it
  const r = sold.rate([{ ...list[0], at: spans[0][0] + MIN }, ...list.slice(1)], spans, now - 3600e3, now);
  assert.deepEqual([r.queue.n, r.queue.each, r.free.n, Math.round(r.free.hours * 60)], [1, 12, 3, 55]);
  assert.deepEqual(await sold.buyers(1), { players: 2, ever: 2, again: 1 });
});
test('a city of its own, the wireless day by day, and the credits since new ones came', async () => {
  const late = now - since < 6 * MIN, athensDay = await day(), air = await talk(2);
  if (!late) assert.deepEqual([athensDay.players, athensDay.fresh, athensDay.also, athensDay.rides, (await day('thessaloniki')).players], [3, 1, 1, 1, 1]);
  assert.deepEqual([athensDay.waited, athensDay.wait, athensDay.longest, athensDay.right], [2, 7.5, 12, 1]);
  if (!late) assert.deepEqual(air.days.map((d) => [d.people, d.back]), [[1, 0], [2, 1]]);
  assert.deepEqual((await counted()).map((c) => c.n), [300, 500]); // three days ago there were more: those were the ones before
});
