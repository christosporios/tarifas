// The part of the conversation that needs keys. The browser only ever sees /talk/*.
import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { z } from 'zod';
import { maybeDb, rows } from '@/lib/db';
import { HOSTED, PLAYER, closed, cookie, count, crowded, dry, heard as answered, limited, ours, ranDry, seal, signed } from '@/lib/guard';
import { bind, first, friendly, greeting, waiting } from '@/lib/friends';
import { key, secret } from '@/lib/keys';
import { mails } from '@/lib/letters';
import { about } from '@/lib/news';
import { Keys, drop, own, put, wrong } from '@/lib/own';
import { link, shown } from '@/lib/codes';
import { type Id, cityOf } from '@/lib/city';
import { untold } from '@/lib/gift';
import { shop } from '@/lib/prices';
import { begin, held } from '@/lib/hours';
import { priced, wanted } from '@/lib/passes';
import { place as roomFor } from '@/lib/rooms';
import { place, seat, sells, sold, soon, testing, wallet } from '@/lib/pay';
import { Turn, city, heard, judged, line, replied, said } from '@/lib/play';
import { hostOf, pass } from '@/lib/straight';
import { SITE } from '@/lib/site';
import { current, settled } from '@/lib/settings';
import { credit } from '@/lib/spent';
import { brought, carries } from '@/lib/story';
import { TRIES, trying } from '@/lib/trying';
import { free } from '@/lib/tutorial';
import { keep, named, take } from '@/lib/takes';
import { CITIES } from '@/src/cities/all.js';
import { isCity, twins } from '@/src/cities/signs.js';
import { decode } from '@/src/game/adpcm.js';
import { PAIRS } from '@/src/game/pairs.js';
import * as FINE from '@/src/game/fine.js';
import { scribe } from '@/src/game/scribe.js';
import { answer, late } from '@/lib/talk/answer';
import { ROLES, host } from '@/lib/talk/roles';
import { DRY, services, type Quick } from '@/lib/talk/services';
import { TWO, both, voicesOf } from '@/lib/talk/two';
import { told } from '@/lib/late';
import { why } from '@/lib/why';
import { LATE, pairs, writer } from '@/lib/writer';
import { patient } from '../line';
import { spent } from '../spent';

export const maxDuration = 60;

const used = new Map<string, number>(); // since the last time it was written down
const spend = (what: string, n: number) => void used.set(what, (used.get(what) || 0) + n);
const HOUSE = services(key, spend, undefined, undefined, credit);
const write = () => {
  const e = Object.fromEntries([...used].map(([k, n]) => ['used:' + k, n]));
  used.clear();
  return count(e);
};
const json = (v: object, status = 200) => Response.json(v, { status, headers: { 'cache-control': 'no-store' } });
const OFF = { hear: false, speak: false, quick: false, think: false };

const Ear = z.object({});
const Speak = z.object({ who: Turn.shape.who, english: z.boolean().default(false), text: z.string().min(1).max(500) });
const Judge = z.object({ city, ride: z.uuid(), talk: z.array(line).max(40), person: Turn.shape.person.optional(), to: z.string().max(80).optional() });

/** Whether the driver has said something here, and not only the passenger to themselves. */
const speaks = (t: Turn) => !t.host && t.rhythm !== 'alone' && t.talk.at(-1)?.who === 'd';

const ASK = { turn: Turn, ear: Ear, speak: Speak, judge: Judge };

/** Lines of JSON, one at a time, while they are being made. `work` goes on being waited for if the driver hangs up. */
function lines(req: Request, work: (out: (m: object) => void, gone: AbortSignal) => Promise<unknown>) {
  const gone = new AbortController(), enc = new TextEncoder();
  req.signal.addEventListener('abort', () => gone.abort());
  let done = () => {};
  after(new Promise<void>((ok) => (done = ok)));
  return new Response(new ReadableStream({
    async start(c) {
      const out = (m: object) => void (gone.signal.aborted || c.enqueue(enc.encode(JSON.stringify(m) + '\n')));
      try {
        await work(out, gone.signal);
      } catch (e) {
        console.warn('[talk]', why(e));
      }
      await write().catch(() => {});
      try { c.close(); } catch {}
      done();
    },
    cancel: () => gone.abort(),
  }), { headers: { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } });
}

