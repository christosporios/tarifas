// What /admin sees of the friends in the game.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { rows } = await import('./db'), M = await import('./mates'), C = await import('./circles'), { settle } = await import('./settings');
const [a, b, c, d] = Array.from({ length: 4 }, () => randomUUID()), all = [a, b, c, d];
const at = (x: string) => all.findIndex((y) => y === x) + 1, ask = (x: string, y: string) => M.ask(x, at(x), { id: y, licence: at(y) }, 'athens'), first = async (x: string) => (await M.list(x)).asks[0].id;

before(async () => {
  await fresh();
  await settle({ quiet: {}, banned: {}, mates: 'on' });
  for (const id of all) await rows(sql`insert into players (id) values (${id})`), await rows(sql`insert into sessions (id, player_id) values (${id}, ${id})`), await rows(sql`insert into rides (id, session_id, player_id, outcome, fare) values (${id}, ${id}, ${id}, 'paid', 9)`);
});

test('before anybody has asked there is nothing, and every day is there', async () => {
  assert.deepEqual(await C.standing(7), { askers: 0, pairs: 0, people: 0, most: 0, waiting: 0, blocks: 0, shy: 0 });
  assert.equal((await C.byDay(7)).length, 7);
  assert.deepEqual([await C.social(), await C.ties(a)], [[], null]);
});
test('what came of the requests, by day and by the hour, and for each player', async () => {
  await ask(a, b), await M.answer(b, await first(b), 'yes'), await M.call(a, (await M.list(a)).friends[0].id, 'Μυστικό');
  await ask(a, c), await M.answer(c, await first(c), 'block');
  await ask(a, c); // goes nowhere, and counts all the same
  await ask(b, c), await M.answer(c, await first(c), 'no');
  await ask(d, a), await M.hide(d, true);
  for (const days of [7, 1]) {
    const l = await C.byDay(days), sum = (k: (typeof C.TOLD)[number]) => l.reduce((n, x) => n + x[k], 0);
    assert.deepEqual(C.TOLD.map(sum), [5, 4, 1, 1, 0, 1], `${days}`);
    assert.deepEqual(await C.standing(days), { askers: 3, pairs: 1, people: 2, most: 1, waiting: 1, blocks: 1, shy: 1 });
  }
  assert.deepEqual((await C.social('blocked')).map((r) => r.id), [a]);
  assert.deepEqual((await C.social('asked')).map((r) => [r.id, r.friends, r.asked, r.refused, r.blocked]), [[a, 1, 3, 0, 1], [b, 1, 1, 1, 0], [d, 0, 1, 0, 0]]);
  const [ta, tc, td] = await Promise.all([a, c, d].map(C.ties));
  assert.deepEqual([ta!.friends.map((f) => f.id), ta!.by, ta!.blocks], [[b], [c], []]);
  assert.deepEqual([tc!.friends, tc!.by, tc!.blocks, td!.shy], [[], [], [a], true]);
  assert.ok(!JSON.stringify([ta, await C.ties(b), await C.social()]).includes('Μυστικό')); // what they call each other is for nobody else
});
