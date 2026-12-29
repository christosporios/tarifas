// The films in a bucket, with a stand-in for DigitalOcean Spaces that answers as S3 does and lets in only what is signed with its key.
import assert from 'node:assert/strict';
import { type Server, createServer } from 'node:http';
import { type AddressInfo } from 'node:net';
import { existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { fresh } from './fresh';
import { film as made, still } from './films.made';

const { Bucket } = await import('./spaces');
type Kept = { body: Buffer; at: number; heads: Record<string, string> };
let kept = new Map<string, Kept>(), asked: string[] = [], broken = false, server: Server, us: InstanceType<typeof Bucket>;
const DAY = 86400e3, id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

server = createServer(async (req, res) => {
  const at = new URL(req.url!, us.url), name = decodeURIComponent(at.pathname.slice(1)), parts: Buffer[] = [];
  for await (const b of req) parts.push(b as Buffer);
  asked.push(`${req.method} ${name}`);
  const end = (status: number, heads = {}, body: string | Buffer = '') => void res.writeHead(status, heads).end(req.method === 'HEAD' ? undefined : body);
  if (broken) return end(503, {}, '<Error><Code>SlowDown</Code></Error>');
  const { 'X-Amz-Date': d, 'X-Amz-Expires': secs, 'X-Amz-Signature': sign, ...more } = Object.fromEntries(at.searchParams), time = new Date(d.replace(/(....)(..)(..T..)(..)(..Z)/, '$1-$2-$3:$4:$5')), own = Object.fromEntries(Object.entries(more).filter(([k]) => !k.startsWith('X-Amz-')));
  if (us.signed(req.method!, name, own, +secs, time) !== at.href || Date.now() > +time + +secs * 1000) return end(403, {}, `<Error><Code>SignatureDoesNotMatch</Code></Error>${sign}`);
  if (!name) { // two at a time, so that there is a next page
    const all = [...kept].sort(([a], [b]) => (a < b ? -1 : 1)), from = Number(own['continuation-token'] || 0), some = all.slice(from, from + 2), more = from + 2 < all.length;
    return end(200, {}, `<ListBucketResult><IsTruncated>${more}</IsTruncated>${more ? `<NextContinuationToken>${from + 2}</NextContinuationToken>` : ''}${some.map(([k, v]) => `<Contents><Key>${k}</Key><LastModified>${new Date(v.at).toISOString()}</LastModified><Size>${v.body.length}</Size></Contents>`).join('')}</ListBucketResult>`);
  }
  if (req.method === 'PUT') {
    const body = Buffer.concat(parts);
    assert.equal(Number(req.headers['content-length']), body.length, 'Spaces wants to know beforehand how much it is');
    return kept.set(name, { body, at: Date.now(), heads: Object.fromEntries(Object.entries(req.headers).filter(([k]) => /^content-(type|disp)|^cache|^x-amz/.test(k))) as Record<string, string> }), end(200);
  }
  if (req.method === 'DELETE') return kept.delete(name), end(204);
  const it = kept.get(name);
  if (!it) return end(404, {}, '<Error><Code>NoSuchKey</Code></Error>');
  end(200, { ...it.heads, 'content-length': it.body.length, 'last-modified': new Date(it.at).toUTCString() }, it.body);
});
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
const URL_ = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
us = new Bucket(new URL(URL_), 'key', 'secret');
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), FILMS_BUCKET: URL_, FILMS_KEY: 'key', FILMS_SECRET: 'secret' });
const { DAYS, MOST, Not, away, clean, film, put, send } = await import('./films'), { db } = await import('./db'), { share } = await import('./share'), { forget } = await import('./play'), { dropFilm, eraseRide } = await import('./panel'), { copy } = await import('./kept'), { players, rides, sessions } = await import('../db/schema');
MOST.room = 0;
const FILM = await made(), A = id(1), yes = async () => true;
async function* line(b: Buffer) { for (let i = 0; i < b.length; i += 9973) yield new Uint8Array(b.subarray(i, i + 9973)); }
const up = (code: string, f = FILM, may = yes) => put(code, line(Buffer.concat([still, f])), still.length, may), here = () => [...kept.keys()].sort(), left = () => (existsSync(join(tmpdir(), 'films')) ? readdirSync(join(tmpdir(), 'films')) : []);
const ask = (code: string, is: 'mp4' | 'jpg' = 'mp4', method = 'GET') => send(new Request('http://localhost/', { method }), code, is);
let n = 100;
async function ridden() {
  await (await db()).insert(rides).values({ id: id(++n), sessionId: id(10), playerId: A, destination: 'x', outcome: 'paid', fare: 4.2, tip: 1.3, stars: 4.5 } as never);
  return { ride: id(n), code: (await share(A, { ride: id(n), line: '' }))!.code };
}

before(async () => void (await fresh()));
beforeEach(async () => {
  (kept = new Map()), (asked = []), (broken = false);
  await (await db()).delete(players);
  await (await db()).insert(players).values([{ id: A }]);
  await (await db()).insert(sessions).values([{ id: id(10), playerId: A }] as never);
});
after(() => void server.close());

