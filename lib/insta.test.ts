// The private messages at Instagram. Instagram is played by a function, with answers of the shape that its own have.
import assert from 'node:assert/strict';
import { beforeEach, before, test } from 'node:test';
import { fresh as database } from './fresh';

const FIRST = 'IGAAfirst', DAY = 86400e3, now = Date.UTC(2026, 11, 27, 10);
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'geheim'.repeat(8), INSTAGRAM_TOKEN: FIRST });
const { rows } = await import('./db'), { conversations, messages, reply } = await import('./insta'), { seal, unseal } = await import('./seal'), { sql } = await import('drizzle-orm');

const us = { id: '777', username: 'tarifas.cab' }, them = { id: '42', username: 'maria' };
const THREAD = { id: 'aWdfZAG06', updated_time: '2026-12-27T08:15:00+0000', participants: { data: [us, them] } };
const wrote = (from: object, time: string, more: object) => ({ id: time, created_time: `2026-12-27T${time}+0000`, from, ...more });
type Says = (url: URL) => object | undefined;
let asked: URL[] = [], sent: { path: string; key: string | null; body: unknown }[] = [], says: Says = () => undefined;
const no = (code: number, message = 'no', status = 400) => ({ status, error: { code, message, type: 'OAuthException' } });
globalThis.fetch = async (to, init) => {
  const u = new URL(String(to));
  asked.push(u);
  if (init?.method === 'POST') sent.push({ path: u.pathname + u.search, key: new Headers(init.headers).get('authorization'), body: JSON.parse(String(init.body)) });
  assert.equal(u.origin, (u.searchParams.get('access_token') ?? new Headers(init?.headers).get('authorization')!.slice(7)).startsWith('IG') ? 'https://graph.instagram.com' : 'https://graph.facebook.com');
  const { status = 200, ...is } = (says(u) ?? (u.pathname.endsWith('/me') ? { id: '1', user_id: '777', username: 'tarifas.cab' } : u.pathname === '/refresh_access_token' ? no(10, 'too young') : no(1))) as { status?: number };
  return Response.json(is, { status });
};
const keys = () => [...new Set(asked.filter((u) => u.pathname !== '/refresh_access_token').map((u) => u.searchParams.get('access_token')))], fresh = () => asked.filter((u) => u.pathname === '/refresh_access_token').length;
const list: Says = (u) => (u.pathname.endsWith('/me/conversations') ? { data: [THREAD] } : undefined);

before(async () => {
  await database();
});
beforeEach(async () => {
  (asked = []), (sent = []), (says = list), (process.env.INSTAGRAM_TOKEN = FIRST);
  await rows(sql`delete from settings returning key`);
});

