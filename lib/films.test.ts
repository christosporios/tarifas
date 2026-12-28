// The films behind a link, with files as src/clip/film.js writes them (the same muxer, but what is in them is no picture), a folder of their own and a database in memory.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { BufferTarget, EncodedAudioPacketSource, EncodedPacket, EncodedVideoPacketSource, Mp4OutputFormat, Output } from 'mediabunny';
import sharp from 'sharp';
import { fresh } from './fresh';

const AT = mkdtempSync(join(tmpdir(), 'films-'));
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), FILMS: AT });
const { DAYS, MOST, Not, away, clean, film, part, put, send } = await import('./films'), { db } = await import('./db'), { share, stands } = await import('./share'), { limited } = await import('./guard'), { forget } = await import('./play'), { copy } = await import('./kept'), { dropFilm, eraseRide } = await import('./panel'), { players, rides, sessions } = await import('../db/schema');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, A = id(1), B = id(2), DAY = 86400e3;
MOST.room = 0; // whatever is free on the machine of the test

const yes = async () => true;
async function made({ secs = 12, width = 720, height = 1280, video = 'avc', audio = 'aac', heavy = 40 }: { secs?: number; width?: number; height?: number; video?: 'avc' | 'vp9' | 'hevc'; audio?: 'aac' | 'mp3' | null; heavy?: number } = {}) {
  const out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() }), v = new EncodedVideoPacketSource(video), a = audio && new EncodedAudioPacketSource(audio);
  out.addVideoTrack(v, { frameRate: 10 });
  if (a) out.addAudioTrack(a);
  await out.start();
  const codec = { avc: 'avc1.64001f', vp9: 'vp09.00.31.08', hevc: 'hvc1.1.6.L93.B0' }[video], description = { avc: Uint8Array.of(1, 100, 0, 31, 255, 225, 0, 4, 103, 100, 0, 31, 1, 0, 2, 104, 238), vp9: undefined, hevc: new Uint8Array(23) }[video];
  for (let i = 0; i < secs * 10; i++) {
    await v.add(new EncodedPacket(new Uint8Array(heavy * 100).fill(i), i % 20 ? 'delta' : 'key', i / 10, 0.1), { decoderConfig: { codec, codedWidth: width, codedHeight: height, description } });
    if (a) await a.add(new EncodedPacket(new Uint8Array(400).fill(7), 'key', i / 10, 0.1), { decoderConfig: { codec: audio === 'aac' ? 'mp4a.40.2' : 'mp3', sampleRate: 48000, numberOfChannels: 2, description: audio === 'aac' ? Uint8Array.of(0x11, 0x90) : undefined } });
  }
  await out.finalize();
  return Buffer.from((out.target as BufferTarget).buffer!);
}
const still = await sharp({ create: { width: 900, height: 1600, channels: 3, background: '#f2b008' } }).jpeg().withExif({ IFD0: { Copyright: 'secret' } }).toBuffer(), FILM = await made();
/** As it comes over the line, cut anywhere. */
async function* line(b: Buffer, each = 9973) { for (let i = 0; i < b.length; i += each) yield new Uint8Array(b.subarray(i, i + each)); }
const up = (code: string, f = FILM, s = still, may = yes) => put(code, line(Buffer.concat([s, f])), s.length, may);
const no = (status: number, p: Promise<unknown>, what = '') => assert.rejects(p, (e) => e instanceof Not && e.status === status, what), here = () => readdirSync(AT).sort();
const ask = (code: string, headers = {}, is: 'mp4' | 'jpg' = 'mp4', method = 'GET') => send(new Request('http://localhost/', { headers, method }), code, is), age = (name: string, days: number) => utimesSync(join(AT, name), new Date(), new Date(Date.now() - days * DAY));
let n = 100;
/** The link of a new ride. */
async function ridden(player = A) {
  await (await db()).insert(rides).values({ id: id(++n), sessionId: player === A ? id(10) : id(11), playerId: player, destination: 'στο Προεδρικό Μέγαρο', outcome: 'paid', fare: 4.2, tip: 1.3, stars: 4.5 } as never);
  return { ride: id(n), code: (await share(player, { ride: id(n), line: '' }))!.code };
}

before(async () => {
  await fresh();
});
beforeEach(async () => {
  for (const f of readdirSync(AT)) rmSync(join(AT, f));
  await (await db()).delete(players);
  await (await db()).insert(players).values([{ id: A }, { id: B }]);
  await (await db()).insert(sessions).values([{ id: id(10), playerId: A }, { id: id(11), playerId: B }] as never);
});
after(() => rmSync(AT, { recursive: true }));