test('an address is signed as in the example of Amazon', () => {
  const b = new Bucket(new URL('https://examplebucket.s3.amazonaws.com'), 'AKIAIOSFODNN7EXAMPLE', 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY');
  assert.match(b.signed('GET', 'test.txt', {}, 86400, new Date('2013-05-24T00:00:00Z')), /X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404$/);
  assert.match(new Bucket(new URL('https://films.fra1.digitaloceanspaces.com'), 'k', 's').signed('GET', 'a.mp4'), /^https:\/\/films\.fra1\.digitaloceanspaces\.com\/a\.mp4\?.*%2Ffra1%2Fs3%2Faws4_request/);
});
test('a film goes to the bucket, stays on no disk of ours, and is watched from there', async () => {
  await up('aaaaaaaaa');
  assert.deepEqual([here(), left()], [['aaaaaaaaa.jpg', 'aaaaaaaaa.mp4'], []]);
  const { body, heads } = kept.get('aaaaaaaaa.mp4')!;
  assert.ok(body.equals(FILM));
  assert.deepEqual([heads['content-type'], heads['x-amz-acl']], ['video/mp4', undefined], 'nobody gets it without an address of ours');
  asked = [];
  const f = (await film('aaaaaaaaa'))!;
  assert.deepEqual([f.video, Math.round(f.secs), f.width, f.height, f.size, f.still], ['avc', 12, 720, 1280, FILM.length, true]);
  assert.ok(!asked.some((a) => a.startsWith('GET')), 'nothing of it is fetched to know that');
  const to = await ask('aaaaaaaaa'), at = to.headers.get('location')!;
  assert.deepEqual([to.status, to.headers.get('cache-control'), to.headers.get('x-robots-tag'), to.body], [302, 'no-store', 'noindex', null]);
  assert.ok(Buffer.from(await (await fetch(at)).arrayBuffer()).equals(FILM));
  assert.equal((await fetch((await ask('aaaaaaaaa', 'mp4', 'HEAD')).headers.get('location')!, { method: 'HEAD' })).status, 200);
  assert.equal((await fetch(at.replace('aaaaaaaaa', 'bbbbbbbbb'))).status, 403);
  assert.equal((await fetch(`${URL_}/aaaaaaaaa.mp4?X-Amz-Date=20260101T000000Z&X-Amz-Expires=1`)).status, 403);
  const picture = await ask('aaaaaaaaa', 'jpg');
  assert.deepEqual([picture.status, picture.headers.get('content-type'), Buffer.from(await picture.arrayBuffer()).equals(kept.get('aaaaaaaaa.jpg')!.body)], [200, 'image/jpeg', true]);
  await away('aaaaaaaaa');
  assert.deepEqual([here(), (await fetch(at)).status, (await ask('aaaaaaaaa')).status, (await ask('aaaaaaaaa', 'jpg')).status], [[], 404, 404, 404], 'an address given out before opens nothing any more');
});
test('what is no film never gets there, and neither does one whose ride goes meanwhile', async () => {
  await assert.rejects(up('bbbbbbbbb', Buffer.from('<script>')), (e) => e instanceof Not && e.status === 415);
  let times = 0;
  await assert.rejects(up('bbbbbbbbb', FILM, async () => ++times < 2), (e) => e instanceof Not && e.status === 404);
  assert.deepEqual([times, here(), left()], [2, [], []]);
});
test('it goes after its days, with its ride, with its driver, and when we take it down', async () => {
  const [old, one, down, last] = [await ridden(), await ridden(), await ridden(), await ridden()];
  for (const { code } of [old, one, down, last]) await up(code);
  kept.get(`${old.code}.mp4`)!.at = kept.get(`${old.code}.jpg`)!.at = Date.now() - (DAYS + 0.01) * DAY;
  assert.deepEqual([await film(old.code), (await ask(old.code)).status, (await copy(A)).films.length], [null, 404, 3]);
  await clean();
  assert.deepEqual(here(), [one, down, last].flatMap(({ code }) => [`${code}.jpg`, `${code}.mp4`]).sort());
  await eraseRide(one.ride);
  assert.ok((await dropFilm(down.code))?.ok);
  assert.deepEqual(here(), [`${down.code}.no`, `${last.code}.jpg`, `${last.code}.mp4`].sort());
  await assert.rejects(up(down.code), (e) => e instanceof Not && e.status === 410);
  await forget(A);
  assert.deepEqual(here(), []);
});
test('the oldest go when all of them are too heavy', async () => {
  const all = [await ridden(), await ridden(), await ridden()], was = MOST.all;
  for (const [i, { code }] of all.entries()) await up(code), (kept.get(`${code}.mp4`)!.at -= (9 - i) * DAY);
  MOST.all = 2.5 * FILM.length;
  await clean().finally(() => (MOST.all = was));
  assert.deepEqual(all.map(({ code }) => kept.has(`${code}.mp4`)), [false, true, true]);
});
test('when the bucket does not answer nobody hears that their film is gone, and no address stands in the log', async () => {
  const { code, ride } = await ridden();
  await up(code);
  broken = true;
  await assert.rejects(away(code), (e: Error) => /503/.test(e.message) && !/Signature|key/.test(e.message));
  await assert.rejects(up(code), /503/);
  await eraseRide(ride); // the ride goes all the same
  broken = false;
  assert.equal(here().length, 2);
  await clean();
  assert.deepEqual([here(), left()], [[], []], 'and the next round has it');
});
test('a server without a bucket takes none', async () => {
  const { FILMS_BUCKET } = process.env;
  Object.assign(process.env, { FILMS_BUCKET: '', DATABASE_URL: 'postgres://x' });
  try {
    await assert.rejects(up('ccccccccc'), (e) => e instanceof Not && e.status === 503);
    assert.deepEqual([await film('ccccccccc'), (await ask('ccccccccc')).status], [null, 404]);
  } finally { Object.assign(process.env, { FILMS_BUCKET, DATABASE_URL: '' }); }
});
