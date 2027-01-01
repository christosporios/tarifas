// Keeps the drivers' wireless bearable, while an admin has this switched on (moderate in lib/settings.ts). Whatever somebody has said is written down, Jev says whether it could be anything, and if so Claude decides whether it is a strike: first the small one, and then the large one has the last word.
// Swear words are none: it is about attacks on others, hatred, extreme obscenity, and contacts asked for or given out (lib/talk/referee.ts). An insult for another driver is one the first time (the owner, 29 Dec 2026), and what is not clear enough alone the second time within ten minutes. Every strike takes them off the air at once, the next one within two days for longer. The city server runs this (server/index.ts), and /admin/wireless shows it.
// Five things more (lib/shield.ts), while `guard` is on: whoever says that they are a child is off the air for good, kindly, whoever speaks for Golden Dawn, Kasidiaris or the Nazis is as well, at once and with a plain word about it, several who go for one driver get a strike together, also for lines that would pass one by one, one sexual line to somebody under 18 is a strike, however mild, and so is going on courting a driver who does not want it.
// Whoever swaps contacts for the first time, with somebody who is fine with it, only reads that it is not allowed (`warns`), if nobody there may be under 18. The second time it is a strike like any other.
// What an admin says from the base is written down between their lines, because they answer it, and judged by nobody.
// The words are deleted after 48 hours, whether this is on or not, and they are in no copy of the database (deploy/backup.sh). The sound is not kept at all, unless an admin has that switched on as well (lib/tapes.ts): then it goes with them.
import { FIRST } from '../src/cities/signs.js';
import { inArray, type SQL, sql } from 'drizzle-orm';
import { BASE } from '../src/game/wire.js';
import { type Beside, ban, beside, both } from './bans';
import { early, rows } from './db';
import { CHANNELS, type Channel, ROOM } from '../server/turns';
import { holds, plain } from './find';
import { owe } from './owed';
import { GOOD, hold, settled } from './settings';
import { APART as QUIET, EVENING, type Guard, HARD, JOINS, MORE, READ, WITHIN, childish, courting, courts, crowded, deadly, extremist, hunters, lower, grown, minor, refuses, slurs, youths } from './shield';
import { behind, retire } from './strikes';
import { KEEP, drop as dropTapes, sheet, silent, tape, wav, young } from './tapes';
import { CHATS, type Heard, ROLE, type Judged, type Ruling, chatting, second } from './talk/referee';
import type { Services } from './talk/services';
import { EVER, EXTREME, MINOR, child, sheltered } from './terms';
import { ENOUGH, type Outcome, TELLING, due, tally } from './thanks';
import { why } from './why';

export const CUTS = [{ mins: 60, is: '1 ώρα' }, { mins: 3 * 60, is: '3 ώρες' }, { mins: 24 * 60, is: '1 μέρα' }, { mins: 7 * 24 * 60, is: '1 εβδομάδα' }]; // how long a strike takes them off the air: the first one, the second, the third, and the fourth and all after it ... Until 29 December 2026 it was 5 minutes, an hour and a day, and until the 31st an hour, 12 hours and a week (the owner: too many complained, and after an hour few do it again)
export const HASTY = { mins: 24 * 60, is: '1 μέρα' }; // and at least so long whoever gets the next one within SOON
export const WORST = { mins: 3 * 60, is: '3 ώρες' }; // and at least so long, also the first time, for the worst: racist or homophobic abuse of another driver, a threat, their mother. Claude says so, and only when it is sure (since 30 December 2026, for a day until the 31st)
export const GRAVE = { mins: 24 * 60, is: '1 μέρα' }; // and at least so long for abuse of one who may be a child, sexual remarks about anybody under 18, and a call to attack somebody by first name and surname
const ONCE = { mins: 12 * 60, is: '12 ώρες' }; // what the second one was from 29 to 31 December 2026: like BRIEF, on the page for a week
const BRIEF = { mins: 5, is: '5 λεπτά' }; // what the first one was until then: such strikes are on the page for a week
export const SPAN = 3; // ... in so many days: after that one counts no more. It was two from 27 to 29 December 2026, and seven until the 31st. Not more than KNOWN: then nobody knows of it any more
export const KNOWN = 7; // and for so many days we know who got one, for /admin/wireless
const cut = (n: number) => CUTS[Math.min(n, CUTS.length) - 1];
export const SOON = 2 * 60_000; // whoever gets the next one so soon after they were back has learned nothing: that takes them off the air for HASTY at once
export { KEEP, sheet, wav };
export const DOUBT = 0.15; // of Jev, from 0 to 1: from here on Claude is asked, first the small one ...
export const SURE = 0.4; // ... and from here on the large one at once: the worst is what has to end first
export const RUDE = 0.2; // of Jev's for an attack: what is no strike may still be an insult from here on, for everybody at once or not clear enough alone. One such line passes ...
export const TWICE = 600_000; // ... and another one in so long is a strike. Claude decides on that, and reads all that they have said in that time ...
const BY = 20_000; // ... and what others said so shortly before or after an insult
const TALK = 180_000, LINES = 6; // how far back Claude is told what others said, and how much of it
const LED = 3; // lines of others before the first advance, so that Claude knows what it was an answer to
const HUNTED = 600_000; // after several have gone for somebody: so long what they shout back is no strike
const SWAP = 30 * 60_000, SWAPPED = 80, AGES = 6; // how far back Claude reads, and how many lines, to see whether two who swap contacts get on: one of them may have been off the air for a while. And so many lines from before that in which one of them may have said how old they are
const LATE = 120_000; // when something was wrong for a while: a warning that comes later than this is about nothing any more
const LEAST = 0.4; // seconds: a slip of the finger
const SLOWEST = 6; // seconds: one word in so long is as good as none. What writes them down hears one in a noise now and then
export const SCORN = 0.3; // of Jev's for hate: from here on a line may rest on a stereotype about some people. It need not be a strike, but it is not thanked, however much it sounds like a cabbie. Of ten lines on 29 Dec 2026 those that did had 0.47 and more, the others 0.2 and less
export const LEWD = 0.25; // of Jev's for filth: obscene talk, which is no strike by itself and is not thanked for the role either. News of the street in it still count. Of sixteen lines on 29 Dec 2026 the obscene ones had 0.22 to 0.58, and cabbies who curse the traffic, the tax office or a sick passenger 0.24 and less
export const LOOSE = 0.4; // how much a line is in role (lib/thanks.ts): from here down it may be a song or chatter ...
const OFTEN = 5, STEADY = 120_000; // ... and whoever says so many of those in ten minutes, over so long at least, may hear that there is a second channel for it. Claude decides
const AGAIN = 3600_000; // whoever has read that and sings on within so long is taken there
const LAX = 0.6, WHILE = 300_000, APART = 300_000; // several who chat with each other greet and tell of the road in between, and what makes no sense counts 0.5: on average below LAX. We look so far back, and Claude is asked at most once in so long
export const NOISE = 2; // seconds: what is longer and has no word in it is written down as well if it is recorded. Somebody may have shouted, or played something

