// Who has the third channel of the wireless: by the good rides they have had, in our books or in their own copy.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { VETERAN } from '../src/game/saved.js';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const s = await import('../db/schema'), { veterans } = await import('./veterans'), { RANKS } = await import('./economy');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** What each of them has had: so many good rides, so many bad ones, so many that nobody paid, and how many good ones their own copy says. */
const WHO: [good: number, bad: number, left: number, own?: number, moved?: boolean][] = [
  [VETERAN, 0, 0], [VETERAN - 1, 30, 0], [VETERAN - 1, 0, 5], [VETERAN - 2, 4, 0, VETERAN], [3, 2, 0, 400], [VETERAN - 2, 4, 0, VETERAN - 1], [VETERAN - 2, 4, 0, VETERAN, true], [0, 0, 0],
];

before(async () => {
  const d = await fresh();
  await d.insert(s.players).values(WHO.map((_, i) => ({ id: id(i) })));
  await d.insert(s.sessions).values(WHO.map((_, i) => ({ id: id(100 + i), playerId: id(i) })));
  let n = 1000;
  await d.insert(s.rides).values(WHO.flatMap(([good, bad, left], i) => Array.from({ length: good + bad + left }, (_, k) => ({ id: id(n++), sessionId: id(100 + i), playerId: id(i), outcome: k < good + bad ? ('paid' as const) : ('left' as const), stars: k < good ? 3 : k < good + bad ? 2.5 : 5 }))));
  await d.insert(s.saves).values(WHO.flatMap(([, , , own, moved], i) => (own === undefined ? [] : [{ playerId: id(i), v: id(500 + i), items: { tarifas: JSON.stringify({ good: own }) }, moved: !!moved }])));
});

test('so many good rides that were paid, or as many in their own copy if they have driven that many', async () => {
  assert.deepEqual((await veterans(WHO.map((_, i) => id(i)))).sort(), [id(0), id(3)]);
  assert.deepEqual([await veterans([]), await veterans([id(1), id(999)])], [[], []]);
});
test('it is the last rank of the game', () => {
  assert.deepEqual(RANKS.at(-1), [VETERAN, 'Ταρίφας']); // lib/economy.test.ts compares these with fares.js
});
