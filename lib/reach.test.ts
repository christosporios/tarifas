import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { airings, crowd, hearings, openings, players, radioAds, sessions, towns } = await import('../db/schema'), { measure, radio } = await import('./reach');
const HOUR = 3600_000, now = Date.now(), at = (hours: number, ms = 0) => new Date(now - hours * HOUR + ms), who = Array.from({ length: 6 }, () => randomUUID());

before(async () => {
  await fresh();
});
/** An advert that went out so many times, every quarter of an hour, the last time so many hours ago. Says when each was. */
async function advert(id: string, times: number, ago: number, { link = 'https://a.gr', byHand = false } = {}) {
  const d = await db(), all = Array.from({ length: times }, (_, i) => at(ago + i / 4, id.charCodeAt(0)));
  await d.insert(radioAds).values({ id, name: `Μυστικό ${id}`, link, secs: 10, hash: id, sound: Buffer.from('x'), createdAt: at(900, id.charCodeAt(0)) }).onConflictDoNothing();
  await d.insert(airings).values(all.map((t) => ({ at: t, adId: id, byHand, radios: 3 })));
  return all;
}

test('before anybody has played there is nothing to show', async () => {
  const { at: _, ...r } = await measure();
  assert.deepEqual(r, { now: 0, day: { players: 0, hours: 0, most: 0 }, days: [], ads: [], curious: null });
});
test('those who drove, each once, and from the first day on which somebody did', async () => {
  const d = await db();
  await d.insert(players).values(who.map((id) => ({ id })));
  await d.insert(sessions).values([[0, 50], [0, 2], [1, 3], [2, 1]].map(([p, h]) => ({ playerId: who[p], startedAt: at(h), seenAt: at(h - 0.5), seconds: 1800 })));
  await d.insert(crowd).values([[30, 40], [5, 7], [2, 4]].map(([h, free]) => ({ at: at(h), free, paid: 1, waiting: 9 })));
  await d.insert(towns).values(([[5, 'patra', 4], [5, 'larissa', 3], [3, 'patra', 9], [30, 'patra', 90]] as const).map(([h, town, free]) => ({ town, at: at(h), free, paid: 0, waiting: 9, far: [] })));
  const { day, days, now: driving } = await measure();
  assert.deepEqual([day, driving], [{ players: 3, hours: 1.5, most: 15 }, 0]); // 8 + 4 + 3 in the same minute
  assert.ok(days.length >= 2 && days.length <= 4 && days[0].players === 1, JSON.stringify(days));
});
test('those who drive now, whichever city they are in', async () => {
  await (await db()).insert(sessions).values([[0, 'athens'], [1, 'patra'], [2, 'larissa']].map(([p, city]) => ({ playerId: who[p as number], city: city as string, startedAt: at(0.1), seenAt: at(0), seconds: 0 })));
  assert.equal((await measure()).now, 3);
});
test('an advert counts in its own last 24 hours, and has no name', async () => {
  const d = await db(), a = await advert('a', 200, 1), b = await advert('b', 96, 500, { link: '' }); // one that is on, one that was on for a day three weeks ago
  await advert('c', 19, 1); // too new
  const [hand] = await advert('a', 1, 0.6, { byHand: true });
  await d.insert(hearings).values([[a[0], 0], [a[1], 0], [a[1], 1], [a[3], 2], [a[3], 3], [a[150], 4], [hand, 5], [b[0], 0], [b[95], 1]].map(([t, p]) => ({ at: t as Date, playerId: who[p as number] })));
  await d.insert(openings).values([[a[0], 0], [a[1], 0], [a[2], 4], [a[150], 5]].map(([t, p]) => ({ at: t as Date, playerId: who[p as number], times: 3 }))); // 4 has not heard it to the end in these hours
  const r = await radio();
  assert.deepEqual(r, { ads: [{ n: 1, heard: 5, people: 4, opened: 2 }, { n: 2, heard: 2, people: 2, opened: null }], curious: 1 / 4 });
  assert.ok(!/Μυστικό|a\.gr/.test(JSON.stringify(await measure())));
});
