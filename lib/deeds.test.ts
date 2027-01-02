// A cab of their own: who gets one, that each plate is there once, and that nothing stands on the doors that was not checked.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { common, PRICE, TRIES } from '../src/game/deed.js';
import { VETERAN } from '../src/game/saved.js';
import type { Kind } from './talk/lettering';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const s = await import('../db/schema'), { buy, deed, pick, plainly, wipe, write } = await import('./deeds'), { near } = await import('./owners'), { feats, listed } = await import('./feats'), { rows } = await import('./db'), { CITIES } = await import('../src/cities/all.js');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** Good rides, and what each of them brought. */
const WHO = [[VETERAN, 50], [VETERAN - 1, 100], [VETERAN, 1], [VETERAN, 50], [VETERAN, 50], [VETERAN, 50]];
const [RICH, NEW, POOR, OTHER, LAST, MORE] = WHO.map((_, i) => id(i));
const no = async (is: Promise<object>) => ((await is) as { no?: string }).no, says = (kind: Kind) => async () => kind;

before(async () => {
  const d = await fresh();
  await d.insert(s.players).values(WHO.map((_, i) => ({ id: id(i) })));
  await d.insert(s.sessions).values(WHO.map((_, i) => ({ id: id(100 + i), playerId: id(i) })));
  let n = 1000;
  await d.insert(s.rides).values(WHO.flatMap(([good, fare], i) => Array.from({ length: good }, () => ({ id: id(n++), sessionId: id(100 + i), playerId: id(i), outcome: 'paid' as const, stars: 5, fare, tip: 0, story: 0 }))));
});

