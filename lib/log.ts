// Notes on how the game goes for people, taken by src/game/record.js, and everything we keep in one file for whoever tunes it.
import { and, asc, eq, gt, gte, inArray, notExists, sql } from 'drizzle-orm';
import { z } from 'zod';
import { answers, logs, players, prompts, rides, sessions, usage, type Note } from '../db/schema';
import { db } from './db';
import { note } from './events';
import { count, crowded, today } from './guard';
import { why } from './why';

export const Log = z.object({ visit: z.uuid(), items: z.array(z.tuple([z.number(), z.string().max(20), z.unknown()])).min(1).max(600) });
const LONGEST = 24_000; // letters, for one report
const Insta = z.tuple([z.number(), z.literal('insta'), z.object({ at: z.enum(['load', 'drive', 'foot']), opened: z.literal(true).optional() })]);

/** Keeps a report. Never a reason for anything else to fail. */
export async function keep({ visit, items }: z.infer<typeof Log>, headers: Headers): Promise<void> {
  try {
    const text = JSON.stringify(items).replace(/\\u(0000|d[89a-f][0-9a-f]{2})/gi, ''); // letters that Postgres does not take
    if (text.length > LONGEST || (await crowded(headers, 'log', text.length))) return;
    const notes = JSON.parse(text) as Note[];
    await (await db()).insert(logs).values({ visit, items: notes });
    await note(visit, notes);
    const seen = items.map((i) => Insta.safeParse(i).data?.[2]).filter((i) => !!i);
    await count(Object.fromEntries(seen.map(({ at, opened }) => [`insta:${at}${opened ? ':opened' : ''}`, 1]))); // each once, however often it is in there
  } catch (e) {
    console.warn('[log]', why(e));
  }
}