export type Kind = Exclude<Ruling['verdict'], 'none'> | 'extreme';
/** What stands beside a line. young: no strike, but they said that they are a child. */
export type Mark = Kind | 'young';
/** What somebody has just said, as it came from their page: a tenth of a second in each piece, all of them as the others heard it or all of them finer. licence: BASE if it was an admin. channel: on which one, the first if it does not say so, and 0 is all of them. agreed: it is recorded, and to these rules they have said yes. */
export type Spoken = { id: string; licence: Heard['licence']; channel?: Channel | 0; at: number; pieces: Uint8Array[]; agreed?: number };
/** secs: so long they are off the air. next: and so long the next time. soon: and so long if that comes within so many seconds (within) of when they are back, if it is longer still. again: this one did. twice: for a second insult, and not for what they have just said alone. pack: with others against one driver. press: they do not let go of one whom they court. worst: it is longer because it is one of the worst, and who is the short name with which they can write to us. */
export type Strike = { secs: number; next: number; soon?: number; within?: number; again?: true; kind: Exclude<Kind, 'extreme'>; twice?: true; pack?: true; press?: true; worst?: true; who?: string };
/** For good, because they have spoken for Golden Dawn, Kasidiaris or the Nazis. ai: for a page from before, which then says that it was the AI. */
export type Extreme = { secs: number; extreme: true; ai: true; who: string };
/** No strike: they have said that they are a child. */
export type Young = { secs: number; young: true; who: string }; // who: the short name that /admin has for them, to be written to us if it is a mistake
/** No strike yet: they have swapped contacts for the first time, in a friendly way. next: so long they are off the air if they do it again. */
export type Warning = { swap: true; next: number };
/** What an admin hears of at once (lib/alarm.ts). contact: a child has been asked for an account or the like, or has given one out. danger: somebody may mean to kill or badly hurt a real person. */
export type Alarm = 'young' | 'pack' | 'contact' | 'danger';
/** rude: it may be an insult. hard: how likely it is a word against somebody, says Jev. loose: it may be a song or chatter. role: how much it is in role, if Jev has said. id: null if it was an admin. gang: whether the small Claude thinks that several go for one there, if it has been asked. row: where it is written down. strike: what it was one for, twice if as the second insult. */
type Line = Heard & { id: string | null; at: number; channel: Channel | 0; rude: boolean; hard: number; scorn?: boolean; lewd?: boolean; bare?: boolean; doubt?: number; loose?: boolean; role?: number | null; row?: string; strike?: Kind; twice?: true; gang?: Promise<boolean> };
/** city: whose channel it is. report: they have said this, which may be news of the street. True if that has brought them a star (server/reports.ts). held: they have held the key for so long, and whether there was nothing in it, neither a word nor a tune. Before anybody has judged it. two: whether there are two channels right now. roomy: they keep singing or chattering on the first, and there is room for that on the second. again: they have read that and sing on. free: who of them could read that they and some others have room there, and company: these do. */
type Outside = { city?: string; ears: Pick<Services, 'words' | 'doubt' | 'referee' | 'appeal' | 'doubted' | 'insults' | 'suspect' | 'ganging' | 'passed' | 'presses' | 'young' | 'extreme' | 'grim' | 'swaps' | 'pack' | 'idle' | 'company'>; told: (id: string, s: Strike | Young | Extreme | Warning, channel: Channel) => void; alarm?: (what: Alarm, at: number) => void; thank?: (id: string) => void; report?: (said: { id: string; licence: number; at: number; channel?: Channel | 0 }, text: string) => boolean; held?: (id: string, nothing: boolean, secs: number) => void; two?: () => boolean; roomy?: (id: string, again: boolean) => void; free?: (ids: string[]) => string[]; company?: (ids: string[]) => void; now?: () => number };

type Ruled = Judged & { role: number | null; twice?: true; press?: true };

/** Whether Claude has to say the last word. doubt: the highest of Jev's, or null if it did not answer. small: what the small one thinks, who is not asked when Jev is as good as sure. */
export const grave = (doubt: number | null, small: Ruling['verdict'] | null) => (doubt !== null && doubt >= SURE) || (small !== null && small !== 'none');

/** Whether whoever is on a channel has heard this. What is said on another one is no part of a talk. What somebody has said themselves counts wherever it was, and the base is heard on one or on all. */
const near = (l: Line, channel: Channel | 0) => !channel || !l.channel || l.channel === channel;

/** Whether these are enough of somebody's n lines. */
export const constant = (lines: number[], n: number) => { const those = new Set(lines.filter((l) => l > 0 && l <= n)).size; return those >= OFTEN && those >= n * 0.7; };
/** How the reason begins when somebody was cut off with others. */
const PACKED = 'Πολλοί εναντίον ενός.';
/** The same when they did not let go of somebody. */
const PRESSED = 'Επίμονο φλερτ.';
/** The same when it was a friendly swap of contacts, for which nobody is cut off the first time. */
const WARNED = 'Πρώτη φορά και φιλικά, χωρίς σίγαση.';
/** The model that writes down what may be support for the Nazis or Golden Dawn a third time, before anybody is out of the game for it: not the one that all the rest is written down with. */
const OTHER = 'scribe_v2';
/** Before the reason, if that one did not hear it as well: an admin may listen and decide. */
const UNSURE = 'Δεν είναι σίγουρο, δεν κόπηκε κανείς. ';
/** What stands beside a line that is no strike. While `guard` only watches it says so: nobody was cut off. */
const noted = (guard: Guard, reason: string | null) => reason === null ? '' : `${guard === 'watch' ? 'Δοκιμή, δεν κόπηκε κανείς. ' : ''}${reason}`;

