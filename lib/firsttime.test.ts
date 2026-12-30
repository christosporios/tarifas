// The first day of those who are new, and the two halves of the trial, against a database in memory.
import '../tools/clock.mjs';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { ENDED, FIRST } = await import('./trials'), { db } = await import('./db'), { firsts, hostedTalk, ready, tried } = await import('./firsttime'), { count } = await import('./guard');
let n = 0;
type How = { ago: number; arm?: 'on' | 'off'; touch?: boolean; rides?: ('paid' | 'left' | 'riding')[]; late?: boolean; spoke?: string; next?: boolean; bought?: 'soon' | 'later' | 'back'; lines?: string[]; before?: number; drove?: number };
/** Somebody who came so many hours ago. late: their second ride only after a day. next: drove the day after too. before: they had come, without being drawn, so many hours before that. */
async function came({ ago, arm, touch = false, rides = [], late, spoke, next, bought, lines = [], before = 0, drove = 600 }: How) {
  const d = await db(), id = `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`, visit = id.replace('-8000-', '-9000-'), at = (h: number) => sql`now() - ${ago - h}::float8 * interval '1 hour'`;
  await d.execute(sql`insert into players (id, created_at) values (${id}, ${at(-before)})`);
  if (arm) await d.execute(sql`insert into trials (name, player_id, arm, at) values (${FIRST}, ${id}, ${arm}, ${at(0)})`);
  if (before) await d.execute(sql`with s as (insert into sessions (player_id, started_at, seconds) values (${id}, ${at(-before)}, 60) returning id) insert into rides (id, session_id, player_id, started_at, outcome) select gen_random_uuid(), id, ${id}, ${at(-before)}, 'left' from s`);
  const { rows: [{ id: session }] } = (await d.execute(sql`insert into sessions (player_id, started_at, seconds, touch, visit) values (${id}, ${at(0)}, ${drove}, ${touch}, ${visit}) returning id`)) as unknown as { rows: { id: string }[] };
  for (const [i, outcome] of rides.entries()) {
    const ride = `${String(n).padStart(8, '0')}-0000-4000-a000-${String(i).padStart(12, '0')}`, t = late && i ? 25 : (i + 1) * 0.02;
    await d.execute(sql`insert into rides (id, session_id, player_id, started_at, outcome) values (${ride}, ${session}, ${id}, ${at(t)}, ${outcome})`);
    if (spoke && !i) await d.execute(sql`insert into answers (ride_id, player_id, text, reply, created_at) values (${ride}, ${id}, ${spoke}, 'Ναι.', ${at(t + 0.005)})`);
  }
  for (const [i, how] of lines.entries()) await d.execute(sql`insert into events (visit, t, what, how, place, at) values (${visit}, ${i}, 'host', ${how}, ${`${String(n).padStart(8, '0')}-0000-4000-a000-${'0'.repeat(12)}`}, ${at(0.045 + i / 1000)})`);
  if (next) await d.execute(sql`insert into sessions (player_id, started_at, seconds) values (${id}, ${at(24)}, 60)`);
  if (bought) await d.execute(sql`insert into passes (id, player_id, cents, created_at, refunded_at) values (${id}, ${id}, 300, ${at(bought === 'later' ? 30 : 0.5)}, ${bought === 'back' ? sql`now()` : null})`);
}
before(async () => {
  await fresh();
  assert.deepEqual([await tried(), (await firsts(7)).all.people, (await hostedTalk(7)).rides], [null, 0, 0], 'with nobody there is nothing');
  await came({ ago: 60, arm: 'on', touch: true, rides: ['paid', 'paid'], spoke: 'Είσαι αληθινός;', next: true, bought: 'soon', lines: ['hello', 'ai', 'pass', 'bye'] });
  await came({ ago: 60, arm: 'on', rides: ['left', 'riding'], lines: ['hello', 'has'] });
  await came({ ago: 60, arm: 'off', rides: ['paid', 'paid'], late: true, bought: 'later' });
  await came({ ago: 60, arm: 'off', touch: true, rides: ['paid'], bought: 'back', spoke: 'Γεια' });
  await came({ ago: 60, arm: 'off' });
  await came({ ago: 3, arm: 'on', rides: ['riding'], before: 5 }); // one ride since they were drawn, and one before
  await came({ ago: 0.5, arm: 'on', rides: ['paid', 'paid'] }); // too new for the trial
  await came({ ago: 60 }); // never drawn
  await (await db()).execute(sql`insert into players (id) values (gen_random_uuid())`); // and a number without a shift
});

