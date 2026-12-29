// How long a ταξιτζού was at the wheel, and how long a ταξιτζής.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { Beat, beat } = await import('./play'), { wheel } = await import('./stats'), { players, saves, sessions } = await import('../db/schema');
const HOUR = 3600, WOMAN = { 'tarifas-driver': 'woman' };

/** Somebody with these shifts, and with what we have of theirs. */
async function driver(shifts: { seconds: number; her?: number; city?: string }[], has?: { items?: Record<string, string>; moved?: boolean }) {
  const d = await db(), id = randomUUID();
  await d.insert(players).values({ id });
  if (has) await d.insert(saves).values({ playerId: id, v: randomUUID(), ...has });
  const made = await d.insert(sessions).values(shifts.map((s) => ({ playerId: id, startedAt: new Date(Date.now() - 60e3), ...s }))).returning({ id: sessions.id });
  return { id, shift: made[0].id };
}
before(async () => void (await fresh()));

test('nobody has driven yet', async () => {
  assert.deepEqual(await wheel(14), { her: 0, him: 0, unknown: 0, guessed: 0, women: 0, men: 0 });
});
test('a shift counts for whoever drove it, and one from before for whom the player has chosen by now', async () => {
  await driver([{ seconds: 3 * HOUR, her: HOUR }], { items: WOMAN }); // changed over in the middle: what was written down counts, not the choice
  await driver([{ seconds: 2 * HOUR }], { items: WOMAN });
  await driver([{ seconds: 4 * HOUR }], { items: { tarifas: '{}' } }); // never chose
  await driver([{ seconds: 5 * HOUR }]), await driver([{ seconds: HOUR }], { moved: true }); // we do not know
  await driver([{ seconds: HOUR, her: 2 * HOUR, city: 'thessaloniki' }]); // no more than the shift
  assert.deepEqual(await wheel(14), { her: 4, him: 6, unknown: 6, guessed: 6, women: 3, men: 2 });
  assert.deepEqual(await wheel(1, 'thessaloniki'), { her: 1, him: 0, unknown: 0, guessed: 0, women: 1, men: 0 });
});
test('a page adds to it with every report, and one from before says nothing', async () => {
  const { id, shift } = await driver([{ seconds: 0 }]), d = await db(), say = (more: object) => beat(id, Beat.parse({ session: shift, seconds: 30, km: 0, frameMs: 0, ...more }));
  const her = async () => (await d.select({ her: sessions.her }).from(sessions).where(eq(sessions.id, shift)))[0].her;
  await say({}), assert.equal(await her(), null);
  await say({ her: 0 }), assert.equal(await her(), 0);
  await say({ her: 12.4 }), await say({ her: 30 }), await say({ her: 'x' }), assert.equal(await her(), 42);
});