/** How many whole hours somebody has driven, on all their shifts together. */
const driven = async (player: string) => (await rows<{ hours: number }>(sql`select floor(sum(seconds) / 3600.0)::int as hours from sessions where player_id = ${player}`))[0].hours;

export async function GET(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  if ((await params).what !== 'status') return json({ error: 'no such thing' }, 404);
  try {
    if (!secret() || !(await maybeDb())) return json(OFF);
    const jar = await cookies(), only = trying(req.headers), S = only === undefined ? own(jar) : null, player = only === undefined ? signed(jar.get(PLAYER)?.value, 'player') : null, paid = await held(player); // whoever only tries the first ride is nobody, whatever their cookie says
    const code = friendly(new URL(req.url).searchParams.get('f') || ''), friends = await Promise.all([greeting(player, code, req.headers), player ? waiting(player) : false]).then(([sent, pass]) => ({ ...(sent && { sent }), ...(pass && { pass }) }), (e) => (console.warn('[talk] friends:', (e as Error).message), {}));
    const { fine, radio, friends: brings } = await settled(), { plain, less, dear } = priced((await shop()).now), air = { ...(radio && { air: radio }), apart: true, ...(brings === 'on' && { brings: true }), ...(Object.keys(friends).length && { friends }) }; // no radio: not a word about it. brings: whether they can bring friends for a pass, and friends: what there is to say about that (lib/friends.ts). apart: only pages that were opened on 24 December 2026 or before still read it
    const pass = paid && { until: paid.until, free: paid.free, ...(paid.rider && { rider: true }), ...(paid.waits && { waits: true }), ...(paid.talk !== undefined && { talk: paid.talk }), ...(paid.fine && { fine: paid.fine, name: FINE.NAME }), ...(paid.code && { code: shown(paid.code), link: link(paid.code), ...(!paid.free && mails() && { mail: true }) }) }; // mail: they can have it sent to another address
    const gift = !!paid && !!player && (await untold(player).catch((e) => (console.warn('[talk] gift:', (e as Error).message), false))); // an admin has put it into their cab, and they do not know yet
    const talks = answered(paid), wait = !talks && player ? await soon(player) : null; // until they get the month for less
    const drove = player && wait === 0 ? await driven(player) : 0; // and why they do, in hours
    /** What is for sale. Whoever has a plain pass can still have the finer one, and whoever only gets past the queue all of them; while an admin has it closed there is not a word about it. spent: they have said all that their pass is good for, which may be weeks before it is over. */
    const till = (open: boolean, spent = false) => open && sells() ? {
      ...((!talks || spent) && { passes: wait === 0 ? less : plain, cents: wanted({})?.cents, ...(wait && { soon: wait }), ...(drove && { drove }) }), // cents: for pages that were opened before one could choose. soon: in so many seconds of driving there is something else here
      ...(fine && !paid?.fine && { fine: { cents: dear.cents, hours: dear.hours, name: FINE.NAME, more: FINE.WITH, brief: FINE.BRIEF, adds: FINE.ADDS } }),
      ...(!talks && wallet() && { apple: true }),
    } : {};
    if (S) return json({ ...S.can(), ...air, own: true, paid: pass, ...(gift && { gift }), ...till(true) });
    const why = await closed(paid), can = HOUSE.can();
    // nobody pays for passengers who do not answer, unless it is not real money
    const sale = till((can.think && why !== 'dry') || testing(), why === 'you');
    const some = why === 'off' && can.think && can.hear ? only === undefined ? await free(player) : only && { left: HOSTED.turn[0] } : null; // without a pass, but new
    const full = 'passes' in sale && !!player && (await sold(player).catch(() => false)); // as many have one as an admin allows: nobody new gets one just now
    return json({ ...(why ? OFF : can), ...air, paid: pass && { ...pass, ...(paid && why === 'you' && { spent: spent(paid) }) }, ...(gift && { gift }), ...sale, ...(full && { full }), ...(some?.left && { taste: { left: some.left, hear: true, think: true, quick: can.quick } }) }); // whoever cannot talk drives all the same
  } catch (e) {
    console.warn('[talk] database:', why(e));
    return json(OFF, 503); // no answer: a page in the middle of a shift keeps what it has
  }
}