test('everybody new, for the 24 hours after they came', async () => {
  const f = await firsts(7);
  assert.deepEqual(f.all, { people: 8, boarded: 6, paid: 4, again: 4, twice: 2, spoke: 2, bought: 1, long: 0, ripe: 5, next: 1, due: 6, minutes: 10, wait: f.all.wait });
  assert.ok(Math.abs(f.all.wait! - 72) < 2, 'one of them waited for hours, and the middle one does not know');
  assert.deepEqual([f.phone.people, f.computer.people, f.phone.again, f.days.length, f.days.reduce((sum, d) => sum + d.people, 0)], [2, 6, 1, 7, 8]);
  const day = await firsts(1);
  assert.deepEqual([day.all.people, day.days.length, day.days.reduce((sum, d) => sum + d.people, 0), day.phone.people, day.phone.wait], [2, 25, 2, 0, null]);
});
test('the halves, from when each was drawn', async () => {
  const t = (await tried())!, again = t.compared.find((c) => c.what === 'again')!;
  assert.deepEqual([t.says, t.per, t.pace, t.halves.on.people, t.halves.off.people], ['early', 1600, 0, 3, 3]);
  assert.deepEqual([t.drawn, t.compared[0].what, [...t.compared, t.phone, t.computer].every((c) => c.few)], [7, 'long', true], 'also whoever came a moment ago, and it says how few they are');
  assert.deepEqual([again.what, again.on, again.off], ['again', { n: 2, of: 3 }, { n: 0, of: 2 }], 'neither the ride before the draw nor the one a day later');
  assert.deepEqual([t.compared.find((c) => c.what === 'bought')!.on, t.compared.find((c) => c.what === 'bought')!.off, t.compared.find((c) => c.what === 'next')!.on], [{ n: 1, of: 3 }, { n: 0, of: 3 }, { n: 1, of: 2 }]);
  assert.deepEqual([t.phone.what, t.phone.on, t.phone.off, t.computer.on], ['long', { n: 0, of: 1 }, { n: 0, of: 1 }, { n: 0, of: 2 }]);
  assert.deepEqual([t.till.on.cents, t.till.off.cents], [300, 300], 'the money is all that came since, also after the first day');
});
test('what the passenger said, and was asked', async () => {
  await count({ 'all:tutorial-turn': 3 });
  const h = await hostedTalk(7);
  assert.deepEqual([h.rides, h.asked, h.answers, h.today], [2, 1, 1, 3]);
  assert.deepEqual(Object.fromEntries(h.said), { hello: 2, ai: 1, earn: 0, pass: 2, others: 0, radio: 0, city: 0, find: 0, more: 0, bye: 1 });
  assert.deepEqual(h.talks.map((k) => [k.text, k.reply]), [['Είσαι αληθινός;', 'Ναι.']], 'and not what was said to any other passenger');
});
test('it is decided by half an hour at the wheel, with no word of few once both halves are large enough, and no forecast before a whole day has gone by', async () => {
  await (await db()).execute(sql`delete from trials`);
  for (let i = 0; i < 60; i++) await came({ ago: 5, arm: i % 2 ? 'on' : 'off', rides: ['paid'], drove: i % 2 || i % 4 ? 1800 : 1700 });
  await came({ ago: 1.5, arm: 'on', rides: ['paid'] }); // counts for the other lines, and not yet for this one
  const t = (await tried())!;
  assert.deepEqual([t.pace, t.drawn, t.compared[0].few, t.compared[0].apart?.on, t.compared[0].apart?.off, t.compared[1].on.of], [null, 61, false, 1, 0.5, 31]);
  await came({ ago: 27, arm: 'on', rides: ['paid'] });
  assert.equal((await tried())!.pace, 30);
});
test('half an hour at the wheel, for whoever was there before it was counted too, and only of those who have had the time', async () => {
  await (await db()).execute(sql`delete from trials`);
  await came({ ago: 5, arm: 'on', rides: ['paid'], drove: 1800 });
  await came({ ago: 30, arm: 'on', rides: ['paid'], drove: 1799, next: true }); // what they drove on the next day is within 24 hours only up to then
  await came({ ago: 5, arm: 'on', rides: ['paid'], drove: 1200, before: 3 }); // the minute before the draw does not count
  await came({ ago: 1.5, arm: 'on', rides: ['paid'], drove: 2400 }); // not yet
  await came({ ago: 5, arm: 'off', drove: 2400 }); // nobody got in
  await came({ ago: 5, arm: 'off', rides: ['left'], drove: 4000 });
  const c = (await tried())!.compared.find((l) => l.what === 'long')!;
  assert.deepEqual([c.on, c.off, c.few], [{ n: 1, of: 3 }, { n: 1, of: 1 }, true]);
});
test('the trial that ended keeps its numbers when another begins from nothing', async () => {
  await (await db()).execute(sql`delete from trials`);
  await came({ ago: 5, arm: 'on', rides: ['paid'], drove: 1800 });
  await came({ ago: 4, arm: 'off', rides: ['paid'], drove: 600 });
  const { pace: _, ...was } = (await tried())!;
  await (await db()).execute(sql`update trials set name = ${ENDED}`);
  assert.equal(await tried(), null, 'nobody is in the new one');
  await came({ ago: 3, arm: 'off', rides: ['paid'], drove: 1800 });
  const { pace: __, ...is } = (await tried(ENDED))!;
  assert.deepEqual({ ...is, per: was.per }, was, 'and whoever is in the new one is not in the old');
  assert.ok(is.until > is.since);
  assert.equal((await tried())!.drawn, 1);
});
test('when there will be enough: by its own last day, or else as fast as the one before', () => {
  const of = (on: number, off: number) => ({ compared: [{ on: { n: 0, of: on }, off: { n: 0, of: off } }] }) as unknown as Pick<NonNullable<Awaited<ReturnType<typeof tried>>>, 'compared'>, H = 3600_000, ended = { since: 0, until: 24 * H, ...of(2000, 1600) };
  assert.equal(ready({ per: 1600, pace: null, ...of(0, 0) }, ended, 0), 26 * H, 'a day, and two hours before anybody counts');
  assert.equal(ready({ per: 1600, pace: null, ...of(900, 800) }, ended, 0), 12 * H);
  assert.equal(ready({ per: 1600, pace: 400, ...of(900, 800) }, ended, 0), 48 * H);
  assert.deepEqual([ready({ per: 1600, pace: null, ...of(5, 5) }, null, 0), ready({ per: 1600, pace: 0, ...of(5, 5) }, ended, 0)], [null, null]);
});