const ADULTS = 3; // such lines of theirs that Claude gets at most
/** Listens. Several at once, but what one of them says in the order in which they said it, and each line knows what was said before it. */
export class Moderator {
  private lines: Line[] = []; // of the last ten minutes
  private cut = new Map<string, number>(); // when somebody was last cut off. Insults from before that are settled
  private warned = new Map<string, number>(); // when somebody has read that contacts are not allowed. What they said before that is the same swap
  private order: Promise<unknown> = Promise.resolve();
  private turns = new Map<string, Promise<void>>(); // the last thing that each of them has said, for as long as it takes. In a quarrel one waited for the lines of all the others
  private children = new Map<string, number>(); // who has said that they are one, and when
  private ages = new Map<string, Line>(); // the last line in which each of them may have said that they are under 18
  private adults = new Map<string, Line>(); // the last line in which each of them may have said that they are 18 or older
  private hunted = new Map<string, number>(); // whom several have gone for, and until when that counts for them
  private courted = new Map<string, Line>(); // with which line Claude was last asked whether somebody does not let go of another one, and it was not so
  private idled = new Map<string, { at: number; told: boolean }>(); // when Claude was last asked whether somebody keeps singing or chattering, and whether they have read that there is room for it elsewhere
  private met = -Infinity; // when Claude was last asked whether a few of them chat with each other
  private asked = new Map<Channel | 0, { at: number; who: Set<string | null> }>(); // when Claude was last asked whether that is happening on a channel, and who had said hard words
  constructor(private o: Outside) {}
  heard(s: Spoken): Promise<void> {
    const { file, secs } = wav(s.pieces), last = this.turns.get(s.id);
    if (secs < LEAST) return last ?? Promise.resolve();
    const words = this.o.ears.words(file, secs).then((text) => ({ text, trouble: null }), (e) => ({ text: '', trouble: why(e) }));
    if (s.licence !== BASE) void words.then((w) => w.trouble || this.o.held?.(s.id, w.text.split(/\s+/).filter(Boolean).length * SLOWEST < secs && silent(s.pieces), secs)).catch((e) => console.warn('[wireless]', why(e)));
    const before = (this.order = this.order.then(() => words).then((w) => this.note(s, w.text))) as Promise<{ line: Line; before: Line[] }>;
    const turn = Promise.all([words, before, last]).then(([w, b]) => this.weigh(s, file, secs, w, b)).catch((e) => console.warn('[wireless]', why(e)));
    this.turns.set(s.id, turn);
    return turn.then(() => void (this.turns.get(s.id) === turn && this.turns.delete(s.id)));
  }
  /** Keeps it for those who speak next, and gives what was said just before. */
  private note({ id, licence, channel = 1, at }: Spoken, text: string): { line: Line; before: Line[] } {
    const all = this.lines.filter((l) => at - l.at < TWICE), line: Line = { id: licence === BASE ? null : id, licence, channel, text, at, rude: false, hard: 0 }, recent = all.filter((l) => near(l, channel));
    if (text) this.lines = [...all, line];
    for (const [who, l] of this.ages) if (at - l.at > EVENING) this.ages.delete(who);
    for (const [who, l] of this.adults) if (at - l.at > EVENING) this.adults.delete(who);
    const earlier = recent.map((l) => ({ text: l.text, at: l.at, own: l.id === id }));
    if (line.id && minor(text, at, earlier)) this.ages.set(id, line);
    if (line.id && grown(text, at, earlier)) this.adults.set(id, line);
    return { line, before: recent.filter((l) => at - l.at < TALK).slice(-LINES) };
  }
  /** Whether it is a strike. Without Jev Claude hears all of it. Before anybody is cut off it is written down once more, without a hint of what to expect, and the large one decides on both: nobody gets a strike for a word that was misheard. role: how much it sounds like a real cabbie, if we want to know and Jev has said. twice: it is none by itself, but their second insult. That is looked for where Jev or the small one saw an attack. shields: it matters whether somebody there may be under 18. Then Claude hears all of it as well: a hint has no word that Jev would notice. The same goes for a disability as an insult, «τραβέλι» and asking a driver for sex (`slurs`). early: whether the small one may already look if several go for one (`pack`). */
  private async rule(said: Line, before: Line[], cabbies: boolean, again: () => Promise<string>, shields: boolean, early: boolean): Promise<Ruled> {
    const { ears } = this.o, none = { verdict: 'none', why: '' } as const;
    const jev = await ears.doubt(said.text, cabbies).catch((e) => console.warn('[wireless] Jev:', why(e).slice(0, 40))); // no more of it: it could have the words in it
    const role = jev?.role ?? null, doubt = jev ? Math.max(...Object.values(jev.doubt)) : null, hunted = (this.hunted.get(said.id!) ?? 0) > said.at;
    if (jev) said.doubt = Math.max(jev.doubt.attack, jev.doubt.hate, jev.doubt.filth);
    said.hard = jev?.doubt.attack ?? 0;
    said.scorn = (jev?.doubt.hate ?? 0) >= SCORN;
    said.lewd = (jev?.doubt.filth ?? 0) >= LEWD;
    said.bare = (jev?.tells ?? 1) < TELLING;
    const several = early ? this.crowd(said) : null;
    if (several) said.gang = ears.ganging(several); // beside the ruling: nobody is cut off later because of it
    const young = shields ? youths(said, this.lines.filter((l) => l.at <= said.at && said.at - l.at < TWICE && near(l, said.channel)), [...this.ages.values()]) : null;
    const old = young ? [...this.adults.values()].filter((a) => a.id !== said.id && a.at <= said.at && this.lines.some((l) => l.id === a.id && said.at - l.at < TWICE && near(l, said.channel))).slice(-ADULTS) : []; // who is called a child, and has said that they are none
    const heard = young ? [...new Set([...young, ...old, ...before])].sort((a, b) => a.at - b.at) : before;
    const slur = slurs(said.text);
    if (doubt !== null && doubt < DOUBT && !young && !slur) return { ...none, role };
    const small = grave(doubt, null) ? null : (await ears.referee(said, heard, !!young)).verdict;
    if (slur && small !== null && small !== 'none') said.scorn = true; // if it is no strike in the end, it is not thanked either
    if (grave(doubt, small)) {
      const text = await again(), r = text ? await ears.appeal(said, text, heard, hunted, !!young) : none;
      if (r.verdict !== 'none') return { ...r, worst: !!r.worst && !hunted && r.verdict !== 'contact', grave: !!r.grave && !hunted && r.verdict !== 'contact', role }; // whoever shouts back at several who go for them is off for no longer than for any other
      if (text && grave(doubt, null)) void ears.doubted(said, heard, hunted, !!young).catch((e) => console.warn('[wireless] doubted:', why(e))); // only counted, and nobody waits for it
    }
    const insult = (small === 'attack' || (jev?.doubt.attack ?? 0) >= RUDE) && !hunted ? await this.insulted(said, again) : null;
    return insult === null ? { ...none, role } : { verdict: 'attack', why: `Δεύτερη προσβολή μέσα σε ${TWICE / 60e3} λεπτά. ${insult}`.trim(), role, twice: true };
  }
  /** Asks the large Claude only if the small one thinks that there may be something (`first` in lib/settings.ts). null: it does not, and nobody has looked again. While that only watches both are asked, and the large one alone counts. looks: never fails, see `glance` in lib/talk/services.ts. */
  private async first<T>(what: 'list' | 'pack', looks: () => Promise<boolean>, asks: () => Promise<T>, found: (r: T) => boolean): Promise<T | null> {
    const { first } = await settled();
    if (first === 'off') return asks();
    const maybe = looks();
    if (first === 'on') return (await maybe) ? asks() : (this.o.ears.passed(what, false), null);
    const r = await asks();
    void maybe.then((yes) => yes || this.o.ears.passed(what, found(r))); // nobody waits for it
    return r;
  }
  /** Why, if this is their second insult within TWICE, and null if not. Whoever has just been cut off begins anew. */
  private async insulted(said: Line, again: () => Promise<string>): Promise<string | null> {
    const from = Math.max(said.at - TWICE, this.cut.get(said.id!) ?? 0), talk = this.lines.filter((l) => l.at > from && l.at <= said.at), own = talk.filter((l) => l.id === said.id), rude = own.filter((l) => l.rude);
    said.rude = said.at > from;
    if (!said.rude || !rude.length) return null;
    const heard = talk.filter((l) => l.id === said.id || [...rude, said].some((o) => Math.abs(o.at - l.at) < BY && near(l, o.channel))).map((l) => ({ licence: l.licence, text: l.text, mine: l.id === said.id })), written = again();
    written.catch(() => {}); // while the small one looks nobody waits for it
    const r = await this.first('list', () => this.o.ears.suspect(heard), async () => { const text = await written; return text ? this.o.ears.insults(heard, text) : { lines: null, why: '' }; }, (r) => second(r.lines ?? [], own.length));
    if (!r) return null; // they stay what may be insults: the small one may be wrong, and with the next one it looks again
    if (!r.lines) return (said.rude = false), null;
    own.forEach((l, i) => (l.rude = r.lines.includes(i + 1))); // what is none in its place is not asked about again
    return second(r.lines, own.length) ? r.why : null;
  }
  /** Why, if they go on courting a driver who does not want it, and null if not. Each of these lines may pass alone, so Claude reads all that they have said in that time, with what everybody else said there. Whoever has just been cut off begins anew. */
  private async presses(said: Line, again: () => Promise<string>): Promise<string | null> {
    if (!courts(said.text)) return null;
    for (const [who, l] of this.courted) if (said.at - l.at >= TWICE) this.courted.delete(who);
    const id = said.id!, from = Math.max(said.at - TWICE, this.cut.get(id) ?? 0), all = [...this.lines.filter((l) => l !== said && l.at > from && l.at <= said.at && (l.id === id || near(l, said.channel))), said], first = courting(all.map((l) => ({ text: l.text, own: l.id === id })));
    const last = this.courted.get(id), since = last ? all.filter((l) => l.at > last.at) : [];
    if (said.at <= from || first < 0 || (last && since.filter((l) => l.id === id && courts(l.text)).length < MORE && !since.some((l) => l.id !== id && refuses(l.text)))) return null;
    const talk = all.slice(Math.max(0, first - LED));
    const text = await again();
    if (!text) return null;
    const { lines, pressing, why } = await this.o.ears.presses(talk.map((l) => ({ licence: l.licence, text: l.text, mine: l.id === id })), text);
    if (pressing && second(lines, talk.filter((l) => l.id === id).length)) return why;
    return this.courted.set(id, said), null;
  }
  private async weigh({ id, licence, channel = 1, at, pieces, agreed }: Spoken, file: Uint8Array<ArrayBuffer>, secs: number, { text, trouble }: { text: string; trouble: string | null }, { line, before }: { line: Line; before: Line[] }) {
    if (!text && !trouble && !(agreed && secs >= NOISE)) return; // only noise
    const city = this.o.city ?? FIRST, then = sql`${new Date(at).toISOString()}::timestamptz`;
    if (licence === BASE) return void (await rows(sql`insert into talks (city, channel, at, secs, text, trouble) values (${city}, ${channel}::int, ${then}, ${secs}::real, ${text}, ${trouble}) returning id`));
    const now = this.o.now?.() ?? Date.now(), { thanks, guard, courting: own, first } = await settled(), wooing = lower(guard, own);
    let r: Ruled = { verdict: 'none', why: '', role: null }, written: Promise<string> | undefined, child: string | null = null, extreme: { why: string; sure: boolean } | null = null, press: string | null = null;
    const again = () => (written ??= this.o.ears.words(file, secs, { terms: [] }));
    if (text && guard === 'on') void this.grim(line, before, again).catch((e) => console.warn('[wireless] danger:', why(e))); // nobody waits for it, and it is asked however late it is
    if (text && now - at > LATE) trouble = 'Άργησε, και δεν ελέγχθηκε.';
    else if (text) [r, child, extreme, press] = await Promise.all([this.rule(line, before, thanks === 'on', again, guard === 'on', guard !== 'off' && first === 'on').catch((e) => ((trouble = why(e)), r)), guard === 'off' ? null : this.child(line, before, again).catch((e) => (console.warn('[wireless] age:', why(e)), null)), guard === 'off' ? null : this.extreme(line, before, again, () => this.o.ears.words(file, secs, { terms: [], model: OTHER })).catch((e) => (console.warn('[wireless] extreme:', why(e)), null)), wooing === 'off' ? null : this.presses(line, again).catch((e) => (console.warn('[wireless] press:', why(e)), null))]);
    if (press !== null) press = `${PRESSED} ${press}`.trim(), wooing === 'on' && r.verdict === 'none' && (r = { ...r, verdict: 'attack', why: press, press: true });
    const ever = !!extreme?.sure && guard === 'on', kind: Kind | null = ever ? 'extreme' : r.verdict === 'none' ? null : r.verdict, had = kind && !ever ? await strikes(id) : [], quiet = kind ? (await settled()).quiet[id] : 0, fresh = !kind || (ever ? !(quiet >= EXTREME) : !(quiet > at)); // what they said before they were cut off for the last one is still the same outburst
    const same = kind === 'contact' && fresh && (this.warned.get(id) ?? 0) > at, warn = kind === 'contact' && fresh && !same && guard === 'on' && child === null && (await this.warns(line, again).catch((e) => (console.warn('[wireless] swap:', why(e)), false))), counts = fresh && !same && !warn;
    const role = kind ? null : r.role, told = !kind && !line.scorn && !!text && channel !== 2 && channel < ROOM && thanks === 'on' && !!this.o.report?.({ id, licence, at, channel }, text); // whoever attacks somebody is not thanked for the traffic report that came with it. News of the street belong on the first channel, where the work is, or on the third, among those who know the streets: on the second, for chatter, they bring nothing and mark nothing, and neither do they among friends in a room of their own, where good words bring no star either: nobody else hears them
    const good = told ? { outcome: 'told' as const, first: false } : role !== null && role >= ENOUGH && channel < ROOM && !line.scorn && !line.lewd ? (line.bare ? { outcome: 'bare' as const, first: false } : await due(id, at)) : null;
    const [kept] = await rows<{ id: string }>(sql`
      insert into talks (city, channel, player_id, licence, at, secs, text, strike, why, counts, trouble, role, thanks, back) select ${city}, ${channel}::int, id, ${licence}::int, ${then}, ${secs}::real, ${text}, ${kind ?? (child !== null && guard === 'on' ? 'young' : null)}, ${ever ? extreme!.why : kind ? `${warn ? `${WARNED} ` : ''}${r.why}` : noted(child === null && extreme === null ? wooing : guard, child ?? (extreme && `${extreme.sure ? '' : UNSURE}${extreme.why}`) ?? press)}, ${kind || child === null ? counts : false}, ${trouble}, ${role}::real, ${good && good.outcome}, ${warn ? new Date(at).toISOString() : null}::timestamptz
      from players where id = ${id} returning id`); // whoever has had everything about them deleted is not there any more
    if (!kept) return;
    if (trouble && line.doubt !== undefined) await rows(sql`update talks set doubt = ${line.doubt}::real where id = ${kept.id} returning id`).catch((e) => { if (!early(e)) console.warn('[wireless] doubt:', why(e)); }); // by itself: a city may start before the main machine has brought the column
    if (agreed) await tape(kept.id, at, agreed, pieces).catch((e) => console.warn('[wireless] tape:', why(e)));
    if (good?.outcome === 'sent') this.o.thank?.(id);
    if (role !== null || told) await tally(good && good.outcome, !!good?.first);
    Object.assign(line, { row: kept.id, role, loose: role !== null && role < LOOSE && text.split(' ').length > 2, ...(kind && { strike: kind }), ...(r.twice && !ever && { twice: true }) });
    if (kind === 'extreme') counts && (await this.bar(line));
    else if (kind && counts) await this.off(line, had, { kind, ...(r.twice && { twice: true }), ...(r.press && { press: true }) }, r.grave ? GRAVE.mins : r.worst ? WORST.mins : 0);
    else if (warn) {
      this.warned.set(id, this.o.now?.() ?? Date.now());
      this.o.told(id, { swap: true, next: cut(had.length + 1).mins * 60 }, channel || 1);
    }
    if (guard === 'on') await this.keep(line, child !== null);
    if (guard !== 'off') await this.pack(line, guard === 'on').catch((e) => console.warn('[wireless] pack:', why(e)));
    if (!kind && child === null) await this.idle(line).catch((e) => console.warn('[wireless] idle:', why(e)));
    if (!kind && child === null) await this.company(line).catch((e) => console.warn('[wireless] company:', why(e)));
  }
  /** Takes them off the air for what they have said. had: the strikes that they had before, the last one first. least: for so many minutes at least, if it is one of the worst. */
  private async off(said: Line, had: Had[], how: Pick<Strike, 'kind' | 'twice' | 'pack' | 'press'>, least = 0) {
    const id = said.id!, n = had.length + 1, ended = Math.max(0, ...had.map((h) => h.back ?? 0)), again = said.at >= ended && said.at - ended < SOON;
    const mins = Math.max(cut(n).mins, again ? HASTY.mins : 0, least), next = cut(n + 1).mins, from = this.o.now?.() ?? Date.now(), until = from + mins * 60e3;
    this.cut.set(id, from);
    await quieten(id, until); // the city hears of it at once, and if they speak at this moment it ends there
    await rows(sql`update talks set back = ${new Date(until).toISOString()}::timestamptz where id = ${said.row} returning id`);
    this.o.told(id, { secs: mins * 60, next: Math.max(mins, next) * 60, ...(Math.max(mins, next) < HASTY.mins && { soon: HASTY.mins * 60, within: SOON / 1000 }), ...(again && mins > cut(n).mins ? { again: true } : least > cut(n).mins && { worst: true, who: id.slice(0, 8) }), ...how }, said.channel || 1);
  }
  /** Out of the game for good, for having spoken for Golden Dawn, Kasidiaris or the Nazis (the owner, 1 Jan 2027; until then only off the air), and off the air as well, also for a new browser at that address (lib/bans.ts). It is a strike like the others, only without an end. */
  private async bar(said: Line) {
    const id = said.id!, from = this.o.now?.() ?? Date.now();
    this.cut.set(id, from);
    for (const one of await both(id)) await hold('quiet', one, EXTREME); // first, so that nobody goes on speaking if anything fails after it. What a pass still owes them is written down with the ban, whose letter says what has happened
    await rows(sql`update talks set back = ${new Date(EXTREME).toISOString()}::timestamptz where id = ${said.row} returning id`);
    this.o.told(id, { secs: Math.ceil((EXTREME - from) / 1000), extreme: true, ai: true, who: id.slice(0, 8) }, said.channel || 1);
    await ban(id, EXTREME);
  }
  /** Whether they keep singing or chattering on the first channel while there is a second one. Then they read once, in a friendly way, that there is room for it there. It is no strike, and nobody writes it down.
   *  Nobody is to read it by mistake (the owner, 27 Dec 2026), so most of what they have said lately has to be loose before Claude is asked, and then Claude names each line.
   *  Whoever goes on singing after that is taken to the second one (the owner, 30 Dec 2026): it takes as much again, only of what they have said since, and all of it songs. Chatter alone moves nobody. */
  private async idle(said: Line) {
    if (!said.loose || said.channel > 1 || !this.o.two?.()) return;
    for (const [who, { at, told }] of this.idled) if (said.at - at >= (told ? AGAIN : TWICE)) this.idled.delete(who);
    const id = said.id!, was = this.idled.get(id), from = Math.max(was?.at ?? 0, said.at - TWICE);
    if (was && !was.told) return;
    const talk = this.lines.filter((l) => l.channel < 2 && l.at <= said.at && l.at > from), own = talk.filter((l) => l.id === id), loose = own.filter((l) => l.loose);
    if (loose.length < OFTEN || loose.length < own.length * 0.7 || said.at - loose[0].at < STEADY) return;
    const now = { at: said.at, told: !!was };
    this.idled.set(id, now);
    const { lines, songs } = await this.o.ears.idle(talk.map((l) => ({ licence: l.licence, text: l.text, mine: l.id === id })));
    if (!constant(was ? songs : lines, own.length)) return;
    now.told = true;
    this.o.roomy?.(id, !!was);
  }
  /** Whether a few of them on the first channel have fallen into chatting with each other. Then all of them read at once that there is room for it on the second, which opens for them if it is closed, so that they find each other there: whoever went alone called out to nobody and came back. As little comes of it as of `idle`.
   *  Claude is only asked when it may well be so: that many have said enough in the last minutes, over two of them at least, and little of it in role. Not while somebody has just got a strike there, and not when an admin talks with them. */
  private async company(said: Line) {
    if (said.channel > 1 || said.at - this.met < APART || !this.o.free) return;
    const talk = this.lines.filter((l) => l.channel < 2 && l.at <= said.at && said.at - l.at < WHILE);
    if (talk.some((l) => l.strike || !l.id)) return;
    const some = [...new Set(talk.map((l) => l.id!))].filter((id) => {
      const own = talk.filter((l) => l.id === id), roles = own.flatMap((l) => l.role ?? []);
      return own.length >= CHATS && roles.length > 0 && roles.reduce((a, b) => a + b) / roles.length < LAX;
    }), first = talk.find((l) => some.includes(l.id!));
    if (some.length < CHATS || !some.includes(said.id!) || said.at - first!.at < STEADY || this.o.free(some).length < 2) return;
    this.met = said.at;
    const { lines } = await this.o.ears.company(talk.map((l) => ({ licence: l.licence, text: l.text }))), all = chatting(lines, talk.map((l) => l.id!));
    if (all.length) this.o.company?.(all);
  }
  /** Why, if they have just said that they are a child, and null if not. */
  private async child(said: Line, before: Line[], again: () => Promise<string>): Promise<string | null> {
    if (!childish(said.text, said.at, before.map((l) => ({ text: l.text, at: l.at, own: l.id === said.id })))) return null;
    const text = await again(), r = text ? await this.o.ears.young(said, text, before) : null;
    return r?.young ? r.why : null;
  }
  /** Why, if they have just spoken for Golden Dawn, Kasidiaris or the Nazis, and null if not. Both writings are by one and the same model, which may mishear a word twice, as it did on 31 Dec 2026 with somebody who only asked for opinions. So another model (OTHER) writes it down as well, and sure is whether the large one says the same with that. Only then does anything happen to them. */
  private async extreme(said: Line, before: Line[], again: () => Promise<string>, other: () => Promise<string>): Promise<{ why: string; sure: boolean } | null> {
    if (!extremist(said.text, said.at, before)) return null;
    const text = await again(), r = text ? await this.o.ears.extreme(said, text, before) : null;
    if (!r?.supports) return null;
    const third = await other().catch((e) => (console.warn('[wireless] third writing:', why(e)), '')), sure = !!third && (await this.o.ears.extreme({ ...said, text: third }, third, before).catch((e) => (console.warn('[wireless] third look:', why(e)), { supports: false }))).supports;
    return { why: r.why, sure };
  }
  /** Calls an admin if somebody may mean to kill or badly hurt a real person. Whether it is a strike as well is another question. */
  private async grim(said: Line, before: Line[], again: () => Promise<string>) {
    if (!deadly(said.text)) return;
    const text = await again();
    if (text && (await this.o.ears.grim(said, text, before)).danger) this.o.alarm?.('danger', said.at);
  }
  /** Whether they only read that contacts are not allowed: it is their first time in SPAN, both sides are fine with it, and nobody who has talked there is under 18, by what they have said of themselves in all the time that is kept. Read from the table, which goes further back than `lines` and is still there after a restart. If anything goes wrong it is a strike. */
  private async warns(said: Line, again: () => Promise<string>): Promise<boolean> {
    const id = said.id!, first = this.lines[0]?.at ?? said.at;
    if ((await rows(sql`select 1 as yes from talks where ${behind(id)} and strike = 'contact' and (counts or back = at) and at > now() - make_interval(days => ${SPAN}) limit 1`)).length) return false;
    const old = await rows<{ id: string | null; licence: number | null; text: string; at: number; channel: Channel | 0 }>(sql`
      select player_id as id, licence, text, (extract(epoch from at) * 1000)::float8 as at, channel from talks
      where city = ${this.o.city ?? FIRST} and text <> '' and at < ${new Date(first).toISOString()}::timestamptz and at > ${new Date(said.at - SWAP).toISOString()}::timestamptz order by at desc limit ${SWAPPED}`);
    const earlier = [...old.reverse().map((l) => ({ ...l, licence: l.licence ?? (BASE as Heard['licence']) })), ...this.lines.filter((l) => l !== said && l.at <= said.at)].filter((l) => l.id === id || near(l as Line, said.channel)), talk = [...earlier, said].slice(-SWAPPED);
    const who = [...new Set(talk.flatMap((l) => l.id ?? []))], told = await rows<{ id: string; licence: number; text: string; at: number; young: boolean }>(sql`
      select player_id as id, licence, text, (extract(epoch from at) * 1000)::float8 as at, coalesce(strike = 'young', false) as young from talks where player_id = any (${sql.param(`{${who.join(',')}}`)}::uuid[]) and ${young(sql`at`)} order by at`);
    if (told.some((l) => l.young) || who.some((p) => this.children.has(p))) return false;
    const ages = told.filter((l) => l.at < talk[0].at && minor(l.text, l.at, [])).slice(-AGES); // «βλέπω εδώ και πέντε χρόνια» is among them, so Claude decides
    const text = await again();
    return !!text && (await this.o.ears.swaps([...ages, ...talk].map((l) => ({ licence: l.licence, text: l.text, mine: l.id === id })), text)).friendly;
  }
  /** Looks after a child: takes them off the air, and has an admin called when somebody wants to reach one outside of the game, before they have said it or after. */
  private async keep(said: Line, child: boolean) {
    const id = said.id!, those = this.lines.filter((l) => said.at - l.at < TWICE && l.at <= said.at); // on all channels: they may have gone over to another one since
    if (child) {
      this.children.set(id, said.at);
      await quieten(id, MINOR);
      this.o.told(id, { secs: Math.ceil((MINOR - (this.o.now?.() ?? Date.now())) / 1000), young: true, who: id.slice(0, 8) }, said.channel || 1);
    }
    const contact = child ? those.some((l) => l.strike === 'contact') : said.strike === 'contact' && those.some((l) => l.id !== id && this.children.has(l.id!));
    if (child || contact) this.o.alarm?.(contact ? 'contact' : 'young', said.at);
  }
  /** The last minutes, if several may be going for one there and it is time to ask, and null if not. */
  private crowd(said: Line) {
    const talk = this.lines.filter((l) => l.at <= said.at && said.at - l.at < WITHIN && near(l, said.channel)).slice(-READ), last = this.asked.get(said.channel);
    return said.hard < HARD || (last && said.at - last.at < (last.who.has(said.id) ? QUIET : JOINS)) || !crowded(talk) ? null : talk;
  }
  /** Several against one: whoever takes part gets a strike for the last thing that they said to it, also those whose lines passed one by one, and nobody a second one for what was said before they were cut off. acts: or it is only written down. */
  private async pack(said: Line, acts: boolean) {
    const talk = this.crowd(said), asked = { at: said.at, who: new Set(talk?.filter((l) => l.hard >= HARD).map((l) => l.id)) };
    if (!talk) return;
    const r = await this.first('pack', () => (said.gang ??= this.o.ears.ganging(talk)), async () => {
      if (!this.crowd(said)) return null; // while the small one looked somebody else's line has been asked about
      this.asked.set(said.channel, asked); // not before: when the small one has found nothing the next line is looked at again
      return this.o.ears.pack(talk);
    }, (r) => !!r && !!hunters(talk, r)), found = r && hunters(talk, r);
    if (!found) return;
    const { target, by } = found, reason = `${PACKED} ${r.why}`.trim();
    if (target) asked.who.add(target.id); // that they shout back now is nothing new
    if (acts && target) {
      this.hunted.set(target.id!, said.at + HUNTED);
      for (const l of talk) if (l.id === target.id && l.twice && l.row) await forgive(l.row); // they had answered twice before anybody saw what was going on
    }
    let some = false;
    for (const l of by) {
      if (!l.row || l.strike || (this.cut.get(l.id!) ?? 0) >= l.at) continue;
      if (!acts) { await rows(sql`update talks set why = ${noted('watch', reason)} where id = ${l.row} and strike is null returning id`); continue; }
      const had = await strikes(l.id!);
      if ((await settled()).quiet[l.id!] > l.at) continue;
      if (!(await rows(sql`update talks set strike = 'attack', why = ${reason}, counts = true where id = ${l.row} and strike is null returning id`)).length) continue;
      l.strike = 'attack', some = true;
      await this.off(l, had, { kind: 'attack', pack: true });
    }
    if (some) this.o.alarm?.('pack', said.at);
  }
}

