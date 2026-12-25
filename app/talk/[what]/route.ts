// The part of the conversation that needs keys. The browser only ever sees /talk/*.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { z } from 'zod';
import { maybeDb } from '@/lib/db';
import { PLAYER, closed, cookie, count, crowded, dry, left, limited, ours, ranDry, seal, signed, undo } from '@/lib/guard';
import { key, secret } from '@/lib/keys';
import { about } from '@/lib/news';
import { Keys, drop, own, put, wrong } from '@/lib/own';
import { link, shown } from '@/lib/codes';
import { held } from '@/lib/hours';
import { offer, wanted } from '@/lib/passes';
import { seat, sells, soon, testing } from '@/lib/pay';
import { Turn, heard, judged, line, replied, said } from '@/lib/play';
import { settled } from '@/lib/settings';
import { decode } from '@/src/game/adpcm.js';
import * as FINE from '@/src/game/fine.js';
import { scribe } from '@/src/game/scribe.js';
import { Again } from '@/lib/talk/again';
import { answer, late } from '@/lib/talk/answer';
import { DRY, services, type Quick } from '@/lib/talk/services';
import { why } from '@/lib/why';

export const maxDuration = 60;

const SPOKEN = new Again();
const used = new Map<string, number>(); // since the last time it was written down
const HOUSE = services(key, (what, n) => void used.set(what, (used.get(what) || 0) + n));
const write = () => {
  const e = Object.fromEntries([...used].map(([k, n]) => ['used:' + k, n]));
  used.clear();
  return count(e);
};
const json = (v: object, status = 200) => Response.json(v, { status, headers: { 'cache-control': 'no-store' } });
const SLOW = 10e3; // milliseconds without a word, and it was us and not the driver: the page waits for 12 seconds (src/game/talk.js)
const OFF = { hear: false, speak: false, quick: false, think: false };

const Ear = z.object({});
const Speak = z.object({ who: Turn.shape.who, english: z.boolean().default(false), text: z.string().min(1).max(500) });
const Judge = z.object({ ride: z.uuid(), talk: z.array(line).max(40), person: Turn.shape.person.optional() });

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

export async function GET(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  if ((await params).what !== 'status') return json({ error: 'no such thing' }, 404);
  try {
    if (!secret() || !(await maybeDb())) return json(OFF);
    const jar = await cookies(), S = own(jar), player = signed(jar.get(PLAYER)?.value, 'player'), paid = await held(player);
    const { fine, radio } = await settled(), air = { ...(radio && { air: radio }), apart: true }; // no radio: not a word about it. apart: only pages that were opened on 24 December 2026 or before still read it
    const has = paid && !S ? await left(paid) : undefined, wait = !paid && player ? await soon(player) : null, { passes, fine: { cents, hours, answers }, packs } = offer(new URL(req.url).searchParams.has('credit'), wait === 0);
    const pass = paid && { until: paid.until, free: paid.free, ...(!paid.free && { left: has }), // those that nobody paid for have new ones every day
      ...(paid.fine && { fine: paid.fine, name: FINE.NAME }), ...(paid.code && { code: shown(paid.code), link: link(paid.code) }) };
    /** What is for sale. Whoever has a plain pass can still have the finer one; while an admin has it closed there is not a word about it. Answers on top are for whoever has a pass, and talks with it. */
    const till = (open: boolean) => open && sells() ? {
      ...(!paid && { passes, cents: wanted({})?.cents, ...(wait && { soon: wait }) }), // cents: for pages that were opened before one could choose. soon: in so many seconds of driving there may be something else here
      ...(paid && !paid.free && !S && packs && { packs }),
      ...(fine && !paid?.fine && { fine: { cents, hours, answers, name: FINE.NAME, more: FINE.WITH, brief: FINE.BRIEF } }),
    } : {};
    if (S) return json({ ...S.can(), ...air, own: true, paid: pass, ...till(true) });
    const why = await closed(paid, has), can = HOUSE.can();
    // nobody pays for passengers who do not answer, unless it is not real money
    const sale = till((can.think && why !== 'dry') || testing());
    return json({ ...(why ? OFF : can), ...air, paid: pass, ...sale }); // whoever cannot talk drives all the same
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
  return json({ ...(paid && { paid: seat(id, paid) }) });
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
    return json({ text: await scribe(new Blob([pcm]), { token, english: how.has('english'), signal: AbortSignal.timeout(8000) }) });
  } catch (e) {
    console.warn('[talk] hear:', why(e));
    return json({ error: 'failed' }, 502);
  }
}
export async function DELETE(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  if ((await params).what !== 'keys' || !ours(req)) return json({ error: 'no such thing' }, 404);
  drop(await cookies());
  return json({ ok: true });
}

