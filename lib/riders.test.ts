import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests '.repeat(3) });
const { db, rows } = await import('./db'), { riders, streamers } = await import('../db/schema'), { hold, settle } = await import('./settings'), R = await import('./riders');

const PLACES = [{ name: 'Ομόνοια', km: 1.6 }, { name: 'Σύνταγμα', km: 2.1 }];
before(async () => {
  await fresh();
  await settle({ riders: 'on', radio: 1, moderate: true });
});
let driver = '';
beforeEach(async () => {
  const d = await db();
  await d.delete(riders), await d.delete(streamers);
  driver = randomUUID();
  await R.approve('kanali'), await R.claim('kanali', { id: '100', name: 'Kanali' }, driver), await R.open('kanali', true);
});
/** Somebody who has come by the link, or why not. */
async function follower(twitch: string, player = randomUUID()) {
  const no = await R.enter('kanali', { id: twitch, name: 'f' + twitch }, player);
  if (!no) await R.again('kanali', player); // their page has heard them
  return { player, no };
}

test('a channel is known from its name and from its address, and from nothing else', () => {
  assert.deepEqual(['Kanali', '@kanali', 'https://www.twitch.tv/Kanali?x=1', 'twitch.tv/kanali/about'].map(R.channel), Array(4).fill('kanali'));
  for (const s of ['', 'a', 'δεν', 'https://example.com/kanali', "x'; drop"]) assert.equal(R.channel(s), null);
});

test('only whoever was approved picks up, and only from the browser that has logged in last', async () => {
  assert.deepEqual(await R.streams(driver), { login: 'kanali', name: 'Kanali', twitchId: '100', open: true });
  assert.equal(await R.streams(randomUUID()), null);
  const other = randomUUID();
  await R.claim('kanali', { id: '100', name: 'Kanali' }, other);
  assert.equal(await R.streams(driver), null), assert.ok(await R.streams(other));
  await settle({ riders: 'off' });
  assert.equal(await R.streams(other), null, 'and the switch closes it for all');
  assert.equal((await follower('1')).no, 'off');
  await settle({ riders: 'on' });
});

test('one of those who wait is picked, says where to, and the city knows the pass', async () => {
  const f = await follower('1');
  assert.equal(f.no, null);
  assert.deepEqual(await R.waits('kanali', f.player), { is: 'wait', waiting: 1, name: 'f1' });
  const got = (await R.draw('kanali', 'athens', PLACES))!;
  assert.equal(got.name, 'f1');
  const called = await R.waits('kanali', f.player);
  assert.ok(called.is === 'called' && called.secs <= R.CALL && called.places.length === 2);
  assert.equal(await R.come('kanali', f.player, 7), false, 'there is no such place');
  assert.equal(await R.come('kanali', f.player, 1), true);
  const comes = await R.waits('kanali', f.player);
  assert.ok(comes.is === 'comes' && comes.to === 'Σύνταγμα');
  const p = R.passed(comes.pass)!;
  assert.deepEqual([p.ride, p.driver, p.rider, p.place], [got.ride, driver, f.player, 1]);
  assert.equal(R.passed(comes.pass + 'x'), null), assert.equal(R.passed(comes.pass, p.until + 1), null), assert.equal(R.passed(undefined), null);
  assert.equal((await R.look('kanali', got.ride)).picked?.state, 'comes');
});

test('nobody is picked before their page has heard them speak, and a page that was loaded anew has to hear them again', async () => {
  const player = randomUUID();
  assert.equal(await R.enter('kanali', { id: '1', name: 'f1' }, player), null);
  assert.equal((await R.waits('kanali', player, false)).is, 'mic');
  assert.equal((await R.look('kanali')).waiting, 0), assert.equal(await R.draw('kanali', 'athens', PLACES), null);
  await R.again('kanali', player);
  assert.deepEqual(await R.waits('kanali', player, true), { is: 'wait', waiting: 1, name: 'f1' });
  assert.deepEqual(await R.waits('kanali', player, false), { is: 'mic', waiting: 0, name: 'f1' });
  assert.equal(await R.draw('kanali', 'athens', PLACES), null);
});

test('the streamer reads who waits, and may pick one of them', async () => {
  for (const n of ['1', '2', '3']) await follower(n);
  const { names } = await R.look('kanali');
  assert.deepEqual(names.map(([, name]) => name), ['f1', 'f2', 'f3']);
  assert.equal((await R.draw('kanali', 'athens', PLACES, names[1][0]))!.name, 'f2');
  assert.deepEqual((await R.look('kanali')).names.map(([, name]) => name), ['f1', 'f3']);
  assert.equal(await R.draw('kanali', 'athens', PLACES, names[1][0]), null, 'nobody else instead of them');
  await R.approve('allos'), await R.open('allos', true);
  assert.equal(await R.draw('allos', 'athens', PLACES, names[0][0]), null, 'and nobody from the list of another');
});

