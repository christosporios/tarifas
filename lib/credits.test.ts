// What is left at ElevenLabs, and the day on which it is gone. ElevenLabs is played by a function.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', ELEVENLABS_API_KEY: 'sk_test' });
const { rows } = await import('./db'), { left, note, pace, short } = await import('./credits'), { sql } = await import('drizzle-orm');

const DAY = 86400e3, now = Date.now(), until = now + 10 * DAY;
let says: () => Response = () => new Response('', { status: 500 });
const has = (used: number, more: number | 'unlimited' = 0) => (says = () => Response.json({ character_count: used, character_limit: 1000, max_credit_limit_extension: more, next_character_count_reset_unix: Math.round(until / 1000) }));
globalThis.fetch = async (to, init) => {
  assert.deepEqual([String(to), new Headers(init?.headers).get('xi-api-key')], ['https://api.elevenlabs.io/v1/user/subscription', 'sk_test']);
  return says();
};
/** The last count of the day so many days ago. */
const was = (ago: number, n: number) => rows(sql`insert into usage (day, key, n) values ((now() at time zone 'Europe/Athens')::date - ${ago}::int, 'credits:voice', ${n}::int) on conflict (day, key) do update set n = excluded.n returning n`);

before(async () => {
  await fresh();
});

test('the pace is that of the last three days, and of none before the last new ones', () => {
  const day = (ago: number, n: number) => ({ end: now - ago * DAY, n });
  assert.equal(pace({ at: now, used: 500 }, []), null);
  assert.equal(pace({ at: now, used: 500 }, [day(0.5, 400)]), null, 'half a day says little');
  assert.equal(pace({ at: now, used: 500 }, [day(0.5, 450), day(1.5, 350)]), 100);
  assert.equal(pace({ at: now, used: 500 }, [day(0.5, 450), day(1.5, 350), day(2.5, 250), day(3.5, 0)]), 100, 'the fourth is too long ago');
  assert.equal(pace({ at: now, used: 150 }, [day(0.5, 100), day(1.5, 900)]), null, 'new ones came yesterday');
});
test('nothing is known until somebody has asked, and that is no reason to worry', async () => {
  assert.deepEqual(await left(), { left: null, pace: null, gone: null });
  assert.deepEqual(short(await left()), []);
});
test('it warns when they will be gone before new ones come', async () => {
  has(400);
  await note();
  assert.deepEqual([(await left()).left, (await left()).pace, short(await left())], [600, null, []]);
  has(950);
  await note();
  assert.match(short(await left()).join(), /^5% of the credits of the plan at ElevenLabs are left/);
  await was(2, 850); // the end of that day is one to two days ago: 50 to 100 a day
  assert.match(short(await left()).join(), /^at the pace of the last days the credits of the plan at ElevenLabs are gone on \d+ \w+, and new ones come on \d+ \w+\. Then the voices go on from the money/);
  await was(2, 949);
  assert.deepEqual(short(await left()), [], 'one a day: these last');
  has(950, 'unlimited');
  await was(2, 850);
  await note();
  assert.deepEqual([(await left()).left, (await left()).gone, short(await left())], [null, null, []], 'whatever is missing is paid for');
  has(1000);
  await note();
  assert.match(short(await left()).join(), /^the plan at ElevenLabs has no credits left until/);
});
test('what could not be read is said after a day, and until then the last answer counts', async () => {
  has(500);
  await note();
  says = () => Response.json({ detail: { status: 'missing_permissions', message: 'The key is missing the permission user_read' } }, { status: 401 });
  await note();
  const c = await left();
  assert.deepEqual([c.used, c.trouble, short(c)], [500, 'ElevenLabs 401 The key is missing the permission user_read', []]);
  assert.match(short(c, now + 2 * DAY).join(), /^the credits at ElevenLabs cannot be read: ElevenLabs 401/);
  has(501);
  await note();
  assert.deepEqual([(await left()).used, (await left()).trouble], [501, undefined]);
});
test('credits of the plan that are gone close nothing: there may be money on the account, and only a refusal says that there is none', async () => {
  const { closed, dry, ranDry } = await import('./guard'), at = Date.now(), pass = { id: 'x', code: null, until: at + DAY, free: false, pots: [{ id: 'x', day: '2026-12-31', free: false, hours: 168 }], at };
  has(1000), await note();
  assert.equal((await left()).left, 0);
  assert.deepEqual([await closed(pass), dry()], [null, false]);
  await ranDry('voice');
  assert.deepEqual([await closed(pass), dry()], ['dry', true]);
});
