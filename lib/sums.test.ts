// The sums of the panel say what the questions say that go through everything: while the past is being counted, after all that can still change, and on both days on which the clock of Athens does.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { fresh } from './fresh';

const Real = Date;
let ahead = 0;
// the database in the memory asks the same clock (tools/clock.mjs)
globalThis.Date = class extends Real {
  constructor(...at: []) { at.length ? super(...at) : super(Real.now() + ahead); }
  static now() { return Real.now() + ahead; }
} as DateConstructor;
const itIs = (t: string) => { ahead = Real.parse(t) - Real.now(); };

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), KEEP_COUNTS: '1' });
const { db, rows } = await import('./db'), s = await import('../db/schema'), q = await import('./sums'), quick = await import('./quick'), { inEach, numbers } = await import('./counts'), { beat, finish, forget } = await import('./play'), { eraseRide } = await import('./panel'), { byCity } = await import('./stats'), { settle } = await import('./settings');
const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR, CITIES = ['athens', 'thessaloniki', 'volos'];
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
let seed = 7, made = 1000;
const dice = (n: number) => (seed = (seed * 48271) % 2147483647) % n;

/** So many shifts of twelve players up to now, over so many days: many go over the end of a quarter, some over midnight, and some were left open. */
async function played(shifts: number, days: number) {
  const d = await db(), now = Date.now();
  await d.insert(s.players).values(Array.from({ length: 12 }, (_, i) => ({ id: id(i + 1), createdAt: new Date(now - days * DAY) }))).onConflictDoNothing();
  for (let i = 0; i < shifts; i++) {
    const n = made++, player = id(1 + dice(12)), at = now - (i < 6 ? dice(40) * MIN : dice(days * 1440) * MIN), long = Math.min(now - at, dice(i % 9 ? 50 : 400) * MIN), seconds = Math.round((long / 1000) * (0.5 + dice(50) / 100));
    await d.insert(s.sessions).values({ id: id(n), playerId: player, city: CITIES[dice(3)], startedAt: new Date(at), seenAt: new Date(at + long), droveAt: i % 5 ? new Date(at + long) : null, seconds });
    for (let k = 0; k < 2; k++) {
      const from = at + dice(Math.floor(long / MIN) + 1) * MIN, ride = id(made++);
      await d.insert(s.rides).values({ id: ride, sessionId: id(n), playerId: player, startedAt: new Date(from), endedAt: new Date(from + dice(400) * 1000), outcome: dice(4) ? 'paid' : 'left', fare: dice(90) / 4 + (dice(20) ? 0 : 200), tip: dice(20) / 4, story: dice(20) / 4, cut: dice(3) ? null : dice(200) / 4 });
      await d.insert(s.answers).values({ rideId: ride, playerId: player, text: 'α'.repeat(1 + dice(60)), typed: !dice(4), theme: dice(4) ? null : 'way', createdAt: new Date(from + 1000) });
    }
    if (i % 8 === 0) await d.insert(s.passes).values({ id: `p${n}`, playerId: player, kind: dice(5) ? 'paid' : 'gift', cents: 290 + dice(5) * 100, createdAt: new Date(at), ...(dice(3) ? {} : { refundedAt: new Date(at + HOUR), back: dice(2) ? 100 : null }), ...(dice(6) ? {} : { back: 50 }) });
  }
}
const all = async () => { while (await q.goBack(0)); };
const table = (of: 'sums' | 'driven') => rows(sql`select * from ${sql.identifier(of)} order by 1, 2, 3, ${of === 'sums' ? sql`4` : sql`3`}`);
/** To the last second and cent, over every period of the panel. */
const same = async (agreed: number | null = 0) => { const is = await quick.compare(false); assert.deepEqual(is.differs, []); if (agreed === 0) assert.equal(is.agreed, 0); return is; };

before(async () => {
  itIs('2026-10-27T10:07:00Z'); // the clock went back on the 25th
  const d = await fresh({ migrated: false }), old = join(mkdtempSync(join(tmpdir(), 'tarifas-')), 'migrations');
  cpSync('db/migrations', old, { recursive: true });
  const book = join(old, 'meta/_journal.json'), list = JSON.parse(readFileSync(book, 'utf8'));
  writeFileSync(book, JSON.stringify({ ...list, entries: list.entries.slice(0, list.entries.findIndex((e: { tag: string }) => e.tag.endsWith('_sums'))) }));
  await migrate(d as never, { migrationsFolder: old });
  await played(90, 9);
  await migrate(d as never, { migrationsFolder: 'db/migrations' });
});

