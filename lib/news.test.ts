// What passengers say about today's news: from the feeds to the game. Claude is played by a function.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

process.env.LOCAL_DB = 'memory://';
delete process.env.DATABASE_URL;
const { db, rows } = await import('./db'), { EVERY, about, choose, headlines, latest, refresh, rules, state } = await import('./news'), { playing } = await import('./prompts');
const { sql } = await import('drizzle-orm');
const d = await db();
for (const f of readdirSync('db/migrations').filter((f) => f.endsWith('.sql')).sort()) for (const q of readFileSync('db/migrations/' + f, 'utf8').split('--> statement-breakpoint')) await d.execute(sql.raw(q));

const H = 3600e3, now = Date.now(), item = (title: string, link: string, at: number) => `<item><title>${title}</title><link>${link}</link><pubDate>${new Date(at).toUTCString()}</pubDate><description>x</description></item>`;
test('a feed is read: the newest first, nothing old, and links only to that site', () => {
  const l = headlines(`<rss><channel><title>Site</title>${[
    item('<![CDATA[Η δίκη &amp; οι &laquo;μάρτυρες&raquo;]]>', 'https://www.site.gr/a', now - 2 * H), item('Νέο &#916;ελτίο <b>τώρα</b>', 'https://site.gr/b', now - H), item('Χθεσινό', 'https://www.site.gr/c', now - 30 * H),
    item('Αλλού', 'https://evil.example/d', now), item('Παγίδα', 'javascript:alert(1)', now), item('', 'https://www.site.gr/e', now)].join('')}</channel></rss>`, 'site.gr', now);
  assert.deepEqual(l.map((h) => [h.title, h.link]), [['Νέο Δελτίο τώρα', 'https://site.gr/b'], ['Η δίκη & οι «μάρτυρες»', 'https://www.site.gr/a']]);
});

test('a line that is said in several cities does not name one', () => {
  assert.ok(rules(['Athens']).startsWith('You write lines for a comedy game set in a taxi in Athens, played in Greek.') && !rules(['Athens']).includes('all of these cities'));
  assert.match(rules(['Athens', 'Thessaloniki']), /in a taxi in Athens or Thessaloniki, .*The same lines are said in all of these cities/);
});
test('what many sites write about comes first, but not only that', () => {
  const sites = ['a.gr', 'b.gr', 'c.gr', 'd.gr', 'e.gr'], small = sites.flatMap((outlet) => Array.from({ length: 30 }, (_, i) => ({ title: `${outlet[0].repeat(6)}${i} ${outlet[0]}${i}${i}${i}${i}`, link: outlet + i, outlet })));
  const l = choose([...small, ...sites.flatMap((outlet) => Array.from({ length: 5 }, (_, i) => ({ title: `Η δίκη για τις υποκλοπές, μέρος ${i}`, link: `${outlet}/big${i}`, outlet })))]), of = l.filter((h) => h.link.includes('big'));
  assert.deepEqual([l.slice(0, 12).every((h) => h.link.includes('big')), of.length], [true, 12]);
  assert.ok(sites.every((s) => l.some((h) => h.outlet === s && !h.link.includes('big'))) && l.length <= 70);
});

const list = Array.from({ length: 20 }, (_, i) => ({ title: `Τίτλος ${i + 1}`, link: `https://www.in.gr/${i + 1}`, outlet: ['in.gr', 'lifo.gr', 'efsyn.gr'][i % 3] })), from = async () => ({ list, failed: ['lifo.gr'] });
const line = (n: number, more = {}) => ({ headlines: [n, n + 1, n + 2], // three neighbours are three sites
  about: `Για το ${n}.`, el: `Τι λέτε για το ${n};`, en: 'And?', start_el: 'Προχθές είχα έναν…', start_en: 'I had one…', old: false, hurts: false, ...more });
let asked: { before: string[]; gone: string[] }[] = [];
const by = (...l: ReturnType<typeof line>[]) => async (_: unknown, more: { before: string[]; gone: string[] }) => (asked.push(more), l);

test('new lines are written every three hours, by one of us, and only the good ones get in', async () => {
  const good = by(line(1), line(3, { hurts: true }), line(99), line(7, { headlines: [7, 10, 13] }), line(8, { headlines: [8, 9] }), line(2), line(4), line(5)); // of one site, of two, and one too many
  const [a, b] = await Promise.all([refresh({ now, from, by: good }), refresh({ now, from, by: good })]);
  assert.deepEqual([!!a, b, asked.length], [true, null, 1]);
  assert.deepEqual([(await state()).made, (await state()).failed], [now, 'lifo.gr']);
  assert.deepEqual((await playing()).news.map((p) => p.el).sort(), [1, 2, 4].map((n) => `Τι λέτε για το ${n};`));
  assert.ok(!(await playing()).greek.some((p) => p.el.startsWith('Τι λέτε για')));
  assert.equal(await refresh({ now: now + EVERY - 1000, from, by: good }), null);
  const p = (await latest(now)).find((p) => p.el.includes('4'))!;
  assert.deepEqual([await about(p.id), p.news?.from], ['Για το 4.', [list[3], list[4], list[5]]]);
  assert.equal(await about('night'), undefined); // one of the game's own
});
test('what an admin takes out is out, also of the next ones, which take the place of all the others', async () => {
  const [p] = await latest(now);
  await rows(sql`update prompts set status = 'off' where id = ${p.id} returning id`);
  assert.equal((await playing()).news.length, 2);
  await refresh({ now: now + EVERY, from, by: by(line(6), line(7), line(8)) });
  assert.deepEqual(asked.at(-1)!.gone, [p.el]);
  assert.equal(asked.at(-1)!.before.length, 2);
  // still so after two days, when a hundred others have been written since
  await rows(sql`insert into prompts (id, el, source, created_at) select 'n-' || i, 'Παλιό ' || i, 'news', ${new Date(now + 40 * H).toISOString()}::timestamptz from generate_series(1, 200) i returning id`);
  await refresh({ now: now + 48 * H, force: true, from, by: async (_, more) => (asked.push(more), []) });
  assert.deepEqual([asked.at(-1)!.gone, asked.at(-1)!.before.length], [[p.el], 6]);
  await rows(sql`delete from prompts where id like 'n-%' returning id`);
  await rows(sql`update settings set value = value || jsonb_build_object('at', ${now + EVERY}::bigint, 'made', ${now + EVERY}::bigint) where key = 'news' returning key`);
  assert.deepEqual((await playing()).news.map((q) => q.el).sort(), [6, 7, 8].map((n) => `Τι λέτε για το ${n};`));
});
test('if it fails the old ones stay, it is tried again after half an hour, and after a day they are no news any more', async () => {
  const t = now + 2 * EVERY + 1000, broken = async () => { throw new Error('credit'); };
  assert.equal((await refresh({ now: t, from, by: broken }))?.error, 'credit');
  assert.equal((await latest(t)).length, 3);
  assert.equal(await refresh({ now: t + 0.4 * H, from, by: broken }), null);
  assert.equal((await refresh({ now: t + 0.6 * H, from, by: by() }))?.error, 'nothing major, or no good line');
  assert.equal((await latest(now + EVERY + 25 * H)).length, 0);
  assert.equal((await refresh({ now: t + 0.7 * H, from, by: by(line(1)), force: true }))?.error, '');
});
