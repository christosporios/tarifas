import { ABROAD } from '../../src/game/tales.js';
import { WISHES } from '../../src/game/wishes.js';
import { LOST, astray, brings, type Question } from './ask';
import type { Quick, Services, Trial, Voice } from './services';
import { chorus, noted, split, type Pair } from './two';

/** For races. unref: whoever has lost one should not keep a process that has nothing else to do. */
export const late = <T,>(ms: number, v?: T) => new Promise<T | undefined>((ok) => void setTimeout(ok, ms, v).unref());

/** How a passenger who gives in says what they pay, see `paying` in ask.ts. For the game, and never heard. */
const PAYS = /\s*\[pays\s+(\d+(?:[.,]\d+)?)[^\]]*\]\s*/i;
const PATIENT = 1200; // milliseconds for a line with what they have heard to begin
const DULL = ['agree', 'bored']; // moods
/** Whether a recorded word is all the answer that is needed. It costs next to nothing, and the driver can go on at once. */
export function enough(q: Question, quick: Quick) {
  if (quick.way) return quick.way !== 'other' && quick.way !== 'again'; // the map answers the rest, in the game
  if (q.money) return false; // «για φαντάσου» is no answer to «δεκαεφτά ευρώ»
  if (brings({ ...q, map: undefined })) return false; // they have something to say
  if (q.role || q.guide) return false; // the recorded reactions are in none of these voices, and of two who got in together both should have their say
  const said = q.talk.at(-1)?.text || '', asks = /[;?]\s*$/.test(said), drivers = q.talk.filter((l) => l.who === 'd').length;
  if (WISHES.test(said)) return false; // «μάλιστα» is no answer to «καλή χρονιά»
  if (astray(q)) return !q.talk.some((l) => l.who === 'p' && ABROAD.some(([, en]) => en === l.text)); // «sorry, I don't speak Greek», once. After that they do their best
  if (quick.maybe || quick.mood === 'cold') return false; // they see for themselves what it was about, and an insult gets an answer of their own
  // To something sensible that asks for nothing a word is plenty. Until 27 Dec 2026, 97 of 100 answers were a line of their own, and passengers talked too much
  if ((q.rhythm === 'give' || q.rhythm === 'rest') && !asks && quick.firm && DULL.includes(quick.mood || '') && (quick.marks?.absurd ?? 10) < 2) return true;
  if (q.rhythm === 'give') return quick.reply === false && !!quick.mood && !asks; // in the middle of a story: «πω πω!», and on with it
  // a recorded question only where it surely fits what was said, and never two questions in a row
  if (q.rhythm !== 'ask' || !quick.follow || !quick.sure) return false;
  // nor after two words, or after something that is no story: «και μετά;» what?
  if ((quick.follow === 'then' && said.trim().split(/\s+/).length < 4) || (quick.marks?.absurd ?? 1) < 1) return false;
  return quick.reply === false || (!asks && q.asked.length * 5 < drivers);
}

