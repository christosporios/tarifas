import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { db } = await import('./db'), { players, saves } = await import('../db/schema'), { guests } = await import('./guests'), { NAMES } = await import('../src/game/guests.js'), { ITEMS } = await import('../src/game/saved.js');

before(async () => {
  await fresh();
});
async function driver(met?: string, more: object = {}) {
  const id = randomUUID(), d = await db();
  await d.insert(players).values({ id });
  await d.insert(saves).values({ playerId: id, v: randomUUID(), items: met === undefined ? {} : { 'tarifas-guests': met }, ...more });
}

test('nobody has met anybody yet, and all of them are there', async () => {
  const g = await guests();
  assert.deepEqual([g.drivers, g.any, g.list.map((l) => l.id).sort(), g.list.every((l) => l.players === 0 && l.name && l.cities.length)], [0, 0, [...NAMES].sort(), true]);
  assert.ok(ITEMS.includes('tarifas-guests'), 'whom they met still comes to us');
});
test('each driver counts once for each whom they met, also after a new game, and what is no list does no harm', async () => {
  await driver('["dimotis","frapes"]');
  await driver('["dimotis"]', { before: { 'tarifas-guests': '["dimotis","airbnb"]' } }); // has begun anew and met him again
  await driver('[]', { before: { 'tarifas-guests': '["frapes"]' } });
  await driver('["dimotis"]', { moved: true }); // it is counted where it has gone
  await driver('{"dimotis');
  await driver();
  const g = await guests(), of = Object.fromEntries(g.list.map((l) => [l.id, l.players]));
  assert.deepEqual([g.drivers, g.any, of.dimotis, of.frapes, of.airbnb, of.influencer], [5, 3, 2, 2, 1, 0]);
  assert.deepEqual(g.list.map((l) => l.players), g.list.map((l) => l.players).sort((a, b) => b - a));
});