test('a film comes in piece by piece and is there with its picture, which is made anew', async () => {
  const until = await up('aaaaaaaaa'), f = (await film('aaaaaaaaa'))!;
  assert.deepEqual([f.video, Math.round(f.secs), f.width, f.height, f.size, f.still], ['avc', 12, 720, 1280, FILM.length, true]);
  assert.ok(Math.abs(until - Date.now() - DAYS * DAY) < 60e3 && f.until === until);
  const picture = Buffer.from(await (await ask('aaaaaaaaa', {}, 'jpg')).arrayBuffer()), is = await sharp(picture).metadata();
  assert.deepEqual([is.format, is.width, is.height, picture.includes('secret')], ['jpeg', 720, 1280, false]);
  assert.deepEqual(here(), ['aaaaaaaaa.jpg', 'aaaaaaaaa.mp4']);
  await up('aaaaaaaaa', await made({ secs: 9, video: 'vp9' }), Buffer.alloc(0));
  const other = (await film('aaaaaaaaa'))!;
  assert.deepEqual([Math.round(other.secs), other.video, other.still, here()], [9, 'vp9', false, ['aaaaaaaaa.mp4']], 'another one takes its place, and the picture of the first is not left behind');
});
test('nothing but a film of ours is taken, and nothing is left of what was not', async () => {
  const bent = (f: (b: Buffer) => void) => { const b = Buffer.from(FILM); f(b); return b; }, moov = FILM.indexOf('moov');
  for (const [what, b] of Object.entries({
    page: Buffer.from('<!doctype html><script>alert(1)</script>'), nothing: Buffer.alloc(0), cut: FILM.subarray(0, FILM.length - 5000), hidden: Buffer.concat([FILM, Buffer.from([0, 0x10, 0, 0]), Buffer.from('free'), Buffer.alloc(0x100000 - 8)]),
    short: await made({ secs: 2 }), long: await made({ secs: 130, heavy: 1 }), wide: await made({ width: 1280, height: 720 }), large: await made({ width: 2160, height: 3840 }), hevc: await made({ video: 'hevc' }), mp3: await made({ audio: 'mp3' }), silent: await made({ audio: null }),
    index: bent((b) => b.writeUInt32BE(0xffffffff, moov - 4)), inner: bent((b) => b.writeUInt32BE(0xffffffff, moov + 4)), samples: bent((b) => b.writeUInt32BE(0xffffffff, b.indexOf('stsz') + 12)), late: bent((b) => b.write('junk', 4, 'latin1')),
  })) await no(415, up('bbbbbbbbb', b), what);
  await no(415, up('bbbbbbbbb', FILM, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')), 'a picture that is none');
  const { one } = MOST;
  MOST.one = FILM.length - 1;
  await no(413, up('bbbbbbbbb')).finally(() => (MOST.one = one));
  await no(404, up('bbbbbbbbb', FILM, still, async () => false), 'the ride was deleted meanwhile');
  await assert.rejects(put('bbbbbbbbb', (async function* () { yield new Uint8Array(FILM.subarray(0, 9000)); throw new Error('aborted'); })(), 0, yes), /aborted/);
  assert.deepEqual([here(), await film('bbbbbbbbb')], [[], null]);
});
test('an upload that fails leaves the film before it as it was', async () => {
  await up('ccccccccc');
  await no(415, up('ccccccccc', Buffer.from('nothing')));
  assert.equal((await film('ccccccccc'))!.size, FILM.length);
});
test('only so many come at a time', async () => {
  let open = () => {}, inside = 0;
  const wait = new Promise<void>((ok) => (open = ok)), slow = async function* () { inside++; await wait; yield new Uint8Array(FILM); };
  const all = Array.from({ length: 12 }, (_, i) => put(`dddddddd${'abcdefghjkmn'[i]}`, slow(), 0, yes));
  while (inside < 12) await new Promise((r) => setTimeout(r, 1)); // each looks at the disk first, so the thirteenth could overtake one
  await no(503, up('eeeeeeeee'));
  open(), await Promise.all(all);
  await up('eeeeeeeee');
});
test('a disk that fills up takes no more', async () => {
  MOST.room = 1e18;
  await no(507, up('eeeeeeeee')).finally(() => (MOST.room = 0));
});
test('parts of a film, as an iPhone asks for them', async () => {
  assert.deepEqual([part(null, 100), part('bytes=0-1', 100), part('bytes=90-', 100), part('bytes=90-200', 100), part('bytes=-10', 100), part('bytes=-200', 100)], [null, [0, 1], [90, 99], [90, 99], [90, 99], [0, 99]]);
  assert.deepEqual([part('bytes=100-', 100), part('bytes=-0', 100), part('bytes=5-2', 100), part('bytes=0-1,5-6', 100), part('lines=0-1', 100), part('bytes=-', 100)], ['none', 'none', null, null, null, null]);
  await up('fffffffff');
  const all = await ask('fffffffff'), of = (r: Response, ...names: string[]) => names.map((k) => r.headers.get(k)), etag = all.headers.get('etag')!;
  assert.deepEqual([all.status, ...of(all, 'content-type', 'accept-ranges', 'x-content-type-options', 'x-robots-tag', 'content-range')], [200, 'video/mp4', 'bytes', 'nosniff', 'noindex', null]);
  assert.ok(Buffer.from(await all.arrayBuffer()).equals(FILM));
  const some = await ask('fffffffff', { range: 'bytes=1000-1999' });
  assert.deepEqual([some.status, ...of(some, 'content-range')], [206, `bytes 1000-1999/${FILM.length}`]);
  assert.ok(Buffer.from(await some.arrayBuffer()).equals(FILM.subarray(1000, 2000)));
  const beyond = await ask('fffffffff', { range: `bytes=${FILM.length}-` });
  assert.deepEqual([beyond.status, ...of(beyond, 'content-range')], [416, `bytes */${FILM.length}`]);
  const [again, older, head] = [await ask('fffffffff', { 'if-none-match': etag }), await ask('fffffffff', { range: 'bytes=0-1', 'if-range': '"another"' }), await ask('fffffffff', {}, 'mp4', 'HEAD')];
  assert.deepEqual([again.status, older.status, head.status, head.body], [304, 200, 200, null]);
  await older.body!.cancel();
  assert.deepEqual([(await ask('ggggggggg')).status, (await ask('ggggggggg', {}, 'jpg')).status], [404, 404]);
});
test(`after ${DAYS} days nobody sees it, and then it is deleted`, async () => {
  const [old, young] = [await ridden(), await ridden()];
  await up(old.code), await up(young.code);
  for (const is of ['mp4', 'jpg']) age(`${old.code}.${is}`, DAYS + 0.01), age(`${young.code}.${is}`, DAYS - 0.01);
  assert.deepEqual([await film(old.code), (await ask(old.code)).status, (await ask(old.code, {}, 'jpg')).status, !!(await film(young.code)), here().length], [null, 404, 404, true, 4]);
  writeFileSync(join(AT, 'lost.new'), 'x'), writeFileSync(join(AT, 'coming.new'), 'x'), age('lost.new', 0.1);
  await clean();
  assert.deepEqual(here(), [`${young.code}.jpg`, `${young.code}.mp4`, 'coming.new'].sort());
});
test('when all of them together are too heavy the oldest go', async () => {
  const all = [await ridden(), await ridden(), await ridden()], was = MOST.all;
  for (const [i, { code }] of all.entries()) await up(code), age(`${code}.mp4`, 9 - i);
  MOST.all = 2.5 * statSync(join(AT, `${all[0].code}.mp4`)).size;
  try {
    await clean();
    assert.deepEqual(all.map(({ code }) => existsSync(join(AT, `${code}.mp4`))), [false, true, true]);
    const next = await ridden();
    await up(next.code);
    assert.deepEqual([...all, next].map(({ code }) => existsSync(join(AT, `${code}.mp4`))), [false, false, true, true], 'and at once when one more comes');
  } finally { MOST.all = was; }
});
test('only its own driver has a say in it, and so many times a day', async () => {
  const { code } = await ridden();
  assert.deepEqual([await stands(code, A), await stands(code, B), await stands(code), await stands('aaaaaaaaa')], [true, false, true, false]);
  const from = new Headers({ 'x-forwarded-for': '1.2.3.4' });
  let times = 0;
  while (times < 99 && !(await limited('film', A, from, {}))) times++;
  assert.deepEqual([times, await limited('film', B, from, {}), await limited('ride', A, from, {})], [20, null, null]);
});
test('it goes with the ride, and with everything else that somebody has deleted, and stands in the copy that they get before', async () => {
  const [one, two, theirs] = [await ridden(), await ridden(), await ridden(B)];
  for (const { code } of [one, two, theirs]) await up(code);
  assert.deepEqual((await copy(A)).films.map((f) => [f.code, f.bytes, +f.until - +f.uploadedAt]).sort(), [one, two].map(({ code }) => [code, FILM.length, DAYS * DAY]).sort());
  await eraseRide(one.ride);
  assert.deepEqual([await film(one.code), !!(await film(two.code))], [null, true]);
  await forget(A);
  assert.deepEqual(here(), [`${theirs.code}.jpg`, `${theirs.code}.mp4`]);
});
test('its driver takes it back and may put it there again, but not what we have taken down', async () => {
  const { code } = await ridden();
  await up(code);
  assert.deepEqual([await away(code), await away(code), here()], [true, false, []]);
  await up(code);
  assert.ok((await dropFilm(`https://www.tarifas.cab/r/${code}?x=1`))?.ok);
  await clean();
  assert.deepEqual([await film(code), here()], [null, [`${code}.no`]]);
  await no(410, up(code));
  assert.match((await dropFilm(code))!.error!, /Δεν υπάρχει/), assert.match((await dropFilm('../../etc/passwd'))!.error!, /δεν είναι σύνδεσμος/);
  assert.ok(await stands(code), 'the receipt stays');
});
