// A second city next to the first, in one database: what each writes down stays its own, and players, passes and who is kept out are the same for both.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', CITY_ID: 'thessaloniki' }); // as its city server is started
const { db } = await import('./db'), t = await import('../db/schema'), { settle, settled } = await import('./settings'), { history } = await import('./crowd'), { afar } = await import('./afar'), { crews, past, stood } = await import('./box');
const { live } = await import('./live'), { minute, shifts } = await import('../server/past'), { cityOf } = await import('./city'), { lastBreak, spots, wentOut } = await import('./radio');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, THERE = 'thessaloniki';

before(async () => {
  await fresh();
});

test('licences are for each city, and everything else for all of them', async () => {
  await settle({ licences: 50, radio: 7 }), await settle({ licences: 30 }, THERE);
  assert.deepEqual([(await settled()).licences, (await settled(THERE)).licences], [50, 30]);
  await settle({ radio: 9, banned: { [id(1)]: 5 } }, THERE);
  assert.deepEqual([(await settled()).radio, (await settled(THERE)).radio, (await settled()).banned], [9, 9, { [id(1)]: 5 }]);
});
test('until an admin says otherwise a new city has as many as the game had at first', async () => assert.equal((await settled('nowhere')).licences, 20));

test('the minutes of the second city stay out of the tables of the first', async () => {
  await minute({ free: 3, paid: 1, waiting: 2 }, [100, 2000], null);
  const sum = async (city?: string) => { const h = await history(1, city); return [Math.max(...h.list.map((m) => m.online)), Math.max(...h.list.map((m) => m.waiting)), h.since !== null]; };
  assert.deepEqual([await sum(THERE), await sum()], [[4, 2, true], [0, 0, false]]);
  assert.deepEqual([(await afar(1, THERE)).all.hours * 60, (await afar(1)).all.hours], [2, 0]);
  await minute({ free: 5, paid: 1, waiting: 0 }, [100], { cpu: 0.5, memory: 1, swap: 0, disk: 1, city: 700, busy: 0.4 }); // the last word of a minute counts
  assert.deepEqual((await (await db()).select().from(t.towns)).map((r) => [r.town, r.free, r.waiting, r.far, r.city, r.busy]).slice(-1), [[THERE, 5, 0, [1], 700, 0.4]].map((r) => [...r.slice(0, 5), r[5]]));
  await minute({ free: 5, paid: 1, waiting: 0 }, [100], { cpu: 0.5, lent: 0.1, memory: 1, swap: 0, disk: 1, city: 700, busy: 0.4, main: 0.3, worst: 0.9, step: 40, late: 600, stood: { at: 1, ms: 600, open: 9, clearing: 0 }, whole: { id: 'm', processors: 4, memory: 2, swap: 0, disk: 2 } });
  const [first, there] = await crews(['athens', THERE]), hundred = (v: number | null) => v === null ? null : Math.round(v * 100);
  assert.deepEqual([first.its, first.last.busy, there.town, there.its!.whole!.id, there.its!.memory], [null, null, THERE, 'm', 1]);
  assert.deepEqual([there.last.cpu, there.last.busy, there.last.main, there.last.worst, there.last.queue].map(hundred).concat(there.last.city, there.last.late, there.last.step), [50, 40, 30, 90, null, 700, 600, 40]);
  const [row] = await past(1, THERE);
  assert.deepEqual([[row.cpu, row.main, row.worst].map(hundred), row.driving, row.memory, await past(1), (await stood(THERE)).map((m) => m.ms), await stood()], [[50, 30, 90], 6, 1, [], [600], []]);
  assert.deepEqual([(await (await db()).select().from(t.box)).length, (await (await db()).select().from(t.crowd)).length], [0, 0]);
});

test('whoever drives in one is not on the map of the other', async () => {
  const d = await db();
  await d.insert(t.players).values([1, 2, 3].map((n) => ({ id: id(n) })));
  await d.insert(t.sessions).values([{ playerId: id(1), x: 10, z: 10 }, { playerId: id(2), x: 20, z: 20, city: THERE }, { playerId: id(3), x: 30, z: 30, city: THERE }]);
  assert.deepEqual([(await live()).n, (await live(THERE)).n], [1, 2]);
  assert.ok(await shifts());
});

test('each has breaks of its own on the car radio', async () => {
  const d = await db(), [{ id: ad }] = await d.insert(t.radioAds).values({ id: id(9), name: 'x', hash: 'h', secs: 10, sound: Buffer.from('x') }).returning({ id: t.radioAds.id }), at = Date.now() - 60_000;
  await wentOut({ id: ad, at, byHand: false, radios: 4 }, THERE);
  assert.deepEqual([await lastBreak(), (await spots())[0].last, await lastBreak(THERE), (await spots(THERE))[0].last], [0, 0, at + 10_000, at]);
});

test('a page that says nothing about where it is, or nonsense, is in the first city', () => assert.deepEqual([undefined, 'nowhere', 3, '__proto__', THERE].map(cityOf), ['athens', 'athens', 'athens', 'athens', THERE]));

test('a city that is slow to answer counts with what it noted last, and one that has noted nothing for five minutes does not', async () => {
  const { towns } = await import('./towns'), d = await db(), at = (minutes: number) => new Date(Date.now() - minutes * 60_000);
  await d.delete(t.towns), await d.delete(t.crowd), await settle({ open: [THERE], licences: 50 });
  await d.insert(t.crowd).values([{ at: at(1), free: 30, paid: 9, waiting: 4 }, { at: at(2), free: 1, paid: 1, waiting: 1 }]), await d.insert(t.towns).values({ town: THERE, at: at(6), free: 7, paid: 1, waiting: 0, far: [] });
  const { list } = await towns([]), of = (id: string) => list.find((c) => c.id === id)!;
  assert.deepEqual([of('athens').now, of(THERE).now, of(THERE).noted], [{ free: 30, paid: 9, waiting: 4, licences: 50 }, null, undefined]);
  assert.ok(Math.abs(of('athens').noted! - +at(1)) < 5000);
});
