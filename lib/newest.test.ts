import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', APP_SECRET: 'x'.repeat(40) });

test('without an answer from the database the apps hear 503, not that there are no versions, and afterwards what it is', async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.now() }), mock.method(console, 'warn', () => {});
  Object.assign(globalThis, { tarifasDb: Promise.resolve(null) }); // lib/db.ts has none
  const { answer, bringOut } = await import('./releases');
  assert.equal((await answer()).status, 503);
  await fresh(), await bringOut('mac', { version: '0.2.0', url: 'https://example.com/a.dmg' });
  mock.timers.tick(6000);
  const r = await answer();
  assert.deepEqual([r.status, (await r.json()).mac.version], [200, '0.2.0']);
});