test('who has never played is a player all the same: what they say is checked, and only of a player', async () => {
  const { player } = await follower('7');
  assert.equal((await rows(sql`select id from players where id = ${player}`)).length, 1);
});

test('whoever does not answer in time is passed over, and may wait again', async () => {
  const f = await follower('1'), got = (await R.draw('kanali', 'athens', PLACES))!;
  await rows(sql`update riders set until = now() - interval '10 seconds' returning id`);
  assert.equal(await R.come('kanali', f.player, 0), false);
  assert.equal((await R.look('kanali', got.ride)).picked?.state, 'missed');
  assert.equal((await R.waits('kanali', f.player)).is, 'missed');
  assert.equal(await R.draw('kanali', 'athens', PLACES), null);
  await R.again('kanali', f.player);
  assert.equal((await R.waits('kanali', f.player)).is, 'wait');
});

test('whoever was in the cab comes after all the others', async () => {
  const a = await follower('1');
  await R.draw('kanali', 'athens', PLACES), await R.come('kanali', a.player, 0);
  const p = await R.waits('kanali', a.player);
  await R.ended(R.passed((p as { pass: string }).pass)!.ride, false), await R.again('kanali', a.player);
  for (const n of ['2', '3', '4']) await follower(n);
  const names = [];
  for (let n = 0; n < 4; n++) names.push((await R.draw('kanali', 'athens', PLACES))?.name);
  assert.equal(names.at(-1), 'f1'), assert.deepEqual([...names].sort(), ['f1', 'f2', 'f3', 'f4']);
});

test('whoever was put out may come back, until the streamer says otherwise', async () => {
  const f = await follower('1'), got = (await R.draw('kanali', 'athens', PLACES))!;
  await R.come('kanali', f.player, 0), await R.ended(got.ride, true);
  assert.equal((await R.waits('kanali', f.player)).is, 'rode');
  await R.leave('kanali', f.player); // a quick way out does not help them
  assert.equal(await R.ban('other', got.ride), false);
  assert.deepEqual(await R.bans('kanali'), []);
  await R.again('kanali', f.player);
  assert.equal((await R.waits('kanali', f.player)).is, 'wait');
});
test('whoever is blocked does not come back, also not with another browser or after they had everything deleted, and the streamer can take it back', async () => {
  const f = await follower('1'), got = (await R.draw('kanali', 'athens', PLACES))!;
  await R.come('kanali', f.player, 0), await R.ended(got.ride, true);
  assert.equal(await R.ban('kanali', got.ride), true);
  assert.deepEqual(await R.waits('kanali', f.player), { is: 'out', why: 'thrown' });
  assert.equal((await follower('1')).no, 'thrown');
  const [[id, name]] = await R.bans('kanali');
  assert.equal(name, 'f1');
  await R.leave('kanali', f.player), await R.forget(f.player);
  assert.equal((await follower('1')).no, 'thrown');
  const [r] = await rows<{ name: string; p: string | null }>(sql`select name, player_id as p from riders where twitch_id = '1'`);
  assert.deepEqual(r, { name: '', p: null });
  assert.equal(await R.unban('other', id), false), assert.equal(await R.unban('kanali', id), true);
  assert.equal((await follower('1')).no, null);
});

test('whoever is off the wireless or kept out of the game cannot wait, also not with another browser', async () => {
  const f = await follower('1');
  await hold('quiet', f.player, Date.now() + 60e3);
  assert.deepEqual(await R.waits('kanali', f.player), { is: 'out', why: 'kept' });
  assert.equal((await follower('1')).no, 'kept');
  assert.equal((await follower('2')).no, null);
});

test('a list that is closed takes nobody, and nor does one whose streamer has gone', async () => {
  await R.open('kanali', false);
  assert.equal((await follower('1')).no, 'closed');
  await R.open('kanali', true), await rows(sql`update streamers set looked_at = now() - interval '5 minutes' returning login`);
  assert.equal((await follower('1')).no, 'closed');
});

test('nothing is kept for longer than a day, but for who is blocked', async () => {
  await follower('1'), await follower('2');
  await rows(sql`update riders set seen_at = now() - interval '2 days', blocked = twitch_id = '2' returning id`);
  await R.tidy();
  assert.deepEqual((await rows<{ id: string }>(sql`select twitch_id as id from riders`)).map((r) => r.id), ['2']);
});
