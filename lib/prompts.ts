import { and, eq, inArray, isNull, ne, or } from 'drizzle-orm';
import { prompts } from '../db/schema';
import { CIGAR_LINES, CROSS_LINES, MOUTZA_ABROAD, MOUTZA_LINES, SMOKE_LINES } from '../src/cab/lines.js';
import { LINES as ADMIRED } from '../src/game/admire.js';
import { ENOUGH, KEPT, LAST, STOP } from '../src/game/bumps.js';
import { HER, HIS } from '../src/game/cast.js';
import { SAID, SAID_BY } from '../src/game/cries.js';
import { CITIES } from '../src/cities/all.js';
import { asks, asksEn, beside } from '../src/game/asks.js';
import { QUEUE, SAY, VOICES } from '../src/game/breath.js';
import { HERS, TOURIST } from '../src/game/chat.js';
import { COUNTS, LINES as HOSTING } from '../src/game/host.js';
import { MORE } from '../src/game/more.js';
import { ALL, lines as guests } from '../src/game/guests.js';
import { NAMES as TWO, lines as both, voiceOf } from '../src/game/pairs.js';
import { LINES as CAKE } from '../src/game/pita.js';
import { LINES as CARDS } from '../src/game/pos.js';
import { LINES as TREATS, SAY as ROASTED } from '../src/game/chestnuts.js';
import { SAY as ROLLED } from '../src/game/cigars.js';
import { LINES as SUGARY, SAY as BAKED } from '../src/game/bougatsa.js';
import { SAY as BREWED } from '../src/game/coffee.js';
import { RIDER as TANKED, SAY as PUMPED } from '../src/game/petrol.js';
import { LINES as SALES } from '../src/game/dealer.js';
import { HALT, PUTOUT } from '../src/game/out.js';
import { LINES } from '../src/game/refuse.js';
import { SAY as SOLD, VOICES as SELLERS } from '../src/game/seller.js';
import { LINES as SMELLS, SAY as GRILLED, lines as smells } from '../src/game/souvlaki.js';
import { SAID_BY as SHOUTED, SAID_IN_ENGLISH as SHOUTED_EN } from '../src/game/shouts.js';
import { SAY as WASHED, VOICES as WASHERS } from '../src/game/washer.js';
import { SAY as DOUBLE, VOICES as DRIVERS } from '../src/game/minute.js';
import { SAY as HOIST, VOICES as MOVERS } from '../src/game/lift.js';
import { SAY as GUIDED } from '../src/game/guide.js';
import { LINES as REPAIRS } from '../src/game/workshop.js';
import { ABROAD, ASK, CHEERS, HMM, NODS, OPENERS_EN, REACT, WELL } from '../src/game/tales.js';
import { BYES, HELLOS } from '../src/game/wishes.js';
import { REMARKS } from '../src/game/remarks.js';
import { PIECES } from '../src/game/way.js';
import { SHOUTS } from '../src/street/lines.js';
import { FIRST } from '../src/cities/signs.js';
import { type Id, maps } from './city';
import { db } from './db';
import { key } from './keys';
import { latest, refresh, wanted } from './news';
import { type Line, ENGLISH, came, record, recordings } from './spoken';
import { STREETS } from './streets';

type Saying = [el: string, en: string, her?: string];
const greek = (el: string, by?: string[]) => ({ el, en: '', tourist: false, old: false, by }), english = (en: string) => ({ el: '', en, tourist: true, old: false });
/** Of a passenger in a cab that smells of souvlaki, or has the sugar of a bougatsa all over it. */
const smell = ({ line: [el, en], tourist, old, her }: ReturnType<typeof smells>[number]): Line => (tourist ? english(en) : { ...greek(el, her ? HER : undefined), old });
type Talk = { id: string; old?: boolean; say: string[][]; ask?: unknown[][] };
/** Every line of small talk that a passenger says, and none of the driver's. */
const talks = (list: Talk[]) => list.flatMap((t) => [...t.say, ...(t.ask || []).flatMap((a) => a[1] as string[][])].map((line) => ({ line, old: !!t.old })));
/** The same as the server records it. ’95 would be read as an apostrophe and a number. */
const chat = (of: { talks: unknown; tourist: unknown }): Line[] => [
  ...talks(of.talks as Talk[]).map(({ line: [el], old }) => ({ ...greek(el), old, ...(el.includes('’95') && { aloud: el.replace('’95', 'ενενήντα πέντε') }) })), ...talks(of.tourist as Talk[]).map(({ line: [, en] }) => english(en)),
];
/** The quick reactions, questions, small sounds and words about the way that came after the recordings of the game, each once. */
const QUICK = [...new Map([REACT, ASK, CHEERS, { NODS, HMM, WELL }].flatMap((o) => Object.values(o).flat()).map((l) => [l[0], l])).values()].filter(([el]) => !came(el));
/** What passengers say in the game itself, in every city, that came after its recordings were made: what they say when they are put out, the pieces that directions are made of,
    what they say to a crash and when they have had enough of them, what they think of the driver's cigarette or cigar, the sign of the cross and a queue for an alcohol test, what they say to a driver who refuses, and the newer of the quick reactions. Those without a pass hear nothing else: a live voice would cost money. */