/** The first line of the file, for whoever reads it without this code at hand. */
export const GUIDE = {
  file: 'One JSON object on every line. Times are UTC. Places are metres east (x) and south (z) of Syntagma in the game, never where a person is.',
  lines: {
    shift: 'One game, from the start button until the page was closed, with its rides (what was said, and the marks and money for it) and its notes.',
    visit: 'The page was opened but no shift was started: only notes.',
    questions: 'What passengers may bring up; `prompt` and `asks` point here.',
    counts: 'By day: pages opened, and what the conversations used. credits:voice: the credits that ElevenLabs had counted at the end of that day, since the last new ones came, for everything on that account. mail:sent: codes that went out by email to whoever had paid, mail:failed: that did not, for the reason in the log of the web, mail:none: Stripe had no address (lib/mail.ts). share:made: receipts that got an address to be sent; share:seen: receipts read on their own page; share:came: and went on to the game (until 24 Dec 2026 everybody did, there was no page); via:…: pages opened by a link of ours (VIA in lib/site.ts). from:… and began:…: pages opened and shifts begun by the site or the app they came from; none: typed in, or a link in a message. Of those under from:…, again:… had driven before on that device and reload:… loaded the same page once more, both since 24 Dec 2026, 22:45; the rest are there for the first time. twitch, kick and discord were under other until 24 Dec 2026.',
  },
  counts: 'open: the page was opened. insta: people who saw our Instagram, load: under the start button while the game loaded, drive: once after twenty minutes of driving; opened: and opened it from there, foot: from the foot of the menu.',
  ride: 'metres: the way as planned. transcript: d driver, p passenger. answers: each thing the driver said as the server heard it, with quick marks 0-10. absurd, real, taxi, funny: final marks. score: 0-3 from the marks. times: how many times the fare it paid. cut: euros lost by asking the way, by the arrow and, since 25 Dec 2026, by crashes.',
  notes: {
    form: '[seconds since the page was opened, what, more]',
    open: 'build, browser, system, app (opened inside another app), size of the window, site they came from, net: how the page came (h2, h3). calm: one of the half who see how far the loading is only once they have pressed the button, since 25 Dec 2026. via: by a link of ours, and where we had put it; sent: by a receipt from a friend',
    picture: 'level of detail and graphics card. few: the start waits only for the shaders of the first picture, as on Macs and iPhones, without Firefox, and until 25 Dec 2026 on half of the computers with Windows or Linux. soon: until then half of the iPhones had the shaders of the cab made while the map was on its way. held: drawn 30 times a second from the start, as half of them are. help: a phone whose cab lines up with the street when nobody holds the wheel and slows down when nobody gives gas, as half of them do. plain: an iPhone on which signs and balconies do not fade in and far streets are not lit, as on half of them', whole: 'what the first picture did without is there as well, so many ms later', ready: 'loaded, there is a street to drive on. ms for each part of it: pictures and materials, cabin, map, city, street, then on the graphics card compile, textures, first, handover, light, and pieces. mbps: what the line gave at first. silent: so many times a connection fell silent for 8 s, and the files were asked for over another one', press: 'pressed start in the menu. early: before it had loaded', queue: 'no free licence, waits', offer: 'got a licence. new: for the first time. Only whoever has queued or comes with a pass has a page to read then; until the end of December 2026 everybody new had, and another one about the wireless', start: 'pressed start', mic: 'ok, or why the browser refused it; waits: asked for in the middle of a shift, and after 1.5 s there was still no permission, or no module that listens; without: drives without talking; silent: it gave no sound, and the card about it was shown; other: chose another one',
    trail: 'every 5 seconds: [seconds, x, z, km/h]', turned: 'the phone was turned. up: it is upright now', speed: 'half a minute: ms for a picture, how many took over 50 ms, and how finely it was drawn: 1 is what the level says. page: how many of those ms our own code took, how many of these went into telling the graphics card what to draw, how many drawing calls that were, and how many thousand triangles, shadows and mirror included. Far fewer ms than ms: it waits for the card. every: only one of so many that the screen could show is drawn. Phones are held to about 30 a second once they slow down', thin: 'it was too slow for ten seconds or more, so from here on there is less in the picture: about what the level `to` has', used: 'keys and buttons, counted. wheel: a thumb came down on the wheel, wheel end: on an end of it, which turns at once', hit: 'ran into something. force: how fast the cab came at it, in m/s, was and kmh: how fast it drove before and after, at: where on the cab in degrees, 0 is the nose and 90 the right side, foot: on the gas or the brake, wheel: how far it was turned, 1 is all the way to the right, alone: by the cab itself, see help in picture, them: for whoever moves, their km/h and which way they were heading, 0 is the same as the cab and 180 towards it',
    board: 'passenger got in. alone: seconds without one before that', arrow: 'asked for the arrow, free on the first ride. given: it came by itself, after a wrong turn on the first ride', way: 'asked the way by voice', missed: 'missed a turn the passenger had given', astray: 'passenger complained of the way. early: on the first ride, after 200 m instead of 700, with the turn to take and no stars lost',
    nobody: 'stood still without a passenger, somebody waving at so many metres', 'drove off': 'left while somebody was coming over', step: 'until 24 Dec 2026: a step of the first shift was done, or shown for the first time',
    killed: 'the time before, the phone closed this page while it was looked at, most likely for want of memory. after: seconds that it had been open, as far as we know, ago: seconds until it was opened again, rides: of that shift, until 24 Dec 2026 missing while it was loading. Since 25 Dec 2026 also how that page was at the end, at most 5 seconds before it: build and level: its own, not those of this one; stage: only if it was still loading, and this part of it; last: the last note before that; geometries, textures and shaders: how many the graphics card held; squares: pieces of the city that were there, cars and others: other cars, and colleagues within 650 m; x and z: where it stood. If that was a moment ago, a phone has begun with a level less',
    again: 'went on with the last shift; ride: with the same passenger',
    asks: 'passenger brought up a question', silence: 'and got no answer', says: 'the same without conversations: nobody can answer', said: 'let go of the talk key. held: seconds, letters: understood, 0 is nothing; heard: ms until the words were clear; loudest: 0.02 means the microphone gave no sound; round: something keeps this browser from ElevenLabs, so it went by our server, since 25 Dec 2026. Before, those players were never understood, with a fault in talk ear',
    answer: 'ms until a recorded reaction, the first word, the live voice, the end. begun: until Claude began; from there to the first word it thinks. short: the recorded reaction was all of it. cut: the driver spoke over it. unheard: why its voice was not: mute (switched off with K), cut (by something else), or what the browser had done to the sound', enough: 'passengers stopped answering. you: this player has used up what they had, off: the pass is over, dry: our account is empty, own: that of their own keys is',
    out: 'the driver told the passenger to get out. near: close enough to the destination to be paid', 'put out': 'and they did, far from it, without paying: the ride as it ended',
    refuse: 'the driver would not take a passenger who had just said where to go. by: key, button or voice, no: the first or second time in this ride, extra: euros that the passenger then promised; without it they got out', refused: 'and they did: the ride as it ended', deal: 'the driver took them after all, for so many euros more',
    paid: 'the ride as it ended. stuck: seconds at lights and in queues, left: metres to go, unmarked: no verdict came, bumps: euros lost by crashes, hurt: the part of tip and story that they cost, 1 is all of it, both since 25 Dec 2026', 'last warning': 'the passenger said that at the next crash they get out. hits and hurt: until then', 'had enough': 'and they did, without paying: the ride as it ended', tip: 'a hint was shown', pass: 'a driver without a pass read what conversation costs. at: receipt, in small print on the first one of a shift; question: beside what the passenger had just brought up; key: they had pressed the talk key, with a passenger in the cab; button: the same on a phone, where since 25 Dec 2026 «Μιλήστε με πάσο» stands for as long as there is a passenger. Each press is «talk without a pass» under `used`', shop: 'and opened the page about it, in the middle of the shift. at: cab, where the button to talk would be, or receipt. shut: and closed it again after so many secs, by back or by staying on the gas (since 25 Dec 2026; before, one tap on a key to drive closed it, and many opened it again and again)', till: 'paying without leaving the game. open: the page for it; ready: the frame with Stripe\'s form has loaded or got the height of what is in it, after so many secs (until 24 Dec 2026, 23:00: only that it had its place, which says nothing), px: how high it was then, and at the end; slow: not yet after 12; closed: they went back without paying; paid, and pass: ok once they have it; away: they went on to Stripe\'s own page, as everybody did before, with why «no page»: ours could not be fetched, mostly because the game had changed twice since they opened it; blocked, failed: why the form could not come up', blocked: 'stepped on the gas against something and stayed there. told: we said how to back out, by: what held them: wall, tree, parked, car, tram, and nothing on a slope', freed: 'was stuck there for so long that we put the cab back on the road. free: false if no road near by was empty', late: 'a recording took so many ms to arrive; unheard: the talk had moved on by then', unspoken: 'a line of so many letters was only shown, there is no recording of it', radio: 'station', send: 'opened a receipt to send it (until 24 Dec 2026 the button did not say that it is for a friend), or, with clip, the film of the ride; slip: its picture was there after so many ms, shut: they had closed it by then; sent: how it went on: share (the phone\'s own list), story, link, facebook, x, clip (the film, in the phone\'s own list), clip saved, clip tiktok and clip instagram (computers: saved, and the page opened where it is uploaded)', clip: 'the film of a ride was made on their device (src/clip). ms: for the pictures, sound: ms for the sound and the file, secs and pictures: how long it is, mb: how big. Since 25 Dec 2026 the card is tried first and gets a smaller film, or a coarser street in it (fine), if it is slow. each: ms that it took for a picture in the end, waited: ms in all for the encoder. With why it did not work, and at says what it was busy with. No clip after a send with clip: they closed it before it was done', 'own voice': 'switched their own voice in the film on or off', fault: 'something broke. where stuck: nothing had loaded for 45 seconds, and at what it stood', lost: 'the graphics card took everything back, mostly on phones: what the start was waiting for, ready: seconds since the game could be played or false, and how many pictures and shapes the card held',
    advert: 'one on the car radio. whole: from its first word on; share: how much of it nobody talked over',
    air: 'spoke on the wireless. secs: of sound. It leaves in pieces of 100 ms; page: the longest pause between two in ms when they left, city: and when they reached the city. Far more than page: it was the line. lost: seconds that the microphone swallowed. No city: the line was cut', rough: 'heard a colleague on the wireless with holes in between. licence: whom; silent: seconds of holes; late: ms that a piece came too late', // «air heard» under `used`: with or without holes
    insta: 'our Instagram. at: where it stood, as under `counts`; opened: they opened it',
    update: 'heard of something new in the game (list_updates has it by its id), in a line over the street. late: this page was open before that, and the line asked to load it again; opened: they pressed it, which opens the page about it, or loads this one again',
    streets: 'somebody paid, and on so many streets the driver has been, on all shifts together',
    kalanta: 'children asked at the window whether to sing. yes: let them; coin: euros it cost, late: gave no answer, left: drove off in the middle, or without yes while they asked',
    check: 'an alcohol test. secs: how long they waited for it, again: they had just been at another one and were waved through, left: drove off in the middle, ran: did not stop at all',
    closed: 'came by a street that a market or a march had closed. in: and drove into it', omen: 'saw something odd in the street that proves a story. theme: of the story, level: 0 to 2, how plain it was; alone: nobody had told one', fireworks: 'drove while those of the new year went up',
    away: 'the page was hidden, and in the middle of what. stage: it was still loading, and this part of it', back: 'and looked at again', gone: 'closed. alone: seconds without a passenger',
  },
};
const PAGE = 40;
const short = (id: string) => id.slice(0, 8); // enough to tell people apart

