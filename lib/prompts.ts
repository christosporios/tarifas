import { and, eq, ne } from 'drizzle-orm';
import { prompts } from '../db/schema';
import { CROSS_LINES, SMOKE_LINES } from '../src/cab/lines.js';
import { ENOUGH, KEPT, LAST, LIGHT, STOP } from '../src/game/bumps.js';
import { HER, HIS } from '../src/game/cast.js';
import { QUEUE, SAY, VOICES } from '../src/game/check.js';
import { DOORS, PLACES, asks, asksEn } from '../src/game/doors.js';
import { HALT, PUTOUT } from '../src/game/out.js';
import { LINES } from '../src/game/refuse.js';
import { ABROAD, REACT } from '../src/game/tales.js';
import { PIECES } from '../src/game/way.js';
import { db } from './db';
import { key } from './keys';
import { latest, refresh, wanted } from './news';
import { type Line, record, recordings } from './spoken';
import { STREETS } from './streets';

type Saying = [el: string, en: string, her?: string];
const greek = (el: string, by?: string[]) => ({ el, en: '', tourist: false, old: false, by }), english = (en: string) => ({ el: '', en, tourist: true, old: false });
/** What passengers say in the game itself that came after its recordings were made: where they want to go, what they say when they are put out, the pieces that directions are made of,
    what they say to a crash and when they have had enough of them, what they think of the driver's cigarette, the sign of the cross and a queue for an alcohol test, what they say to a driver who refuses, and the newer of the quick reactions. Those without a pass hear nothing else: a live voice would cost money. */
export const LATER: Line[] = [
  ...[...(DOORS as string[][]), ...(PLACES as unknown as string[][])].flatMap(([to, en]) => [...asks(to).slice(0, 2).map((el) => greek(el)), english(asksEn(en))]),
  ...ABROAD.map(([, en]) => english(en)),
  ...([...PUTOUT, HALT, ...LIGHT, ...LAST, STOP, ...ENOUGH, KEPT, ...PIECES, ...QUEUE, ...REACT.plain, ...REACT.laugh.slice(1), REACT.shame[2], ...[...SMOKE_LINES, ...CROSS_LINES].map((l) => [l.el, l.en, 'her' in l ? l.her : undefined])] as Saying[])
    .flatMap(([el, en, her]) => [...(her ? [greek(el, HIS), greek(her, HER)] : [greek(el)]), english(en)]),
  ...Object.values(SAY).flat().map((el) => greek(el, VOICES)), // the police, at an alcohol test
  ...LINES.flatMap(([el, en]) => [greek(el), english(en)]), // to a driver who will not go there
];

/** What passengers may bring up now: today's news first, then the questions that are switched on. */
async function on() {
  const list = await (await db()).select().from(prompts).where(and(eq(prompts.status, 'on'), ne(prompts.source, 'news')));
  return [...(await latest()).filter((p) => p.status === 'on'), ...list];
}
/** The same for the game, the way src/game/tales.js writes them. say: the recordings that the game did not come with. */
export async function playing() {
  const list = await on(), all = await recordings([...list, ...LATER]), said = all.slice(0, list.length);
  const as = (f: (p: (typeof list)[number]) => boolean) => list.flatMap((p, i) => (!f(p) ? [] : [{
    id: p.id, el: p.el, en: p.en, ...(p.startEl && { go: [p.startEl, p.startEn] }), ...(p.moment !== 'any' && { when: p.moment }), ...(p.old && { old: true }), ...(Object.keys(said[i]).length && { say: said[i] }),
  }]));
  const later = LATER.flatMap((l, i) => (Object.keys(all[list.length + i]).length ? [{ text: l.el || l.en, say: all[list.length + i] }] : []));
  return { said: later, greek: as((p) => !p.tourist && p.source !== 'news'), tourist: as((p) => p.tourist && p.source !== 'news'), news: as((p) => p.source === 'news') };
}
/** Has everything recorded that may be said now and has no recording yet. The news come first, the streets last. */
export const voiced = (how?: Parameters<typeof record>[1], later = [...LATER, ...STREETS]) => record(async () => [...(await on()), ...later], how);

/** Looks every ten minutes: whether it is time for the news, and whether something waits for its recording. */
export function keepUp() {
  const look = async () => {
    // without a key for Claude there is nobody to write them
    if (key('ANTHROPIC_API_KEY') && (await wanted())) await refresh();
    await voiced();
  }, now = () => void look().catch((e) => console.warn('[prompts]', (e as Error).message));
  setTimeout(now, 20_000).unref();
  setInterval(now, 600_000).unref();
}
