import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { rows } = await import('./db'), { GONE, NOTES, copy, prune } = await import('./kept'), { Beat, Start, beat, board, finish, start, unlog } = await import('./play'), { keep } = await import('./log'), { seen } = await import('./bans');

before(async () => {
  await fresh();
});
const VISIT = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const shift = (visit: string, more = {}) => Start.parse({ touch: true, quality: 'phone', hour: 12, weather: 'dry', loadMs: 9000.4, system: 'iPhone', visit, ...more });
const count = async (table: string) => (await rows<{ n: number }>(sql`select count(*)::int as n from ${sql.identifier(table)}`))[0].n;
const machine = async (id: string) => (await rows<object>(sql`select system, quality, load_ms, frame_ms, thinned from sessions where id = ${id}`))[0];

test('of whoever has switched the notes off nothing is kept about the machine', async () => {
  const s = await start(null, shift(VISIT(1), { system: undefined, quality: '', loadMs: 0 }));
  await beat(s.player, Beat.parse({ session: s.session, seconds: 5, km: 0.1, frameMs: 0 }));
  assert.deepEqual(await machine(s.session), { system: null, quality: null, load_ms: null, frame_ms: null, thinned: null });
});

test('a player gets everything there is about them and nobody else, and once they switch the notes off those are gone and the rest is still there', async () => {
  const [a, b] = [await start(null, shift(VISIT(2))), await start(null, shift(VISIT(3)))], ride = VISIT(9);
  for (const [who, visit] of [[a, VISIT(2)], [b, VISIT(3)]] as const) {
    await beat(who.player, Beat.parse({ session: who.session, seconds: 5, km: 0.1, frameMs: 33, thinned: { light: 4 } }));
    await keep({ visit, items: [[1, 'open', { build: visit }], [9, 'kalanta', { yes: true }]] }, new Headers());
  }
  assert.deepEqual(await machine(a.session), { system: 'iPhone', quality: 'phone', load_ms: 9000, frame_ms: 33, thinned: { light: 4 } });
  await board(a.player, { session: a.session, ride, passenger: 'Μαρία', voice: 'anna', tourist: false, destination: 'Σύνταγμα', city: 'athens' });
  await finish(a.player, { session: a.session, ride, outcome: 'left', seconds: 60, km: 1, talk: [{ who: 'd', text: 'Καλημέρα', prompt: undefined }] });
  await seen(a.player, '1.2.3.4');
  await rows(sql`insert into passes (id, code, player_id, cents) values ('cs_1', 'SECRET', ${a.player}, 290) returning id`);
  const { like, saveUpdate } = await import('./updates'), { id: news } = (await saveUpdate({ title: 'Νέο', out: true })) as { id: string };
  await like(news, a.player, true), await like(news, b.player, true);
  for (const id of [a.player, b.player]) await rows(sql`insert into rammings (city, player_id, licence, kind, hits) values ('athens', ${id}, 7, 'same', '[]') returning id`);
  const all = await copy(a.player), text = JSON.stringify(all);
  assert.deepEqual([all.player?.id, all.shifts.length, all.rides.length, all.notes.length, all.addresses[0].ip, all.passes[0].cents, all.liked.map((l) => l.news), all.crashes.length], [a.player, 1, 1, 1, '1.2.3.4', 290, [news], 1]);
  for (const other of [b.player, b.session, VISIT(3), 'SECRET', 'cs_1']) assert.ok(!text.includes(other), other);
  const [logs, events] = [await count('logs'), await count('events')];
  await unlog(a.player);
  assert.deepEqual([await count('logs'), await count('events')], [logs - 1, events - 1]);
  assert.deepEqual(await machine(a.session), { system: null, quality: null, load_ms: null, frame_ms: null, thinned: null });
  assert.deepEqual([(await copy(a.player)).notes.length, (await copy(a.player)).rides.length, (await copy(b.player)).notes.length], [0, 1, 1]);
});

test('what is older than the page says goes by itself, and the payment stays', async () => {
  const old = await start(null, shift(VISIT(4))), now = await start(null, shift(VISIT(5))), aged = await start(null, shift(VISIT(6)));
  await rows(sql`insert into passes (id, player_id, cents) values ('cs_2', ${old.player}, 290) returning id`);
  await rows(sql`update players set seen_at = now() - ${GONE + 1}::int * interval '1 day' where id = ${old.player} returning id`);
  for (const visit of [VISIT(4), VISIT(5)]) await keep({ visit, items: [[9, 'kalanta', { yes: true }]] }, new Headers());
  await rows(sql`update logs set created_at = now() - ${NOTES + 1}::int * interval '1 day' where visit = ${VISIT(4)} returning id`);
  await rows(sql`update events set at = now() - ${NOTES + 1}::int * interval '1 day' where visit = ${VISIT(4)} returning visit`);
  await rows(sql`update sessions set started_at = now() - ${NOTES + 1}::int * interval '1 day' where id = ${aged.session} returning id`);
  await prune();
  assert.deepEqual([await machine(aged.session), await machine(now.session)].map((m) => (m as { system: string }).system), [null, 'iPhone']);
  const left = await rows<{ visit: string }>(sql`select visit from logs union all select visit from events`);
  assert.ok(!left.some((l) => l.visit === VISIT(4)) && left.filter((l) => l.visit === VISIT(5)).length === 2);
  assert.deepEqual([(await copy(old.player)).player, (await copy(old.player)).shifts, (await copy(old.player)).passes.length, (await copy(now.player)).shifts.length], [null, [], 1, 1]);
});
