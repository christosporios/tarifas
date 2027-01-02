// The services behind the conversations.
//   ear    a one-time pass, so the browser can stream the microphone to ElevenLabs
//   quick  Jev: which recorded reaction fits, and is a full answer due?
//   think  Claude: the passenger's own words
//   judge  Claude Haiku: marks for the whole conversation
//   words, doubt, referee, appeal, insults, presses, young, extreme, grim, swaps, pack  ElevenLabs, Jev, Claude Haiku and Claude: what drivers say to each other on the wireless (lib/moderate.ts)
//   voice  ElevenLabs: those words, spoken
import type Anthropic from '@anthropic-ai/sdk';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { MAYBE } from '../../src/game/out.js';
import { PACK } from '../shield';
import { LETTERING, type Lettering, lettering, painted } from './lettering';
import { LOST, MARKS, OWN, WHICH, WHITHER, court, judge, noAsk, outAsk, passenger, quickAsk, scene, takeAsk, type Local, type Person, type Question, type Said } from './ask';
import { GANGS, type Gangs, SORTED, type Sorted, aimed, ganging, gangs, sorts, suspect } from './first';
import { naturally } from './natural';
import { type Used, type Who, bill as billed } from './prices';
import { DOUBTS, EXTREME, GRIM, IDLE, INSULTS, JUDGED, PACKED, PRESSES, ROLE, RULING, SONGS, SWAPS, TELLS, YOUNG, appeal, asked, chatting, company, extreme, game, grim, idle, insults, numbered, often, pack, presses, sieve, swaps, talked, young, type Air, type Heard, type Judged, type Ruling } from './referee';
import { type Cast, type Read, TOLD, type Told, reads, teller } from './teller';
import { ACCENT, CAREFUL, RATE, SPEAKS, VOICE } from './voices';

export const MODEL = 'claude-opus-5-6';
/** Forty times cheaper, and good enough to give marks. */
const SMALL = 'claude-haiku-5-5';
/** A version before the newest Sonnet, for the same price, and the only large one that can do without thinking first. */
const CALM = 'claude-sonnet-5-5';
/** Who can write a passenger's line, and under which name what they use is counted: each has its own price in lib/talk/prices.ts. Players hear MODEL, or Sonnet while lib/writer.ts says so. All of them can be tried with try_passenger (lib/mcp.ts). */
export const WRITERS = { [MODEL]: 'claude', 'claude-sonnet-5-6': 'sonnet', [CALM]: 'sonnet', [SMALL]: 'haiku' } as const;
export type Writer = keyof typeof WRITERS;
/** What can be tried with a writer. rules: in place of `passenger`. add: said once more at the very end. thinks: whether it may think first, which only the small one can leave out.
 *  mark: they write a few notes first, and what they say comes after this. Nobody hears the notes, aside gets them. */
export type Trial = { model?: Writer; effort?: 'low' | 'medium' | 'high'; rules?: string; add?: string; thinks?: boolean; mark?: string; aside?: (notes: string) => void };
const SURE = 0.6, CERTAIN = 0.8; // of Jev, from 0 to 1
const GLANCE = 3000; // milliseconds that the first look at a talk may take, because somebody waits for the cut: mostly it takes less than one, and longer when there is much to name
const ONCE = { model: MODEL, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } satisfies Partial<Anthropic.Beta.MessageCreateParams>;

/** What the services answer once an account has nothing left. */
export const DRY = /credit|quota|billing|usage limit/i;

