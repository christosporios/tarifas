// Who writes for whom, and how the two halves compare.
import '../tools/clock.mjs';
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { count } = await import('./guard'), { settle } = await import('./settings'), { arm, drawn } = await import('./trials'), { SONNET, writer, written } = await import('./writer');
const now = Date.now;
let later = 0, n = 0;
Date.now = () => now() + later;
const wait = () => void (later += 15e3); // the settings are read anew after some seconds
const id = (half?: 'on' | 'off') => { let one; do one = `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`; while (half && drawn('sonnet55', one, 100) !== half); return one; };
before(async () => void (await fresh()));
beforeEach(wait);

test('Opus for everybody until it is switched on, then Sonnet for one half, and they stay where they are', async () => {
  const [a, b] = [id('on'), id('off')];
  assert.deepEqual([await writer(a), await arm('sonnet55', a)], [{ arm: null, how: undefined }, null]);
  await settle({ sonnet: 'trial' }), wait();
  assert.deepEqual([await writer(a), await writer(b), await writer(a)], [{ arm: 'on', how: SONNET }, { arm: 'off', how: undefined }, { arm: 'on', how: SONNET }]);
  await settle({ sonnet: 'all' }), wait();
  const c = id('off');
  assert.deepEqual([await writer(c), await arm('sonnet55', c)], [{ arm: null, how: SONNET }, null], 'nobody is drawn any more');
  await settle({ sonnet: 'off' }), wait();
  assert.equal((await writer(a)).how, undefined, 'and back');
  await (await db()).execute(sql`delete from trials`);
});
test('what each half did since it was drawn, and nothing from before', async () => {
  const d = await db(), at = (h: number) => sql`now() - ${h}::float8 * interval '1 hour'`;
  /** Drawn so many hours ago. Each ride: hours after that, answers, marks. */
  async function came(half: 'on' | 'off', ago: number, rides: [after: number, answers: number, score: number | null][], next = false) {
    const who = id(), begins = async (h: number, secs: number) => ((await d.execute(sql`insert into sessions (player_id, started_at, seconds) values (${who}, ${at(h)}, ${secs}) returning id`)) as unknown as { rows: { id: string }[] }).rows[0].id;
    await d.execute(sql`insert into players (id) values (${who})`);
    await d.execute(sql`insert into trials (name, player_id, arm, at) values ('sonnet55', ${who}, ${half}, ${at(ago)})`);
    await begins(ago + 0.2, 6000); // the shift in which they were drawn
    const shift = await begins(ago - 0.01, 600);
    for (const [after, answers, score] of rides) {
      const { rows: [{ id: ride }] } = (await d.execute(sql`insert into rides (id, session_id, player_id, started_at, score) values (gen_random_uuid(), ${shift}, ${who}, ${at(ago - after)}, ${score}) returning id`)) as unknown as { rows: { id: string }[] };
      for (let i = 0; i < answers; i++) await d.execute(sql`insert into answers (ride_id, player_id, text) values (${ride}, ${who}, 'Ναι.')`);
    }
    if (next) await begins(ago - 24, 60);
  }
  assert.deepEqual([(await written()).apart, (await written()).on.people], [null, 0]);
  await came('on', 60, [[-0.1, 9, 3], [0.1, 4, 2], [0.2, 2, 1]], true);
  await came('on', 60, [[0.1, 0, null]]);
  await came('off', 60, [[0.1, 3, 1]]);
  await came('off', 0.5, [[0.1, 1, null]]); // whose next day is not over
  await count({ 'used:writer55:on': 6, 'used:writer55:on:late': 1, 'used:writer55:off': 4 });
  const { on, off, says } = await written();
  assert.deepEqual(on, { people: 2, rides: 2, answers: 6, minutes: 21, story: 1.5, next: 1, due: 2, lines: 6, late: 1, buyers: 0, cents: 0 });
  assert.deepEqual(off, { people: 2, rides: 2, answers: 4, minutes: 20, story: 1, next: 0, due: 1, lines: 4, late: 0, buyers: 0, cents: 0 });
  assert.equal(says, 'early');
});
test('an answer is written by whoever it should be, also when it is written once more with the map', async () => {
  const { answer } = await import('./talk/answer'), by: unknown[] = [];
  const S = { can: () => ({ quick: true }), quick: async () => ({ way: 'other' }), async *think(_: unknown, __: AbortSignal, ___: unknown, how: unknown) { by.push(how); yield 'Ναι.'; } } as unknown as Parameters<typeof answer>[0];
  const q = { talk: [{ who: 'd', text: 'Να στρίψω;' }], asked: [], rhythm: 'ask', map: 'right' } as unknown as Parameters<typeof answer>[1];
  await answer(S, q, () => {}, new AbortController().signal, null, SONNET), await answer(S, q, () => {}, new AbortController().signal, null);
  assert.deepEqual(by, [SONNET, SONNET, undefined, undefined]);
});