const since = (days: number) => (days ? sql`((${today} - ${days - 1}::int)::timestamp at time zone 'Europe/Athens')` : sql`'-infinity'::timestamptz`);
/** Everything of the last days, today included, line by line. 0 for all there is. */
export async function* everything(days: number): AsyncGenerator<string> {
  const line = (kind: string, o: object) => JSON.stringify({ kind, ...o }) + '\n';
  yield line('about', { made: new Date(), days: days || 'all', ...GUIDE });
  yield line('questions', { list: await (await db()).select({ id: prompts.id, el: prompts.el, en: prompts.en, moment: prompts.moment, tourist: prompts.tourist, status: prompts.status, source: prompts.source }).from(prompts) });
  yield line('counts', { list: await counts(days) });
  for await (const s of shifts(days)) yield line('shift', s);
  for await (const [, v] of visits(days)) yield line('visit', v);
}
/** What was counted, by day, without what is counted for one person. */
export const counts = async (days: number) => (await db()).select().from(usage).where(and(sql`${usage.key} !~ '^(player|ip|login|paid|refund):'`, days ? sql`${usage.day} > ${today} - ${days}::int` : undefined)).orderBy(asc(usage.day));
/** The oldest first. after: the id of one, to go on from there. minutes: only those that started since then. */
export async function* shifts(days: number, after?: string, minutes?: number) {
  const d = await db(), at = sql<string>`${sessions.startedAt}::text`; // a Date would lose the microseconds and with them the place
  for (let last = after ? (await d.select({ at, id: sessions.id }).from(sessions).where(eq(sessions.id, after)))[0] : undefined; ; ) {
    const page = await d.select({ s: sessions, country: players.country, at }).from(sessions).innerJoin(players, eq(players.id, sessions.playerId))
      .where(and(gte(sessions.startedAt, minutes ? sql`now() - ${minutes} * interval '1 minute'` : since(days)), last && sql`(${sessions.startedAt}, ${sessions.id}) > (${last.at}::timestamptz, ${last.id}::uuid)`)).orderBy(asc(sessions.startedAt), asc(sessions.id)).limit(PAGE);
    if (!page.length) break;
    const ids = page.map(({ s }) => s.id), seen = page.flatMap(({ s }) => s.visit || []);
    const [trips, told, notes] = await Promise.all([
      d.select().from(rides).where(inArray(rides.sessionId, ids)).orderBy(asc(rides.startedAt)),
      d.select({ a: answers }).from(answers).innerJoin(rides, eq(rides.id, answers.rideId)).where(inArray(rides.sessionId, ids)).orderBy(asc(answers.createdAt)),
      seen.length ? d.select().from(logs).where(inArray(logs.visit, seen)).orderBy(asc(logs.createdAt)) : [],
    ]);
    for (const { s: { playerId, visit, ...s }, country } of page)
      yield {
        ...s, player: short(playerId), country,
        rides: trips.filter((r) => r.sessionId === s.id).map(({ playerId: _, sessionId: __, ...r }) => ({ ...r, answers: told.filter(({ a }) => a.rideId === r.id).map(({ a: { id: _, rideId: __, playerId: ___, ...a } }) => a) })),
        notes: notes.filter((l) => l.visit === visit).flatMap((l) => l.items),
      };
    last = { at: page.at(-1)!.at, id: page.at(-1)!.s.id };
  }
}
/** Pages that were opened and no shift was started, by a number each has, which says where to go on. */
export async function* visits(days: number, after?: string): AsyncGenerator<[visit: string, { at: Date; notes: Note[] }]> {
  const d = await db(), alone = notExists(d.select({ one: sql`1` }).from(sessions).where(eq(sessions.visit, logs.visit)));
  for (let last = after; ; ) {
    const page = await d.selectDistinct({ visit: logs.visit }).from(logs).where(and(gte(logs.createdAt, since(days)), alone, last ? gt(logs.visit, last) : undefined)).orderBy(asc(logs.visit)).limit(PAGE * 5);
    if (!page.length) break;
    const notes = await d.select().from(logs).where(inArray(logs.visit, page.map((v) => v.visit))).orderBy(asc(logs.createdAt));
    for (const { visit } of page) {
      const mine = notes.filter((l) => l.visit === visit);
      yield [visit, { at: mine[0].createdAt, notes: mine.flatMap((l) => l.items) }];
    }
    last = page.at(-1)!.visit;
  }
}