export const LATER: Line[] = [
  ...ABROAD.map(([, en]) => english(en)),
  ...([...PUTOUT, HALT, ...SAID, ...LAST, STOP, ...ENOUGH, KEPT, ...PIECES, ...QUEUE, ...QUICK, ...HELLOS, ...Object.values(BYES).flat(), ...[...SMOKE_LINES, ...CIGAR_LINES, ...CROSS_LINES].map((l) => [l.el, l.en, 'her' in l ? l.her : undefined])] as Saying[])
    .flatMap(([el, en, her]) => [...(her ? [greek(el, HIS), greek(her, HER)] : [greek(el)]), english(en)]),
  ...SAID_BY.map(([el, by]) => greek(el as string, by as string[])), // to a crash, from the old or the young
  ...SHOUTED.map(([el, by]) => greek(el as string, by as string[])), ...SHOUTED_EN.map(english), // whoever has to jump out of the cab's way
  ...Object.values(SAY).flat().map((el) => ({ ...greek(el, VOICES), ...(el.includes('TAXISnet') && { aloud: el.replace('TAXISnet', 'Τάξισνετ') }) })), // the police, at an alcohol test
  ...LINES.flatMap(([el, en]) => [greek(el), english(en)]), // to a driver who will not go there
  ...[...Object.values(HOSTING), ...COUNTS.map((l) => l.slice(1) as string[])].map(([el]) => greek(el)), // the first passenger of somebody new, who is no tourist either
  ...[...REPAIRS, ...SALES].map(([el]) => greek(el)), // a passenger who owns a workshop, or sells a GPS, and is no tourist
  ...Object.values(SOLD).flat().map((el) => ({ ...greek(el, SELLERS), ...(el === SOLD.magnet[0] && { aloud: el.replace(/[«»]/g, '') }) })), // the street seller. The magnet: its first recording did not say «Μαγνητάκι» clearly
  ...Object.values(WASHED).flat().map((el) => greek(el, WASHERS)), // he who washes windscreens at a red light
  ...ADMIRED.flatMap((l) => [{ ...greek(l.el), old: 'old' in l }, english(l.en)]), // one who looks round in a cab that the driver has dressed up
  ...TREATS.flatMap(([el, en]) => [greek(el), english(en)]), // a passenger who sees chestnuts
  ...CAKE.flatMap(([el, en]) => [greek(el), english(en)]), // a passenger with a vasilopita
  ...CARDS.flatMap(([el, en]) => [greek(el), english(en)]), // a passenger who wants to pay by card
  ...Object.values(ROASTED).flat().map((el) => greek(el, [SHOUTS.chestnut[1]])), // and the one who sells them, in the voice that calls out
  ...[...SMELLS, ...SUGARY].map(smell),
  ...Object.values(GRILLED).flat().map((el) => greek(el, ['stavros'])), // and the one who sells it: always the same man
  ...Object.values(BAKED).flat().map((el) => greek(el, ['miltiadis'])), // and the one who comes out with a bougatsa
  ...Object.values(BREWED).flat().map((el) => greek(el, ['anna'])), // and she who comes out of a café with a freddo
  ...Object.values(PUMPED).flat().map((el) => greek(el, HIS)), // whoever works at a petrol station, or comes with a can: with the voice that the passenger does not have
  ...Object.values(TANKED).flat().flatMap(([el, en]) => [greek(el), english(en)]), // and what the passenger says to that
  ...Object.values(ROLLED).flat().map((el) => greek(el, ['miltiadis'])), // and whoever sits in a kiosk and has cigars
  ...MOUTZA_LINES.map((l) => ({ ...greek(l.el), old: 'old' in l })), ...MOUTZA_ABROAD.map(({ en }) => english(en)), // a passenger whose driver gives somebody the open palm
  ...chat(MORE), // the newer small talk
];