export async function POST(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  const { what } = await params, jar = await cookies(), player = ours(req) && signed(jar.get(PLAYER)?.value, 'player');
  if (what === 'keys' && ours(req)) return bring(req, jar);
  if (what === 'join' && ours(req)) return join(req, jar);
  if (!player) return json({ error: 'not yours' }, 403);
  if (what === 'hear') return hear(req);
  if (!Object.hasOwn(ASK, what)) return json({ error: 'no such thing' }, 404);
  try {
    const raw = await req.text();
    if (raw.length > 60_000) return json({ error: 'too long' }, 413);
    const mine = own(jar), S = mine || HOUSE, q = JSON.parse(raw), can = S.can();
    const parsed = ASK[what as keyof typeof ASK].safeParse(q);
    if (!parsed.success) return json({ error: 'not understood', at: parsed.error.issues[0].path.join('.') }, 400);
    const paid = mine ? null : await held(player), alone = what === 'turn' && (parsed.data as Turn).rhythm === 'alone'; // nobody has said anything to them, so it is not an answer, and is counted with the other things that they say by themselves
    const tired = !mine && dry() && what !== 'judge' ? 'dry' : await limited(alone ? 'speak' : (what as keyof typeof ASK), player, req.headers, mine ? { own: true } : { paid });
    if (alone && tired === 'you') return lines(req, async (out) => out({ t: 'end' })); // they keep it to themselves, and still answer
    if (tired) return json({ error: 'enough', who: tired, ...(paid && !paid.free && { left: await left(paid) }) }, 429); // left: there may be some, and it is something else that has run out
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
      const { ride, talk, person } = parsed.data as z.infer<typeof Judge>, kept = await said(player, ride);
      const v = await S.judge(kept.length ? kept : talk, person);
      after(() => Promise.all([judged(player, ride, v), write()]));
      return json(v);
    }
    if (what === 'speak') {
      const { who, english, text } = parsed.data as z.infer<typeof Speak>;
      if (!can.speak) return json({ error: 'no voice' }, 501);
      return lines(req, async (out, gone) => {
        const name = `${who} ${english ? 'en' : 'el'} ${text}`, had = SPOKEN.get(name), sound: string[] = [];
        if (had) return had.forEach((a) => out({ t: 'pcm', a }));
        const voice = S.voice(who, english);
        gone.addEventListener('abort', voice.close);
        voice.onaudio = (a) => (sound.push(a), out({ t: 'pcm', a }));
        await voice.write(text);
        await voice.end();
        await Promise.race([voice.over, late(15_000)]);
        voice.close();
        if (voice.whole) SPOKEN.put(name, sound);
        const dried = await empty(voice.error, 'voice');
        if (dried) out({ t: 'enough', who: dried });
      });
    }
    const t = parsed.data as Turn;
    return lines(req, async (out, gone) => {
      const voice = can.speak ? S.voice(t.who, t.english) : null, kept = heard(player, t).catch((e) => (console.warn('[talk] not kept:', why(e)), null)), has = async () => out({ t: 'left', n: await left(paid!) }), counts = paid && !paid.free && !alone;
      const [news] = await Promise.all([about(t.prompt).catch(() => undefined), counts && has().catch(() => {})]);
      const t0 = performance.now();
      let quick: Quick = {}, reply = '', failed = '', words = false; // words: they have heard some, or the page has something recorded that is all the answer
      await answer(S, { ...t, ride: t.scene, news }, (m) => {
        if (m.t === 'quick') quick = m as Quick;
        words ||= m.t === 'say' || (m.t === 'quick' && !m.reply);
        if (m.t === 'say') reply += m.text;
        if (m.t === 'words' && m.line) reply = m.line as string;
        if (m.t === 'end' && m.error) failed = m.error as string;
        else out(m);
      }, gone, voice).finally(() => voice?.close());
      // the page stops reading at the end
      const dried = await empty(failed, voice?.error === failed ? 'voice' : 'claude');
      if (counts && !words && (!gone.aborted || performance.now() - t0 > SLOW)) await undo(paid).then(has).catch(() => {}); // it broke, or took so long that the page gave up. Whoever talks into the first word has been answered: they have heard a reaction, and it has been marked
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
