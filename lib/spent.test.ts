// An account for the AI is empty: one letter, however many find out, and the first page says so until it is filled. Letters, Claude and Jev are played by functions.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { rows } = await import('./db'), { answered, letter, refused, spent } = await import('./spent'), { services } = await import('./talk/services'), { heed } = await import('./sofar');

const MINUTE = 60e3, start = Date.now() - 600 * MINUTE, sent: { to: string; name: string; subject: string }[] = [];
let works = true;
const by = { can: () => true, send: async (to: string, name: string, l: { subject: string }) => (sent.push({ to, name, subject: l.subject }), works ? 'sent' as const : 'failed' as const) };
const no = (of: 'claude' | 'jev', minute: number) => refused(of, start + minute * MINUTE, by), yes = (of: 'claude' | 'jev', minute: number) => answered(of, start + minute * MINUTE);

before(async () => {
  await fresh();
});

test('without an admin nobody is written to, and it is known all the same', async () => {
  assert.equal(await no('claude', 0), 'nobody');
  assert.deepEqual((await spent()).map((s) => s.of), ['claude']);
  await rows(sql`insert into accounts (id, email, role) values ('one', 'first@example.com', 'admin') returning id`);
});
test('of all who find out together one writes, and it is the only letter while it lasts', async () => {
  assert.deepEqual((await Promise.all([no('claude', 1), no('claude', 1), no('claude', 1)])).sort(), ['sent', 'told', 'told']);
  assert.equal(await no('claude', 300), 'told');
  assert.deepEqual(sent.map((s) => [s.to, s.subject]), [['first@example.com', 'Τελείωσαν τα χρήματα στην Anthropic']]);
  assert.deepEqual(await spent(), [{ of: 'claude', since: start, last: start + 300 * MINUTE }]);
});
test('a small answer between two refusals does not end it, a calm while does, and the next time is another time', async () => {
  await yes('claude', 305);
  assert.equal((await spent()).length, 1);
  await yes('claude', 311);
  assert.deepEqual(await spent(), []);
  assert.equal(await no('claude', 400), 'sent');
  assert.equal((await spent())[0].since, start + 400 * MINUTE);
  assert.notEqual(sent[0].name, sent[1].name);
});
test('a letter that did not go out is tried again, and the other account has its own', async () => {
  works = false;
  assert.equal(await no('jev', 410), 'failed');
  works = true;
  assert.deepEqual([await no('jev', 411), await no('jev', 412)], ['sent', 'told']);
  assert.match(sent.at(-1)!.subject, /TypeSafe/);
});
test('the first page says so', async () => {
  assert.deepEqual((await heed({ list: [] })).flatMap((h) => (h.what === 'spent' ? [h.of] : [])), ['claude', 'jev']);
  assert.match(letter('claude', start).text, /only=unchecked/);
});
test('no more than six letters in a day', async () => {
  for (let i = 0; i < 6; i++) await yes('jev', 440 + i * 30), await no('jev', 445 + i * 30);
  assert.equal(sent.length, 6);
});
test('what the services answer is looked at, a refusal only if it is about money', async () => {
  const seen: string[] = [], was = globalThis.fetch, S = services(() => 'k', undefined, undefined, undefined, (of, empty) => void seen.push(`${of} ${empty}`)), own = services(() => 'k');
  let says: () => Response = () => new Response('{"error":{"type":"billing_error","message":"no available credits"}}', { status: 402 });
  globalThis.fetch = async () => says();
  try {
    await assert.rejects(S.doubt('ναι', false), /402/);
    await assert.rejects(own.doubt('ναι', false), /402/);
    says = () => Response.json({ type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } }, { status: 400 });
    await assert.rejects(S.hello(), /credit balance/);
    says = () => Response.json({ type: 'error', error: { type: 'invalid_request_error', message: 'max_tokens is wrong' } }, { status: 400 });
    await assert.rejects(S.hello());
    says = () => Response.json({ id: 'm', type: 'message', role: 'assistant', content: [], stop_reason: 'end_turn', usage: {} });
    await S.hello();
  } finally { globalThis.fetch = was; }
  assert.deepEqual(seen, ['jev true', 'claude true', 'claude false']);
});
