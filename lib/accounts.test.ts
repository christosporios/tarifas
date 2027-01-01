import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { before, beforeEach, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { fresh } from './fresh';

// a database of its own, in memory, and a Resend that says what it is told to
const OLD = 'ο κωδικός μου εδώ', SITE = 'https://game.example';
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), ADMIN_PASSWORD: OLD, SITE_URL: SITE, RESEND_API_KEY: 're_none' });
const { db, rows } = await import('./db'), { accounts, links, usage } = await import('../db/schema'), { add, ask, drop, everybody, setRole, use } = await import('./accounts'), { address } = await import('./letters'), { bearer, lock, opens, pass, signIn, whose } = await import('./admin'), { counts } = await import('./log'), { sweep } = await import('./guard'), { scouts } = await import('./cities');

type Letter = { to: string; subject: string; text: string; html: string };
let sent: Letter[] = [], answers: (() => Response)[] = [], said: string[] = [], n = 0;
globalThis.fetch = (async (url: string, { body }: { body: string }) => {
  assert.equal(url, 'https://api.resend.com/emails');
  sent.push(JSON.parse(body));
  return (answers.shift() || (() => Response.json({ id: 'x' })))();
}) as typeof fetch;
console.warn = console.log = (...a) => void said.push(a.join(' '));

const BOSS = { id: null, email: null, role: 'admin' } as const, MAIL = 'me@home.example';
/** Somebody at the login page, each time from another address of the net unless it says which. known: the account that was in from their browser before. */
const asks = async (email: string, { known = null, from = `10.0.0.${++n}` }: { known?: string | null; from?: string } = {}) => {
  const work: (() => Promise<unknown>)[] = [], told = await ask(email, known, new Headers({ 'x-forwarded-for': from }), (w) => work.push(w));
  assert.equal(sent.length, 0); // whoever asks has the answer before anything is looked up
  for (const w of work) await w();
  return told;
};
const tokenOf = ({ text }: Letter) => new RegExp(`${SITE}/admin/enter#([\\w-]{43})\n`).exec(text)![1];
const take = () => sent.splice(0);
const one = async (email = MAIL) => (await everybody()).find((a) => a.email === email)!;
const later = async (hours: number, work: () => Promise<unknown>) => { await rows(sql`update links set until = until - ${hours} * interval '1 hour' returning hash`); await work(); };

before(async () => {
  await fresh();
});
beforeEach(async () => {
  (sent = []), (answers = []), (said = []);
  const d = await db();
  await d.delete(accounts), await d.delete(usage);
});