const PAPER = new Set(Object.values(REMARKS).flat()); // written on receipts, never said
/** What is said in one city only: where people there want to go, and what else is its own or said in other words there (src/cities/<id>/talk.js). Some of it came with the game. What they bring up is in the database. */
export function own(id: Id): Line[] {
  const { roads, talk } = CITIES[id], hers: Record<string, string> = { ...HERS, ...talk.hers }, said = (o?: object) => Object.values(o || {}).flat(); // of what somebody says by occasion
  const known = 'places' in talk ? (talk.places as unknown as [to: string, en: string, street: string, once?: unknown][]) : [], near = known.length ? [...known.filter((p) => p[3] !== true).map(([to, en]) => [to.split(',')[0], en]), ...(roads.extra as unknown as string[][])] : []; // of Athens' places the game came with all this
  const other = Object.entries({ ...('swap' in talk && talk.swap), ...('dialect' in talk && talk.dialect) }).filter(([was]) => !PAPER.has(was));
  return [
    ...([...roads.doors, ...roads.places, ...roads.southern] as string[][]).flatMap(([to, en]) => [...asks(to).slice(0, 2).map((el) => greek(el)), english(asksEn(en))]),
    ...known.flatMap(([to, en, , once]) => [...(once === true ? [asks(to)[1]] : asks(to)).map((el) => greek(el)), english(asksEn(en))]),
    ...[...near.flatMap(([to, en]) => beside(to, en)), ...(known.length ? (roads.towards as string[][]) : [])].flatMap(([el, en]) => [greek(el + '.'), english(en + '.')]),
    ...talks(talk.talks).map(({ line: [el], old }) => ({ ...greek(el, el in hers ? HIS : undefined), old })), ...talks(talk.tourist).map(({ line: [, en] }) => english(en)), ...Object.values(hers).map((el) => greek(el, HER)),
    ...smells(talk.snack.remarks).map(smell), ...said(talk.snack.say).map((el) => greek(el, ['stavros'])),
    ...('admired' in talk ? (said(talk.admired) as { el: string; en: string; old?: boolean }[]) : []).flatMap((l) => [{ ...greek(l.el), old: !!l.old }, english(l.en)]),
    ...('finds' in talk ? (talk.finds as unknown as string[][]) : []).flatMap(([el, her]) => (her ? [greek(el), greek(her)] : [greek(el)])), // to a driver who is one of their own, abroad
    ...('english' in talk ? [greek('Taxi!')] : []), // there a Greek calls like everybody
    ...('wares' in talk ? said(talk.wares) : []).map((el) => greek(el, SELLERS)), ...('police' in talk ? said(talk.police) : []).map((el) => greek(el, VOICES)),
    ...other.map(([, now]) => (/[α-ω]/i.test(now) ? greek(now) : english(now))),
  ];
}

/** What came to a city after its recordings were made (`more` in its talk.js), so that the server records it: small talk, and what of src/game/more.js is said otherwise there. */
export const newer = (id: Id): Line[] => {
  const { more } = CITIES[id].talk, old = new Set(talks(MORE.talks as Talk[]).filter((t) => t.old).map((t) => t.line[0]));
  return [...chat(more), ...Object.entries<string>('dialect' in more ? more.dialect : {}).map(([was, now]) => ({ ...greek(now), old: old.has(was) }))];
};

