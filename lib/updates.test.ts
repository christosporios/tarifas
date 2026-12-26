import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { dropUpdate, drove, everyUpdate, html, isFor, latest, out, pinUpdate, recent, saveUpdate, shown, told, when } = await import('./updates'), { players, sessions } = await import('../db/schema');
before(async () => (await import('drizzle-orm/pglite/migrator')).migrate((await db()) as never, { migrationsFolder: 'db/migrations' }));
after(async () => (await db() as unknown as { $client: { close(): Promise<void> } }).$client.close()); // it sets its timers by the clock, which the tests move on by days: they would keep this process

test('only what is out is told, the last one first, and after a week it is no longer new', async (t) => {
  const make = async (title: string, more = {}) => { const made = await saveUpdate({ title, ...more }); assert.ok('id' in made, JSON.stringify(made)); return made.id; };
  const ago = (hours: number) => ({ at: new Date(Date.now() - hours * 36e5).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16) });
  const old = await make('Παλιό', { at: '2026-01-02 12:00' }), day = await make('Χτες', ago(25)), hours = await make('Πριν', ago(23)), now = await make('Τώρα', { out: true, reload: true });
  await make('Πρόχειρο'), await make('Αργότερα', { at: '2099-01-01T12:00' });
  assert.deepEqual([(await out()).map((u) => u.id), (await everyUpdate()).map((u) => u.title)], [[now, hours, day, old], ['Πρόχειρο', 'Αργότερα', 'Τώρα', 'Πριν', 'Χτες', 'Παλιό']]);
  assert.deepEqual([(await out())[3].at!.toISOString(), when((await out())[3])], ['2026-01-02T10:00:00.000Z', '2 Ιανουαρίου 2026, 12:00']); // Athens
  const [one, ...more] = await told();
  assert.deepEqual([more.map((u) => u.id), one.id, one.title, one.reload, one.ago >= 0 && one.ago < 60e3, await latest()], [[hours, day], now, 'Τώρα', true, true, { title: 'Τώρα', fresh: true, more: 1 }]);
  assert.deepEqual((await recent()).map((u) => [u.id, u.title, u.reload, Date.now() - u.at < 26 * 36e5]), [[now, 'Τώρα', true, true], [hours, 'Πριν', false, true], [day, 'Χτες', false, true]]);
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 8 * 86400e3 });
  assert.deepEqual(await recent(), []);
  await told(), await new Promise((r) => setImmediate(r)); // what was kept is old, so it asks again
  assert.deepEqual([await told(), await latest()], [[], { title: 'Τώρα', fresh: false, more: 0 }]);
});
test('other words do not send it out again, and what is out can be taken back', async () => {
  const { id } = (await saveUpdate({ title: 'Α', at: '2026-02-03 12:00' })) as { id: string }, is = async () => (await everyUpdate()).find((u) => u.id === id)!;
  const { at } = await is();
  assert.deepEqual([await saveUpdate({ id, text: 'Β' }), (await is()).at, (await is()).title, (await is()).text], [{ id, ok: 'Αποθηκεύτηκε.' }, at, 'Α', 'Β']);
  assert.deepEqual([await saveUpdate({ id, out: true }), (await is()).at], [{ id, ok: 'Αποθηκεύτηκε.' }, at]);
  await saveUpdate({ id, out: false }), assert.equal((await is()).at, null);
});
test('the pinned one is named in the menu, however old, and only one is', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 9 * 86400e3 });
  const asked = async () => { t.mock.timers.tick(6e3); await latest(); await new Promise((r) => setImmediate(r)); return latest(); }, ids = (await everyUpdate()).map((u) => u.id), pinned = async () => (await everyUpdate()).filter((u) => u.pinned).map((u) => u.id);
  const [a, b] = (await out()).slice(-2), draft = (await everyUpdate()).find((u) => !u.at)!;
  await pinUpdate(a.id), assert.deepEqual([await asked(), await pinned()], [{ title: a.title, fresh: true, more: 0 }, [a.id]]);
  assert.deepEqual((await shown()).slice(0, 2).map((u) => [u.id === a.id, u.pinned]), [[true, true], [false, false]]);
  await pinUpdate(b.id), assert.deepEqual([await asked(), await pinned()], [{ title: b.title, fresh: true, more: 0 }, [b.id]]);
  await pinUpdate(draft.id), assert.deepEqual([(await asked())!.fresh, await pinned()], [false, [draft.id]]); // nobody hears of a draft
  await pinUpdate(draft.id, false), assert.deepEqual([(await asked())!.fresh, await pinned()], [false, []]);
  assert.deepEqual(['error' in await pinUpdate('nothing'), (await everyUpdate()).map((u) => u.id)], [true, ids]);
});
test('what is for one city is told apart, stands neither in the menu nor on the page of the others, and cannot be pinned', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 20 * 86400e3 });
  const save = async (what: object) => { const made = await saveUpdate(what); assert.ok('id' in made, JSON.stringify(made)); return made; };
  const at = (days: number) => new Date(Date.now() - days * 86400e3).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16), before = (await out()).length;
  const some = [], all = [];
  for (const n of [1, 2, 3, 4]) some.push((await save({ title: `Σ${n}`, at: at(n), city: 'thessaloniki' })).id), all.push((await save({ title: `Ο${n}`, at: at(n + 0.5) })).id);
  const old = (await save({ title: 'Σ8', at: at(8), city: 'thessaloniki' })).id;
  assert.deepEqual((await recent()).map((u) => [u.title, u.city]), [['Σ1', 'thessaloniki'], ['Ο1', undefined], ['Σ2', 'thessaloniki'], ['Ο2', undefined], ['Σ3', 'thessaloniki'], ['Ο3', undefined]]);
  assert.deepEqual([(await out()).length - before, (await shown()).some((u) => u.city), (await shown(undefined, ['athens'])).some((u) => u.city), (await shown(undefined, ['thessaloniki'])).filter((u) => u.city).length], [4, false, false, 5]);
  assert.deepEqual([(await latest())!.title, (await told()).map((u) => u.id)], ['Ο1', all.slice(0, 3)]);
  assert.ok('error' in await pinUpdate(some[0]) && !(await everyUpdate()).some((u) => u.pinned));
  // for one city after all, or for everybody after all; other words leave it as it is
  const is = async (id: string) => { const u = (await everyUpdate()).find((o) => o.id === id)!; return [u.city, u.pinned]; };
  await pinUpdate(all[0]), await save({ id: all[0], city: 'thessaloniki' }), assert.deepEqual(await is(all[0]), ['thessaloniki', false]);
  await save({ id: all[0], text: 'Άλλα λόγια' }), assert.deepEqual(await is(all[0]), ['thessaloniki', false]);
  await save({ id: all[0], city: null }), assert.deepEqual(await is(all[0]), [null, false]);
  assert.deepEqual([(await save({ title: 'x', out: true, city: 'thessaloniki' })).ok, (await save({ title: 'y', out: true })).ok], ['Δημοσιεύτηκε, μόνο για μία πόλη: Θεσσαλονίκη.', 'Δημοσιεύτηκε.']);
  // only for whoever had driven there: with the city it goes, and without one there is nobody
  const { id: thanks } = await save({ title: 'x', out: true, city: 'thessaloniki', past: true }), its = async () => (await everyUpdate()).find((u) => u.id === thanks)!;
  assert.deepEqual((await recent()).filter((u) => u.past).map((u) => u.id), [thanks]);
  await save({ id: thanks, text: 'y' }), assert.equal((await its()).past, true);
  await save({ id: thanks, city: null }), assert.deepEqual([(await its()).city, (await its()).past], [null, false]);
  assert.ok('error' in await saveUpdate({ title: 'x', past: true }) && 'error' in await saveUpdate({ id: thanks, past: true }));
  for (const u of await everyUpdate()) if (/^(Σ|Ο)\d$|^[xy]$/.test(u.title)) await dropUpdate(u.id);
  assert.ok(old && (await out()).length === before);
});
test('news of a city are also for whoever drove there in the last week', async () => {
  const d = await db(), ids = [1, 2, 3, 4].map((n) => `00000000-0000-4000-8000-00000000000${n}`), [both, long, here] = ids, ago = (days: number) => new Date(Date.now() - days * 86400e3);
  await d.insert(players).values(ids.map((id) => ({ id })));
  await d.insert(sessions).values([[both, 'thessaloniki', 6], [both, 'thessaloniki', 1], [both, 'athens', 0], [long, 'thessaloniki', 8], [long, 'athens', 0], [here, 'athens', 1]].map(([playerId, city, days]) => ({ playerId: playerId as string, city: city as string, startedAt: ago(+days), seenAt: ago(+days) })));
  const been = await drove(ids, ['thessaloniki']), at = +ago(3), day = 86400e3, who = (n: object, at = 0, place?: string) => ids.filter((id) => isFor({ city: 'thessaloniki', at, ...n }, been.get(id), place)), days = (t: number) => Math.round((Date.now() - t) / day);
  assert.deepEqual([...been].map(([id, b]) => [id, days(b.thessaloniki!.first), days(b.thessaloniki!.last)]).sort(), [[both, 6, 1], [long, 8, 8]]);
  assert.deepEqual([who({}), who({}, at, 'athens'), who({}, at, 'thessaloniki'), who({ city: null })], [[both], [both], ids, ids]);
  assert.deepEqual([who({ past: true }, at), who({ past: true }, at, 'thessaloniki'), who({ past: true }, +ago(7)), who({ past: true }, +ago(9))], [[both, long], [both, long], [long], []]); // whoever is there and came later is not meant
  assert.deepEqual([...await drove(ids, ['athens', 'thessaloniki'])].map(([id, b]) => [id, Object.keys(b).sort()]).sort(), [[both, ['athens', 'thessaloniki']], [long, ['athens', 'thessaloniki']], [here, ['athens']]]);
  assert.deepEqual([[...await drove([], ['athens'])], [...await drove(ids, [])]], [[], []]);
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
  assert.equal(html('Στο hello@tarifas.cab. Και https://www.tiktok.com/@tarifas.cab'), '<p>Στο <a href="mailto:hello@tarifas.cab">hello@tarifas.cab</a>. Και <a href="https://www.tiktok.com/@tarifas.cab" target="_blank" rel="noopener">tiktok.com/@tarifas.cab</a></p>');
  for (const bad of ['<script>alert(1)</script>', '[x](javascript:alert(1))', '[x](//evil.gr)', '[x](https://a.gr/"onclick="alert(1))', '[<img src=x onerror=alert(1)>](/a)'])
    assert.ok(!/<(?!\/?(p|a|br)\b)|href="(?!https?:|\/[^/])|" ?on/.test(html(bad)), html(bad));
  assert.equal(html('  '), '');
});
