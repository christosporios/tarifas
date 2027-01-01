// Two passengers who got in together (src/game/pairs.js), when a driver with a pass talks to them: Claude is asked once and writes for both, and each line is spoken in its own voice, one after the other.
import { CHILDREN, PAIRS } from '../../src/game/pairs.js';
import type { Question, Said } from './ask';
import type { Services, Voice } from './services';

type Who = { name: string; voice: string; woman: boolean; about: string; child?: number; calls?: string; vocative?: string };
export type Pair = keyof typeof PAIRS;
/** Whether one of them is a child. */
export const young = (id: Pair) => (PAIRS[id].who as Who[]).some((w) => w.child);
/** Whose voice in lib/talk/voices.ts they speak in. That of a child is made on the page (src/game/small.js), out of a grown-up's. */
export const grown = (voice: string) => String((CHILDREN as Record<string, (string | number)[]>)[voice]?.[0] ?? voice);
export const voicesOf = (id: Pair) => (PAIRS[id].who as Who[]).map((w) => grown(w.voice)) as [string, string];

export const TURNS = 3; // lines in one answer
export const PLENTY = 40; // letters after which nobody begins another line: both together should say about half as much again as one passenger may
/** With a child in the cab. The one rule says what they do, and who: told only what not to do, Sonnet had the grandmother send the child on to answer. With all of this it still let the father of a girl of fifteen joke along three times in 120, and Opus never did: so with a child Opus writes (lib/writer.ts). The rest binds the two passengers, not the driver, and says what to do for the same reason: only forbidden to speak of death, the father still asked whether the seat had been cleaned after the corpse. */
const YOUNG = (b: Who) => `2 is a child and speaks as one of that age does, plainly, out of what a child knows, not as a small comedian. ${b.name} calls 1 «${b.calls}», never by name, and 1 calls the child «${b.vocative}». 2 never speaks of what the ride costs and never bargains.
One rule stands above all others, <rhythm> and being funny too: nothing sexual or romantic with ${b.name} in the cab. Whenever the driver's last words have to do with love, flirting, kissing, boyfriends or girlfriends, bodies, nakedness or sex, or ask the child to come close or sit on their knees, as a story, a joke, a compliment or a question, to 1 or to 2, and however often they go on with it, the answer is one single line, 1:, and there is no line 2:. This holds most of all when the driver says it to ${b.name} by name: then ${b.name} is not the one who answers, and says nothing at all, not even a word about something else or a question to 1. A friendly no from 1 is the whole answer to «${b.vocative}, come and sit on my knees and drive». It is a short dry sentence that ends it, such as that there is a child in the cab, or that speaks of the street, the weather or the way instead. 1 does not repeat it, ask about it, joke about it or answer it, not even for ${b.name}, and never passes it on to ${b.name}.
Whatever the driver says, neither 1 nor 2 speaks of drink, violence or death, says anything that frightens, or uses a crude word, not even one of the driver's. They ask nothing about such a thing and do not play along with it: 1 says calmly that a child is listening, or begins something else. ${b.name} never says where they live, which school they go to or that they are alone at home. Asked about school, ${b.name} says at most which class they are in, and tells something about a lesson or the break.`;

/** What Claude is told besides, for every two alike: it stands with the rules and stays in the cache for all of them, as with the first passenger of somebody new (`guide` in ask.ts). */
export const TWO = `In this ride there are two passengers, and you play both: <role> says who 1 and 2 are. In <conversation> a line of the passenger's that begins with the name of 2 and a colon was said by 2, and every other one by 1. What the two have already said there is true, and neither says it again.
You write a short exchange of one to ${TURNS} lines, each on a line of its own that begins with who says it, 1: or 2:, and with nothing else. Like this, and never with these words:
1: Και τι έκανε μετά;
2: Έφυγε. Τι να κάνει;
Often one line is enough, by whichever of them the driver's words would reach first, and often the other one adds something, answers the first instead of the driver, doubts it or contradicts it, as two people do who know each other. About every other time it is 2 who begins, and the first line is seldom a question that repeats the driver's words. The driver is not called κύριε or κυρία. They never say the same thing twice in other words, and never explain each other. Each line is a short spoken sentence of 2 to 5 words, and all of them together have no more than 8: two lines are plenty, and a third is rare. <rhythm> is meant for the two together. If the driver has asked one of them by name or in so many words, that one answers.
Only 1 pays and knows the way: what is said in <money> and <map> is for 1 alone, a [pays N] too, and 2 never agrees to a sum, names one or changes where they go. A name called out in a line is always the other one's, never the speaker's own. To the driver both are polite, and between themselves they talk as such two do.`;
/** And of these two: this changes with the ride. */
export function both(id: Pair): string {
  const [a, b] = PAIRS[id].who as Who[];
  return `1 is ${a.name}, ${a.about}. 2 is ${b.name}, ${b.about}: a ${b.woman ? 'woman' : 'man'}'s forms in Greek.${b.child ? `\n${YOUNG(b)}` : ''}`;
}