test('a stretch of time is few rows, each on a multiple of its own length, without a gap', () => {
  for (const [from, to] of [[0, 1], [5, 5], [3, 21], [2_000_001, 2_008_655]]) {
    let at = from;
    for (const [level, quarter] of q.buckets(from, to)) assert.ok(quarter === at && quarter % 2 ** level === 0), at += 2 ** level;
    assert.ok(at === to && q.buckets(from, to).length <= 26);
  }
});
test('on a database that has been played in, nothing is counted yet, and the old way answers', async () => {
  assert.deepEqual([await table('sums'), await table('driven'), await q.state()], [[], [], null]);
  assert.deepEqual([await quick.numbers(7), await quick.byCity(7), await quick.money(7), await quick.today(), await quick.purse(7)], [null, null, null, null, null]);
});
test('half of the past: what is there and agrees is shown, and the rest in the old way', async () => {
  assert.equal(await q.catchUp(0), true);
  while ((await q.state())!.from > Date.now() - 2.5 * DAY) await q.goBack(0);
  assert.equal(await quick.numbers(1), null, 'it is there, but nobody has compared it');
  const { agreed } = await same(null);
  assert.ok(agreed! > Date.now() - 2 * DAY - MIN && agreed! < Date.now());
  assert.ok(await quick.numbers(1));
  assert.deepEqual([await quick.numbers(7), await quick.byCity(7), await quick.money(7)], [null, null, null]);
});
test('whoever is broken off in the middle leaves nothing behind, and the next goes on from there', async () => {
  const was = [await q.state(), await table('sums')];
  await rows(sql`alter table driven rename to away`);
  await assert.rejects(q.goBack(0));
  await rows(sql`alter table away rename to driven`);
  assert.deepEqual([await q.state(), await table('sums')], was);
  assert.equal(await q.goBack(0), true);
  assert.ok((await q.state())!.from < (was[0] as { from: number }).from);
});
test('what changes while the past is being counted is in it once, on both sides of where that is', async () => {
  const { from } = (await q.state())!, paid = (is: '<' | '>=') => rows<{ id: string; session_id: string; player_id: string }>(sql`select id, session_id, player_id from rides where outcome = 'left' and started_at ${sql.raw(is)} to_timestamp(${from / 1000}::float8) order by started_at limit 2`);
  const late = [...(await paid('<')), ...(await paid('>='))];
  assert.ok(late.length >= 3);
  for (const r of late) await finish(r.player_id, { session: r.session_id, ride: r.id, outcome: 'paid', seconds: 60, km: 1, talk: [], paid: { fare: 5, tip: 1, story: 1, cut: 0, stars: 3, times: 1 } } as never);
  await q.catchUp(0), await all();
  assert.equal((await q.state())!.full, true);
  await same();
});
test('counted twice it is the same', async () => {
  const was = [await table('sums'), await table('driven')];
  await rows(sql`update sum_state set lo = hi, "full" = false`);
  await all();
  assert.deepEqual([await table('sums'), await table('driven')], was);
});
test('in spring, when the clock goes forward, and after all of it was thrown away', async () => {
  itIs('2027-03-30T10:07:00Z'); // the 28th had 23 hours
  await played(160, 40);
  await q.again();
  assert.equal(await quick.numbers(7), null);
  await q.catchUp(0), await all();
  await same();
  const [[a, b], [c]] = [(await quick.numbers(7))!.daily!.slice(-3, -1), (await quick.byCity(7))!.list];
  assert.ok(a.day === '2027-03-28' && b.day === '2027-03-29' && c.players > 0);
  for (const city of CITIES) {
    const [old, now] = [await (await import('./economy')).economy(7, city), (await quick.purse(7, city))!];
    for (const k of ['rides', 'fare', 'tip', 'story', 'lost'] as const) assert.ok(Math.abs(old.now[k] - now.now[k]) < 1e-3 && Math.abs(old.before[k] - now.before[k]) < 1e-3, `${city} ${k}`);
  }
});
test('a shift that goes on, a ride that ends late, a refund, an answer that only asked the way, and a ride that an admin deletes', async () => {
  const one = async (from: string, where: string) => (await rows<{ id: string; session_id: string; player_id: string }>(sql.raw(`select * from ${from} where ${where} limit 1`)))[0], hours = async () => (await quick.numbers(30))!.now.hours;
  const shift = await one('sessions', `started_at between now() - interval '4 days' and now() - interval '3 days'`), was = await hours();
  await beat(shift.player_id, { session: shift.id, seconds: 600, km: 1, frameMs: 16 });
  await q.catchUp(0);
  assert.ok(Math.abs((await hours()) - was - 1 / 6) < 1e-6);
  const left = await one('rides', `outcome = 'left' and started_at < now() - interval '2 days'`), d = await db();
  await finish(left.player_id, { session: left.session_id, ride: left.id, outcome: 'paid', seconds: 60, km: 1, talk: [], paid: { fare: 9, tip: 1, story: 1, cut: 0, stars: 3, times: 1 } } as never);
  await d.execute(sql`update passes set refunded_at = now(), back = 100 where id = (select id from passes where kind = 'paid' and refunded_at is null and created_at > now() - interval '30 days' order by created_at limit 1)`);
  await d.execute(sql`update answers set theme = 'way' where id = (select id from answers where theme is null and created_at > now() - interval '30 days' order by created_at limit 1)`);
  assert.ok(await eraseRide((await one('rides', `outcome = 'paid' and started_at between now() - interval '9 days' and now() - interval '2 days'`)).id));
  assert.equal((await q.state())!.marks, 5, 'one each, and one for what was said on the ride that went');
  await q.catchUp(0), await same();
  assert.equal((await q.state())!.marks, 0);
});
test('a quarter that ends is counted once, and the next one from the table', async () => {
  const { to } = (await q.state())!;
  ahead += 31 * MIN;
  assert.equal(await quick.numbers(7), null, 'nobody has looked for half an hour');
  await q.catchUp(0);
  assert.equal((await q.state())!.to, to + 30 * MIN);
  await same();
  ahead += 4 * MIN;
  await same();
});
test('whoever has everything deleted is gone from the days and the sums, and whoever goes to another device drives on under the new number', async () => {
  const has = async (player: string) => (await rows(sql`select 1 from driven where player_id = ${player}`)).length, [P, Q, NEW] = [id(3), id(4), id(99)], were = await has(Q);
  assert.ok((await has(P)) && were);
  await forget(P);
  assert.equal(await has(P), 0);
  await (await db()).insert(s.players).values({ id: NEW });
  await rows(sql`update sessions set player_id = ${NEW} where player_id = ${Q}`);
  await rows(sql`update rides set player_id = ${NEW} where player_id = ${Q}`);
  assert.deepEqual([await has(Q), await has(NEW)], [0, were]);
  await q.catchUp(0), await same();
  assert.equal(await has(P), 0);
});
test('the panel shows them only when switched on, and not when they are wrong or nobody looks after them', async () => {
  const minutes = async () => (await inEach(7)).list.reduce((n, c) => n + c.minutes, 0), real = (await byCity(7)).list.reduce((n, c) => n + c.minutes, 0);
  const wrong = () => rows(sql`update sums set n = n + 60000 where kind = 'seconds' and city = 'athens'`);
  assert.equal(await minutes(), real);
  await wrong();
  assert.equal(await minutes(), real, 'watch: the old way');
  await settle({ sums: 'on' });
  assert.ok((await minutes()) > real, 'on: from the sums');
  assert.ok((await numbers(7)).now.median >= 0 && (await numbers(7)).now.hours > real / 60, 'and the rest beside them as before');
  const { agreed, differs } = await quick.compare();
  assert.ok(agreed === null && differs.length);
  assert.equal(await minutes(), real, 'they do not agree: the old way');
  await q.again(), await q.catchUp(0), await all(), await same();
  assert.ok(await quick.byCity(7));
  await rows(sql`update sum_state set looked = now() - interval '6 minutes'`);
  assert.equal(await quick.byCity(7), null);
  await settle({ sums: 'off' });
  assert.equal(await minutes(), real);
});
test('a shift that was over before anybody had looked for the first time is in the days as well', async () => {
  ahead += 15 * MIN - (Date.now() % (15 * MIN)) + 12 * MIN; // so that it began in the quarter at which the first look starts: one from before that is found with the past
  const [P, now] = [id(77), Date.now()];
  await (await db()).insert(s.players).values({ id: P });
  await (await db()).insert(s.sessions).values({ id: id(made++), playerId: P, city: 'volos', startedAt: new Date(now - 8 * MIN), seenAt: new Date(now - 5 * MIN), droveAt: new Date(now - 5 * MIN), seconds: 170 });
  await q.again(), await q.catchUp(0);
  assert.equal((await rows(sql`select 1 from driven where player_id = ${P}`)).length, 1);
  await all(), await same();
});
test('after a difference they are compared more and more rarely', () => {
  const after = (wrong: number) => quick.pause('watch', { agreed: null, full: true, wrong }) / MIN;
  assert.deepEqual([0, 1, 2, 3, 20].map(after), [10, 20, 40, 80, 1440]);
  assert.deepEqual([quick.pause('watch', { agreed: 0, full: true, wrong: 0 }), quick.pause('on', { agreed: 0, full: true, wrong: 0 })], [HOUR, DAY]);
});
test('a difference is counted, and forgotten once both say the same', async () => {
  await rows(sql`update sums set n = n + 60000 where kind = 'seconds'`);
  await quick.compare(), await quick.compare();
  assert.equal((await q.state())!.wrong, 2);
  await q.again(), await q.catchUp(0), await all(), await same();
  assert.equal((await q.state())!.wrong, 0);
});
test('while it is switched off the marks do not pile up, and none is lost for whoever switches it on again', async () => {
  const mark = (n: number) => rows(sql`insert into sum_marks (what, quarter) select 'rides', g % 3 from generate_series(1, ${n}::int) g`);
  await mark(30), await q.tidy();
  assert.equal((await q.state())!.marks, 3);
  await q.again(), await mark(30), await q.tidy();
  assert.equal((await rows(sql`select 1 from sum_marks`)).length, 0);
  await q.catchUp(0), await all(), await same();
});
test('only one at a time, and not at once again', async () => {
  await q.catchUp(0);
  assert.equal(await q.catchUp(), false);
  const is = (await q.state())!;
  assert.deepEqual([await q.myTurn(is), await q.myTurn(is)], [true, false]);
});