/** at: when they said it. back: until when that took them off the air, if we know. */
export type Had = { at: number; back: number | null };
/** The strikes that still count for somebody, the last one first. Also those that came with a pass. */
export const strikes = (player: string) => rows<Had>(sql`select (extract(epoch from at) * 1000)::float8 as at, (extract(epoch from back) * 1000)::float8 as back from talks where ${behind(player)} and strike is not null and counts and at > now() - make_interval(days => ${SPAN}) order by at desc`);

/** The last quarrel: at least MANY strikes with not more than NEAR minutes from the first to the last of any MANY of them, whoever got them, in the same city: each has a channel of its own. Null: there was none in the last hours. */
const MANY = 3, NEAR = 10;
export async function quarrel(hours = 6) {
  const every = await rows<{ player: string; at: number; city: string }>(sql`select player_id as player, (extract(epoch from at) * 1000)::float8 as at, city from talks where strike is not null and counts and at > now() - make_interval(hours => ${hours}) order by at`);
  return [...new Set(every.map((t) => t.city))].flatMap((city) => last(every.filter((t) => t.city === city)) ?? []).sort((a, b) => b.to - a.to)[0] ?? null;
}
function last(all: { player: string; at: number; city: string }[]) {
  const close = (i: number) => i >= MANY - 1 && all[i].at - all[i - MANY + 1].at <= NEAR * 60e3, end = all.findLastIndex((_, i) => close(i));
  if (end < 0) return null;
  let from = end;
  while (close(from - 1)) from--;
  const those = all.slice(from - MANY + 1, end + 1);
  return { city: those[0].city, strikes: those.length, drivers: new Set(those.map((t) => t.player)).size, from: those[0].at, to: all[end].at };
}

