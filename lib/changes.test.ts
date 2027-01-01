import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { opened, served, since } = await import('./changes'), { settle } = await import('./settings');
before(async () => void (await fresh()));
const list = async (city?: string) => (await since(1, city)).map(({ what, city, from, to }) => [what, city, from, to]).reverse();

test('a setting is written down with what it was before, and only if it is another one now', async () => {
  await settle({ licences: 30 }), await settle({ licences: 30 }), await settle({ licences: 45 }), await settle({ licences: 9 }, 'patra'), await settle({ radio: 7 }, 'patra');
  assert.deepEqual(await list(), [['licences', 'athens', null, 30], ['licences', 'athens', 30, 45], ['licences', 'patra', null, 9], ['radio', null, null, 7]]);
  assert.deepEqual((await list('patra')).length, 2);
});
test('nothing is written down about players', async () => {
  const n = (await list()).length;
  await settle({ storyFor: ['00000000-0000-4000-8000-000000000001'], banned: { x: 1 }, quiet: { x: 1 }, parked: { x: 1 } });
  assert.equal((await list()).length, n);
});
test('of a version of the web only the first copy counts, and of a city each time that it opens', async () => {
  const n = (await list()).length;
  await served(null), await Promise.all([served('aaa'), served('aaa')]), await served('bbb'), await served('aaa');
  await opened('patra', 'aaa', { at: 1, took: 249.6, drove: 3, back: [] }), await opened('patra', 'aaa', null);
  assert.deepEqual((await list()).slice(n), [['website', null, null, 'aaa'], ['website', null, 'aaa', 'bbb'], ['website', null, 'bbb', 'aaa'], ['city server', 'patra', null, { commit: 'aaa', ms: 250, drove: 3 }], ['city server', 'patra', null, { commit: 'aaa' }]]);
});
