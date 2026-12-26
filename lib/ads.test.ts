import assert from 'node:assert/strict';
import { before, test } from 'node:test';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { adverts, divide, hangUp, light, look, picture, showing, takeDown, wrong } = await import('./ads'), { H, LIMIT, MOST, W } = await import('../src/world/posters.js');

before(async () => {
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate((await db()) as never, { migrationsFolder: 'db/migrations' });
});
const u16 = (n: number) => [n >> 8, n & 255], le = (n: number) => [n & 255, (n >> 8) & 255, n >> 16], str = (s: string) => [...Buffer.from(s, 'latin1')], rest = Array(40).fill(7);
const png = (w = W, h = H) => Buffer.from([0x89, ...str('PNG\r\n\x1a\n'), 0, 0, 0, 13, ...str('IHDR'), 0, 0, ...u16(w), 0, 0, ...u16(h), ...rest]);
const jpeg = (w = W, h = H, more = rest) => Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 6, 1, 2, 3, 4, 0xff, 0xc4, 0, 4, 9, 9, 0xff, 0xc2, 0, 17, 8, ...u16(h), ...u16(w), ...more]);
const webp = (kind: string, ...b: number[]) => Buffer.from([...str('RIFF'), 1, 2, 3, 4, ...str('WEBP'), ...str(kind), 1, 2, 3, 4, ...b, ...rest]);