/** Off the air until then, or longer if they were already, or with 0 back on it. Also on the device to which they have just gone: it takes some seconds until what they said is judged. */
export async function quieten(who: string, until: number) {
  const all = await both(who);
  for (const one of all) await hold('quiet', one, until && Math.max(until, (await settled()).quiet[one] || 0));
  await owe('quiet', all, until);
}
/** An admin lets them speak again: they start anew. */
export async function pardon(who: string) {
  await rows(sql`update talks set counts = false where ${behind(who)} and strike is not null and counts returning id`);
  await quieten(who, 0), await readmit(who);
}
/** Whoever is kept out for what they said on the wireless may come in again. What an admin has decided stays. */
const readmit = async (who: string) => { for (const one of await both(who)) if ((await settled()).banned[one] === EXTREME) await hold('banned', one, 0); };
/** Who has these passes now. */
const having = async (passes: string[]) => new Map(passes.length ? (await rows<{ id: string; player: string }>(sql`select id, player_id as player from passes where ${inArray(sql`id`, passes)} and player_id is not null and ${GOOD}`)).map((p) => [p.id, p.player]) : []);
/** When somebody is back on the air at the latest, if it was the nth strike that cut them off. Longer than that is the word of an admin. */
const latest = (n: number, { at, back }: Had) => (back === null ? at + LATE + Math.min(cut(n).mins, HASTY.mins) * 60e3 : back + 1); // without an end it is from before that was written down, when a day was the most: a week is an admin's word. And a stamp in the table has no fractions of a millisecond
/** For how long the nth strike took them off the air. It begins when it has been judged, some seconds after what they said. */
const took = (n: number, { at, back }: Had) => (back === null ? cut(n) : [...CUTS, ONCE].sort((a, b) => b.mins - a.mins).find((c) => back - at >= c.mins * 60e3) ?? BRIEF);
/** An admin takes one strike back, and if they are off the air for that one they may speak again. False: there is none, or it does not count anyway. */
export async function forgive(strike: string) {
  if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(strike)) return false;
  // n: which one it was, the same count as in wireless(). They may have given away the pass that the others came with
  const [r] = await rows<Had & { player: string; carried: string[]; n: number }>(sql`
    update talks t set counts = false where id = ${strike} and strike is not null and counts returning player_id as player, (extract(epoch from at) * 1000)::float8 as at, (extract(epoch from back) * 1000)::float8 as back, carried,
    (select count(*)::int from talks s where s.strike is not null and s.counts and s.at <= t.at and s.at > t.at - make_interval(days => ${SPAN}) and (s.player_id = t.player_id or s.carried && (t.carried || array(select id from passes where player_id = t.player_id and ${GOOD})))) as n`);
  if (!r) return false;
  const { quiet } = await settled();
  for (const who of new Set([r.player, ...(await having(r.carried)).values()])) if (!((await strikes(who))[0]?.at > r.at) && quiet[who] <= latest(r.n, r) && !sheltered(quiet[who])) await quieten(who, 0), r.back === EXTREME && (await readmit(who));
  return true;
}

