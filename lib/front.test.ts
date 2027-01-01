// The front and the machine of a city: each copy of the web notes the one, the city server the other, and neither is taken for the other.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { box, front } = await import('../db/schema'), { lately, machines, note, past } = await import('./front'), { ails, look, whole } = await import('./box'), { minute } = await import('../server/past');
const own = { cpu: 0.5, lent: 0.1, memory: 3000, swap: 5, disk: 40_000, busy: 0.2, used: 0.3 }, round = (v: number | null) => (v === null ? null : Math.round(v * 100) / 100);

before(async () => {
  await fresh();
});

test('before anybody has noted anything', async () => {
  const { front: f, cities: [{ town, its, one }] } = await machines();
  assert.deepEqual([f.cpu, f.connections, town, its, one, await past(1)], [null, null, 'athens', null, null, []]);
});
test('several copies of the web write one row a minute: of the machine the last word, of themselves the busiest', async () => {
  const d = await db();
  for (;;) { // all within one minute
    await d.delete(front);
    for (const m of [own, { ...own, cpu: 0.6, memory: 2900, busy: 0.9, used: 1.1 }, { ...own, cpu: 0.4, memory: 2800, busy: 0.05, used: 0.01 }]) await note(m);
    if ((await d.select().from(front)).length === 1) break;
  }
  const [r] = await d.select().from(front);
  assert.deepEqual([r.cpu, r.memory, r.busy, r.used].map(round), [0.4, 2800, 0.9, 1.1]);
  assert.ok(r.connections >= 0 && r.connectionsOf > 0, JSON.stringify(r));
});
test('a copy of the web on a machine of its own says how busy it is, and nothing of the machine', async () => {
  const d = await db();
  for (;;) { // all within one minute
    await d.delete(front);
    await note(own);
    await note({ ...own, cpu: 0.99, memory: 15_000, swap: 9, disk: 99_000, busy: 0.8, used: 0.7 }, true);
    if ((await d.select().from(front)).length === 1) break;
  }
  const [r] = await d.select().from(front);
  assert.deepEqual([r.cpu, r.memory, r.swap, r.disk, r.busy, r.used].map(round), [own.cpu, own.memory, own.swap, own.disk, 0.8, 0.7].map(round));
});
test('the last quarter of an hour, and the history', async () => {
  const d = await db(), ago = (min: number) => new Date(Math.floor(Date.now() / 60_000 - min) * 60_000), row = (min: number, cpu: number, busy: number, connections: number) => ({ ...own, at: ago(min), cpu, busy, connections, connectionsOf: 100 });
  await d.delete(front);
  await d.insert(front).values([row(1, 0.2, 0.3, 10), row(2, 0.6, 0.5, 30), row(40, 0.1, 0.1, 90), row(3 * 1440, 1, 1, 99)]);
  const l = await lately(), all = await past(7);
  assert.deepEqual([l.cpu, l.peak, l.busy, l.connections, l.connectionsOf, l.calm].map(round), [0.4, 0.6, 0.4, 30, 100, 0.15]);
  assert.deepEqual([all[0].peak, all[0].connections, Math.max(...all.slice(1).map((s) => s.connections))], [1, 99, 90]);
});
test('whether the first city runs on the front is what its server says, and it may move', async () => {
  const d = await db(), b = await look(), how = { cpu: 0.9, memory: 7000, swap: 0, disk: 10_000 }, says = (w?: ReturnType<typeof whole>) => minute({ free: 1, paid: 0, waiting: 0 }, [], { ...how, ...(w && { whole: w }) });
  await says({ id: 'another', processors: 4, memory: 8000, swap: 0, disk: 80_000 });
  const first = async () => { const all = await machines(); return { ...all.cities[0], ills: ails(all).athens, front: all.front }; }, away = await first();
  assert.deepEqual([away.one, away.its?.whole?.processors, away.ills, round(away.front.cpu)], [false, 4, { memory: 88, cpu: 90 }, 0.4]);
  await d.delete(box), await says(whole(b));
  const home = await first();
  assert.deepEqual([home.one, home.ills], [true, undefined]);
  await d.delete(box), await says();
  assert.equal((await first()).one, null);
  await d.update(box).set({ at: new Date(Date.now() - 20 * 60_000) }).where(eq(box.memory, 7000));
  assert.equal((await first()).its, null, 'what it said long ago is not how it is now');
});