test('a picture is known by its bytes, not by its name', () => {
  assert.deepEqual(look(png()), { type: 'image/png', w: W, h: H });
  assert.deepEqual(look(jpeg()), { type: 'image/jpeg', w: W, h: H });
  assert.deepEqual(look(webp('VP8 ', 0, 0, 0, 0x9d, 1, 0x2a, W & 255, W >> 8, H & 255, H >> 8)), { type: 'image/webp', w: W, h: H });
  const bits = (W - 1) | ((H - 1) << 14);
  assert.deepEqual(look(webp('VP8L', 0x2f, bits & 255, (bits >> 8) & 255, (bits >> 16) & 255, bits >>> 24)), { type: 'image/webp', w: W, h: H });
  assert.deepEqual(look(webp('VP8X', 0, 0, 0, 0, ...le(W - 1), ...le(H - 1))), { type: 'image/webp', w: W, h: H });
  for (const no of ['<svg xmlns="http://www.w3.org/2000/svg" width="512" height="789"></svg>', '<!doctype html><script>alert(1)</script>       ', 'GIF89a' + 'x'.repeat(60), '', '\xff\xd8\xff' + '\0'.repeat(60)]) assert.equal(look(Buffer.from(no, 'latin1')), null);
});
test('only the size of the panel hangs, and nothing heavy', () => {
  assert.equal(wrong(png()), null);
  assert.match(wrong(png(W * 40, H * 40))!, /512 × 789/);
  assert.match(wrong(Buffer.from('<svg/>'.repeat(20)))!, /PNG, JPEG ή WebP/);
  assert.match(wrong(Buffer.concat([jpeg(), Buffer.alloc(LIMIT)]))!, /βαριά/);
});
test("the game's own can be switched off, and never deleted", async () => {
  assert.equal((await showing()).on.length, 13);
  assert.equal(await light('sheep', false), null);
  assert.equal((await showing()).on.includes('sheep'), false);
  await takeDown('sheep');
  assert.deepEqual((await adverts()).find((a) => a.id === 'sheep'), { id: 'sheep', name: 'Βοσκοτόπι', on: false, share: null, hash: null });
  assert.equal(await light('sheep', true), null);
  assert.equal(await light('nobody', true), 'Δεν υπάρχει πια.');
  assert.equal('error' in (await hangUp({ id: 'sheep', name: 'Άλλο', picture: png() })), true);
});
test('one that comes with a percentage has it until somebody sets another', async () => {
  const rare = async () => (await adverts()).find((a) => a.id === 'opencouncil')!, give = (n: number | null) => divide(new Map([['opencouncil', n]]));
  assert.deepEqual((await showing()).parts, { opencouncil: 3 });
  await light('opencouncil', false);
  assert.deepEqual([(await showing()).on.length, (await showing()).parts], [12, {}]);
  await light('opencouncil', true);
  assert.equal((await rare()).share, 3);
  await give(8);
  assert.equal((await rare()).share, 8);
  await give(null);
  assert.deepEqual([(await rare()).share, (await showing()).parts], [null, {}]);
  await give(3);
});
test('an uploaded one has an address that changes with the picture', async () => {
  assert.partialDeepStrictEqual(await hangUp({ name: 'Μία', picture: png() }), { on: true });
  const [a] = (await adverts()).filter((x) => x.hash);
  assert.deepEqual([(await showing()).on.at(-2), (await picture(a.hash!))?.type], [a.hash, 'image/png']);
  assert.deepEqual((await picture(a.hash!))?.picture, png());
  await hangUp({ id: a.id, name: 'Άλλο όνομα' });
  assert.equal((await adverts()).at(-2)!.hash, a.hash);
  await hangUp({ id: a.id, name: 'Άλλο όνομα', picture: jpeg() });
  assert.notEqual((await adverts()).at(-2)!.hash, a.hash);
  assert.equal(await picture(a.hash!), null);
  await takeDown(a.id);
  assert.equal((await adverts()).length, 13);
  for (const no of [{ name: '', picture: png() }, { name: 'Χωρίς εικόνα' }, { name: 'Λάθος', picture: Buffer.from('όχι') }]) assert.equal('error' in (await hangUp(no)), true);
});
test('there is room for so many at once, and a new one waits, switched off', async () => {
  for (let i = 13; i < MOST; i++) assert.partialDeepStrictEqual(await hangUp({ name: 'n' + i, picture: jpeg(W, H, [i, ...rest]) }), { on: true });
  const more = await hangUp({ name: 'μία ακόμα', picture: jpeg(W, H, [99, ...rest]) });
  assert.partialDeepStrictEqual(more, { on: false });
  const last = (await adverts()).find((a) => 'id' in more && a.id === more.id)!; // not simply the last one: two that came in the same millisecond stand in any order
  assert.match((await light(last.id, true))!, /Βγάλτε πρώτα μία/);
  await light('metro', false);
  assert.equal(await light(last.id, true), null);
  assert.deepEqual([(await showing()).on.length, (await showing()).on.includes(last.hash!)], [MOST, true]);
});
test('percentages of the shelters: all at once, never more than all of them', async () => {
  await light('opencouncil', false);
  const [mine] = (await adverts()).filter((a) => a.hash && a.on), give = (o: Record<string, number | null>) => divide(new Map(Object.entries(o)));
  assert.equal(await give({ sheep: 20, [mine.id]: 40 }), null);
  assert.deepEqual((await showing()).parts, { sheep: 20, [mine.hash!]: 40 });
  assert.match((await give({ rent: 41 }))!, /101%/);
  assert.equal(await give({ sheep: 60, [mine.id]: null, rent: 40 }), null); // in one go, whatever they had before
  assert.deepEqual((await showing()).parts, { sheep: 60, rent: 40 });
  for (const no of [0, -5, 101, 2.5, NaN]) assert.match((await give({ rent: no }))!, /ακέραιοι/);
  // switched off, its shelters are free for others, and it only comes back if there is still room
  await light('rent', false);
  assert.deepEqual([(await showing()).parts, await give({ perama: 30 })], [{ sheep: 60 }, null]);
  assert.match((await light('rent', true))!, /Έχει 40% και οι άλλες μαζί 90%/);
  assert.equal(await give({ nobody: 10 }), null);
  assert.equal((await adverts()).some((a) => a.id === 'nobody'), false);
});
