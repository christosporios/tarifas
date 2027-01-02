// Who meets the passenger who says how things are done, and out of what they are answered.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { db, rows } = await import('./db'), { trials } = await import('../db/schema'), { HOSTED, limited, ranDry } = await import('./guard'), { settle } = await import('./settings'), { free, hosted } = await import('./tutorial'), { BEFORE, FIRST, drawn } = await import('./trials'), { copy } = await import('./kept');

const now = Date.now;
let who = 0, later = 0;
const wait = () => void (later += 15e3); // the settings are read anew after some seconds
Date.now = () => now() + later;
before(async () => void (await fresh()));
beforeEach(async () => (await settle({ tutorial: 'trial', tutorialShare: 100, tutorialAnswers: 2000 }), wait()));
/** Somebody who has just begun. half: in which one they will be. */
async function player(half?: 'on' | 'off', hours = 0) {
  let id;
  do id = `00000000-0000-4000-8000-${String(++who).padStart(12, '0')}`; while (half && drawn(FIRST, id, 100) !== half);
  await (await db()).execute(sql`insert into players (id, created_at) values (${id}, now() - ${hours}::int * interval '1 hour')`);
  return id;
}
async function paid(p: string) {
  const [{ id }] = await rows<{ id: string }>(sql`insert into sessions (player_id) values (${p}) returning id`);
  await (await db()).execute(sql`insert into rides (id, session_id, player_id, outcome) values (gen_random_uuid(), ${id}, ${p}, 'paid')`);
}
const ask = async (p: string, kind: 'turn' | 'ear' | 'judge' | 'speak' = 'turn', from = 4) => { const some = await free(p); return limited(kind, p, new Headers({ 'x-forwarded-for': `1.2.3.${from}` }), { free: some?.most, as: some?.as }); };
const written = async (p: string) => (await (await db()).select().from(trials).where(eq(trials.playerId, p))).map((t) => t.arm);

test('one half gets it, the other half is counted as well, and both stay where they are', async () => {
  for (const half of ['on', 'off'] as const) {
    const p = await player(half);
    assert.deepEqual([await hosted(p, true), await hosted(p, true), await written(p)], [half, half, [half]]);
    assert.deepEqual((await copy(p)).trials.map((t) => t.half), [half], 'it is in the copy of all that we have about them');
  }
});
test('whoever was drawn in the trial before stays in their half of that one, and is not in the one of now', async () => {
  for (const name of BEFORE) for (const half of ['on', 'off'] as const) {
    const p = await player(half === 'on' ? 'off' : 'on');
    await (await db()).insert(trials).values({ name, playerId: p, arm: half });
    assert.deepEqual([await hosted(p, true), (await free(p))?.as, await written(p)], [half, half === 'on' ? 'tutorial' : undefined, [half]]);
  }
});
test('nobody who is not new, whose page is from before it, or while it is off', async () => {
  const old = await player(undefined, 30), done = await player(), before = await player(), off = await player();
  await paid(done);
  assert.deepEqual([await hosted(old, true), await hosted(done, true), await hosted(before, undefined), await hosted(before, false)], [null, null, null, null]);
  await settle({ tutorial: 'off' }), wait();
  assert.equal(await hosted(off, true), null);
  for (const p of [old, done, before, off]) assert.deepEqual(await written(p), []);
});
test('that passenger answers without a pass until somebody has paid, and nobody else does', async () => {
  const p = await player('on'), other = await player('off');
  await hosted(p, true), await hosted(other, true);
  assert.deepEqual([(await free(p))!, await free(other), await ask(other), await free(null)], [{ left: HOSTED.turn[0], most: 2000, as: 'tutorial' }, null, 'off', null]);
  for (let i = 0; i < HOSTED.turn[0]; i++) assert.equal(await ask(p), null);
  assert.deepEqual([await ask(p), (await free(p))!.left, await ask(p, 'ear'), await ask(p, 'judge'), await ask(p, 'speak')], ['you', 0, null, null, 'off'], 'what the talk was worth is still found out on arrival');
  const keys = (await rows<{ key: string }>(sql`select key from usage where key like 'all:%-turn'`)).map((r) => r.key);
  assert.deepEqual(keys, ['all:tutorial-turn']);
  await paid(p);
  assert.equal(await free(p), null, 'the second passenger is like any other');
});
test('with the day used up nobody new is drawn, and whoever was stays', async () => {
  const p = await player('on'), next = await player('on');
  await hosted(p, true);
  const [{ n }] = await rows<{ n: number }>(sql`select n from usage where key = 'all:tutorial-turn'`);
  await settle({ tutorialAnswers: n + 1 }), wait();
  assert.deepEqual([(await free(p))!.left, await ask(p), await ask(p)], [1, null, 'you']);
  assert.deepEqual([await hosted(next, true), await hosted(p, true), await written(next)], [null, 'on', []]);
});
test('for everybody: no draw, and nothing is written down', async () => {
  await settle({ tutorial: 'all' }), wait();
  const p = await player('off');
  assert.deepEqual([await hosted(p, true), await written(p), (await free(p))!.as], ['on', [], 'tutorial']);
});
test('nobody is drawn while an account of ours is empty', async () => {
  await ranDry('voice', now() + later);
  const p = await player('on');
  assert.deepEqual([await hosted(p, true), await written(p)], [null, []]);
});
test('for everybody, and none left: whoever comes then has a passenger like any other', async () => {
  const p = await player(), next = await player();
  await settle({ tutorial: 'all' }), wait();
  assert.equal((await free(p))!.as, 'tutorial');
  assert.equal(await ask(p), null);
  await settle({ tutorialAnswers: 0 }), wait();
  assert.deepEqual([await hosted(next, true), (await free(next)), (await free(p))!], [null, null, { left: 0, most: 0, as: 'tutorial' }]);
});
test('only on their first day, and one address does not get it for ever', async () => {
  await settle({ tutorial: 'all' }), wait();
  const old = await player(undefined, 30), [, address] = HOSTED.turn;
  assert.deepEqual([await ask(old), await ask(await player(), 'turn', 5)], ['off', null]);
  await (await db()).execute(sql`update usage set n = ${address} where key like 'ip:%:tutorial-turn' and n = 1`);
  assert.deepEqual([await ask(await player(), 'turn', 5), await ask(await player(), 'turn', 6)], ['you', null]);
});