test('the conversations, the latest first, and which of them wait for us', async () => {
  const older = { ...THREAD, id: 'older', updated_time: '2026-12-26T08:00:00+0000', messages: { data: [wrote(us, '07:00:00', { message: 'Έρχεται' })] } };
  says = (u) => (u.pathname.endsWith('/me/conversations') ? { data: [older, { ...THREAD, messages: { data: [wrote(them, '08:15:00', { message: 'Καλησπέρα' })] } }], paging: { cursors: { after: 'NEXT' }, next: `https://graph.instagram.com/x?access_token=${FIRST}` } } : undefined);
  const r = await conversations(undefined, now);
  assert.deepEqual([r.us, r.after, r.list.map((c) => [c.id, c.who, c.waits, c.last?.text])], ['tarifas.cab', 'NEXT', [['aWdfZAG06', 'maria', true, 'Καλησπέρα'], ['older', 'maria', false, 'Έρχεται']]]);
  assert.equal(r.list[0].at, Date.UTC(2026, 11, 27, 8, 15));
  assert.ok(!JSON.stringify(r).includes(FIRST)); // the address of the next page has our key in it
  await conversations('NEXT', now);
  assert.deepEqual(asked.filter((u) => u.pathname.endsWith('/conversations')).map((u) => [u.searchParams.get('platform'), u.searchParams.get('after')]), [['instagram', null], ['instagram', 'NEXT']]);
});
test('one conversation in the order in which it was written, with what came besides words', async () => {
  const data = [
    wrote(them, '08:04:00', { is_unsupported: true }),
    wrote(them, '08:03:00', { message: '', attachments: { data: [{ mime_type: 'image/jpeg', image_data: { url: 'https://cdn.example/a.jpg' } }, { mime_type: 'audio/mp4', file_url: 'https://cdn.example/b' }] } }),
    wrote(them, '08:02:00', { message: 'δείτε', shares: { data: [{ link: 'https://instagram.com/p/x' }] }, story: { reply_to: { link: 'https://instagram.com/s/y', id: '9' } } }),
    wrote({ id: '777' }, '08:01:00', { message: 'Γεια' }),
  ];
  says = (u) => (u.pathname === '/v26.0/aWdfZAG06' ? { ...THREAD, messages: { data } } : undefined);
  const c = await messages('aWdfZAG06', now);
  assert.deepEqual([c.who, c.waits, c.list.map((m) => [m.ours, m.text, m.parts])], ['maria', true, [
    [true, 'Γεια', []],
    [false, 'δείτε', [{ is: 'post', link: 'https://instagram.com/p/x' }, { is: 'answer to our story', link: 'https://instagram.com/s/y' }]],
    [false, '', [{ is: 'picture', link: 'https://cdn.example/a.jpg' }, { is: 'voice', link: 'https://cdn.example/b' }]],
    [false, '', [{ is: 'something that only the app shows' }]],
  ]]);
});
test('an account that is gone and a conversation without messages are no trouble', async () => {
  says = (u) => (u.pathname.endsWith('/me/conversations') ? { data: [{ id: 'gone', participants: { data: [us, { id: '5' }] }, messages: { data: [] } }, { id: 'bare' }] } : undefined);
  assert.deepEqual((await conversations(undefined, now)).list, ['gone', 'bare'].map((id) => ({ id, who: null, at: 0, waits: false, last: null })));
});
test('should a field be unknown one day, the few that are needed still come', async () => {
  says = (u) => (!u.pathname.endsWith('/me/conversations') ? undefined : u.searchParams.get('fields')!.includes('story') ? no(100, 'nonexisting field (story)') : { data: [THREAD] });
  assert.equal((await conversations(undefined, now)).list.length, 1);
});
test('a key is exchanged once a week, and stands in the database only sealed', async () => {
  await conversations(undefined, now); // this one is too young for that
  await conversations(undefined, now + 60e3);
  assert.deepEqual([fresh(), keys()], [1, [FIRST]]);
  says = (u) => (u.pathname === '/refresh_access_token' ? { access_token: 'IGAAsecond', token_type: 'bearer', expires_in: 60 * 86400 } : list(u));
  asked = [];
  const { until } = await conversations(undefined, now + 2 * DAY);
  assert.deepEqual([fresh(), keys(), until], [1, ['IGAAsecond'], now + 62 * DAY]);
  asked = [];
  await conversations(undefined, now + 8 * DAY);
  assert.deepEqual([fresh(), keys()], [0, ['IGAAsecond']]);
  await conversations(undefined, now + 10 * DAY);
  assert.equal(fresh(), 1);
  const [{ value }] = await rows<{ value: string }>(sql`select value::text as value from settings where key = 'instagram'`);
  assert.ok(!/IGAA/.test(value), value);
  asked = [];
  process.env.INSTAGRAM_TOKEN = 'IGAAthird'; // made by hand
  await conversations(undefined, now + 10 * DAY);
  assert.equal(asked[0].searchParams.get('access_token'), 'IGAAthird');
});
test('what is wrong is said, and never with the key in it', async () => {
  const fails = async (why: RegExp) => assert.rejects(conversations(undefined, now), (e: Error) => { assert.match(e.message, why); assert.ok(!e.message.includes(FIRST)); return true; });
  says = () => no(190, 'Session has expired', 401);
  await fails(/καινούργιο INSTAGRAM_TOKEN/);
  says = (u) => (u.pathname.endsWith('/conversations') ? no(10, `No permission for ${FIRST}`, 403) : undefined);
  await fails(/403, 10\): No permission for …/);
  says = () => { throw new Error(`cannot reach https://graph.instagram.com/?access_token=${FIRST}`); };
  await fails(/δεν απαντάει/);
  process.env.INSTAGRAM_TOKEN = '';
  asked = [];
  await fails(/λείπει το INSTAGRAM_TOKEN/);
  assert.equal(asked.length, 0);
});
const talk = (...data: object[]): Says => (u) => (u.pathname === '/v26.0/aWdfZAG06' ? { ...THREAD, messages: { data } } : /^\/v26\.0\/(me|900)\/messages$/.test(u.pathname) ? { recipient_id: '42', message_id: 'm' } : undefined);
test('an answer goes to whoever wrote to us, with the key in the header and not in the address', async () => {
  says = talk(wrote(us, '08:20:00', { message: 'Ένα λεπτό' }), wrote(them, '08:15:00', { message: 'Καλησπέρα' }));
  assert.deepEqual(await reply('aWdfZAG06', ' Γεια σας! ', now), { who: 'maria' });
  assert.deepEqual(sent, [{ path: '/v26.0/me/messages', key: `Bearer ${FIRST}`, body: { recipient: { id: '42' }, message: { text: 'Γεια σας!' } } }]);
});
test('a key of the newer kind goes to the other address, finds our account by its name and is never exchanged', async () => {
  process.env.INSTAGRAM_TOKEN = 'EAAnew';
  const at = talk(wrote(them, '08:15:00', { message: 'Καλησπέρα' })), accounts = (...data: object[]): Says => (u) => (u.pathname === '/v26.0/me/assigned_instagram_accounts' ? { data } : u.pathname === '/v26.0/900/conversations' ? { data: [THREAD] } : at(u));
  says = accounts({ id: '800', username: 'another' }, { id: '900', username: 'tarifas.cab' });
  const r = await conversations(undefined, now);
  assert.deepEqual([r.us, r.until, r.list.map((c) => c.who), fresh()], ['tarifas.cab', undefined, ['maria'], 0]);
  assert.equal((await messages('aWdfZAG06', now)).who, 'maria');
  await reply('aWdfZAG06', 'Γεια', now);
  assert.deepEqual(sent.map((m) => [m.path, m.key]), [['/v26.0/900/messages', 'Bearer EAAnew']]);
  says = accounts({ id: '800', username: 'another' });
  await assert.rejects(conversations(undefined, now), /δεν είναι για το @tarifas\.cab/);
});
test('no answer after a day, to nobody, twice, or too long', async () => {
  const fails = async (text: string, why: RegExp, at = now) => { await assert.rejects(reply('aWdfZAG06', text, at), why); assert.equal(sent.length, 0); };
  says = talk(wrote(them, '08:15:00', { message: 'Καλησπέρα' }));
  await fails('Γεια', /24 ώρες/, Date.UTC(2026, 11, 28, 8, 15));
  await fails('α'.repeat(501), /1002 byte/);
  await fails('  ', /άδειο/);
  says = talk(wrote(us, '08:15:00', { message: 'Γεια' })); // they never wrote, or longer ago than Instagram gives out
  await fails('Τι κάνετε;', /24 ώρες/);
  says = talk(wrote(us, '08:20:00', { message: 'Γεια' }), wrote(them, '08:15:00', { message: 'Καλησπέρα' }));
  await fails('Γεια', /ήδη/);
  says = (u) => (u.pathname === '/v26.0/aWdfZAG06' ? { ...THREAD, participants: { data: [us, them, { id: '43', username: 'nikos' }] }, messages: { data: [wrote(them, '08:15:00', {})] } } : undefined);
  await fails('Γεια', /σε ποιον/);
});
test('an answer that did not go out, or perhaps did, is said to be so, without the key', async () => {
  const at = talk(wrote(them, '08:15:00', { message: 'Καλησπέρα' })), post = (what: () => object): Says => (u) => (u.pathname.endsWith('/messages') ? what() : at(u));
  const fails = (why: RegExp) => assert.rejects(reply('aWdfZAG06', 'Γεια', now), (e: Error) => { assert.match(e.message, why); assert.ok(!e.message.includes(FIRST)); return true; });
  says = post(() => no(10, `outside of allowed window ${FIRST}`, 403));
  await fails(/δεν το έστειλε \(403, 10\): outside of allowed window …/);
  says = post(() => { throw new Error(`timeout ${FIRST}`); });
  await fails(/ίσως έφυγε/);
});
test('what is sealed for one thing opens for that one only', () => {
  const it = seal({ a: 1 }, 'one');
  assert.deepEqual([unseal(it, 'one'), unseal(it, 'another'), unseal(it.slice(0, -2), 'one'), unseal('', 'one')], [{ a: 1 }, null, null, null]);
});