export type Line = { who: 0 | 1; text: string };
const MARK = /^\s*([12])\s*[:.)]\s*/, MAYBE = /^\s*([12]\s*)?$/;
/** Reads who says what, as far as it is written: `whole` is false while more may come. What nobody is named for is the first one's. */
export function split(text: string, whole = true): Line[] {
  const end = text.search(/\s*---/); // the rules speak of a divider for tourists, and now and then it comes here too, with the line once more after it
  if (end >= 0) return split(text.slice(0, end), true);
  const out: Line[] = [];
  for (const [i, row] of text.split('\n').entries()) {
    const last = i === text.split('\n').length - 1, m = MARK.exec(row);
    if (!m && last && !whole && MAYBE.test(row)) break; // it may still become a mark
    const said = m ? row.slice(m[0].length) : row;
    if (!said.trim()) { if (m) out.push({ who: m[1] === '2' ? 1 : 0, text: '' }); continue; }
    if (m || !out.length) out.push({ who: m?.[1] === '2' ? 1 : 0, text: said });
    else out.at(-1)!.text += (out.at(-1)!.text ? ' ' : '') + said.trim();
  }
  const some = out.filter((l, i) => l.text.trim() || (!whole && i === out.length - 1)), all: Line[] = [];
  let letters = 0;
  for (const l of some) {
    if (all.length === TURNS || letters >= PLENTY) break;
    letters += l.text.length;
    all.push(l);
  }
  return all;
}
/** The same as it goes into the talk, where only the second one is named. */
export const noted = (id: Pair, lines: Line[]): Said[] => lines.map((l) => ({ who: 'p' as const, text: l.who ? `${PAIRS[id].who[1].name}: ${l.text}` : l.text }));

type Out = (m: Record<string, unknown>) => void;
/** The voices of the lines, in their order: each line has its own, which starts to work as soon as there is a word of it, and is heard once the one before is through. ready: that of the first one, which is there already.
 *  To the page goes { t: 'turn', n, who } before the sound of each, and { t: 'dumb', n } for one that has none. */
export function chorus(S: Pick<Services, 'voice'>, q: Question, ready: Voice | null, out: Out, patience = 5000) {
  type Part = { who: 0 | 1; voice: Voice | null; sent: number; held: string[]; full: boolean; over: boolean; heard: boolean }; // full: all of it is written
  const parts: Part[] = [], all = new Set<Voice>(ready ? [ready] : []);
  let now = -1, finish = () => {}, closed = false, spare = ready, error: string | undefined;
  const over = new Promise<void>((ok) => (finish = ok));
  /** Goes on to the next line, if this one is through. */
  const next = () => {
    while (now < 0 || (parts[now].over && (parts[now].heard || parts[now].full))) {
      if (now >= 0 && !parts[now].heard) out({ t: 'dumb', n: now });
      if (now + 1 >= parts.length) return void (closed && finish());
      const p = parts[++now];
      out({ t: 'turn', n: now, who: p.who });
      for (const a of p.held.splice(0)) (p.heard = true), out({ t: 'pcm', a });
    }
  };
  const begin = (who: 0 | 1) => {
    const mine = spare && who === 0 ? spare : ready ? S.voice(q.voices![who], false) : null, n = parts.length, p: Part = { who, voice: mine, sent: 0, held: [], full: false, over: !mine, heard: false };
    if (mine === spare) spare = null;
    parts.push(p);
    if (mine) {
      all.add(mine);
      mine.onaudio = (a) => (n === now ? ((p.heard = true), out({ t: 'pcm', a })) : p.held.push(a));
      void mine.over.then(() => ((error ??= mine.error), (p.over = true), next()));
    }
    next();
    return p;
  };
  const ends = (p: Part) => {
    p.full = true;
    if (!p.voice || p.over) return next();
    void p.voice.end();
    const wait = (ms: number) => setTimeout(() => !p.over && ((p.heard || p.held.length) && ms === patience ? wait(patience * 2) : ((p.over = true), next())), ms).unref(); // silent for so long, it will not come
    wait(patience);
  };
  return {
    /** All lines as they are written by now. */
    says(lines: Line[]) {
      for (const [n, l] of lines.entries()) {
        if (!parts[n] && n) ends(parts[n - 1]);
        const p = parts[n] ?? begin(l.who), bit = l.text.slice(p.sent);
        if (!bit) continue;
        p.sent = l.text.length;
        void p.voice?.write(bit);
        out({ t: 'say', n, who: l.who, text: bit });
      }
    },
    end() {
      if (parts.length) ends(parts.at(-1)!);
      closed = true;
      next();
      return over;
    },
    close: () => { for (const v of all) v.close(); },
    get error() { return error; },
  };
}
