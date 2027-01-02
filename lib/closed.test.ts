// A city that no admin has opened: its server gives nothing away, and as long as there is none the panel does not call that a fault.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { settle, settled } = await import('./settings'), { heed } = await import('./sofar');

test('a city that nobody has opened gives no licence without a pass, also when no admin has ever touched it', async () => {
  await fresh();
  const only = async () => (await Promise.all((['athens', 'patra', 'larissa'] as const).map((id) => settled(id)))).map((s) => s.members);
  assert.deepEqual(await only(), [false, true, true]);
  await settle({ open: ['patra'] });
  assert.deepEqual(await only(), [false, false, true]);
  await settle({ members: true }, 'patra'); // open to those with a pass
  assert.deepEqual(await only(), [false, true, true]);
});
test('a server that does not answer is a fault only where players may drive', async () => {
  const town = (id: 'patra' | 'larissa', doors: 'off' | 'pass' | 'all') => ({ id, is: '', doors, now: null, players: 0, rides: 0 }), of = async (...list: ReturnType<typeof town>[]) => (await heed({ list })).flatMap((h) => (h.what === 'city' ? [h.city] : []));
  assert.deepEqual(await of(town('patra', 'all'), town('larissa', 'off')), ['patra']);
  assert.deepEqual(await of(town('patra', 'pass'), town('larissa', 'pass')), ['patra', 'larissa']);
});
test('a long queue is nothing that wants to be looked at', async () => {
  const town = (waiting: number) => ({ id: 'patra' as const, is: '', doors: 'all' as const, now: { free: 100, paid: 50, licences: 150, waiting }, players: 0, rides: 0 }), of = async (waiting: number) => (await heed({ list: [town(waiting)] })).map((h) => h.what);
  assert.deepEqual(await of(400), await of(0));
});
test('traffic wants to be looked at only when it stands for longer than a rush hour', async () => {
  const jam = (street: string, stood: number, long: number, cars = 8) => ({ id: 1, street, x: 0, z: 0, since: Date.now() - 90 * 60e3, stood: Date.now() - stood * 60e3, long, cars, most: cars, big: 0, taxis: [] });
  const town = { id: 'patra' as const, is: '', doors: 'all' as const, now: { free: 100, paid: 50, licences: 150, waiting: 0, jams: [jam('Κριεζώτου', 22, 4), jam('Εγνατία', 8, 12, 74), jam('Αγίας Μαρίνας', 30, 3)] }, players: 0, rides: 0 };
  assert.deepEqual((await heed({ list: [town] })).flatMap((h) => (h.what === 'jam' ? h.jams.map((j) => j.street) : [])), ['Κριεζώτου']);
});