/** One answer: a quick reaction first, then, if it is due, a line of the passenger's own, as text and as sound. how: who writes it, if not as always (lib/writer.ts). */
export async function answer(S: Services, q: Question, out: (m: Record<string, unknown>) => void, signal: AbortSignal, voice: Voice | null, how?: Trial) {
  const t0 = performance.now(), ms = () => Math.round(performance.now() - t0), can = S.can();
  let wake = () => {};
  type Writing = { pieces: string[]; over: boolean; begun: number; failed: Error | null; stop: () => void; done: Promise<void> };
  const all: Writing[] = [];
  signal.addEventListener('abort', () => all.forEach((w) => w.stop()));
  /** Claude writes a line. Once it is stopped, nothing more is heard of it. */
  const write = (x: Question, map?: string) => {
    const mine = new AbortController(), w: Writing = { pieces: [], over: false, begun: 0, failed: null, stop: () => mine.abort(), done: Promise.resolve() };
    all.push(w);
    if (signal.aborted) w.stop();
    w.done = (async () => {
      for await (const p of S.think({ ...x, map }, mine.signal, () => (w.begun = ms()), how)) w.pieces.push(p), wake();
    })().catch((e) => void (w.failed = e)).finally(() => ((w.over = true), wake()));
    return w;
  };
  // Claude starts at once, without the map, which few answers need. If Jev finds that a quick reaction will do, the unfinished line is dropped.
  const deaf = !can.quick || q.rhythm === 'alone', said = q.talk.at(-1)?.text || '', guess = LOST.test(said) ? q.map : undefined, early = deaf ? guess : undefined;
  let line = write(q, early), tells = brings({ ...q, map: early }); // whether this is the line for what they have heard
  // 4 in 10 of those began late, because Claude puzzled over whether it fits (1 Jan 2027). So one without it is written beside it, for when that takes too long
  const spare = tells ? write({ ...q, story: { ...q.story!, now: false } }, early) : null;
  const quick: Quick = (await Promise.race([q.rhythm === 'alone' ? {} : can.quick ? S.quick(q).catch((e) => ({ error: e.message })) : late(0, {}), late(1500, {})])) || {};
  const reply = !enough(q, quick), map = quick.way || (quick.maybe && !astray(q)) ? q.map : !deaf && !quick.marks ? guess : undefined;
  out({ t: 'quick', way: quick.way || null, theme: quick.theme, mood: quick.mood || null, firm: quick.firm, follow: quick.follow || null, marks: quick.marks || null, reply, lost: quick.lost, ms: ms(), error: quick.error });
  const drop = async () => (all.forEach((w) => w.stop()), void (await Promise.all(all.map((w) => w.done))));
  if (!reply) return await drop(), out({ t: 'end', ms: ms() });
  let held = false; // what they have heard waits for a later answer
  if (map) {
    // it is about the way after all, or nobody could tell: once more, with the map
    await drop();
    (line = write(q, map)), (tells = false);
  } else if (spare) {
    let up = false; // told by the timer itself: it can go off a moment before ms() says so, and then nobody would wake this again until the slow one begins
    const slow = setTimeout(() => ((up = true), wake()), Math.max(0, PATIENT - ms()));
    // the one with it, if it has begun by then. After that whichever begins first
    while (!line.pieces.length && !(up && spare.pieces.length) && !(line.over && (spare.pieces.length || spare.over)) && !signal.aborted) await new Promise<void>((ok) => (wake = ok));
    clearTimeout(slow);
    if (!line.pieces.length && spare.pieces.length) line.stop(), (line = spare), (tells = false), (held = true);
    else spare.stop();
  }
  let heard = 0;
  const two = q.pair ? chorus(S, q, voice, out) : null;
  if (two) signal.addEventListener('abort', two.close);
  else if (voice) voice.onaudio = (a) => (heard++ || out({ t: 'voice', ms: ms() }), out({ t: 'pcm', a }));
  let text = '', sent = 0, first = 0, ended = false;
  const mark = /\n\s*---\s*(\n|$)/;
  const speak = (upto: number) => {
    if (two) return two.says(split(text.slice(0, upto), false));
    if (upto <= sent) return;
    const bit = text.slice(sent, upto);
    sent = upto;
    voice?.write(bit);
    out({ t: 'say', text: bit });
  };
  while (true) {
    while (line.pieces.length) (text += line.pieces.shift()), (first ||= ms());
    const pays = PAYS.exec(text);
    if (pays && (line.over || pays.index + pays[0].length < text.length)) { // not before it is clear what comes after
      const says = two && split(text.slice(0, pays.index), false).at(-1)?.who; // only the first of two pays
      text = text.replace(PAYS, pays.index ? ' ' : '');
      if (q.money?.gives && !says) out({ t: 'pays', sum: Number(pays[1].replace(',', '.')) });
    }
    const m = text.match(mark), open = line.over ? -1 : text.search(/\s*\[(pays[^\]]*\]\s*|[^\]]*)$/i), tail = text.search(/\s*\n[\s-]*$/);
    // hold back a possible start of the divider, and what stands in brackets until it is whole
    speak(m ? m.index! : line.over ? text.length : Math.max(sent, Math.min(...[tail, open, text.length].filter((n) => n >= 0))));
    if (m && !ended) (ended = true), two || voice?.end();
    if (line.over && !line.pieces.length) break;
    await new Promise<void>((ok) => (wake = ok));
  }
  const lines = two && split(text);
  if (two) two.says(lines!);
  else if (!ended) voice?.end();
  const m = text.match(mark);
  if (signal.aborted) return;
  if (line.failed && !text) return out({ t: 'end', error: line.failed.message, ms: ms() });
  if (two) {
    out({ t: 'words', line: noted(q.pair as Pair, lines!).map((l) => l.text.trim()).join('\n'), turns: lines, begun: line.begun, first, ms: ms() });
    await two.end();
    two.close();
    return out({ t: 'end', ms: ms(), error: two.error });
  }
  out({ t: 'words', line: (m ? text.slice(0, m.index) : text).trim(), other: m ? text.slice(m.index! + m[0].length).trim() : '', begun: line.begun, first, ms: ms(), ...(tells && { story: true }), ...(held && { held }) });
  if (voice) await Promise.race([voice.over, late(5000).then(() => heard && late(10_000))]); // silent for so long, it will not come: the words are shown
  out({ t: 'end', ms: ms(), error: voice?.error });
}