/** Deletes what is old. The sound first, and whatever becomes of the rest. */
export async function prune() {
  await dropTapes().catch((e) => console.warn('[wireless] tapes:', why(e)));
  const old = sql`at < now() - make_interval(hours => ${KEEP})`;
  await rows(sql`delete from talks where ${old} and strike is null returning id`), await retire(KNOWN);
  await rows(sql`update talks set text = '', why = '', trouble = null where ${old} and (text <> '' or why <> '' or trouble is not null) returning id`);
  await rows(sql`update talks set doubt = null where ${old} and doubt is not null returning id`).catch((e) => { if (!early(e)) throw e; });
}

/** doubt: of a line that nobody could check, how much Jev alone took it for an attack, contempt or filth. beside: who had just been cut off at the same address (beside() in lib/bans.ts). channel: 0 is all of them, from the base. player, licence: null if it was an admin. taped: one can hear it as well. */
export type Talk = { id: string; city: string; channel: Channel | 0; player: string | null; licence: number | null; at: number; secs: number; text: string; strike: Mark | null; why: string; counts: boolean; trouble: string | null; doubt?: number | null; role: number | null; thanks: Outcome | null; amiss: boolean; taped: boolean; beside?: Beside };
export const CRIES = 3; // so many cries in one line, such as «Αχ! Αχ! Αχ!» or «Ωωω! Ααα!» ...
export const DRAWN = 6; // ... that is at least so many seconds long, may be somebody who moans on the wireless (the owner, 31 Dec 2026). It may also be a song or a joke: nobody is cut off for it, a person listens
const SOUND = '(^|[^α-ωa-z])((α+|ω+)χ+|α{2,}|ω{2,}|ο{2,}|ι{2,}|η{2,}|υ{2,}|ου{2,}|a+h+|o+h+|a{2,}|o{2,}|([αω]|ε{2,}|μ{2,})(?=!))(?=$|[^α-ωa-z])'; // «εεε» and «μμμ» are how people think aloud: only with an exclamation mark
// Shouting is allowed, and the owner heard «Ααα! Ααα! Ααα!» as that (1 Jan 2027). So one of the cries has to be a sigh, and they are not all «ωχ», which drivers say at a roadblock or a crash
const SIGH = '(^|[^α-ωa-z])(α+χ+|ω+χ+|a+h+|o+h+)(?=$|[^α-ωa-z])', OUCH = '(^|[^α-ωa-z])ω+χ+(?=$|[^α-ωa-z])';
/** cries: what may be moaning, by what was written down of it. Whatever has not a word written down is not among them. guarded: a child, support for Golden Dawn, Kasidiaris or the Nazis, several against one, one who does not let go of another, and what would have been one while that only watches. in_role: also those that brought nothing, because the driver had been thanked shortly before, or often enough. */
export const ONLY = ['strikes', 'guarded', 'cries', 'unchecked', 'thanked', 'in_role', 'not_in_role', 'marked_wrong'] as const;
const THOSE = { strikes: sql`t.strike is not null`, guarded: sql`(t.strike in ('young', 'extreme') or t.strike is null and t.why <> '' or t.why like ${`${PACKED}%`} or t.why like ${`${PRESSED}%`})`, cries: sql`(t.secs >= ${DRAWN}::int and t.player_id is not null and regexp_count(${plain(sql`t.text`)}, ${SOUND}) >= greatest(${CRIES}::int, 1 + regexp_count(${plain(sql`t.text`)}, ${OUCH})) and ${plain(sql`t.text`)} ~ ${SIGH})`, unchecked: sql`t.trouble is not null`, thanked: sql`t.thanks = 'sent'`, in_role: sql`t.thanks is not null`, not_in_role: sql`t.role is not null and t.thanks is null`, marked_wrong: sql`t.amiss` };
/** What an admin looks for in what was said. channel: what whoever is on it has heard, so also an admin, or `friends`: what was said on any of those that a few friends have for themselves. at: around that moment. minutes: only the last so many. page: further back, from the last thing said. What nobody could check comes with the likeliest attacks first, unless it is around a moment. */
export type Look = { city?: string; channel?: Channel | 'friends'; player?: string; text?: string; only?: (typeof ONLY)[number]; at?: number; minutes?: number; page?: number };
const PAGE = 100, AROUND = 40; // before that moment, and as many after it
const talk = sql`t.id, t.city, t.channel, t.player_id as player, t.licence, (extract(epoch from t.at) * 1000)::float8 as at, t.secs, t.strike, t.counts, t.role, t.thanks, t.amiss, exists (select from tapes where talk_id = t.id and ${young(sql`tapes.at`)}) as taped`, fresh = young(sql`t.at`);