export type Verdict = { absurd: number; real: number; taxi: number; funny: number; company?: number; mean: boolean; fits?: boolean; title: string; remark: string };
/** maybe: it could be about the way, but nobody can be sure. lost: how sure Jev was, for the log. */
export type Quick = { theme?: string | null; way?: string | null; maybe?: boolean; lost?: number; mood?: string | null; firm?: boolean; follow?: string | null; sure?: boolean; reply?: boolean; marks?: { absurd: number; real: number; taxi: number; company?: number; mean: boolean }; error?: string };
/** Only for trying it (try_first_look in lib/mcp.ts). rules: in place of its own. aside: gets what it has found. */
export type Look = { rules?: string; aside?: (found: unknown) => void };
export type Voice = ReturnType<Services['voice']>;
export type Services = ReturnType<typeof services>;
type Jev = Record<string, { choice: string; confidence: number; score: number; noul: number }>;

/** key: where the keys are. spent: told how much was used, for the statistics. */
/** air: of the city whose wireless it listens to. Whoever has nothing to do with that needs none. credit: told after each answer of Claude and Jev, and when one refuses because our account is empty (lib/spent.ts). Not for keys of the players' own. redo: only for trying it, changes what Claude is told (try_moderation in lib/mcp.ts). */
export function services(key: (name: string) => string, spent: (what: string, n: number) => void = () => {}, air?: Air, redo = (rules: string) => rules, credit?: (of: 'claude' | 'jev', empty: boolean) => void) {
  const there = () => { if (!air) throw new Error('the wireless of which city?'); return air; };
  let claude: Anthropic | undefined, claudeKey = '';
  /** Looks at every answer as it comes, also at those that are written piece by piece. A refusal for want of money is one of these numbers: in others may stand what somebody said. */
  const asks = async (of: 'claude' | 'jev', ...ask: Parameters<typeof fetch>) => {
    const r = await fetch(...ask);
    if (r.ok) credit?.(of, false);
    else if (credit && (r.status === 402 || ([400, 403, 429].includes(r.status) && DRY.test(await r.clone().text().catch(() => ''))))) credit(of, true);
    return r;
  };
  const client = async () => {
    const k = key('ANTHROPIC_API_KEY');
    if (!claude || k !== claudeKey) {
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      claude = new Anthropic({ ...(k && { apiKey: k }), maxRetries: 1, timeout: 20_000, fetch: (...ask) => asks('claude', ...ask) });
      claudeKey = k;
    }
    return claude;
  };
  const bill = (u: Used, who: Who, what: string) => { for (const [k, n] of Object.entries(billed(u, who, what))) spent(k, n); };
  const jev = async (state: object, questions: object, ms: number): Promise<Jev> => {
    const r = await asks('jev', 'https://api.typesafe.ai/v1/systemone', {
      method: 'POST', signal: AbortSignal.timeout(ms), headers: { authorization: 'Bearer ' + key('TYPESAFE_API_KEY'), 'content-type': 'application/json' }, body: JSON.stringify({ model: 'jev-latest', state, questions }),
    });
    if (!r.ok) throw new Error('Jev ' + r.status + ' ' + (await r.text()).slice(0, 300));
    return (await r.json()).answers;
  };
  /** what: what is asked for, also for the counts. */
  type Form = { rules: string; content: string; schema: object; what: string };
  const form = ({ rules, content, schema }: Form, ttl: '5m' | '1h') => ({
    ask: { max_tokens: 4000, system: [{ type: 'text' as const, text: redo(rules), cache_control: { type: 'ephemeral' as const, ttl } }], messages: [{ role: 'user' as const, content }] }, // the rules are the same every time, and most of what it reads
    format: { type: 'json_schema' as const, schema: schema as Record<string, unknown> },
  });
  const read = <T>(r: Anthropic.Message | Anthropic.Beta.BetaMessage, what: string): T => {
    if (r.stop_reason !== 'end_turn') throw new Error(`no ${what}: ${r.stop_reason}`);
    return JSON.parse(r.content.map((b) => (b.type === 'text' ? b.text : '')).join('')) as T;
  };
  /** Answers in JSON: the large one. Its rules stay in the cache for an hour, as the passengers' do. That costs more at first, and less from two questions in two hours on. */
  const large = async <T>(f: Form, effort: 'low' | 'medium' = 'low'): Promise<T> => {
    const { ask, format } = form(f, '1h'), r = await (await client()).beta.messages.create({ ...ask, ...ONCE, output_config: { effort, format } });
    bill(r.usage, 'claude', f.what);
    return read(r, f.what);
  };
  /** And the small one. Agents, plots and curses can sound worse than they are, and it has nobody to pass them on to: what it declines the large one gets. */
  const small = async <T>(f: Form): Promise<T> => {
    const { ask, format } = form(f, '5m'), r = await (await client()).messages.create({ ...ask, model: SMALL, output_config: { effort: 'medium', format } });
    bill(r.usage, 'haiku', f.what);
    return r.stop_reason === 'refusal' ? large(f) : read(r, f.what);
  };
  /** Whether the large one has to read a talk: the small one looks first, without thinking about it (lib/talk/first.ts). It is yes as well when it breaks, declines or takes too long. */
  const glance = async <T>(f: Form, finds: (r: T) => boolean, { rules = f.rules, aside }: Look = {}): Promise<boolean> => {
    try {
      const { ask, format } = form({ ...f, rules }, '5m'), r = await (await client()).messages.create({ ...ask, model: SMALL, thinking: { type: 'disabled' }, output_config: { effort: 'low', format } }, { timeout: GLANCE, maxRetries: 0 });
      bill(r.usage, 'haiku', f.what);
      const found = read<T>(r, f.what);
      aside?.(found);
      return finds(found);
    } catch (e) {
      console.warn('[wireless] first look:', (e as Error).message.slice(0, 80));
      return spent('first:broken', 1), true;
    }
  };
  return {
    can: () => ({
      hear: !!key('ELEVENLABS_API_KEY'), speak: !!key('ELEVENLABS_API_KEY'), quick: !!key('TYPESAFE_API_KEY'),
      think: !!key('ANTHROPIC_API_KEY') || existsSync(join(homedir(), '.config/anthropic/credentials')),
    }),
    /** The least that Claude can be asked, to see whether the key works. */
    async hello() {
      await (await client()).messages.create({ model: MODEL, max_tokens: 16, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Hi' }] });
    },
    /** Passes for one press of the key: for writing it down as it is said, and for the whole of it afterwards. */
    async ear(): Promise<{ token: string; whole: string }> {
      const [token, whole] = await Promise.all(['realtime_scribe?max_session_duration_seconds=120', 'batch_scribe'].map(async (what) => {
        const r = await fetch('https://api.elevenlabs.io/v1/single-use-token/' + what, { method: 'POST', headers: { 'xi-api-key': key('ELEVENLABS_API_KEY') } });
        if (!r.ok) throw new Error('ElevenLabs ' + r.status + ' ' + (await r.text()).slice(0, 300));
        return (await r.json()).token as string;
      }));
      return { token, whole };
    },
    async quick(q: Question): Promise<Quick> {
      const said = q.talk.at(-1)!.text, before = q.talk.at(-2)?.text || '';
      const a = await jev({ passenger_said: before, driver_said: said, already_asked: q.asked }, { ...quickAsk(q.at), ...(MAYBE.test(said) && outAsk), ...(q.fresh && noAsk), ...(q.sells && takeAsk) }, 1400), ten = (s: { score: number }) => Math.round((s.score / 3) * 100) / 10;
      // The map answers a question about the way, and at length. On 27 Dec 2026 one about the passenger's own life got the way explained, and then the address once more with a «καλησπέρα». So it has to be certain, or have the words for it. Of anything in between the passenger makes what they can, with the map in hand.
      const lost = a.lost.noul, words = LOST.test(said) || WHICH.test(said), asks = lost > (words || OWN.test(said) ? SURE : CERTAIN) || (lost > 0.38 && words);
      return {
        theme: a.theme.choice === 'none' ? null : a.theme.choice,
        way: a.take?.noul > SURE ? 'take' : a.no?.noul > 0.5 ? 'no' : a.out?.noul > 0.5 ? 'out' : asks ? (WHICH.test(said) ? 'turn' : WHITHER.test(said) ? 'again' : a.way.choice) : null,
        maybe: !asks && lost > 0.38, lost: Math.round(lost * 100) / 100,
        mood: a.mood.confidence > (a.mood.choice === 'cold' ? SURE : 0.42) ? a.mood.choice : null,
        firm: a.mood.confidence > SURE, // if not, only a word that suits nearly anything
        follow: a.follow.confidence > 0.45 ? a.follow.choice : null,
        sure: a.follow.confidence > SURE,
        reply: a.answer.noul > 0.4,
        marks: { absurd: ten(a.absurd), real: ten(a.real), taxi: ten(a.taxi), company: ten(a.company), mean: a.mood.choice === 'cold' && a.mood.confidence > SURE },
      };
    },
    /** The passenger's own words, piece by piece. begun: called when Claude has read it all and begins. It may think for a moment before the first word. The last one is for whoever is not written for as always (lib/writer.ts), and for trying something else. */
    async *think(q: Question, signal: AbortSignal, begun = () => {}, { model = MODEL, effort = 'low', rules = passenger(q.at), add = '', thinks = true, mark, aside }: Trial = {}) {
      const { kept, now: last } = scene(q), now = last + (add && '\n' + add), text = (t: string) => ({ type: 'text' as const, text: t }), cache_control = { type: 'ephemeral' as const }, system = [rules, ...(q.guide ? [`<role>${q.guide}</role>`] : [])];
      const s = (await client()).beta.messages.stream({
        // nobody stands in for the small one
        ...(model === SMALL ? { model, ...(!thinks && { thinking: { type: 'disabled' as const } }) } : { ...ONCE, model, ...(model === CALM && { thinking: { type: 'between_tools' as const } }) }), max_tokens: 1500, output_config: { effort },
        // two marks for the cache, or three. What is the same for every passenger and every player stays for an hour: it was read in anew after every five quiet minutes. So does what the first passenger of somebody new knows. This conversation so far stays for five minutes
        system: system.map((t) => ({ ...text(t), cache_control: { ...cache_control, ttl: '1h' as const } })),
        messages: [{ role: 'user', content: [...kept.map((t, i) => ({ ...text(t), ...(i === kept.length - 1 && { cache_control }) })), text(now)] }],
      }, { signal });
      // dropped half way it costs what was read and written until then; before the first word of it arrives, that is a guess
      let said = '', notes = '', whole = false, u: Used = { input_tokens: Math.round((now.length + kept.at(-1)!.length) / 3), cache_creation_input_tokens: 0, cache_read_input_tokens: Math.round((system.join('').length + kept.join('').length) / 3), output_tokens: 0 };
      try {
        for await (const e of s) {
          if (e.type === 'message_start') (u = { ...e.message.usage, output_tokens: 0 }), begun();
          if (e.type === 'message_delta') {
            u.output_tokens = e.usage.output_tokens;
            whole = true;
            if (e.delta.stop_reason === 'refusal') throw new Error('declined');
          }
          if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') {
            u.output_tokens += Math.ceil(e.delta.text.length / 2);
            let bit = e.delta.text;
            if (mark && !said) {
              const at = (notes += bit).indexOf(mark);
              if (at < 0 || !(bit = notes.slice(at + mark.length).trimStart())) continue;
              notes = notes.slice(0, at);
            }
            // below its line the small one sometimes writes what it thinks of it. Only a tourist's line has a second part
            const line = model === SMALL && !q.english && !q.pair && /^\s*\S.*(?=\n)/.exec(said + bit)?.[0];
            if (line) {
              yield line.slice(said.length);
              return;
            }
            said += bit;
            yield bit;
          }
        }
      } finally {
        if (mark) aside?.(notes.trim());
        bill(u, WRITERS[model], whole ? 'line' : 'dropped');
      }
    },
    async judge(talk: Said[], at: Local, person?: Person, to?: string): Promise<Verdict> {
      // claim: only for the one that gives the marks. Without writing it down first it found next to nothing that fitted: 3 of 217 talks, 2 Jan 2027
      const { claim: _, ...m } = await small<Verdict & { claim: string }>({ rules: judge(at), content: court(talk, at, person, to), schema: MARKS, what: 'verdict' });
      for (const k of ['absurd', 'real', 'taxi', 'funny', 'company'] as const) m[k] = Math.min(10, Math.max(0, m[k]!));
      return m;
    },
    /** The storyteller reads the last rides of one driver, and says what later passengers may bring up (lib/story.ts). */
    tell: (city: string, cast: Cast[], notebook: string, rides: Read[], from = 0) => large<Told>({ rules: teller(city, cast), content: reads(notebook, rides, from), schema: TOLD, what: 'story' }, 'medium'),
    /** What somebody said on the wireless. wav: all of it. terms: what they probably say, not more than 100, or each costs as much as 20 seconds. Nothing, if there was only noise. */
    async words(wav: Uint8Array<ArrayBuffer>, secs: number, { terms = often(there()), model = 'scribe_v3' }: { terms?: string[]; model?: string } = {}): Promise<string> {
      const f = new FormData();
      for (const [k, v] of Object.entries({ model_id: model, language_code: 'el', tag_audio_events: 'false', timestamps_granularity: 'none' })) f.set(k, v);
      for (const t of terms) f.append('keyterms', t);
      f.set('file', new Blob([wav], { type: 'audio/wav' }), 'air.wav');
      const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', body: f, signal: AbortSignal.timeout(20_000), headers: { 'xi-api-key': key('ELEVENLABS_API_KEY') } });
      if (!r.ok) throw new Error('ElevenLabs ' + r.status + ' ' + (await r.text()).slice(0, 300));
      spent('air-ms', secs * 1000);
      return (await r.json()).text.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
    },
    /** How likely each of the things that are not allowed there is, from 0 to 1. cabbies: and how much it sounds like a real cabbie, and not like somebody who talks about the game. tells: and how much there is in it. */
    async doubt(said: string, cabbies = false): Promise<{ doubt: Record<keyof typeof DOUBTS, number>; role: number | null; tells: number | null }> {
      const a = await jev({ said }, { ...DOUBTS, ...(cabbies && { role: ROLE, tells: TELLS, game: game(there()) }) }, 3000);
      return { doubt: { attack: a.attack.noul, hate: a.hate.noul, filth: a.filth.noul, contact: a.contact.noul }, role: a.role && a.game ? (a.role.noul + 1 - a.game.noul) / 2 : null, tells: a.tells?.noul ?? null };
    },
    /** Whether a text may stand on the doors of a cab (lettering.ts): the small one, and what that one refuses the large one reads anew. If the large one does not answer it stays refused. */
    async lettering(text: string): Promise<Lettering['verdict']> {
      const f = { rules: lettering, content: painted(text), schema: LETTERING, what: 'door' }, { verdict } = await small<Lettering>(f);
      return verdict === 'none' ? verdict : large<Lettering>(f).then((r) => r.verdict, () => verdict);
    },
    /** Whether it could be a strike. before: what was said just before it. youth: somebody else there may be under 18 (lib/shield.ts). */
    referee: (said: Heard, before: Heard[], youth = false) => (youth && spent('guard-youth', 1), small<Ruling>({ rules: sieve(there()), content: asked(said, before, undefined, false, youth), schema: RULING, what: 'ruling' })),
    /** Whether it is one: the large one has the last word, and says whether it is one of the worst. again: the same recording, written down once more. If the large one does not answer the small one has to do, which is not sure enough for more than the usual time. */
    appeal(said: Heard, again: string, before: Heard[], hunted = false, youth = false) {
      const f = { rules: appeal(there()), content: asked(said, before, again, hunted, youth), schema: JUDGED, what: 'appeal' };
      return large<Judged>(f).catch(async (): Promise<Judged> => ({ ...(await small<Judged>(f)), worst: false, grave: false }));
    },
    /** For the counts: the large one has let pass what looked bad. Would it have been a strike if the second writing had said the same as the first? missed: it would, so it passed because of what the second one heard. Nobody gets a strike for it and no words are kept. */
    async doubted(said: Heard, before: Heard[], hunted = false, youth = false) {
      const { verdict } = await large<Judged>({ rules: appeal(there()), content: asked(said, before, said.text, hunted, youth), schema: JUDGED, what: 'doubted' });
      spent(`again:${verdict === 'none' ? 'none' : 'missed'}`, 1);
    },
    /** In which of their last lines somebody insults another driver: the large one only. talk, again: see `talked`. */
    insults: (talk: Parameters<typeof talked>[0], again: string) => large<{ lines: number[]; why: string }>({ rules: insults(there()), content: talked(talk, again), schema: INSULTS, what: 'list' }),
    /** Whether the large one has to be asked that at all, and the same for `pack`: see `glance`. */
    suspect: (talk: Parameters<typeof talked>[0], look?: Look) => glance<Sorted>({ rules: sorts(there()), content: talked(talk), schema: SORTED, what: 'first-list' }, (r) => suspect(r, talk.filter((h) => h.mine).length), look),
    ganging: (talk: Heard[], look?: Look) => glance<Gangs>({ rules: gangs(there()), content: numbered(talk), schema: GANGS, what: 'first-pack' }, (r) => {
      const taxis = talk.map((h) => h.licence), yes = ganging(r, taxis, PACK);
      if (yes && !look && !aimed(r, taxis, PACK)) spent('first:pack:spread', 1);
      return yes;
    }, look),
    /** For the counts: the small one has found nothing there. missed: and the large one has. */
    passed: (what: 'list' | 'pack', missed: boolean) => spent(`first:${what}:${missed ? 'missed' : 'none'}`, 1),
    /** Whether somebody does not let go of a driver whom they court. Only asked when the words look like it (lib/shield.ts). */
    presses: (talk: Parameters<typeof talked>[0], again: string) => (spent('guard-press', 1), large<{ lines: number[]; pressing: boolean; why: string }>({ rules: presses(there()), content: talked(talk, again), schema: PRESSES, what: 'press' })),
    /** Whether somebody has said that they are a child. Only asked when the words look like it (lib/shield.ts). */
    young: (said: Heard, again: string, before: Heard[]) => (spent('guard-age', 1), large<{ young: boolean; why: string }>({ rules: young(there()), content: asked(said, before, again), schema: YOUNG, what: 'age' })),
    /** Whether somebody has spoken for Golden Dawn, Kasidiaris or the Nazis. Only asked when the words look like it (lib/shield.ts). */
    extreme: (said: Heard, again: string, before: Heard[]) => (spent('guard-extreme', 1), large<{ supports: boolean; why: string }>({ rules: extreme(there()), content: asked(said, before, again), schema: EXTREME, what: 'extreme' })),
    /** Whether somebody may mean to kill or badly hurt a real person. Only asked when the words look like it (lib/shield.ts). */
    grim: (said: Heard, again: string, before: Heard[]) => (spent('guard-danger', 1), large<{ danger: boolean; why: string }>({ rules: grim(there()), content: asked(said, before, again), schema: GRIM, what: 'danger' })),
    /** Whether somebody who has asked for a contact or given one out did it among people who get on. Only asked the first time (lib/moderate.ts). */
    swaps: (talk: Parameters<typeof talked>[0], again: string) => (spent('guard-swap', 1), large<{ friendly: boolean; why: string }>({ rules: swaps(there()), content: talked(talk, again), schema: SWAPS, what: 'swap' })),
    /** Whether several go for one: whom, and in which of these lines. */
    pack: (talk: Heard[]) => (spent('guard-pack', 1), large<{ target: number; lines: number[]; why: string }>({ rules: pack(there()), content: numbered(talk), schema: PACKED, what: 'pack' })),
    /** Which of their last lines are songs or chatter, and which of those are songs, if somebody keeps at it on the first channel while there is a second one. The small one looks first: if it finds less than half of them there is nothing to say, and nobody comes to harm if that is wrong. */
    async idle(talk: Parameters<typeof talked>[0]): Promise<{ lines: number[]; songs: number[] }> {
      const f = { rules: idle(there()), content: talked(talk), schema: SONGS, what: 'idle' };
      spent('air-idle', 1);
      return (await small<{ lines: number[] }>(f)).lines.length * 2 >= talk.filter((h) => h.mine).length ? large(f) : { lines: [], songs: [] };
    },
    /** Which of these lines are the chatter of a few drivers among themselves. The small one says no nearly every time, for a twentieth of a cent. */
    async company(talk: Heard[]): Promise<{ lines: number[] }> {
      const f = { rules: company(there()), content: numbered(talk), schema: IDLE, what: 'company' };
      spent('air-company', 1);
      return chatting((await small<{ lines: number[] }>(f)).lines, talk.map((h) => h.licence), true).length ? large(f) : { lines: [] };
    },
    /** A live voice. It connects at once, while the words are still being written. */
    voice(who: string, english: boolean, { format = `pcm_${RATE}`, what = 'answer' }: { format?: string; what?: 'answer' | 'fixed' | 'recorded' } = {}) { // what it reads, for the counts: an answer, or lines that are the same for everybody, read now (fixed) or once for all (recorded)
      const id = VOICE[who], ws = new WebSocket(`wss://api.elevenlabs.io/v1/text-to-dialogue/stream-input?model_id=${SPEAKS}&output_format=${format}&language_code=${english ? 'en' : 'el'}`);
      const send = (m: object) => void (ws.readyState === 1 && ws.send(JSON.stringify(m)));
      const open = new Promise<void>((ok) => {
        ws.onopen = () => (send({ voices: [id], xi_api_key: key('ELEVENLABS_API_KEY'), voice_settings: { stability: 0.45 } }), ok());
        ws.addEventListener('error', () => ok());
      });
      let accent = (!english && ACCENT[who]) || '';
      const speak = (text: string) => void (text && (spent('voice-letters', text.length), spent('letters:' + what, text.length), send({ inputs: [{ text, voice_id: id }] }))), greek = english ? null : naturally(CAREFUL.has(who));
      const say = (text: string) => { if (text) speak(accent + text), (accent = ''); };
      let ending = false;
      const v = {
        onaudio: null as ((base64: string) => void) | null,
        error: undefined as string | undefined,
        whole: false, // nothing is missing at the end
        over: new Promise<void>((ok) => {
          ws.onmessage = (e) => {
            const m = JSON.parse(e.data);
            if (m.audio) v.onaudio?.(m.audio);
            if (m.error) v.error = m.error;
            const last = m.is_final && ending; // the docs promise it only for the end, and not after what `now` asks for
            if (last) v.whole = !m.error;
            if (m.error || last) ok();
          };
          ws.onerror = () => ok();
          ws.onclose = (e) => ((v.error ??= e.reason || undefined), ok());
        }),
        write: async (text: string) => (await open, say(greek ? greek.more(text) : text)),
        /** What has been written is to be said already: the service waits for 40 letters and 8 words, or for the end. Not used by answer.ts since 1 Jan 2027: what came after it was often not said. */
        now: async () => (await open, send({ flush: true })),
        end: async () => (await open, (ending = true), say(greek?.end() ?? ''), send({ flush: true }), send({ close_socket: true })),
        close: () => ws.close(),
      };
      return v;
    },
  };
}
