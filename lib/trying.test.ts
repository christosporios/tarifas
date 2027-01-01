// The link with which the first ride is tried: who it lets talk, how much, and that nothing of it is kept.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), ADMIN_PASSWORD: 'ένας κωδικός' });
const { rows } = await import('./db'), { sql } = await import('drizzle-orm'), { HOSTED, limited } = await import('./guard'), { TRIES, tryLink, trying } = await import('./trying');
before(async () => void (await fresh()));
const ID = '00000000-0000-4000-8000-000000000001', pass = (link: string) => new URL(link).searchParams.get('try')!, from = (said?: string) => new Headers(said === undefined ? {} : { 'x-try': said });

test('it is good for a week, only as we have signed it, and only until the panel has a new password', () => {
  const p = pass(tryLink()), now = Date.now();
  assert.deepEqual([trying(from(`${p}~${ID}`)), trying(from())], [{ id: ID }, undefined]);
  assert.deepEqual([trying(from(`${p}~${ID}`), now + 6.9 * 86400e3), trying(from(`${p}~${ID}`), now + 7.1 * 86400e3)], [{ id: ID }, null]);
  for (const wrong of ['', p, `${p}~me`, `${p}x~${ID}`, `${+p.split('.')[0] + 1}.${p.split('.')[1]}~${ID}`, `~${ID}`]) assert.equal(trying(from(wrong)), null, wrong);
  process.env.ADMIN_PASSWORD = 'κάποιος άλλος';
  assert.equal(trying(from(`${p}~${ID}`)), null);
});
test('every page has as many answers as somebody new, counted apart from theirs', async () => {
  const ask = () => limited('turn', ID, new Headers({ 'x-forwarded-for': '1.2.3.4' }), { free: TRIES, as: 'trying' });
  for (let i = 0; i < HOSTED.turn[0]; i++) assert.equal(await ask(), null);
  assert.equal(await ask(), 'you');
  assert.deepEqual((await rows<{ key: string; n: number }>(sql`select key, n from usage where key like 'all:%'`)), [{ key: 'all:trying-turn', n: HOSTED.turn[0] }]);
});
