// The big sums of the panel, as they are kept: who counts, who waits, and what one gets to see meanwhile.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), KEEP_COUNTS: '1' });
const { rows } = await import('./db'), c = await import('./counts'), pause = (ms = 60) => new Promise((done) => setTimeout(done, ms));
let asked = 0, fails = false, open: (() => void) | undefined;
const sum = c.stored('sum', async (days: number, city?: string) => { const n = ++asked; if (open) await new Promise<void>((done) => (open = done)); if (fails) throw new Error('no'); return { n, days, city: city || 'all' }; });
const older = (minutes: number, key = '["sum",7]') => rows(sql`update counts set at = now() - ${minutes}::int * interval '1 minute', begun = now() - ${minutes}::int * interval '1 minute' where key = ${key} returning key`);

before(async () => void (await fresh()));
beforeEach(async () => { await rows(sql`delete from counts`); asked = 0, fails = false, open = undefined; });

test('it is counted once, and then it is there for everybody, with the time from when it is', async () => {
  assert.deepEqual([await sum(7), await sum(7, undefined), await sum(7, 'patra')], [{ n: 1, days: 7, city: 'all' }, { n: 1, days: 7, city: 'all' }, { n: 2, days: 7, city: 'patra' }]);
  await older(5);
  const five = Date.now() - 5 * 60_000, [a, b] = [await sum(7), await sum(7, 'patra')];
  assert.ok(Math.abs(c.asOf(a, b) - five) < 5000 && c.asOf(b) > five + 200_000, 'the oldest of those on the page');
  assert.equal(asked, 2);
});
test('an older one is shown at once, and the next is counted meanwhile', async () => {
  await sum(7), await older(35);
  assert.equal((await sum(7)).n, 1);
  await pause();
  assert.deepEqual([(await sum(7)).n, asked], [2, 2]);
});
test('one from long ago is not shown, unless it cannot be counted', async () => {
  await sum(7), await older(800);
  assert.equal((await sum(7)).n, 2);
  await older(800), (fails = true);
  const is = await sum(7);
  assert.ok(is.n === 2 && c.asOf(is) < Date.now() - 790 * 60_000, 'the page says how old it is');
  await assert.rejects(sum(30));
  fails = false;
  assert.equal((await sum(30)).days, 30, 'and one that failed is asked again');
});
test('who comes while it is being counted for the first time waits for that one', async () => {
  open = () => {};
  const both = [sum(7), pause().then(() => sum(7))];
  await pause(200), open!();
  assert.deepEqual([(await Promise.all(both)).map((x) => x.n), asked], [[1, 1], 1]);
});
test('two different ones are never counted at the same time', async () => {
  let now = 0, most = 0;
  const slow = c.stored('slow', async (n: number) => { most = Math.max(most, ++now); await pause(20); now--; return { n }; });
  assert.deepEqual((await Promise.all([1, 2, 3, 4].map((n) => slow(n)))).map((x) => x.n), [1, 2, 3, 4]);
  assert.equal(most, 1);
  const broken = c.stored('broken', async () => { throw new Error('no'); });
  await assert.rejects(broken());
  assert.equal((await slow(5)).n, 5, 'and one that breaks lets go');
});
test('what was looked at is counted ahead, one after the other, and with a rest', async () => {
  await c.begin(), await rows(sql`delete from counts where key <> 'keeper'`);
  await sum(7), await sum(30);
  assert.equal(await c.ahead(), null, 'nothing is due');
  await older(32), await older(40, '["sum",30]');
  await rows(sql`update counts set took = 0 where key = 'keeper'`);
  assert.equal(await c.ahead(), '["sum",30]', 'the older one first');
  await rows(sql`update counts set took = 20 where key = 'keeper'`);
  assert.equal(await c.ahead(), null, 'after one that took long the database has a rest');
  await rows(sql`update counts set took = 0 where key = 'keeper'`);
  assert.equal(await c.ahead(), '["sum",7]');
  await older(32), await rows(sql`update counts set asked = now() - interval '4 days' where key = '["sum",7]'`);
  await rows(sql`update counts set took = 0 where key = 'keeper'`);
  assert.equal(await c.ahead(), null, 'nobody looks at it any more');
});
test('one that fails does not hold up the others', async () => {
  await c.begin(), await rows(sql`delete from counts where key <> 'keeper'`);
  await sum(7), await sum(30), await older(40), await older(35, '["sum",30]');
  fails = true;
  await assert.rejects(c.ahead());
  fails = false, await rows(sql`update counts set took = 0 where key = 'keeper'`);
  assert.equal(await c.ahead(), '["sum",30]');
});
test('a new version counts anew what was looked at in the one before, and at the very first what the pages open with', async () => {
  await c.begin();
  const keys = async () => (await rows<{ key: string }>(sql`select key from counts where version <> '' and value is null order by key`)).map((r) => r.key);
  assert.ok((await keys()).includes('["talk",14]') && (await keys()).includes('["sofar"]'));
  await rows(sql`delete from counts`), await sum(7), await rows(sql`update counts set version = 'before'`);
  await c.begin();
  assert.deepEqual(await keys(), ['["sum",7]']);
  assert.equal(await c.ahead(), '["sum",7]');
  assert.equal((await sum(7)).n, 2, 'what another version has counted is never shown');
});
test('a new version goes on showing what the one before has counted, if it is made in the same way', async () => {
  c.HOME.sum = 'why';
  const next = async (made: string) => {
    await rows(sql`delete from counts`), (asked = 0), await c.begin(), await rows(sql`delete from counts where key not in ('keeper', '["made"]')`), await sum(7), await older(3);
    await rows(sql`update counts set version = 'before', value = case when key = '["made"]' then value || ${made}::jsonb else value end where version <> ''`), await c.begin();
  };
  await next('{}');
  const is = await sum(7);
  assert.ok(is.n === 1 && c.asOf(is) < Date.now() - 170_000, 'at once, and the page says from when');
  assert.equal(await c.ahead(), '["sum",7]', 'and it is counted anew all the same');
  assert.equal((await sum(7)).n, 2);
  await next('{"sum":"another"}');
  assert.equal((await sum(7)).n, 2, 'one that may have other things in it is not shown');
  await rows(sql`delete from counts where version <> ''`), (asked = 0), await sum(7), await rows(sql`update counts set version = 'before', value = case when key = 'keeper' then '{"version":"before"}'::jsonb else value end where key = 'keeper' or version <> ''`), await rows(sql`update counts set version = '' where key = 'keeper'`), await c.begin();
  assert.deepEqual([(await sum(7)).n, asked], [1, 1], 'the very first time there is no mark yet, and the one that began last is taken');
  delete c.HOME.sum;
});
test('of every sum it is known which file says what is in it', () => {
  const all = Object.keys(c.made()), code = readFileSync('lib/counts.ts', 'utf8');
  assert.deepEqual([...code.matchAll(/stored\('(\w+)'/g)].map((m) => m[1]).sort(), all.sort());
  for (const [name, file] of Object.entries(c.HOME)) assert.match(readFileSync(`lib/${file}.ts`, 'utf8'), new RegExp(`export (async function|const) ${name}\\b`));
});
test('the copies of the version before do not count ahead any more', async () => {
  await c.begin(), await rows(sql`delete from counts where key <> 'keeper'`);
  await sum(7), await older(40);
  await rows(sql`update counts set value = '{"version":"next"}'::jsonb where key = 'keeper'`);
  assert.equal(await c.ahead(), null);
  assert.equal((await sum(7)).n, 1, 'whoever still asks there gets an answer');
  await pause(), await c.begin(), await rows(sql`delete from counts where key not in ('keeper', '["sum",7]')`), await older(40);
  assert.equal(await c.ahead(), '["sum",7]', 'after going back to this one it counts again');
});
test('a turn that a release has taken stays with the release', async () => {
  await c.begin(), await rows(sql`delete from counts where key <> 'keeper'`);
  await sum(7), await older(40);
  open = () => {};
  const turn = c.ahead();
  await pause(200), await rows(sql`update counts set begun = now(), busy = true where key = 'keeper'`), open!(), await turn;
  assert.equal((await rows<{ busy: boolean }>(sql`select busy from counts where key = 'keeper'`))[0].busy, true);
  await older(40);
  assert.equal(await c.ahead(), null);
});
test('every sum of the panel says the same when it comes out of the database: no dates, and nothing that is left out', async () => {
  const [b, e, f, m, o, t, p] = await Promise.all([import('./back'), import('./events'), import('./firsttime'), import('./money'), import('./sofar'), import('./stats'), import('./economy')]);
  for (const ask of [() => t.stats(14), () => e.talk(14), () => e.met(14), () => b.came(1), () => b.cohorts(7), () => b.week(14), () => b.reach(14), () => t.wheel(14), () => t.byCity(14), () => p.economy(14), () => f.firsts(14), () => m.money(14), () => o.sofar(), () => t.answered()]) {
    const is = await ask();
    assert.deepEqual(JSON.parse(JSON.stringify(is)), is, String(ask));
  }
});