/** A player brings keys of their own. */
async function bring(req: Request, jar: Awaited<ReturnType<typeof cookies>>) {
  try {
    if (!secret() || !(await maybeDb())) return json({ error: 'closed' }, 503);
    if (await crowded(req.headers, 'keys')) return json({ error: 'enough' }, 429);
    const keys = Keys.safeParse(await req.json());
    if (!keys.success) return json({ error: keys.error.issues[0].path[0] ?? 'keys', why: 'key' }, 400);
    const bad = await wrong(keys.data);
    if (bad) return json(bad, 400);
    put(jar, keys.data);
    return json({ ok: true });
  } catch (e) {
    console.warn('[talk] keys:', (e as Error).name); // never what was in them
    return json({ error: 'failed' }, 502);
  }
}
/** Somebody is about to call the city (server/index.ts), which has to know who they are. Those with a pass get word of it that lets them in at once. */
async function join(req: Request, jar: Awaited<ReturnType<typeof cookies>>) {
  if (!secret()) return json({ error: 'closed' }, 503);
  const says = await req.json().catch(() => null), friend = friendly(String(says?.friend || '')); // of whoever has sent them
  let id = signed(jar.get(PLAYER)?.value, 'player'), paid: Awaited<ReturnType<typeof held>> = null;
  try {
    if (await maybeDb()) {
      if (!id && (await crowded(req.headers, 'join'))) return json({ error: 'enough' }, 429);
      paid = await held(id);
    }
  } catch (e) {
    console.warn('[talk] join:', why(e));
    if (id) return json({ error: 'failed' }, 503); // they may have a pass: the page asks again. Somebody new has none, and gets in
  }
  if (!id) jar.set(PLAYER, seal((id = randomUUID()), 'player'), { ...cookie, maxAge: 365 * 86400 });
  const early = !paid && (await (friend ? bind(id, friend, 'link', req.headers) : Promise.resolve()).then(() => first(id, req.headers)).catch((e) => void console.warn('[talk] friend:', why(e))));
  const room = typeof says?.at === 'string' && isCity(says.at) ? await roomFor(id, { at: says.at as Id, was: String(says.room || ''), paid: !!paid, friend }).catch((e) => void console.warn('[talk] room:', why(e))) : undefined; // a page from before there was a second Athens does not say where it is, and could not go there
  // the cities with these streets that have a door of their own, and what to show there (lib/straight.ts). A page from before knows nothing of it and calls by the front
  const own = typeof says?.at === 'string' && isCity(says.at) ? await current().then(({ direct, behind }) => twins(says.at).filter((c) => direct.includes(c)).map((c) => [c, hostOf(c, SITE, behind.includes(c))]), () => []) : [];
  return json({ ...(paid && { paid: seat(id, paid) }), ...(early && { first: place(id) }), ...(room && { room }), ...(own.length && { doors: Object.fromEntries(own), me: pass(id) }) });
}
const LONGEST = 2e6; // bytes, which is a minute. The page stops after 45 seconds
/** What was said, from a browser that something keeps from ElevenLabs, or whose line is too slow for the size in which they take it: then it comes in a quarter of that (`fine`). It brings the one-time pass that it was given for this story (`ear`), so it has been counted, and we only pass it on. Nothing of it is kept. */
async function hear(req: Request) {
  const token = req.headers.get('x-pass'), long = Number(req.headers.get('content-length')), how = new URL(req.url).searchParams, fine = how.has('fine');
  if (!token) return json({ error: 'no pass' }, 400);
  if (!(long > 4 && long * (fine ? 4 : 1) <= LONGEST)) return json({ error: 'too long' }, 413);
  try {
    if (await crowded(req.headers, 'hear')) return json({ error: 'enough' }, 429);
    const came = await req.arrayBuffer(), pcm = fine ? Int16Array.from(decode(came), (v) => v * 32768) : came;
    return json({ text: await scribe(new Blob([pcm]), { token, city: CITIES[cityOf(how.get('city'))], english: how.has('english'), signal: AbortSignal.timeout(8000) }) });
  } catch (e) {
    console.warn('[talk] hear:', why(e));
    // what the page does next hangs on it: with another pass it tries once more, but not after 8 seconds of waiting. We do not fetch that pass here: one that somebody has made up would bring them all they say for nothing
    const { status = 0, name } = e as { status?: number; name?: string };
    return json({ error: 'failed', ...(status && { scribe: status }) }, status === 403 ? 403 : name === 'TimeoutError' ? 504 : status === 400 ? 422 : 502);
  }
}
export async function DELETE(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  if ((await params).what !== 'keys' || !ours(req)) return json({ error: 'no such thing' }, 404);
  drop(await cookies());
  return json({ ok: true });
}