/** What the further English voices say of a city where most people speak it (`english` in its talk.js): everything that the one of the tourists says there. Neither what tourists say of Greece, nor the places of Athens. */
export function further(id: Id): Line[] {
  const { talk } = CITIES[id];
  if (!('english' in talk)) return [];
  const by = [...new Set(Object.values<string>(talk.english.cast))].filter((who) => who !== 'sloane'), athens = CITIES[FIRST].talk, greece = new Set([...[...OPENERS_EN, ...athens.openersEn].map((o: { en: string }) => o.en), ...[...TOURIST, ...athens.tourist].flatMap((t) => talks([t as Talk])).map(({ line: [, en] }) => en), ...Object.keys(('swap' in talk && talk.swap) || {})]);
  const shared = ENGLISH.filter((en) => !greece.has(en) && !/^(To|Near|Right next to|A bit further on, if you know|towards) /.test(en)).map(english);
  return by.length ? [...own(id), ...newer(id), ...LATER, ...shared].filter((l) => l.tourist).map((l) => ({ ...l, by })) : [];
}

/** What the rare passengers say. The game brings all of it, so it is not among what `voiced` records with the players' credits. Without a city: in all whose words are final. */
export const rare = (city?: Id): Line[] => ALL.flatMap((id) => [...new Set((city ? [city] : aloud()).flatMap((c) => guests(id, c)))].map((el) => greek(el, [id])));
/** What two say who get in together (src/game/pairs.js). The game brings that as well. */
export const pairs = (): Line[] => TWO.flatMap((id) => both(id).map(([who, el]: [number, string]) => greek(el, [voiceOf(id, who)])));

/** What is said in the rare scenes of the street (src/game/seldom.js), in every city. The game brings the recordings, tools/said.ts scenes, so it is not among what `voiced` records either. */
export const SCENES: Line[] = [
  ...Object.values(DOUBLE).flat().map(([el]) => ({ ...greek(el, DRIVERS.flat()), aloud: '[shouting] ' + el })), // whoever has left a car in everybody's way, out of the door of a shop
  ...HOIST.map(([el]) => ({ ...greek(el, MOVERS), aloud: '[shouting] ' + el })), // whoever stands below when a sofa goes up to the fourth floor
  ...Object.values(GUIDED).flat().map(([en]) => ({ ...english(en), aloud: '[shouting] ' + en })), // a guide in the middle of the road, to those who follow her umbrella
];

/** What passengers may bring up now: today's news first, then the questions that are switched on, those for every city and those for these. */
async function on(cities: Id[]) {
  const list = await (await db()).select().from(prompts).where(and(eq(prompts.status, 'on'), ne(prompts.source, 'news'), or(isNull(prompts.city), inArray(prompts.city, cities))));
  return [...(await latest()).filter((p) => p.status === 'on'), ...list];
}
/** The same for the game in one city, the way src/game/tales.js writes them. say: the recordings that the game did not come with. */
export async function playing(city: Id = FIRST) {
  const list = await on([city]), more = [...LATER, ...own(city), ...newer(city), ...further(city), ...rare(city), ...pairs(), ...('scenes' in CITIES[city] ? [] : SCENES)], all = await recordings([...list, ...more]), said = all.slice(0, list.length);
  const as = (f: (p: (typeof list)[number]) => boolean) => list.flatMap((p, i) => (!f(p) ? [] : [{
    id: p.id, el: p.el, en: p.en, ...(p.startEl && { go: [p.startEl, p.startEn] }), ...(p.moment !== 'any' && { when: p.moment }), ...(p.old && { old: true }), ...(Object.keys(said[i]).length && { say: said[i] }),
  }]));
  const later = more.flatMap((l, i) => (Object.keys(all[list.length + i]).length ? [{ text: l.el || l.en, say: all[list.length + i] }] : []));
  return { said: later, greek: as((p) => !p.tourist && p.source !== 'news'), tourist: as((p) => p.tourist && p.source !== 'news'), news: as((p) => p.source === 'news') };
}
/** The cities whose words are heard. Each letter costs money, in every voice, so nothing is recorded of one that is still being drawn, nor of one whose words may still change (`draft` in its talk.js). */
export const aloud = () => maps().filter((id) => !('draft' in CITIES[id].talk && CITIES[id].talk.draft));
/** Has everything recorded that may be said now and has no recording yet. The news come first, the streets last. */
export const voiced = (how?: Parameters<typeof record>[1], later = [...LATER, ...aloud().flatMap(own), ...aloud().flatMap(newer), ...aloud().flatMap(further), ...STREETS]) => record(async () => [...(await on(aloud())), ...later], how);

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
