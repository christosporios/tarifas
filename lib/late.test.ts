// The voices are late: one letter for as long as it lasts, whichever copy of the web finds out, and the panel knows how it goes. Letters are played by functions.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40) });
const { rows } = await import('./db'), { bad, heard, lately, note, past, slow, watch } = await import('./late');

const MINUTE = 60e3, start = Math.floor(Date.now() / MINUTE) * MINUTE - 120 * MINUTE, at = (m: number) => start + m * MINUTE, sent: string[] = [];
let works = true;
const by = { can: () => true, send: async (to: string, name: string) => (sent.push(`${to} ${name}`), works ? 'sent' as const : 'failed' as const) };
const none = { heard: 0, behind: 0, torn: 0, lag: 0 }, good = { n: 50, slow: 0, silent: 0, broke: 0, ms: 25_000, open: 4, refused: 0, ...none }, late = { n: 50, slow: 10, silent: 2, broke: 1, ms: 96_000, open: 9, refused: 2, ...none };

before(async () => {
  await fresh();
  await rows(sql`insert into accounts (id, email, role) values ('one', 'first@example.com', 'admin') returning id`);
});

test('the copies of the web add up to one row a minute', async () => {
  assert.deepEqual(await lately(15, at(0)), { n: 0, late: null, broke: null, wait: null, open: 0, refused: 0, heard: 0, behind: null, torn: null, lag: null });
  await note(good, at(0)), await note({ ...late, slow: 5, silent: 0 }, at(0));
  const l = await lately(15, at(0));
  assert.deepEqual([l.n, l.late, l.broke, l.wait, l.open], [100, 0.05, 0.01, 1210, 9]);
  assert.equal((await past(1)).reduce((n, s) => n + s.n, 0), 100);
});
test('a good evening, or a few lines only, is no reason for a letter', async () => {
  await note(good, at(20));
  assert.equal(await watch(at(20), by), 'well');
  await note({ ...late, n: 12 }, at(30));
  assert.equal(await watch(at(30), by), 'well');
  assert.deepEqual([await bad(), sent, slow(null, await lately(15, at(30)))], [null, [], []]);
});
test('when many are late one letter goes out, and the next one only after it was over', async () => {
  await note(late, at(40));
  assert.deepEqual((await Promise.all([watch(at(40), by), watch(at(40), by), watch(at(40), by)])).sort(), ['sent', 'told', 'told']);
  assert.equal(await bad(), at(40));
  assert.match(slow(at(40), await lately(15, at(40)))[0], /39% late or never.*did not take 4.*late from ElevenLabs on/);
  await note(good, at(44)), await watch(at(46), by);
  assert.equal(await bad(), at(40), 'the calm has to last');
  await note(good, at(52)), await watch(at(52), by);
  assert.equal(await bad(), null);
  works = false;
  await note({ ...good, broke: 9 }, at(60));
  assert.equal(await watch(at(60), by), 'failed');
  works = true;
  assert.equal(await watch(at(61), by), 'sent');
  assert.deepEqual([sent.length, await bad()], [3, at(60)]);
});
test('as on 1 January 2027: in time from ElevenLabs, and late where the drivers hear it', async () => {
  await note(good, at(80));
  assert.notEqual(await watch(at(80), by), 'sent', 'the one from before is over first');
  await note({ ...good, heard: 60, behind: 17, torn: 11, lag: 90_000 }, at(90));
  assert.equal(await watch(at(90), by), 'sent');
  const l = await lately(5, at(90));
  assert.deepEqual([l.lag, l.late], [1500, 0]);
  assert.match(slow(at(90), l)[0], /28% began .* 18% had holes.*way from our server/);
});
test('what a page says of its voices is counted, and nothing else, and not too much of it', async () => {
  const day = Date.now(), was = (await lately(600, day + 2 * MINUTE)).heard, say = (o: object) => [1, 'answer', { first: 900, voice: 1500, over: 4000, ...o }];
  heard([say({}), say({ voice: 4000, sound: [3000, 4000, 2, 900] }), say({ cut: true }), say({ voice: undefined }), [1, 'hit', {}], 'x'], day);
  heard(Array.from({ length: 300 }, () => say({})), day + MINUTE + 1);
  for (let i = 0; i < 50 && (await lately(600, day + 2 * MINUTE)).heard === was; i++) await new Promise((ok) => setTimeout(ok, 20));
  const l = await lately(4, day + 2 * MINUTE);
  assert.equal((await lately(600, day + 2 * MINUTE)).heard - was, 14);
  assert.equal(Math.round((l.behind || 0) * 14), 1);
  assert.equal(Math.round((l.torn || 0) * 14), 1);
});