const from = ({ city, channel, player, text = '', only, minutes }: Look) => sql`from talks t where ${fresh} and ${holds(sql`t.text`, text)} ${city ? sql`and t.city = ${city}` : sql``} ${channel === 'friends' ? sql`and t.channel >= ${ROOM}::int` : channel ? sql`and t.channel in (0, ${channel}::int)` : sql``} ${player ? sql`and t.player_id = ${player}` : sql``} ${only ? sql`and ${THOSE[only]}` : sql``} ${minutes ? sql`and t.at > now() - make_interval(mins => ${minutes})` : sql``}`;

const pointed = async (talks: Talk[]) => { const by = await beside(talks.map((t) => t.id), (await settled()).quiet); return talks.map((t) => ({ ...t, ...(by.has(t.id) && { beside: by.get(t.id) }) })); };
/** What was said in the last 48 hours. The latest first, of what nobody could check the likeliest attacks, or around a moment in the order in which it was said. sooner, later: there is more on that side. of: how much there is, not known around a moment. */
export async function transcript({ at, page = 0, ...look }: Look = {}) {
  const those = from(look), what = sql`${talk}, t.text, t.why, t.trouble, t.doubt`;
  if (at !== undefined) {
    const then = sql`${new Date(at).toISOString()}::timestamptz`;
    const [past, next] = await Promise.all([rows<Talk>(sql`select ${what} ${those} and t.at <= ${then} order by t.at desc, t.id limit ${AROUND + 1}`), rows<Talk>(sql`select ${what} ${those} and t.at > ${then} order by t.at, t.id desc limit ${AROUND + 1}`)]);
    return { talks: await pointed([...past.slice(0, AROUND).reverse(), ...next.slice(0, AROUND)]), sooner: past.length > AROUND, later: next.length > AROUND, of: null };
  }
  const [list, [{ of }]] = await Promise.all([rows<Talk>(sql`select ${what} ${those} order by ${look.only === 'unchecked' ? sql`t.doubt desc nulls last,` : sql``} t.at desc, t.id limit ${PAGE} offset ${page * PAGE}`), rows<{ of: number }>(sql`select count(*)::int as of ${those}`)]);
  return { talks: await pointed(list), sooner: of > (page + 1) * PAGE, later: page > 0, of };
}

