import { and, eq, inArray, isNull, ne, or } from 'drizzle-orm';
import { prompts } from '../db/schema';
import { CROSS_LINES, MOUTZA_ABROAD, MOUTZA_LINES, SMOKE_LINES } from '../src/cab/lines.js';
import { LINES as ADMIRED } from '../src/game/admire.js';
import { ENOUGH, HEAVY, KEPT, LAST, LIGHT, STOP, UNSEEN } from '../src/game/bumps.js';
import { HER, HIS } from '../src/game/cast.js';
import { CITIES } from '../src/cities/all.js';
import { asks, asksEn, beside } from '../src/game/asks.js';
import { QUEUE, SAY, VOICES } from '../src/game/breath.js';
import { HERS } from '../src/game/chat.js';
import { LINES as TREATS, SAY as ROASTED } from '../src/game/chestnuts.js';
import { SAY as BREWED } from '../src/game/coffee.js';
import { LINES as SALES } from '../src/game/dealer.js';
import { HALT, PUTOUT } from '../src/game/out.js';
import { LINES } from '../src/game/refuse.js';
import { SAY as SOLD, VOICES as SELLERS } from '../src/game/seller.js';
import { LINES as SMELLS, SAY as GRILLED, lines as smells } from '../src/game/souvlaki.js';
import { SAY as WASHED, VOICES as WASHERS } from '../src/game/washer.js';
import { LINES as REPAIRS } from '../src/game/workshop.js';
import { ABROAD, REACT } from '../src/game/tales.js';
import { REMARKS } from '../src/game/remarks.js';
import { PIECES } from '../src/game/way.js';
import { SHOUTS } from '../src/street/lines.js';
import { FIRST } from '../src/cities/signs.js';
import { type Id, built } from './city';
import { db } from './db';
import { key } from './keys';
import { latest, refresh, wanted } from './news';
import { type Line, record, recordings } from './spoken';
import { STREETS } from './streets';

type Saying = [el: string, en: string, her?: string];
const greek = (el: string, by?: string[]) => ({ el, en: '', tourist: false, old: false, by }), english = (en: string) => ({ el: '', en, tourist: true, old: false });
/** Of a passenger in a cab that smells of souvlaki. */
const smell = ({ line: [el, en], tourist, old, her }: ReturnType<typeof smells>[number]): Line => (tourist ? english(en) : { ...greek(el, her ? HER : undefined), old });
/** What passengers say in the game itself, in every city, that came after its recordings were made: what they say when they are put out, the pieces that directions are made of,
    what they say to a crash and when they have had enough of them, what they think of the driver's cigarette, the sign of the cross and a queue for an alcohol test, what they say to a driver who refuses, and the newer of the quick reactions. Those without a pass hear nothing else: a live voice would cost money. */
export const LATER: Line[] = [
  ...ABROAD.map(([, en]) => english(en)),
  ...([...PUTOUT, HALT, ...LIGHT, ...HEAVY, ...UNSEEN, ...LAST, STOP, ...ENOUGH, KEPT, ...PIECES, ...QUEUE, ...REACT.plain, ...REACT.laugh.slice(1), REACT.shame[2], ...[...SMOKE_LINES, ...CROSS_LINES].map((l) => [l.el, l.en, 'her' in l ? l.her : undefined])] as Saying[])
    .flatMap(([el, en, her]) => [...(her ? [greek(el, HIS), greek(her, HER)] : [greek(el)]), english(en)]),
  ...Object.values(SAY).flat().map((el) => greek(el, VOICES)), // the police, at an alcohol test
  ...LINES.flatMap(([el, en]) => [greek(el), english(en)]), // to a driver who will not go there
  ...[...REPAIRS, ...SALES].map(([el]) => greek(el)), // a passenger who owns a workshop, or sells a GPS, and is no tourist
  ...Object.values(SOLD).flat().map((el) => ({ ...greek(el, SELLERS), ...(el === SOLD.magnet[0] && { aloud: el.replace(/[«»]/g, '') }) })), // the street seller. The magnet: its first recording did not say «Μαγνητάκι» clearly
  ...Object.values(WASHED).flat().map((el) => greek(el, WASHERS)), // he who washes windscreens at a red light
  ...ADMIRED.flatMap((l) => [{ ...greek(l.el), old: 'old' in l }, english(l.en)]), // one who looks round in a cab that the driver has dressed up
  ...TREATS.flatMap(([el, en]) => [greek(el), english(en)]), // a passenger who sees chestnuts
  ...Object.values(ROASTED).flat().map((el) => greek(el, [SHOUTS.chestnut[1]])), // and the one who sells them, in the voice that calls out
  ...SMELLS.map(smell),
  ...Object.values(GRILLED).flat().map((el) => greek(el, ['stavros'])), // and the one who sells it: always the same man
  ...Object.values(BREWED).flat().map((el) => greek(el, ['anna'])), // and she who comes out of a café with a freddo
  ...MOUTZA_LINES.map((l) => ({ ...greek(l.el), old: 'old' in l })), ...MOUTZA_ABROAD.map(({ en }) => english(en)), // a passenger whose driver gives somebody the open palm
];