test('a link comes to whoever has an account, opens once, and says who they are', async () => {
  assert.match((await add(` ${MAIL.toUpperCase()} `, 'reader', BOSS))!.ok!, /έφυγε/);
  const [first] = take(), { id } = await one();
  assert.deepEqual([first.to, (await one()).role, (await one()).seen], [MAIL, 'reader', null]);
  assert.match((await asks(MAIL))!.ok!, /Αν αυτή η διεύθυνση έχει πρόσβαση/);
  const [letter] = take(), token = tokenOf(letter);
  assert.ok(letter.html.includes(`href="${SITE}/admin/enter#${token}"`));
  assert.equal(await use(token), id);
  assert.ok((await one()).seen);
  assert.deepEqual([await use(token), await use(tokenOf(first)), (await rows(sql`select hash from links`)).length], [null, null, 0]); // nor any other that was still out
  assert.deepEqual(await whose(pass(id)), { id, email: MAIL, role: 'reader' });
});
test('two who come with the same link in the same moment: one gets in', async () => {
  await add(MAIL, 'admin', BOSS);
  const token = tokenOf(take()[0]), got = await Promise.all([use(token), use(token), use(token)]);
  assert.equal(got.filter(Boolean).length, 1);
});
test('a link is good for a quarter of an hour, the first one for a day', async () => {
  await add(MAIL, 'reader', BOSS);
  await later(23.9, async () => assert.ok(await use(tokenOf(take()[0]))));
  await asks(MAIL);
  await later(0.24, async () => assert.ok(await use(tokenOf(take()[0]))));
  await asks(MAIL);
  await later(0.26, async () => assert.equal(await use(tokenOf(take()[0])), null));
  for (const bad of ['', 'x', 'x'.repeat(43), `${'x'.repeat(42)}'`]) assert.equal(await use(bad), null);
});
test('the login page tells nobody who has an account, and writes to nobody else', async () => {
  await add(MAIL, 'reader', BOSS);
  take();
  const known = await asks(MAIL);
  assert.equal(take().length, 1);
  assert.deepEqual(await asks('you@home.example'), known);
  assert.equal(take().length, 0);
  assert.deepEqual([known!.error, (await asks('nobody'))!.error], [undefined, 'Αυτή δεν είναι διεύθυνση email.']);
});
test('only so many letters: from one place, to one account, and to all together, so that buyers still get their codes', async () => {
  await add(MAIL, 'reader', BOSS);
  take();
  const from = '10.1.1.1', told = [];
  for (let i = 0; i < 10; i++) told.push(await asks('you@home.example', { from }));
  assert.deepEqual(told.map((t) => !!t!.error), [...Array(8).fill(false), true, true]);
  let got = 0;
  for (let i = 0; i < 5; i++) assert.ok((await asks(MAIL))!.ok), (got += take().length); // they hear the same, or it would say that there is such an account
  assert.equal(got, 3);
  assert.ok(said.some((l) => l.includes('no more links')) && !said.join().includes(MAIL));
  await (await db()).delete(usage);
  await rows(sql`insert into usage (day, key, n) values ((now() at time zone 'Europe/Athens')::date, 'login:more', 15), ((now() at time zone 'Europe/Athens')::date, 'login:first', 14), ((now() at time zone 'Europe/Athens')::date, 'login:sure', 14) returning n`);
  await asks(MAIL);
  assert.equal(take().length, 1); // the first of the day, however many others have asked for
  await asks(MAIL);
  assert.equal(take().length, 0);
  assert.match((await add('two@home.example', 'reader', BOSS))!.ok!, /έφυγε με/); // strangers have not used up those
  assert.match((await add('three@home.example', 'reader', BOSS))!.ok!, /δεν έφυγε/);
  assert.equal(take().length, 1);
  await rows(sql`update usage set day = day - 3 returning n`);
  await sweep();
  assert.equal((await rows(sql`select key from usage where key like 'login:%'`)).length, 0);
});
test('who keeps asking in the name of somebody does not keep them out', async () => {
  await add(MAIL, 'reader', BOSS);
  const { id } = await one();
  take();
  let got = 0;
  for (let i = 0; i < 6; i++) await asks(MAIL, { known: 'another' }), (got += take().length);
  assert.equal(got, 3);
  await asks(MAIL, { known: id }); // from a browser in which they were in before
  assert.equal(await use(tokenOf(take()[0])), id);
});
test('what goes wrong with a letter is counted and written down, without the address', async () => {
  answers = [() => Response.json({ name: 'validation_error', message: `${MAIL} is not verified` }, { status: 403 })];
  assert.match((await add(MAIL, 'reader', BOSS))!.ok!, /δεν έφυγε/);
  take();
  await asks(MAIL);
  assert.deepEqual((await counts(1)).filter((c) => c.key.startsWith('link:')).map((c) => [c.key, c.n]).sort(), [['link:failed', 1], ['link:sent', 1]]);
  assert.ok(said.some((l) => l.includes('validation_error')) && !said.join().includes(MAIL), said.join('\n'));
});
test('who is removed is out at once, and who gets another role has it at once', async () => {
  await add(MAIL, 'admin', BOSS);
  const { id } = await one(), cookie = pass(id), token = tokenOf(take()[0]);
  assert.equal((await whose(cookie))!.role, 'admin');
  assert.ok((await setRole(id, 'reader', BOSS))!.ok);
  assert.equal((await whose(cookie))!.role, 'reader');
  const what = 'the one for cities that are still closed'; // lib/cities.ts
  assert.deepEqual([(await bearer(pass(id, { what }), what))!.role, (await bearer(pass(null, { what }), what))!.role, await whose(pass(id, { what }))], ['reader', 'admin', null]);
  for (const role of ['owner', 'toString', '']) assert.ok((await setRole(id, role, BOSS))!.error);
  assert.ok((await drop(id, BOSS))!.ok);
  assert.deepEqual([await whose(cookie), await use(token), (await drop(id, BOSS))!.error, (await setRole(id, 'admin', BOSS))!.error], [null, null, 'Δεν υπάρχει πια.', 'Δεν υπάρχει πια.']);
  await add(MAIL, 'admin', BOSS); // the same address again is somebody new
  assert.equal(await whose(cookie), null);
});
test('whoever may look at closed cities may do so as long as they are an admin, and a silent database stops nobody at the start page', async () => {
  await add(MAIL, 'admin', BOSS);
  const { id } = await one(), what = lock('scout'), cookie = pass(id, { what });
  assert.deepEqual([await scouts(cookie), await scouts(pass(null, { what })), await scouts(pass(id)), await scouts(undefined)], [true, true, false, false]);
  assert.equal(await scouts(cookie, async () => { throw new Error('no database'); }), false);
  assert.equal(await scouts(cookie, () => new Promise(() => {})), false); // after a second
  await setRole(id, 'reader', BOSS);
  assert.equal(await scouts(cookie), false);
});
test('nobody locks themselves out, and an address has one account', async () => {
  await add(MAIL, 'admin', BOSS);
  const me = (await whose(pass((await one()).id)))!;
  assert.ok((await setRole(me.id!, 'reader', me))!.error && (await drop(me.id!, me))!.error);
  assert.match((await add(MAIL, 'reader', me))!.error!, /ήδη/);
  assert.ok((await add('you@home.example', 'boss', me))!.error);
  assert.deepEqual((await everybody()).map((a) => [a.email, a.role]), [[MAIL, 'admin']]);
});
test('a cookie cannot be made up, and a new password signs everybody out', async () => {
  await add(MAIL, 'reader', BOSS);
  const { id } = await one(), mine = pass(id), token = tokenOf(take()[0]);
  const [value, sign] = mine.split('.');
  for (const bad of [undefined, '', mine.slice(0, -1), `${value.split('-')[0]}.${sign}`, `${value}x.${sign}`, pass(id, { days: -1 }), pass(id, { what: 'another cookie' }), pass('nobody'), pass(' ')]) assert.equal(await whose(bad), null, bad);
  process.env.ADMIN_PASSWORD = 'ένας άλλος κωδικός';
  assert.deepEqual([await whose(mine), await use(token)], [null, null]);
  process.env.ADMIN_PASSWORD = '';
  assert.deepEqual([await whose(mine), await use(token), !!(await asks(MAIL))!.error], [null, null, true]);
  process.env.ADMIN_PASSWORD = OLD;
  assert.ok(await whose(mine));
});
test('the password opens until an admin has come in with a link, and then lets nobody in, nor whoever was in with it', async () => {
  const what = 'any other cookie', cookies = [pass(), pass(null, { what })], look = () => Promise.all([whose(cookies[0]), bearer(cookies[1], what)]);
  assert.deepEqual([await opens(), await look()], [true, [BOSS, BOSS]]);
  await add('reader@home.example', 'reader', BOSS), await add(MAIL, 'admin', BOSS);
  const [reader, admin] = take().map(tokenOf);
  await use(reader);
  assert.deepEqual([await opens(), await look()], [true, [BOSS, BOSS]]); // an admin whose letter has not arrived would be locked out
  const id = await use(admin);
  assert.deepEqual([await opens(), await look()], [false, [null, null]]);
  for (const password of [OLD, 'x']) assert.match((await signIn(password))!, /δεν μπαίνει πια κανείς/);
  assert.equal((await whose(pass(id)))!.role, 'admin');
  await rows(sql`update accounts set seen_at = null returning id`); // the way back for whoever has the server: docs/multiplayer.md
  assert.deepEqual([await opens(), await look()], [true, [BOSS, BOSS]]);
});
test('nothing that opens anything is in the database', async () => {
  await add(MAIL, 'reader', BOSS);
  const token = tokenOf(take()[0]);
  assert.ok(!JSON.stringify([await rows(sql`select * from links`), await rows(sql`select * from accounts`), said]).includes(token.slice(0, 20)));
  assert.equal((await (await db()).select().from(links).where(eq(links.accountId, (await one()).id))).length, 1);
});
test('an address is one address', () => {
  for (const ok of ['a@b.gr', ' A.b+c@d-e.co.uk ', "o'neil@x.ie"]) assert.equal(address(ok), ok.trim().toLowerCase());
  for (const bad of ['', 'a', 'a@b', '@b.gr', 'a@b.gr,c@d.gr', 'a@b.gr c@d.gr', 'A <a@b.gr>', 'a@b.gr\nbcc: c@d.gr', 'a@@b.gr', 'a@b..gr', `${'a'.repeat(65)}@b.gr`, `a@${'b.'.repeat(130)}gr`]) assert.equal(address(bad), null, bad);
});
test('the id of a payment, which opens its pass, is in nothing that a reader gets', () => {
  const pages = globSync('app/admin/(in)/**/page.tsx').filter((p) => /(everyCode|codesOn)\(/.test(readFileSync(p, 'utf8')));
  assert.ok(pages.length >= 2);
  for (const p of pages) for (const [line] of readFileSync(p, 'utf8').matchAll(/^.*\bc\.id\b.*$/gm)) assert.match(line, /edits \? c\.id : i\b|name="id" value=\{c\.id\}/, `${p}: a key goes to the browser as well`); // the second stands behind edits &&
});
test('no page of the panel and nothing it can do is open to whoever is not in, or changes something for a reader', () => {
  const open = ['enter', 'leave', 'sendLink', 'openLink', 'unplug']; // to go in and out, and to end what one has let in oneself
  const actions = readFileSync('app/admin/actions.ts', 'utf8').split(/^(?=export async function |async function )/m).slice(1), named = (a: string) => /function (\w+)/.exec(a)![1];
  assert.ok(actions.length > 35);
  assert.deepEqual(actions.filter((a) => !/^[^\n]+\n  (await requireAdmin\(\);|return save\()/.test(a)).map(named).sort(), ['sent', ...open].sort(), 'an action that does not ask first whether an admin sends it');
  const pages = globSync('app/admin/(in)/**/{page,layout}.tsx');
  assert.ok(pages.length > 22);
  for (const p of pages) assert.match(readFileSync(p, 'utf8'), /export default async function \w+\([^\n]*\{\n  (const [^\n]*)?\(?await require(Admin|Reader)\(\)/, p);
});