export async function POST(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  const { what } = await params, jar = await cookies(), only = trying(req.headers), player = ours(req) && (only === undefined ? signed(jar.get(PLAYER)?.value, 'player') : only?.id);
  if (what === 'keys' && ours(req) && !only) return bring(req, jar);
  if (what === 'join' && ours(req) && !only) return join(req, jar);
  if (!player) return json({ error: 'not yours' }, 403);
  if (what === 'hear') return hear(req);
  if (!Object.hasOwn(ASK, what)) return json({ error: 'no such thing' }, 404);
  try {
    const raw = await req.text();
    if (raw.length > 60_000) return json({ error: 'too long' }, 413);
    const mine = only ? null : own(jar), S = mine || HOUSE, q = JSON.parse(raw), can = S.can();
    const parsed = ASK[what as keyof typeof ASK].safeParse(q);
    if (!parsed.success) return json({ error: 'not understood', at: parsed.error.issues[0].path.join('.') }, 400);
    const paid = mine || only ? null : await held(player), some = only ? { most: TRIES, as: 'trying' as const } : mine || answered(paid) ? null : await free(player);
    const tired = !mine && dry() && what !== 'judge' ? 'dry' : await limited(what as keyof typeof ASK, player, req.headers, mine ? { own: true } : { paid, free: some?.most, as: some?.as });
    if (tired) return json({ error: 'enough', who: tired }, 429);
    if (paid?.waits && what === 'turn' && speaks(parsed.data as Turn)) await begin(player).catch((e) => console.warn('[talk] begin:', why(e))); // then it begins with the next one
    /** Whose account is empty, if that is what went wrong. */
    const empty = async (why: string | undefined, account: 'claude' | 'voice') => {
      if (!why || !DRY.test(why)) return null;
      if (mine) return 'own';
      await ranDry(account);
      return 'dry';
    };

    if (what === 'ear') {
      try {
        return json(await S.ear());
      } catch (e) {
        const who = await empty((e as Error).message, 'voice');
        if (who) return json({ error: 'enough', who }, 429);
        throw e;
      }
    }
    if (what === 'judge') {
      const { ride, talk, person, to, city: at } = parsed.data as z.infer<typeof Judge>, kept = only ? [] : await said(player, ride);
      const v = await S.judge(kept.length ? kept : talk, CITIES[at].talk.prompt, person, to);
      after(() => Promise.all([!only && judged(player, ride, v), write()]));
      return json(v);
    }
    if (what === 'speak') {
      const { who, english, text } = parsed.data as z.infer<typeof Speak>;
      if (!can.speak) return json({ error: 'no voice' }, 501);
      return lines(req, async (out, gone) => {
        const id = named(who, english, text), had = await take(id), sound: string[] = [];
        if (had) return spend('letters:again', text.length), had.forEach((a) => out({ t: 'pcm', a })); // for nothing
        if (gone.aborted) return;
        const voice = patient(() => S.voice(who, english, { what: 'fixed' }), spend, { gather: !q.gathers, ...(!mine && { told }) }); // if the driver starts to talk it reads on: it is paid for by then, and the next one can have it
        voice.onaudio = (a) => (sound.push(a), out({ t: 'pcm', a }));
        await voice.write(text);
        await voice.end();
        await Promise.race([voice.over, late(15_000)]);
        voice.close();
        if (voice.whole && !mine) await keep(id, sound, text.length); // what somebody has read with keys of their own is theirs
        const dried = await empty(voice.error, 'voice');
        if (dried) out({ t: 'enough', who: dried });
      });
    }
    const t = parsed.data as Turn, voices = t.pair && !t.english ? voicesOf(t.pair) : undefined;
    return lines(req, async (out, gone) => {
      const voice = can.speak ? patient(() => S.voice(voices?.[0] ?? t.who, t.english), spend, { gather: !q.gathers, ...(!mine && { told }) }) : null, kept = only ? null : heard(player, t).catch((e) => (console.warn('[talk] not kept:', why(e)), null)), plain = !mine && !only && !t.host && !t.english && !voices && !ROLES[t.who], [news, { arm, how }, story] = await Promise.all([about(t.prompt).catch(() => undefined), voices ? { arm: null, how: pairs(t.pair!) } : mine || only || t.host ? { arm: null, how: undefined } : writer(player), plain ? carries(player, t.ride, t.person.name, t.city).catch((e) => (console.warn('[story]', why(e)), null)) : null]), city = t.host && (await settled(t.city).catch(() => null)), air = city && city.radio && city.speak === 'open' ? 'open' : 'shut';
      let quick: Quick = {}, reply = '', failed = '', tells = false, turn: unknown, had: Promise<unknown> | null = null;
      await answer(S, { ...t, at: CITIES[t.city].talk.prompt, ...(t.host ? { guide: host(t.host, air) } : voices ? { guide: TWO, role: both(t.pair!), voices } : { role: ROLES[t.who], pair: undefined }), ride: t.scene, news, ...(story && { story }) }, (m) => {
        // noted at once, and not once it has been heard: a driver who answered sooner was told it again
        if (m.t === 'words' && m.story && m.line && story) (tells = true), (had = brought(player, t.ride, story.what).then((first) => first && spend('story:brought', 1), (e) => console.warn('[story]', why(e))));
        if (m.t === 'words' && m.held) spend('story:held', 1);
        if (m.t === 'quick') (quick = m as Quick), m.reply && voice?.need();
        if (m.t === 'say') (reply += (m.n !== turn && m.n ? '\n' + (m.who ? PAIRS[t.pair!].who[1].name + ': ' : '') : '') + m.text), (turn = m.n);
        if (m.t === 'words' && m.line) reply = m.line as string;
        // whether whoever has something to tell takes longer or fails more often than all others (told() in lib/story.ts)
        if (m.t === 'words' && plain) spend(tells ? 'story:lines' : 'plain:lines', 1), Number(m.first) > LATE && spend(tells ? 'story:late' : 'plain:late', 1);
        if (m.t === 'end' && m.error && plain) spend(story?.now ? 'story:failed' : 'plain:failed', 1);
        if (m.t === 'words' && arm) spend('writer55:' + arm, 1), Number(m.first) > LATE && spend(`writer55:${arm}:late`, 1);
        if (m.t === 'end' && m.error) failed = m.error as string;
        else out(m);
      }, gone, voice, how).finally(() => voice?.close());
      await had;
      // the page stops reading at the end
      const dried = await empty(failed, voice?.error === failed ? 'voice' : 'claude');
      if (dried) out({ t: 'enough', who: dried });
      if (failed) out({ t: 'end', error: failed });
      const id = await kept;
      if (id) await replied(id, reply.replace(/\[[a-z ]+\]\s*/gi, '').trim(), quick);
    });
  } catch (e) {
    console.warn('[talk]', what, why(e));
    return json({ error: 'failed' }, 502);
  }
}
