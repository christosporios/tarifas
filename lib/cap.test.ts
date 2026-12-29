import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { sql } = await import('drizzle-orm'), { db, rows } = await import('./db'), { holding, sold } = await import('./pay'), { settle } = await import('./settings');
const { passes, players } = await import('../db/schema');
let last = 0;
const id = () => `00000000-0000-4000-8000-${String(++last).padStart(12, '0')}`;
/** Somebody with a pass, good for that many hours from now, or over that long ago. */
async function holder(hours: number, kind = 'paid') {
  const who = id(), d = await db();
  await d.insert(players).values({ id: who });
  const [p] = await d.insert(passes).values({ id: `p${last}`, playerId: who, kind, hours: Math.abs(hours), cents: kind === 'paid' ? 490 : 0, code: `C${last}` } as never).returning();
  await rows(sql`update passes set until = now() + ${hours}::int * interval '1 hour' where id = ${p.id}`);
  return { who, pass: p.id };
}

before(async () => {
  await fresh();
});

test('with as many holders as the limit says nobody new buys, and whoever has a pass still does', async () => {
  const [a, b, over] = [await holder(24), await holder(2, 'gift'), await holder(-1)], c = id();
  await (await db()).insert(passes).values({ id: 'twice', playerId: a.who, kind: 'paid', hours: 168, cents: 490, code: 'twice' } as never);
  await rows(sql`update passes set until = now() + interval '200 hours' where code = 'twice'`);
  assert.deepEqual([await holding(), await holding(a.who), await holding(c)], [{ all: 2, has: false }, { all: 2, has: true }, { all: 2, has: false }], 'two passes of one player are one holder, a present counts, and one that is over does not');
  assert.equal(await sold(c), false, 'no limit until somebody says one');
  await settle({ cap: 3 });
  assert.equal(await sold(c), false);
  await settle({ cap: 2 });
  assert.deepEqual([await sold(c), await sold(over.who), await sold(a.who), await sold(b.who)], [true, true, false, false]);
  await rows(sql`update passes set refunded_at = now() where id = ${b.pass}`);
  assert.equal(await sold(c), false, 'a pass whose money went back makes room');
  await settle({ cap: 0 });
  assert.equal(await sold(c), false);
});
