import assert from 'node:assert/strict';
import { before, test } from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { everyUpdate, html, latest, out, saveUpdate, told } = await import('./updates');
before(async () => (await import('drizzle-orm/pglite/migrator')).migrate((await db()) as never, { migrationsFolder: 'db/migrations' }));

test('only what is out is told, the last one first, and after a week it is no longer new', async (t) => {
  const make = async (title: string, more = {}) => { const made = await saveUpdate({ title, ...more }); assert.ok('id' in made, JSON.stringify(made)); return made.id; };
  const old = await make('Παλιό', { at: '2026-01-02 12:00' }), now = await make('Τώρα', { out: true, reload: true });
  await make('Πρόχειρο'), await make('Αργότερα', { at: '2099-01-01T12:00' });
  assert.deepEqual([(await out()).map((u) => u.id), (await everyUpdate()).map((u) => u.title)], [[now, old], ['Πρόχειρο', 'Αργότερα', 'Τώρα', 'Παλιό']]);
  assert.equal((await out())[1].at!.toISOString(), '2026-01-02T10:00:00.000Z'); // Athens
  const [one, ...more] = await told();
  assert.deepEqual([more, one.id, one.title, one.reload, one.ago >= 0 && one.ago < 60e3, await latest()], [[], now, 'Τώρα', true, true, { title: 'Τώρα', fresh: true }]);
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 8 * 86400e3 });
  await told(), await new Promise((r) => setImmediate(r)); // what was kept is old, so it asks again
  assert.deepEqual([await told(), (await latest())!.fresh], [[], false]);
});
test('other words do not send it out again, and what is out can be taken back', async () => {
  const { id } = (await saveUpdate({ title: 'Α', at: '2026-02-03 12:00' })) as { id: string }, is = async () => (await everyUpdate()).find((u) => u.id === id)!;
  const { at } = await is();
  assert.deepEqual([await saveUpdate({ id, text: 'Β' }), (await is()).at, (await is()).title, (await is()).text], [{ id, ok: 'Αποθηκεύτηκε.' }, at, 'Α', 'Β']);
  assert.deepEqual([await saveUpdate({ id, out: true }), (await is()).at], [{ id, ok: 'Αποθηκεύτηκε.' }, at]);
  await saveUpdate({ id, out: false }), assert.equal((await is()).at, null);
});
test('too long, without a title or at no hour is refused, and says why', async () => {
  for (const [wrong, why] of [[{}, /τίτλο/], [{ title: 'x'.repeat(61) }, /61.*60/], [{ title: 'x', text: 'x'.repeat(501) }, /501.*500/], [{ title: 'x', at: '25/12' }, /ώρα/], [{ id: 'nothing', title: 'x' }, /Δεν υπάρχει/]] as const) {
    const said = await saveUpdate(wrong);
    assert.ok('error' in said && why.test(said.error), JSON.stringify(said));
  }
});
test('links are links, and nothing else in a text is HTML', () => {
  assert.equal(html('Α\nβ\n\n\nγ'), '<p>Α<br>β</p><p>γ</p>');
  assert.equal(html('Στον [οδηγό](/odigos).'), '<p>Στον <a href="/odigos">οδηγό</a>.</p>');
  assert.equal(html('[εδώ](https://a.gr/x?b=1&c=2) και https://www.b.gr/.'), '<p><a href="https://a.gr/x?b=1&amp;c=2" target="_blank" rel="noopener">εδώ</a> και <a href="https://www.b.gr/" target="_blank" rel="noopener">b.gr</a>.</p>');
  for (const bad of ['<script>alert(1)</script>', '[x](javascript:alert(1))', '[x](//evil.gr)', '[x](https://a.gr/"onclick="alert(1))', '[<img src=x onerror=alert(1)>](/a)'])
    assert.ok(!/<(?!\/?(p|a|br)\b)|href="(?!https?:|\/[^/])|" ?on/.test(html(bad)), html(bad));
  assert.equal(html('  '), '');
});
