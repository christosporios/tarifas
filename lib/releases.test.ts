import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { heard } from '../src/game/newer.js';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', APP_SECRET: 'x'.repeat(40) });
const { bringOut, tooOld, newest, now, said } = await import('./releases');
const url = 'https://example.com/a.dmg', no = async (change: object, why: RegExp, sure = false) => assert.match(((await bringOut('mac', change, sure)) as { error: string }).error, why);
before(async () => void (await fresh()));

test('nobody has said anything: no app has a version', async () => assert.deepEqual(now(await said()), []));
test('only a version, an address over https and a line or two', async () => {
  await no({ version: '1.2', url }, /τρεις αριθμούς/), await no({ version: 'trial', url }, /τρεις αριθμούς/), await no({ url }, /τρεις αριθμούς/);
  for (const bad of ['http://example.com/a.dmg', 'javascript:alert(1)', '', 'https://me:pw@example.com/']) await no({ version: '0.2.0', url: bad }, /https/);
  await no({ version: '0.2.0', url, news: 'x'.repeat(201) }, /Χωράνε 200/), await no({ version: '0.2.0', url, news: 'a\nb\nc' }, /δύο γραμμές/);
  await no({ version: '0.2.0', url, lowest: '0.3.0' }, /δεν θα έπαιζε κανείς/, true), await no({ version: '0.2.0', url, lowest: 'x' }, /τρεις αριθμούς/, true);
  assert.deepEqual(await said(), []);
});
test('what is left out stays, the same again is no change, and what was said before stays to be read', async () => {
  assert.ok('ok' in (await bringOut('mac', { version: '0.2.0', url, news: ' Πρώτη \r\n\n έκδοση ' })));
  const [first] = now(await said());
  assert.deepEqual([first.news, first.lowest, first.since], ['Πρώτη\nέκδοση', null, first.at]);
  await bringOut('mac', { news: 'Άλλο' }), await bringOut('mac', { news: 'Άλλο' });
  const [second] = now(await said());
  assert.deepEqual([(await said()).length, second.version, second.url, second.news, second.since], [2, '0.2.0', url, 'Άλλο', first.at]);
  await bringOut('ios', { version: '1.0.0', url: 'https://apps.apple.com/app/id1' });
  assert.deepEqual(now(await said()).map((r) => r.app), ['mac', 'ios']);
});
test('that Apple has not checked a file is said of the Mac only, and stays until it is taken back', async () => {
  const is = async () => now(await said())[0].unchecked;
  assert.equal(await is(), false);
  await bringOut('mac', { unchecked: true }), await bringOut('mac', { version: '0.2.1' }), assert.equal(await is(), true);
  await bringOut('mac', { unchecked: false }), assert.equal(await is(), false);
  assert.match(((await bringOut('ios', { unchecked: true })) as { error: string }).error, /Mac/);
});
test('to shut players out one has to say so twice, and to let them in again once', async () => {
  await bringOut('mac', { version: '0.10.0' });
  await no({ lowest: '0.9.0' }, /επιβεβαιώστε/);
  assert.ok('ok' in (await bringOut('mac', { lowest: '0.9.0' }, true)));
  assert.ok('ok' in (await bringOut('mac', { news: '' }))); // it is not asked again for what is so already
  await no({ lowest: '0.9.1' }, /επιβεβαιώστε/);
  await no({ version: '0.8.0' }, /δεν θα έπαιζε/);
  const all = await newest();
  assert.deepEqual(all.mac, { version: '0.10.0', url, news: '', lowest: '0.9.0', unchecked: false });
  assert.deepEqual(['0.2.0', '0.9.0', '0.10.0'].map((version) => heard(all, { app: 'mac', version })?.must), [true, false, undefined]); // what the app makes of it
  assert.deepEqual([{ app: 'mac', version: '0.2.0' }, { app: 'mac', version: '0.9.0' }, { app: 'ios', version: '0.0.1' }, { app: 'mac', version: 'trial' }, { app: 'toString' }, undefined, null, 'mac'].map((is) => tooOld(all, is)), [true, false, false, false, false, false, false, false]); // and what a city does
  await bringOut('mac', { lowest: '' }), assert.equal(now(await said())[0].lowest, null);
  assert.match(((await bringOut('mac', { version: '0.2.0' })) as { ok: string }).ok, /παλιότερη/);
});
