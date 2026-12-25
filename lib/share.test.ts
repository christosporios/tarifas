import assert from 'node:assert/strict';
import { before, test } from 'node:test';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { came, known, share, slip } = await import('./share'), { source } = await import('./site'), { players, rides, sessions } = await import('../db/schema');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, A = id(1), B = id(2);
const ride = async (n: number, more = {}) => { await (await db()).insert(rides).values({ id: id(n), sessionId: id(10), playerId: A, destination: 'στο Προεδρικό Μέγαρο', outcome: 'paid', fare: 4.2, tip: 1.3, stars: 4.5, ...more } as never); return { ride: id(n), line: '' }; };

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
  await (await db()).insert(players).values([{ id: A }, { id: B }]);
  await (await db()).insert(sessions).values({ id: id(10), playerId: A } as never);
});

test('a ride has an address only when its own driver asks for one, and only one', async () => {
  const sent = await ride(20);
  assert.equal(await share(B, sent), null);
  const made = await share(A, sent);
  assert.ok(made?.first);
  assert.deepEqual(await share(A, sent), { code: made.code, first: false });
  assert.equal(await share(A, await ride(21, { outcome: 'riding' })), null);
  assert.equal(await share(A, await ride(22, { outcome: 'left' })), null);
  assert.deepEqual([(await slip(made.code))?.to, (await slip(made.code))?.total], ['στο Προεδρικό Μέγαρο', 5.5]);
  assert.deepEqual([await slip('nope'), await slip('aaaaaaaaa')], [null, null]);
  assert.deepEqual([await came(made.code), await came('aaaaaaaaa')], [true, false]);
});
test('what a passenger would say otherwise in another city stands so on its receipts', async () => {
  await (await db()).insert(sessions).values({ id: id(11), playerId: A, city: 'thessaloniki' } as never);
  const at = async (n: number, sessionId: string) => (await slip((await share(A, { ...(await ride(n, { sessionId })), line: 'quiet0' }))!.code))!, [here, there] = [await at(27, id(10)), await at(28, id(11))];
  assert.deepEqual([here.remark, there.remark], ['Δεν μου έπιασε κουβέντα. Σπάνιο πράγμα.', 'Δεν με έπιασε κουβέντα. Σπάνιο πράγμα.']);
  assert.deepEqual([here.city, there.city], ['athens', 'thessaloniki']); // the page and the picture name it, and have the colours of its cabs
});
test('nobody writes his own words on our paper, and an insult is not a story', async () => {
  const odd = (await share(A, { ...(await ride(23, { destination: 'Buy at evil.example' })), line: 'also mine' }))!;
  assert.deepEqual([(await slip(odd.code))!.to, (await slip(odd.code))!.remark], ['', '']);
  const mean = (await share(A, { ...(await ride(24, { title: 'Κάτι κακό', remark: 'Ντροπή.', mean: true })), line: 'plain0' }))!, s = (await slip(mean.code))!;
  assert.equal(s.title, '');
  assert.equal(s.remark, 'Φτάσαμε. Αυτό ζήτησα, αυτό πήρα.');
  assert.deepEqual(['στην πλατεία Κυψέλης', 'Ακαδημίας 12', 'Ακαδημίας', 'Nowhere 12', 'Δαβάκη 12, Καλλιθέα', 'στη Μαρίνα Φλοίσβου', 'Δαβάκη 12, evil.example'].map(known), [true, true, false, false, true, true, false]);
});
test('what a driver has had deleted is gone for whoever has the address as well', async () => {
  const { code } = (await share(A, await ride(25)))!;
  const { eq } = await import('drizzle-orm');
  await (await db()).delete(players).where(eq(players.id, A));
  assert.equal(await slip(code), null);
});
test('where somebody came from is one word out of a few', () => {
  const of = (from?: unknown, app?: unknown, fb?: unknown) => source({ from, app, fb });
  assert.deepEqual([of('l.facebook.com'), of('', 'FBAN'), of('', undefined, true), of('l.instagram.com', undefined, true), of('t.co', '; wv)'), of('www.google.gr'), of('old.reddit.com'), of('', 'musical_ly'), of('www.twitch.tv'), of('kick.com'), of('youtu.be'), of('com.discord')], ['facebook', 'facebook', 'facebook', 'instagram', 'x', 'google', 'reddit', 'tiktok', 'twitch', 'kick', 'youtube', 'discord']);
  assert.deepEqual([of(), of(''), of('localhost:5180'), of('evil-facebook.com'), of('sidekick.com'), of({ a: 1 }), of('news.ycombinator.com')], ['none', 'none', 'none', 'other', 'other', 'other', 'other']);
});
