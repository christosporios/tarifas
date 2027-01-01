import assert from 'node:assert/strict';
import test from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { LIVE, VOICE } = await import('./talk/voices'), { Turn } = await import('./play'), { GUESTS } = await import('../src/game/guests.js');

test('whoever says only what was recorded has no voice that the server could use, and all others have one', () => {
  const recorded = Object.entries(GUESTS).flatMap(([id, g]) => ('recorded' in g ? [id] : []));
  assert.deepEqual([recorded, Object.keys(VOICE).filter((who) => !LIVE.includes(who))], [['dionysis', 'kyrios'], ['kyrios', 'dionysis']]);
  assert.deepEqual(['dionysis', 'dimotis', 'anna'].map((who) => Turn.shape.who.safeParse(who).success), [false, true, true]);
});
