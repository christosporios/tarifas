import { ABROAD } from '../../src/game/tales.js';
import { LOST, astray, type Question } from './ask';
import { CHEAP, type Quick, type Services, type Voice } from './services';

export const late = <T,>(ms: number, v?: T) => new Promise<T | undefined>((ok) => setTimeout(ok, ms, v));

/** Whether a recorded word is all the answer that is needed. It costs next to nothing, and the driver can go on at once. */
export function enough(q: Question, quick: Quick) {
  if (quick.way) return quick.way !== 'other'; // the map answers these, in the game
  const said = q.talk.at(-1)?.text || '', drivers = q.talk.filter((l) => l.who === 'd').length;
  if (astray(q)) return !q.talk.some((l) => l.who === 'p' && ABROAD.some(([, en]) => en === l.text)); // «sorry, I don't speak Greek», once. After that they do their best
  if (quick.mood === 'cold') return false; // an insult gets an answer of their own
  if (q.rhythm === 'give') return quick.reply === false && !!quick.mood && !/[;?]\s*$/.test(said); // in the middle of a story: «πω πω!», and on with it
  // a recorded question only where it surely fits what was said, and never two questions in a row
  if (q.rhythm !== 'ask' || !quick.follow || !quick.sure) return false;
  // nor after two words, or after something that is no story: «και μετά;» what?
  if ((quick.follow === 'then' && said.trim().split(/\s+/).length < 4) || (quick.marks?.absurd ?? 1) < 1) return false;
  return quick.reply === false || (!/[;?]\s*$/.test(said) && q.asked.length * 5 < drivers);
}

/** The passenger's line, from the small model. If it declines, breaks off before a word or has none after three seconds, the large one writes it. */
export async function* line(S: Services, q: Question, signal: AbortSignal, begun: () => void) {
  const small = new AbortController(), stop = () => small.abort(), slow = setTimeout(stop, 3000);
  let some = false;
  signal.addEventListener('abort', stop);
  try {
    for await (const p of S.think(q, small.signal, begun, CHEAP)) clearTimeout(slow), (some = true), yield p;
  } catch (e) {
    if (some || signal.aborted) throw e;
  } finally {
    clearTimeout(slow), signal.removeEventListener('abort', stop);
  }
  if (!some && !signal.aborted) yield* S.think(q, signal, begun);
}

/** One answer: a quick reaction first, then, if it is due, a line of the passenger's own, as text and as sound. */
export async function answer(S: Services, q: Question, out: (m: Record<string, unknown>) => void, signal: AbortSignal, voice: Voice | null) {
  const t0 = performance.now(), ms = () => Math.round(performance.now() - t0), can = S.can();
  let pieces: string[] = [], wake = () => {}, over = false, begun = 0, failed: Error | null = null, stop = () => {};
  signal.addEventListener('abort', () => stop());
  /** Claude writes a line. Once it is stopped, nothing more is heard of it. */
  const write = (map?: string) => {
    const mine = new AbortController(), into: string[] = (pieces = []), now = () => into === pieces;
    stop = () => mine.abort();
    if (signal.aborted) stop();
    return (async () => {
      for await (const p of line(S, { ...q, map }, mine.signal, () => now() && (begun = ms()))) into.push(p), now() && wake();
    })().catch((e) => now() && (failed = e)).finally(() => now() && ((over = true), wake()));
  };
  // Claude starts at once, without the map, which few answers need. If Jev finds that a quick reaction will do, the unfinished line is dropped.
  const deaf = !can.quick || q.rhythm === 'alone', said = q.talk.at(-1)?.text || '', guess = LOST.test(said) ? q.map : undefined;
  let writing = write(deaf ? guess : undefined);
  const quick: Quick = (await Promise.race([q.rhythm === 'alone' ? {} : can.quick ? S.quick(q).catch((e) => ({ error: e.message })) : late(0, {}), late(1500, {})])) || {};
  const reply = !enough(q, quick), map = quick.way ? q.map : !deaf && !quick.marks ? guess : undefined;
  out({ t: 'quick', way: quick.way || null, theme: quick.theme, mood: quick.mood || null, firm: quick.firm, follow: quick.follow || null, marks: quick.marks || null, reply, ms: ms(), error: quick.error });
  if (!reply) return stop(), await writing, out({ t: 'end', ms: ms() });
  if (map) {
    // it is about the way after all, or nobody could tell: once more, with the map
    const first = writing;
    stop();
    (over = false), (failed = null);
    writing = write(map);
    await first;
  }
  let heard = 0;
  if (voice) voice.onaudio = (a) => (heard++ || out({ t: 'voice', ms: ms() }), out({ t: 'pcm', a }));
  let text = '', sent = 0, first = 0, ended = false;
  const mark = /\n\s*---\s*(\n|$)/;
  const speak = (upto: number) => {
    if (upto <= sent) return;
    const bit = text.slice(sent, upto);
    sent = upto;
    voice?.write(bit);
    out({ t: 'say', text: bit });
  };
  while (true) {
    while (pieces.length) (text += pieces.shift()), (first ||= ms());
    const m = text.match(mark), tail = text.search(/\s*\n[\s-]*$/);
    // hold back a possible start of the divider
    speak(m ? m.index! : over ? text.length : Math.max(sent, tail >= 0 ? tail : text.length));
    if (m && !ended) (ended = true), voice?.end();
    if (over && !pieces.length) break;
    await new Promise<void>((ok) => (wake = ok));
  }
  if (!ended) voice?.end();
  const m = text.match(mark);
  if (signal.aborted) return;
  if (failed && !text) return out({ t: 'end', error: (failed as Error).message, ms: ms() });
  out({ t: 'words', line: (m ? text.slice(0, m.index) : text).trim(), other: m ? text.slice(m.index! + m[0].length).trim() : '', begun, first, ms: ms() });
  if (voice) await Promise.race([voice.over, late(5000).then(() => heard && late(10_000))]); // silent for so long, it will not come: the words are shown
  out({ t: 'end', ms: ms(), error: voice?.error });
}