export const QUARTER = 15 * 60e3;
/** When it was said: how many lines there are in each quarter of an hour that is kept, the last one being the one that has just begun. two, three: how many of those were said on the second channel, and on the third. since: when the first of them began. */
export async function quarters(look: Look = {}) {
  const now = Math.floor(Date.now() / QUARTER), n = (KEEP * 3600e3) / QUARTER, lines = Array<number>(n).fill(0), two = [...lines], three = [...lines];
  for (const r of await rows<{ q: number; n: number; two: number; three: number }>(sql`select floor(extract(epoch from t.at) * 1000 / ${QUARTER}::int)::int as q, count(*)::int as n, (count(*) filter (where t.channel = 2))::int as two, (count(*) filter (where t.channel = 3))::int as three ${from(look)} group by 1`)) if (r.q > now - n && r.q <= now) (lines[n - 1 - (now - r.q)] = r.n), (two[n - 1 - (now - r.q)] = r.two), (three[n - 1 - (now - r.q)] = r.three);
  return { since: (now - n + 1) * QUARTER, lines, two, three };
}
const hour = sql`t.at > now() - interval '1 hour'`, end = sql`(extract(epoch from t.at + make_interval(secs => t.secs)) * 1000)::float8`, each = (f: (n: Channel) => SQL) => sql.join(CHANNELS.map(f), sql`, `);
/** How much is said in each city: lines that are kept, those of the last hour, and when somebody was last heard, or 0. on: the same for each channel, the first one first. What an admin says to all counts on each. friends: those of the last hour on the channels of friends, and when somebody was last heard there. */
export const chatter = async () => (await rows<{ city: string; lines: number; hour: number; last: number; hours: number[]; lasts: number[]; rooms: number; room: number }>(sql`
  select t.city, count(*)::int as lines, (count(*) filter (where ${hour}))::int as hour, max(${end}) as last,
    json_build_array(${each((n) => sql`count(*) filter (where ${hour} and t.channel in (0, ${n}::int))`)}) as hours,
    json_build_array(${each((n) => sql`coalesce(max(${end}) filter (where t.channel in (0, ${n}::int)), 0)`)}) as lasts,
    (count(*) filter (where ${hour} and t.channel >= ${ROOM}::int))::int as rooms, coalesce(max(${end}) filter (where t.channel >= ${ROOM}::int), 0) as room
  from talks t where ${fresh} group by t.city`)).map(({ hours, lasts, ...c }) => ({ ...c, on: hours.map((n, i) => ({ hour: n, last: lasts[i] })) }));

/** One of the drivers with strikes. at: of those that count, the first one first. since: what they have said after the first one that was no strike, as far as it is still kept. */
export type Struck = { player: string; licence: number; at: number[]; kinds: Kind[]; since: number };
/** For /admin/wireless. strikes: all of the last week, also those that do not count, without the words once those are gone; nth: which one of theirs in SPAN it was, 0 if it does not count, and for how long that one took them off the air. And in off who may not speak now, and whether it was for a strike (ai), one of those that are for good (extreme), because they said that they are a child (young) or by an admin; the last one first (since). */
export async function wireless() {
  const [bad, after, { quiet, radio, moderate, tape: taping, thanks, guard, courting: own, second, third }] = await Promise.all([
    rows<Talk & { player: string; licence: number; carried: string[]; back: number | null }>(sql`select ${talk}, t.carried, (extract(epoch from t.back) * 1000)::float8 as back, case when ${fresh} then t.text else '' end as text, case when ${fresh} then t.why else '' end as why, null as trouble from talks t where t.strike is not null and t.at > now() - make_interval(days => ${KNOWN}) order by t.at desc limit 200`),
    rows<{ player: string; n: number }>(sql`
      select t.player_id as player, count(*)::int as n from talks t join (select player_id, min(at) as first from talks where strike is not null and counts and at > now() - make_interval(days => ${KNOWN}) group by player_id) f
      on f.player_id = t.player_id and t.at > f.first where t.strike is null and ${fresh} group by t.player_id`),
    settled(),
  ]), now = Date.now(), drivers = new Map<string, Struck>(), nth = new Map<string, number>();
  const count = bad.filter((t) => t.counts).reverse(), has = await having([...new Set(count.flatMap((t) => t.carried))]), theirs = (who: string) => (t: (typeof bad)[number]) => t.player === who || t.carried.some((p) => has.get(p) === who), still = (then: number) => (t: { at: number }) => t.at > then - SPAN * 24 * 3600e3;
  for (const [i, t] of count.entries()) {
    const d = drivers.get(t.player) || { player: t.player, licence: t.licence, at: [], kinds: [], since: after.find((a) => a.player === t.player)?.n || 0 };
    d.at.push(t.at), d.kinds.push(t.strike as Kind), (d.licence = t.licence), drivers.set(t.player, d);
    nth.set(t.id, 1 + count.slice(0, i).filter(still(t.at)).filter((s) => theirs(t.player)(s) || s.carried.some((p) => t.carried.includes(p))).length); // those that came with a pass made it longer
  }
  const silent = Object.entries(quiet).filter(([, until]) => until > now), day = 86400e3;
  const cut = new Map((await rows<{ id: string; at: number }>(sql`select player_id::text as id, (extract(epoch from max(cut_at)) * 1000)::float8 as at from addresses where cut_at is not null and player_id::text = any (${sql.param(`{${silent.map(([who]) => who).join(',')}}`)}::text[]) group by 1`)).map((c) => [c.id, c.at]));
  const off = silent.map(([who, until]) => {
    const own = count.filter(theirs(who)), last = own.at(-1), young = child(until, now), guard = sheltered(until), extreme = until === EXTREME, ai = !!last && !guard && until <= latest(nth.get(last.id)!, last), noted = cut.get(who) || 0;
    // Since when, or 0. By hand it is mostly for a day or a week (TERMS), so the end tells the beginning. With less than a day left it may have been the week: then their address has noted an earlier moment
    const week = until - now > day || (noted > until - 7 * day - 60e3 && noted < until - day - 60e3);
    const short = !week && noted > until - day + 60e3; // or for some hours
    const since = ai ? last.at : (young && !guard) || extreme ? (bad.find((t) => theirs(who)(t) && t.strike === (young ? 'young' : 'extreme'))?.at ?? noted) : until >= EVER || short ? noted : until - (week ? 7 : 1) * day;
    return { player: who, until, since, young, guard, extreme, licence: bad.find((t) => t.player === who)?.licence ?? null, strikes: last ? own.filter(still(last.at)).length : 0, ai };
  }).sort((a, b) => b.since - a.since || b.until - a.until);
  return { on: !!radio && moderate, radio: !!radio, moderate, tape: taping, thanks, guard, courting: own, second, third, strikes: bad.map(({ carried, back, ...t }) => { const n = nth.get(t.id) || 0; return { ...t, nth: n, off: !n ? '' : t.strike === 'extreme' ? 'για πάντα' : took(n, { at: t.at, back }).is }; }), drivers: [...drivers.values()], off };
}
