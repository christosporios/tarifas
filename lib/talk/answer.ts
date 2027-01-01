import { ABROAD } from '../../src/game/tales.js';
import { WISHES } from '../../src/game/wishes.js';
import { LOST, astray, brings, type Question } from './ask';
import type { Quick, Services, Trial, Voice } from './services';
import { chorus, noted, split, type Pair } from './two';

/** For races. unref: whoever has lost one should not keep a process that has nothing else to do. */
export const late = <T,>(ms: number, v?: T) => new Promise<T | undefined>((ok) => void setTimeout(ok, ms, v).unref());

/** How a passenger who gives in says what they pay, see `paying` in ask.ts. For the game, and never heard. */
const PAYS = /\s*\[pays\s+(\d+(?:[.,]\d+)?)[^\]]*\]\s*/i;
/** A whole sentence, with another one after it. */
const FIRST = /^[^.!;?\u037e…]{12,}[.!;?\u037e…]+\s+(?=\S)/;
const DULL = ['agree', 'bored']; // moods
/** Whether a recorded word is all the answer that is needed. It costs next to nothing, and the driver can go on at once. */
export function enough(q: Question, quick: Quick) {
  if (quick.way) return quick.way !== 'other' && quick.way !== 'again'; // the map answers the rest, in the game
  if (q.money) return false; // «για φαντάσου» is no answer to «δεκαεφτά ευρώ»
  if (q.story?.now && q.rhythm !== 'alone') return false; // they have something to say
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
  let pieces: string[] = [], wake = () => {}, over = false, begun = 0, failed: Error | null = null, stop = () => {};
  signal.addEventListener('abort', () => stop());
  /** Claude writes a line. Once it is stopped, nothing more is heard of it. */
  const write = (map?: string) => {
    const mine = new AbortController(), into: string[] = (pieces = []), now = () => into === pieces;
    stop = () => mine.abort();
    if (signal.aborted) stop();
    return (async () => {
      for await (const p of S.think({ ...q, map }, mine.signal, () => now() && (begun = ms()), how)) into.push(p), now() && wake();
    })().catch((e) => now() && (failed = e)).finally(() => now() && ((over = true), wake()));
  };
  // Claude starts at once, without the map, which few answers need. If Jev finds that a quick reaction will do, the unfinished line is dropped.
  const deaf = !can.quick || q.rhythm === 'alone', said = q.talk.at(-1)?.text || '', guess = LOST.test(said) ? q.map : undefined;
  let writing = write(deaf ? guess : undefined);
  const quick: Quick = (await Promise.race([q.rhythm === 'alone' ? {} : can.quick ? S.quick(q).catch((e) => ({ error: e.message })) : late(0, {}), late(1500, {})])) || {};
  const reply = !enough(q, quick), map = quick.way || (quick.maybe && !astray(q)) ? q.map : !deaf && !quick.marks ? guess : undefined;
  out({ t: 'quick', way: quick.way || null, theme: quick.theme, mood: quick.mood || null, firm: quick.firm, follow: quick.follow || null, marks: quick.marks || null, reply, lost: quick.lost, ms: ms(), error: quick.error });
  if (!reply) return stop(), await writing, out({ t: 'end', ms: ms() });
  if (map) {
    // it is about the way after all, or nobody could tell: once more, with the map
    const first = writing;
    stop();
    (over = false), (failed = null);
    writing = write(map);
    await first;
  }
  const tells = brings({ ...q, map: map ?? (deaf ? guess : undefined) }); // whether this was the line for it
  let heard = 0;
  const two = q.pair ? chorus(S, q, voice, out) : null;
  if (two) signal.addEventListener('abort', two.close);
  else if (voice) voice.onaudio = (a) => (heard++ || out({ t: 'voice', ms: ms() }), out({ t: 'pcm', a }));
  let text = '', sent = 0, first = 0, ended = false, begins = false;
  const mark = /\n\s*---\s*(\n|$)/;
  const speak = (upto: number) => {
    if (two) return two.says(split(text.slice(0, upto), false));
    if (upto <= sent) return;
    const bit = text.slice(sent, upto);
    sent = upto;
    // the first of two sentences is said while the second is being written
    const end = begins ? null : FIRST.exec(text.slice(0, upto));
    if (voice && end && end[0].length > upto - bit.length) {
      const at = end[0].length - (upto - bit.length);
      begins = true;
      voice.write(bit.slice(0, at)), voice.now?.(), voice.write(bit.slice(at));
    } else voice?.write(bit);
    out({ t: 'say', text: bit });
  };
  while (true) {
    while (pieces.length) (text += pieces.shift()), (first ||= ms());
    const pays = PAYS.exec(text);
    if (pays && (over || pays.index + pays[0].length < text.length)) { // not before it is clear what comes after
      const says = two && split(text.slice(0, pays.index), false).at(-1)?.who; // only the first of two pays
      text = text.replace(PAYS, pays.index ? ' ' : '');
      if (q.money?.gives && !says) out({ t: 'pays', sum: Number(pays[1].replace(',', '.')) });
    }
    const m = text.match(mark), open = over ? -1 : text.search(/\s*\[(pays[^\]]*\]\s*|[^\]]*)$/i), tail = text.search(/\s*\n[\s-]*$/);
    // hold back a possible start of the divider, and what stands in brackets until it is whole
    speak(m ? m.index! : over ? text.length : Math.max(sent, Math.min(...[tail, open, text.length].filter((n) => n >= 0))));
    if (m && !ended) (ended = true), two || voice?.end();
    if (over && !pieces.length) break;
    await new Promise<void>((ok) => (wake = ok));
  }
  const lines = two && split(text);
  if (two) two.says(lines!);
  else if (!ended) voice?.end();
  const m = text.match(mark);
  if (signal.aborted) return;
  if (failed && !text) return out({ t: 'end', error: (failed as Error).message, ms: ms() });
  if (two) {
    out({ t: 'words', line: noted(q.pair as Pair, lines!).map((l) => l.text.trim()).join('\n'), turns: lines, begun, first, ms: ms() });
    await two.end();
    two.close();
    return out({ t: 'end', ms: ms(), error: two.error });
  }
  out({ t: 'words', line: (m ? text.slice(0, m.index) : text).trim(), other: m ? text.slice(m.index! + m[0].length).trim() : '', begun, first, ms: ms(), ...(tells && { story: true }) });
  if (voice) await Promise.race([voice.over, late(5000).then(() => heard && late(10_000))]); // silent for so long, it will not come: the words are shown
  out({ t: 'end', ms: ms(), error: voice?.error });
}