const PAPER = new Set(Object.values(REMARKS).flat()); // written on receipts, never said
/** What is said in one city only: where people there want to go, and what else is its own or said in other words there (src/cities/<id>/talk.js). Some of it came with the game. What they bring up is in the database. */
export function own(id: Id): Line[] {
  const { roads, talk } = CITIES[id], hers: Record<string, string> = { ...HERS, ...talk.hers }, said = (o?: object) => Object.values(o || {}).flat(); // of what somebody says by occasion
  const talks = (list: { old?: boolean; say: string[][]; ask?: unknown[][] }[]) => list.flatMap((t) => [...t.say, ...(t.ask || []).flatMap((a) => a[1] as string[][])].map((line) => ({ line, old: !!t.old })));
  const known = 'places' in talk ? (talk.places as string[][]) : [], near = known.length ? [...known.map(([to, en]) => [to.split(',')[0], en]), ...(roads.extra as unknown as string[][])] : []; // of Athens' places the game came with all this
  const other = Object.entries({ ...('swap' in talk && talk.swap), ...('dialect' in talk && talk.dialect) }).filter(([was]) => !PAPER.has(was));
  return [
    ...([...roads.doors, ...roads.places, ...roads.southern] as string[][]).flatMap(([to, en]) => [...asks(to).slice(0, 2).map((el) => greek(el)), english(asksEn(en))]),
    ...known.flatMap(([to, en]) => [...asks(to).map((el) => greek(el)), english(asksEn(en))]),
    ...[...near.flatMap(([to, en]) => beside(to, en)), ...(known.length ? (roads.towards as string[][]) : [])].flatMap(([el, en]) => [greek(el + '.'), english(en + '.')]),
    ...talks(talk.talks).map(({ line: [el], old }) => ({ ...greek(el, el in hers ? HIS : undefined), old })), ...talks(talk.tourist).map(({ line: [, en] }) => english(en)), ...Object.values(hers).map((el) => greek(el, HER)),
    ...smells(talk.snack.remarks).map(smell), ...said(talk.snack.say).map((el) => greek(el, ['stavros'])),
    ...('admired' in talk ? (said(talk.admired) as { el: string; en: string; old?: boolean }[]) : []).flatMap((l) => [{ ...greek(l.el), old: !!l.old }, english(l.en)]),
    ...('wares' in talk ? said(talk.wares) : []).map((el) => greek(el, SELLERS)), ...('police' in talk ? said(talk.police) : []).map((el) => greek(el, VOICES)),
    ...other.map(([, now]) => (/[α-ω]/i.test(now) ? greek(now) : english(now))),
  ];
}

/** What passengers may bring up now: today's news first, then the questions that are switched on, those for every city and those for these. */
async function on(cities: Id[]) {
  const list = await (await db()).select().from(prompts).where(and(eq(prompts.status, 'on'), ne(prompts.source, 'news'), or(isNull(prompts.city), inArray(prompts.city, cities))));
  return [...(await latest()).filter((p) => p.status === 'on'), ...list];
}
/** The same for the game in one city, the way src/game/tales.js writes them. say: the recordings that the game did not come with. */
export async function playing(city: Id = FIRST) {
  const list = await on([city]), more = [...LATER, ...own(city)], all = await recordings([...list, ...more]), said = all.slice(0, list.length);
  const as = (f: (p: (typeof list)[number]) => boolean) => list.flatMap((p, i) => (!f(p) ? [] : [{
    id: p.id, el: p.el, en: p.en, ...(p.startEl && { go: [p.startEl, p.startEn] }), ...(p.moment !== 'any' && { when: p.moment }), ...(p.old && { old: true }), ...(Object.keys(said[i]).length && { say: said[i] }),
  }]));
  const later = more.flatMap((l, i) => (Object.keys(all[list.length + i]).length ? [{ text: l.el || l.en, say: all[list.length + i] }] : []));
  return { said: later, greek: as((p) => !p.tourist && p.source !== 'news'), tourist: as((p) => p.tourist && p.source !== 'news'), news: as((p) => p.source === 'news') };
}
/** The cities whose words are heard. Each letter costs money, in every voice, so nothing is recorded of one that is still being drawn, nor of one whose words may still change (`draft` in its talk.js). */
export const aloud = () => built().filter((id) => !('draft' in CITIES[id].talk && CITIES[id].talk.draft));
/** Has everything recorded that may be said now and has no recording yet. The news come first, the streets last. */
export const voiced = (how?: Parameters<typeof record>[1], later = [...LATER, ...aloud().flatMap(own), ...STREETS]) => record(async () => [...(await on(aloud())), ...later], how);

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