const fine = says('none');
/** Figures that no ordinary cab of Athens has. */
const FREE = Array.from({ length: 60 }, (_, i) => String(4512 + i)).filter((n) => !common(CITIES.athens.plates.cabs).some((p) => p.endsWith(n)));
test('only whoever has the last rank and has earned that much, and only once', async () => {
  assert.deepEqual([await no(buy(NEW, 'athens', FREE[0], 'Εύα', fine)), await no(buy(POOR, 'athens', FREE[0], 'Εύα', fine)), await deed(NEW)], ['rank', 'money', null]);
  assert.ok(VETERAN * 50 >= PRICE);
  const is = await buy(RICH, 'athens', FREE[0], ' Ο  Μήτσος', async (t) => (assert.equal(t, 'Ο Μήτσος'), 'none')) as { deed: { plate: string }; new?: true }, again = await buy(RICH, 'volos', FREE[1], 'Άννα', async () => assert.fail()) as typeof is;
  assert.deepEqual(is, { deed: { plate: `TA${CITIES.athens.plates.cabs[0]}-${FREE[0]}`, text: 'Ο Μήτσος' }, new: true }), assert.deepEqual(again, { deed: is.deed });
});
test('none is sold without figures and a name that may stand there, and nobody can try names all day', async () => {
  const never = async () => assert.fail(), tries = (digits: string, text: string, ask: Parameters<typeof buy>[4] = never) => no(buy(OTHER, 'athens', digits, text, ask));
  assert.deepEqual([await tries('', 'Εύα'), await tries('12', 'Εύα'), await tries('1488', 'Εύα'), await tries(FREE[1], ' '), await tries(FREE[1], '@eva')], ['digits', 'digits', 'barred', 'name', 'signs']);
  assert.deepEqual([await tries(FREE[1], 'κακό', says('rude')), await tries(FREE[1], 'Εύα', async () => { throw new Error('down'); }), await deed(OTHER)], ['rude', 'late', null]);
  for (let i = 2; i < TRIES; i++) await tries(FREE[1], 'κακό', says('rude'));
  assert.equal(await tries(FREE[1], 'Εύα'), 'many');
  await rows(sql`delete from usage where key = ${`player:${OTHER}:door`}`);
  assert.equal(await tries(FREE[1], 'Εύα', fine), undefined);
});
test('a text stands there once somebody has looked at it, and the old one stays if nobody does', async () => {
  let asked = 0;
  assert.equal(await no(write(NEW, 'Μαρία', says('none'))), 'none');
  assert.deepEqual(await write(RICH, ' Μαρία ', async (t) => (asked++, assert.equal(t, 'Μαρία'), 'none')), { deed: { ...(await deed(RICH))!, text: 'Μαρία' } });
  await write(RICH, 'Μαρία', async () => (asked++, 'none')), assert.equal(asked, 1);
  assert.deepEqual([await no(write(RICH, 'κακό', says('rude'))), await no(write(RICH, 'Άννα', async () => { throw new Error('down'); })), await no(write(RICH, '@anna', says('none'))), await no(write(RICH, 'Κώστας 88', says('none')))], ['rude', 'late', 'signs', 'hate']);
  assert.equal((await deed(RICH))!.text, 'Μαρία');
  await write(RICH, '', async () => assert.fail()), assert.equal((await deed(RICH))!.text, '');
});
test('hard rules', () => {
  assert.deepEqual(['1488', '14 88', 'Νίκος 88', 'Νίκος 1988', 'Ταρίφας 14', '188'].map(plainly), ['hate', 'hate', 'hate', null, null, null]);
});
test('so many tries in a day, and then again', async () => {
  await buy(LAST, 'athens', FREE[2], 'Λένα', fine);
  for (let i = 0; i < TRIES; i++) assert.equal(await no(write(LAST, 'α' + i, says('rude'))), 'rude');
  assert.equal(await no(write(LAST, 'Εύα', says('none'))), 'many');
  await rows(sql`update deeds set tries_at = now() - interval '25 hours' where player_id = ${LAST}`);
  assert.equal(await no(write(LAST, 'Εύα', says('none'))), undefined);
});
test('what an admin takes off is gone, and they write nothing more until they may', async () => {
  assert.equal(await wipe(NEW, true), false);
  assert.equal(await wipe(LAST, true), true);
  const is = (await deed(LAST))!;
  assert.deepEqual([is.text, is.shut, await no(write(LAST, 'Εύα', says('none')))], ['', true, 'shut']);
  await wipe(LAST, false), assert.equal(await no(write(LAST, 'Εύη', says('none'))), undefined);
});
test('the city hears plate and text of those who are there', async () => {
  const all = await near([RICH, LAST, NEW]);
  assert.deepEqual([all.size, all.get(LAST)!.text, await near([])], [2, 'Εύη', new Map()]);
});
test('the same figures have other letters once the first are taken, and then there are none', async () => {
  const cabs = CITIES.athens.plates.cabs, n = FREE[0];
  assert.deepEqual(await buy(MORE, 'athens', n, 'Σούλα', fine), { deed: { plate: `TA${cabs[1]}-${n}`, text: 'Σούλα' }, new: true });
  for (const l of cabs.slice(2)) await rows(sql`with p as (insert into players (id) values (gen_random_uuid()) returning id) insert into deeds (player_id, plate, city) select id, ${`TA${l}-${n}`}, 'athens' from p`);
  await rows(sql`update deeds set picked = false where player_id = ${OTHER}`);
  assert.equal(await no(pick(OTHER, n)), 'taken'), assert.equal((await deed(OTHER))!.plate, `TA${cabs[0]}-${FREE[1]}`);
});
test('whoever has a plate that came by chance chooses its figures, once', async () => {
  const had = (await deed(OTHER))!;
  assert.deepEqual([had.pick, await no(pick(NEW, FREE[3])), await no(pick(OTHER, '')), await no(pick(OTHER, '2088')), await no(pick(RICH, FREE[3]))], [true, 'none', 'digits', 'barred', 'picked']);
  assert.deepEqual(await pick(OTHER, FREE[3]), { deed: { plate: had.plate.slice(0, 4) + FREE[3], text: 'Εύα' } });
  assert.equal(await no(pick(OTHER, FREE[4])), 'picked');
});
test('the page shows those who were told, without saying whose they are, and not those who have deleted everything', async () => {
  const { forget } = await import('./play');
  assert.deepEqual(await listed(), []);
  await write(MORE, 'Σούλα Κ', fine, true), await write(RICH, 'Νίκη', fine), await pick(OTHER, FREE[4], true);
  const [is, ...rest] = await listed();
  assert.deepEqual([rest, Object.keys(is).sort(), is.text, is.city, is.at instanceof Date], [[], ['at', 'city', 'feats', 'plate', 'text'], 'Σούλα Κ', 'athens', true]);
  assert.deepEqual([is.feats.rides, is.feats.km, is.feats.best, is.feats.stars, is.feats.did.length], [VETERAN, 0, 50, null, 6]);
  await wipe(MORE, true), assert.equal((await listed())[0].text, '');
  await forget(MORE), assert.deepEqual([await listed(), await deed(MORE)], [[], null]);
});
test('under each plate stand the same lines, whatever a browser has sent', () => {
  const none = feats({ rides: 0, km: 0, best: 0, tarifas: null, deeds: null, guests: null }), odd = feats({ rides: 3, km: 12.9, best: 30.5, tarifas: '{', deeds: '{"did":{"stand got":"<b>","seller coffee":-2,"market in":1e9}}', guests: '{"length":4}' });
  const some = feats({ rides: 3, km: 12.9, best: 30.5, tarifas: '{"stars":[5,4]}', deeds: '{"did":{"stand got":2,"smoke lit":9,"omen cats":1}}', guests: '["frapes","frapes","nobody"]' });
  assert.deepEqual([none.stars, none.met, none.best, none.did.map(([, n]) => n)], [null, 0, 0, [0, 0, 0, 0, 0, 0]]);
  assert.deepEqual([odd.met, odd.did.map(([, n]) => n)], [0, [0, 0, 0, 0, 99_999, 0]]);
  assert.deepEqual([some.km, some.stars, some.met, some.best, some.did.map(([, n]) => n)], [12, 4.5, 1, 30.5, [2, 0, 0, 0, 0, 0]]);
  assert.deepEqual(some.did.map(([name]) => name), none.did.map(([name]) => name));
});
