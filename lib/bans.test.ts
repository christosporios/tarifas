import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' });
const { rows } = await import('./db'), { DAYS, HOT, around, ban, banned, beside, forget, newcomers, played, seen, sharing, shut, tidy } = await import('./bans');
const { claim } = await import('./pay'), { give } = await import('./codes'), { held } = await import('./hours'), { hold: quieten, settle, settled } = await import('./settings'), { EVER } = await import('./terms');

before(async () => {
  await fresh();
});
beforeEach(async () => (await settle({ banned: {}, quiet: {} }), void (await rows(sql`delete from addresses returning ip`))));
const [A, B, C, D] = ['a', 'b', 'c', 'd'].map((x) => `00000000-0000-4000-8000-00000000000${x}`), DAY = 86400e3;
const ago = (id: string, days: number) => rows(sql`update addresses set last_at = now() - ${days}::int * interval '1 day' where player_id = ${id} returning ip`);
const known = async () => (await rows<{ id: string; ip: string }>(sql`select player_id as id, ip from addresses order by player_id, ip`)).map((r) => `${r.id.at(-1)} ${r.ip}`);

test('a ban ends by itself, or when an admin says so', async () => {
  await ban(A, Date.now() + DAY), await ban(B, EVER);
  assert.deepEqual([(await banned(A)) > 0, await banned(A, Date.now() + 2 * DAY), await banned(B, Date.now() + 9999 * DAY), await banned(C), await banned(null)], [true, 0, EVER, 0, 0]);
  await ban(B, 0);
  assert.equal(await banned(B), 0);
});
test('an address is written down once for each player, of the long ones the half that belongs to a household, and at home there is none', async () => {
  for (const from of ['1.2.3.4', '1.2.3.4', '::ffff:1.2.3.4', '2a02:587:1:2:aaaa::1', '2a02:587:1:2:bbbb::9', '', undefined]) await seen(A, from);
  assert.deepEqual(await known(), ['a 1.2.3.4', 'a 2a02:587:1:2']);
});
test('who else came from there is known, and whether they are kept out', async () => {
  await seen(A, '1.2.3.4'), await seen(A, '5.6.7.8'), await seen(B, '1.2.3.4'), await seen(C, '5.6.7.8'), await seen(D, '9.9.9.9');
  await ago(B, 2), await ban(B, EVER);
  const { addresses, near, of } = await around(A);
  assert.deepEqual([addresses.map((a) => a.ip).sort(), near.map((o) => [o.id, o.banned]), of], [['1.2.3.4', '5.6.7.8'], [[C, false], [B, true]], 2]);
  assert.deepEqual(await around(D), { addresses: [{ ip: '9.9.9.9', last: (await around(D)).addresses[0].last }], near: [], of: 0 });
});
test('how many players stand behind one address', async () => {
  for (let n = 0; n < 5; n++) await seen(A.slice(0, -1) + n, '1.1.1.1');
  await seen(A, '2.2.2.2'), await seen(B, '2.2.2.2'), await seen(C, '3.3.3.3'), await seen(D, '4.4.4.4');
  assert.deepEqual(await sharing(), { addresses: 4, one: 2, few: 1, many: 1, turned: 0 });
});
test('an address is shut to newcomers for 30 days after somebody who is kept out was there, but never one that strangers share', async () => {
  const E = [0, 1, 2, 3, 4].map((n) => A.slice(0, -1) + n), now = Date.now(), days = async () => [...(await shut())].map(([ip, until]) => [ip, Math.round((until - now) / DAY)]).sort();
  await seen(A, '1.1.1.1'), await seen(B, '2.2.2.2'), await seen(C, '3.3.3.3');
  assert.deepEqual(await days(), []); // nobody is kept out
  await ago(A, 10), await ban(A, EVER), await ban(B, now + 2 * DAY);
  assert.deepEqual(await days(), [['1.1.1.1', 20], ['2.2.2.2', 2]]); // and never longer than the ban
  for (const id of E) await rows(sql`insert into players (id) values (${id}) on conflict do nothing returning id`), await seen(id, '2.2.2.2');
  assert.deepEqual([(await days()).length, await played(E[0])], [2, false]); // whoever has only looked in says nothing about the address
  for (const id of E) {
    await rows(sql`insert into sessions (id, player_id) values (${id}, ${id}) returning id`), await rows(sql`insert into rides (id, session_id, player_id, outcome) values (${id}, ${id}, ${id}, 'paid') returning id`);
    assert.equal((await days()).length, id === E[4] ? 1 : 2);
  }
  assert.equal(await played(E[0]), true);
  await ago(A, DAYS + 1), await ban(B, 0);
  assert.deepEqual(await days(), []);
});
test('who comes for the first time after somebody at the same address was cut off waits with them, a week at most, and nobody else does', async () => {
  const now = Date.now(), MIN = 60e3, at = (min: number) => new Date(now + min * MIN).toISOString(), quiet: Record<string, number> = {}, E = '00000000-0000-4000-8000-00000000000e';
  const first = (id: string, ip: string, min: number) => rows(sql`insert into addresses (player_id, ip, first_at, last_at) values (${id}, ${ip}, ${at(min)}::timestamptz, ${at(min)}::timestamptz) returning ip`);
  const cut = async (back: number) => void (quiet[A] = now + back * MIN, await rows(sql`update addresses set cut_at = ${at(-20)}::timestamptz where player_id = ${A} and first_at < ${at(-20)}::timestamptz returning ip`));
  const wait = async (q: Record<string, number> = quiet) => [...(await newcomers(q))].map(([id, until]) => `${id.at(-1)} ${Math.round((until - now) / MIN)}`).sort();
  await rows(sql`insert into players (id) values (${A}) on conflict do nothing returning id`), await rows(sql`update players set created_at = ${at(-9000)}::timestamptz returning id`);
  await first(A, '1.1.1.1', -300), await first(B, '1.1.1.1', -10), await first(C, '1.1.1.1', -30), await first(D, '2.2.2.2', -10);
  assert.deepEqual(await wait(), [], 'nobody was cut off');
  await cut(40);
  assert.deepEqual(await wait(), ['b 40'], 'not who was here before, and not who is somewhere else');
  await cut(1420);
  assert.deepEqual(await wait(), ['b 1420'], 'for as long as that lasts');
  await cut(400 * 1440);
  assert.deepEqual(await wait(), ['b 10070'], 'but a week from when they came at most, and not for good');
  assert.deepEqual([await wait({}), await wait({ [A]: now - 1 }), await wait({ [C]: now + MIN })], [[], [], []], 'they may speak again, or it is somebody else who may not');
  await cut(-1);
  assert.deepEqual(await wait(), [], 'it is over');
  await cut(40), await first(B, '3.3.3.3', -500);
  assert.deepEqual(await wait(), [], 'they have been here before, from somewhere else');
  await rows(sql`delete from addresses where ip = '3.3.3.3' returning ip`), await rows(sql`insert into players (id, created_at) values (${B}, ${at(-500)}::timestamptz) on conflict (id) do update set created_at = excluded.created_at returning id`);
  assert.deepEqual(await wait(), [], 'or before addresses were kept');
  await rows(sql`update players set created_at = now() where id = ${B} returning id`), await rows(sql`insert into saves (player_id, v, created_at) values (${B}, ${B}, ${at(-500)}::timestamptz) returning v`);
  assert.deepEqual(await wait(), [], 'or their cookie is gone, and their progress is not');
  await rows(sql`delete from saves returning v`), await first(A, '2.2.2.2', -15);
  assert.deepEqual(await wait(), ['b 40'], 'nobody where that driver only went to after the cut');
  await first(E, '1.1.1.1', -5);
  assert.deepEqual(await wait(), ['b 40', 'e 40']);
  const [code] = await give({ kind: 'friend', name: 'x', hours: 24 });
  await claim(code, E);
  assert.deepEqual(await wait(), ['b 40', 'e 40'], 'a pass changes nothing: whoever was cut off may have had two codes');
  for (const n of [1, 2, 3, 4, 5]) {
    const id = `00000000-0000-4000-9000-00000000000${n}`;
    await first(id, '1.1.1.1', -100), await rows(sql`insert into players (id) values (${id}) returning id`), await rows(sql`insert into sessions (id, player_id) values (${id}, ${id}) returning id`);
    assert.deepEqual(await wait(), ['b 40', 'e 40'], 'their own other browsers do not make strangers of them, nor does whoever has only looked in');
    await rows(sql`insert into rides (id, session_id, player_id, outcome) values (${id}, ${id}, ${id}, 'paid') returning id`);
  }
  assert.deepEqual(await wait(), [], 'five others play there: strangers share it');
});
test('what somebody says right after another one at their address was cut off is pointed out to an admin, and nothing else happens', async () => {
  const now = Date.now(), MIN = 60e3, at = (min: number) => new Date(now + min * MIN).toISOString(), quiet: Record<string, number> = { [A]: now + 700 * MIN }, line = (n: number) => `00000000-0000-4000-a000-00000000000${n}`;
  for (const id of [A, B, C]) await rows(sql`insert into players (id, created_at) values (${id}, ${at(-9000)}::timestamptz) on conflict (id) do update set created_at = excluded.created_at returning id`);
  for (const [id, ip] of [[A, '7.7.7.7'], [B, '7.7.7.7'], [C, '8.8.8.8']]) await rows(sql`insert into addresses (player_id, ip, first_at, last_at) values (${id}, ${ip}, ${at(-5000)}::timestamptz, ${at(-60)}::timestamptz) returning ip`);
  const say = (n: number, id: string, min: number, licence: number) => rows(sql`insert into talks (id, player_id, licence, city, at, secs, text) values (${line(n)}, ${id}, ${licence}, 'athens', ${at(min)}::timestamptz, 2, 'x') returning id`);
  await say(1, A, -31, 3), await say(2, B, -31, 17), await say(3, B, -29, 17), await say(4, B, -30 + HOT + 1, 17), await say(5, C, -29, 9);
  const seen = async (q = quiet) => [...(await beside([1, 2, 3, 4, 5].map(line), q))].map(([id, b]) => [+id.at(-1)!, b.player, b.licence, Math.round((b.at - now) / MIN)]);
  assert.deepEqual(await seen(), [], 'nobody was cut off');
  await rows(sql`update addresses set cut_at = ${at(-30)}::timestamptz where player_id = ${A} returning ip`);
  assert.deepEqual(await seen(), [[3, A, 3, -30]], 'not before it, not long after it, and nobody from elsewhere');
  assert.equal((await newcomers(quiet)).size, 0, 'they are not new, and go on speaking');
  assert.deepEqual([await seen({}), await seen({ [A]: now - 1 })], [[], []], 'that one may speak again');
  for (const n of [1, 2, 3, 4, 5]) {
    const id = `00000000-0000-4000-b000-00000000000${n}`;
    await rows(sql`insert into players (id) values (${id}) returning id`), await rows(sql`insert into addresses (player_id, ip) values (${id}, '7.7.7.7') returning ip`), await rows(sql`insert into sessions (id, player_id) values (${id}, ${id}) returning id`), await rows(sql`insert into rides (id, session_id, player_id, outcome) values (${id}, ${id}, ${id}, 'paid') returning id`);
  }
  assert.deepEqual(await seen(), [], 'strangers share it');
  await rows(sql`delete from talks returning id`);
});
test('it is gone after 30 days, but of whoever is kept out only when that ends', async () => {
  for (const id of [A, B, C]) await seen(id, '1.2.3.4');
  await ago(A, DAYS + 1), await ago(B, DAYS + 1), await ago(C, DAYS - 1), await ban(B, Date.now() + DAY);
  await tidy();
  assert.deepEqual(await known(), ['b 1.2.3.4', 'c 1.2.3.4']);
  await tidy(Date.now() + 2 * DAY);
  assert.deepEqual(await known(), ['c 1.2.3.4']);
});
test('whoever has everything about them deleted takes the address along, but not a ban', async () => {
  await seen(A, '1.2.3.4'), await seen(B, '1.2.3.4'), await ban(B, EVER);
  await forget(A), await forget(B);
  assert.deepEqual(await known(), ['b 1.2.3.4']);
});
test('to have everything deleted again and again opens nothing, neither after a ban nor after a silence', async () => {
  for (const list of ['banned', 'quiet'] as const) {
    await settle({ banned: {}, quiet: {} }), await rows(sql`delete from addresses returning ip`);
    for (const id of [A, B, C, D]) await rows(sql`delete from players where id = ${id} returning id`), await rows(sql`delete from saves where player_id = ${id} returning v`);
    await seen(A, '5.5.5.5'), await quieten(list, A, Date.now() + DAY), await forget(A), await tidy();
    for (const id of [B, C, D]) {
      await seen(id, '5.5.5.5');
      if (list === 'banned') assert.deepEqual([[...(await shut()).keys()], await played(id)], [['5.5.5.5'], false], id);
      else assert.deepEqual([...(await newcomers((await settled()).quiet)).keys()], [id]);
      await forget(id), await tidy();
      assert.deepEqual(await known(), ['a 5.5.5.5'], 'of the one in between nothing stays, and nothing has to');
    }
  }
});
test('since when somebody is off the air is written down, also by hand: where they were that day, and once for all of it', async () => {
  const cut = async () => (await rows<{ ip: string; at: number | null }>(sql`select ip, (extract(epoch from cut_at) * 1000)::float8 as at from addresses where player_id = ${A} order by ip`)).map((r) => [r.ip, r.at] as const), far = Date.now() + DAY;
  await seen(A, '1.1.1.1'), await seen(A, '2.2.2.2');
  await rows(sql`update addresses set last_at = now() - interval '2 days' where ip = '2.2.2.2' returning ip`);
  await quieten('quiet', A, far);
  const [[, since], [, old]] = await cut();
  assert.ok(since && Math.abs(+since - Date.now()) < 60e3 && old === null);
  await quieten('quiet', A, far + DAY);
  assert.equal((await cut())[0][1], since, 'longer, but no later');
  await quieten('quiet', A, 0), await quieten('quiet', A, far);
  assert.ok((await cut())[0][1]! > since, 'and another time is another one');
});
test('whoever is off the air and has everything about them deleted waits on under the next number, and the address goes when that ends', async () => {
  const who = async () => [...(await newcomers((await settled()).quiet)).keys()].map((id) => id.at(-1));
  for (const id of [A, B, C]) await rows(sql`delete from players where id = ${id} returning id`), await rows(sql`delete from saves where player_id = ${id} returning v`);
  await seen(A, '7.7.7.7'), await seen(D, '8.8.8.8'), await quieten('quiet', A, Date.now() + DAY);
  await seen(A, '6.6.6.6'); // only after they were cut off
  await forget(A), await forget(D);
  assert.deepEqual(await known(), ['a 6.6.6.6', 'a 7.7.7.7'], 'of whoever may speak nothing stays');
  await seen(B, '7.7.7.7'), await seen(C, '6.6.6.6');
  assert.deepEqual((await who()).sort(), ['b', 'c']);
  await tidy();
  assert.equal((await known()).length, 4);
  await tidy(Date.now() + 2 * DAY);
  assert.deepEqual(await known(), ['b 7.7.7.7', 'c 6.6.6.6'], 'it is over');
  await quieten('quiet', B, EVER), await forget(B), await ago(B, DAYS + 1), await tidy();
  assert.deepEqual(await known(), ['c 6.6.6.6'], 'and for good is 30 days here');
  await quieten('quiet', C, Date.now() + DAY), await forget(C), await quieten('quiet', C, 0), await tidy();
  assert.deepEqual(await known(), [], 'an admin lets them speak');
});
test('the pass of somebody who is kept out is good for nobody, until they may come in again', async () => {
  const [code] = await give({ kind: 'friend', name: 'x', hours: 24 });
  assert.deepEqual([await claim(code, A), await claim(code, B)], ['ok', 'ok']);
  await ban(B, EVER);
  assert.deepEqual([await claim(code, C), !!(await held(C)), !!(await held(B)), await claim(code, B)], ['over', false, true, 'ok']);
  await (await import('./play')).forget(B);
  assert.equal(await claim(code, C), 'over', 'nor when they have had everything about them deleted');
  await ban(B, 0);
  assert.deepEqual([await claim(code, C), !!(await held(C))], ['ok', true]);
});
test('a city that has this release before the database has the column takes people off the air as ever, and only nobody new waits', async () => {
  await seen(A, '9.9.9.9');
  await rows(sql`alter table addresses drop column cut_at`), await rows(sql`alter table addresses drop column erased`);
  try {
    await quieten('quiet', A, Date.now() + DAY), await quieten('banned', C, Date.now() + DAY);
    const { quiet, banned: out } = await settled();
    assert.deepEqual([quiet[A] > Date.now(), out[C] > Date.now(), (await newcomers(quiet)).size], [true, true, 0]);
    await seen(B, '9.9.9.9'), assert.equal((await shut()).size, 0);
    await assert.rejects((await import('./db')).rows(sql`select nothing from nowhere`), 'any other trouble is still one');
  } finally {
    await rows(sql`alter table addresses add column cut_at timestamptz`), await rows(sql`alter table addresses add column erased boolean default false not null`);
  }
  await quieten('quiet', A, 0), await quieten('quiet', A, Date.now() + DAY), await rows(sql`delete from addresses where player_id = ${B} returning ip`);
  await rows(sql`delete from players where id = ${B} returning id`), await seen(B, '9.9.9.9');
  assert.deepEqual([...(await newcomers((await settled()).quiet)).keys()], [B], 'and once it is there they wait');
});
