// The services behind the conversations.
//   ear    a one-time pass, so the browser can stream the microphone to ElevenLabs
//   quick  Jev: which recorded reaction fits, and is a full answer due?
//   think  Claude: the passenger's own words
//   judge  Claude Haiku: marks for the whole conversation
//   words, doubt, referee, appeal  ElevenLabs, Jev, Claude Haiku and Claude: what drivers say to each other on the wireless (lib/moderate.ts)
//   voice  ElevenLabs: those words, spoken
import type Anthropic from '@anthropic-ai/sdk';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { MAYBE } from '../../src/game/out.js';
import { MARKS, WHICH, court, judge, noAsk, outAsk, passenger, quickAsk, scene, type Local, type Person, type Question, type Said } from './ask';
import { DOUBTS, ROLE, RULING, appeal, asked, game, often, sieve, type Air, type Heard, type Ruling } from './referee';
import { RATE, VOICE } from './voices';

export const MODEL = 'claude-opus-5-6';
/** Forty times cheaper, and good enough to give marks. */
const SMALL = 'claude-haiku-5-5';
/** Who can write a passenger's line, and under which name what they use is counted: each has its own price in lib/money.ts. Players hear MODEL. The others can be tried with try_passenger (lib/mcp.ts). */
export const WRITERS = { [MODEL]: 'claude', 'claude-sonnet-5-6': 'sonnet', [SMALL]: 'haiku' } as const;
export type Writer = keyof typeof WRITERS;
/** What can be tried with a writer. rules: in place of `passenger`. add: said once more at the very end. thinks: whether it may think first, which only the small one can leave out.
 *  mark: they write a few notes first, and what they say comes after this. Nobody hears the notes, aside gets them. */
export type Trial = { model?: Writer; effort?: 'low' | 'medium' | 'high'; rules?: string; add?: string; thinks?: boolean; mark?: string; aside?: (notes: string) => void };
const SURE = 0.6; // of Jev, from 0 to 1
const ONCE = { model: MODEL, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } satisfies Partial<Anthropic.Beta.MessageCreateParams>;

/** What the services answer once an account has nothing left. */
export const DRY = /credit|quota|billing|usage limit/i;

export type Verdict = { absurd: number; real: number; taxi: number; funny: number; mean: boolean; title: string; remark: string };
export type Quick = { theme?: string | null; way?: string | null; mood?: string | null; firm?: boolean; follow?: string | null; sure?: boolean; reply?: boolean; marks?: { absurd: number; real: number; taxi: number; mean: boolean }; error?: string };
export type Voice = ReturnType<Services['voice']>;
export type Services = ReturnType<typeof services>;
type Used = Pick<Anthropic.Beta.BetaUsage, 'input_tokens' | 'output_tokens' | 'cache_creation_input_tokens' | 'cache_read_input_tokens'> & { cache_creation?: { ephemeral_1h_input_tokens: number } | null };
type Jev = Record<string, { choice: string; confidence: number; score: number; noul: number }>;

/** key: where the keys are. spent: told how much was used, for the statistics. */
/** air: of the city whose wireless it listens to. Whoever has nothing to do with that needs none. */
export function services(key: (name: string) => string, spent: (what: string, n: number) => void = () => {}, air?: Air) {
  const there = () => { if (!air) throw new Error('the wireless of which city?'); return air; };
  let claude: Anthropic | undefined, claudeKey = '';
  const client = async () => {
    const k = key('ANTHROPIC_API_KEY');
    if (!claude || k !== claudeKey) {
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      claude = new Anthropic({ ...(k && { apiKey: k }), maxRetries: 1, timeout: 20_000 });
      claudeKey = k;
    }
    return claude;
  };
  /** What was read again from the cache, and what was put there for five minutes (write) or for an hour (keep), has its own price: see PRICE in lib/money.ts. */
  const bill = (u: Used, who: (typeof WRITERS)[Writer] = 'claude') => {
    const keep = u.cache_creation?.ephemeral_1h_input_tokens || 0;
    spent(who + '-in', u.input_tokens);
    spent(who + '-write', (u.cache_creation_input_tokens || 0) - keep);
    spent(who + '-keep', keep);
    spent(who + '-read', u.cache_read_input_tokens || 0);
    spent(who + '-out', u.output_tokens);
  };
  const jev = async (state: object, questions: object, ms: number): Promise<Jev> => {
    const r = await fetch('https://api.typesafe.ai/v1/systemone', {
      method: 'POST', signal: AbortSignal.timeout(ms), headers: { authorization: 'Bearer ' + key('TYPESAFE_API_KEY'), 'content-type': 'application/json' }, body: JSON.stringify({ model: 'jev-latest', state, questions }),
    });
    if (!r.ok) throw new Error('Jev ' + r.status + ' ' + (await r.text()).slice(0, 300));
    return (await r.json()).answers;
  };
  type Form = { rules: string; content: string; schema: object; what: string };
  const form = ({ rules, content, schema }: Form) => ({
    ask: { max_tokens: 4000, system: [{ type: 'text' as const, text: rules, cache_control: { type: 'ephemeral' as const } }], messages: [{ role: 'user' as const, content }] }, // the rules are the same every time, and most of what it reads
    format: { type: 'json_schema' as const, schema: schema as Record<string, unknown> },
  });
  const read = <T>(r: Anthropic.Message | Anthropic.Beta.BetaMessage, what: string): T => {
    if (r.stop_reason !== 'end_turn') throw new Error(`no ${what}: ${r.stop_reason}`);
    return JSON.parse(r.content.map((b) => (b.type === 'text' ? b.text : '')).join('')) as T;
  };
  /** Answers in JSON: the large one. */
  const large = async <T>(f: Form): Promise<T> => {
    const { ask, format } = form(f), r = await (await client()).beta.messages.create({ ...ask, ...ONCE, output_config: { effort: 'low', format } });
    bill(r.usage);
    return read(r, f.what);
  };
  /** And the small one. Agents, plots and curses can sound worse than they are, and it has nobody to pass them on to: what it declines the large one gets. */
  const small = async <T>(f: Form): Promise<T> => {
    const { ask, format } = form(f), r = await (await client()).messages.create({ ...ask, model: SMALL, output_config: { effort: 'medium', format } });
    bill(r.usage, 'haiku');
    return r.stop_reason === 'refusal' ? large(f) : read(r, f.what);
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
      const a = await jev({ passenger_said: before, driver_said: said, already_asked: q.asked }, { ...quickAsk(q.at), ...(MAYBE.test(said) && outAsk), ...(q.fresh && noAsk) }, 1400), ten = (s: { score: number }) => Math.round((s.score / 3) * 100) / 10;
      return {
        theme: a.theme.choice === 'none' ? null : a.theme.choice,
        way: a.no?.noul > 0.5 ? 'no' : a.out?.noul > 0.5 ? 'out' : a.lost.noul > 0.38 ? (WHICH.test(said) ? 'turn' : a.way.choice) : null,
        mood: a.mood.confidence > (a.mood.choice === 'cold' ? SURE : 0.42) ? a.mood.choice : null,
        firm: a.mood.confidence > SURE, // if not, only a word that suits nearly anything
        follow: a.follow.confidence > 0.45 ? a.follow.choice : null,
        sure: a.follow.confidence > SURE,
        reply: a.answer.noul > 0.4,
        marks: { absurd: ten(a.absurd), real: ten(a.real), taxi: ten(a.taxi), mean: a.mood.choice === 'cold' && a.mood.confidence > SURE },
      };
    },
    /** The passenger's own words, piece by piece. begun: called when Claude has read it all and begins. It may think for a moment before the first word. The last one is only for trying something else than what players hear. */
    async *think(q: Question, signal: AbortSignal, begun = () => {}, { model = MODEL, effort = 'low', rules = passenger(q.at), add = '', thinks = true, mark, aside }: Trial = {}) {
      const { kept, now: last } = scene(q), now = last + (add && '\n' + add), text = (t: string) => ({ type: 'text' as const, text: t }), cache_control = { type: 'ephemeral' as const };
      const s = (await client()).beta.messages.stream({
        // nobody stands in for the small one
        ...(model === SMALL ? { model, ...(!thinks && { thinking: { type: 'disabled' as const } }) } : { ...ONCE, model }), max_tokens: 1500, output_config: { effort },
        // two marks for the cache. What is the same for every passenger and every player stays for an hour: it was read in anew after every five quiet minutes. This conversation so far stays for five minutes
        system: [{ ...text(rules), cache_control: { ...cache_control, ttl: '1h' } }],
        messages: [{ role: 'user', content: [...kept.map((t, i) => ({ ...text(t), ...(i === kept.length - 1 && { cache_control }) })), text(now)] }],
      }, { signal });
      // dropped half way it costs what was read and written until then; before the first word of it arrives, that is a guess
      let said = '', notes = '', u: Used = { input_tokens: Math.round((now.length + kept.at(-1)!.length) / 3), cache_creation_input_tokens: 0, cache_read_input_tokens: Math.round((rules.length + kept.join('').length) / 3), output_tokens: 0 };
      try {
        for await (const e of s) {
          if (e.type === 'message_start') (u = { ...e.message.usage, output_tokens: 0 }), begun();
          if (e.type === 'message_delta') {
            u.output_tokens = e.usage.output_tokens;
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
            const line = model === SMALL && !q.english && /^\s*\S.*(?=\n)/.exec(said + bit)?.[0];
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
        bill(u, WRITERS[model]);
      }
    },
    async judge(talk: Said[], at: Local, person?: Person): Promise<Verdict> {
      const m = await small<Verdict>({ rules: judge(at), content: court(talk, at, person), schema: MARKS, what: 'verdict' });
      for (const k of ['absurd', 'real', 'taxi', 'funny'] as const) m[k] = Math.min(10, Math.max(0, m[k]));
      return m;
    },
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
    /** How likely each of the things that are not allowed there is, from 0 to 1. cabbies: and how much it sounds like a real cabbie, and not like somebody who talks about the game. */
    async doubt(said: string, cabbies = false): Promise<{ doubt: Record<keyof typeof DOUBTS, number>; role: number | null }> {
      const a = await jev({ said }, { ...DOUBTS, ...(cabbies && { role: ROLE, game: game(there()) }) }, 3000);
      return { doubt: { attack: a.attack.noul, hate: a.hate.noul, filth: a.filth.noul, contact: a.contact.noul }, role: a.role && a.game ? (a.role.noul + 1 - a.game.noul) / 2 : null };
    },
    /** Whether it could be a strike. before: what was said just before it. */
    referee: (said: Heard, before: Heard[]) => small<Ruling>({ rules: sieve(there()), content: asked(said, before), schema: RULING, what: 'ruling' }),
    /** Whether it is one: the large one has the last word. again: the same recording, written down once more. If the large one does not answer the small one has to do. */
    appeal(said: Heard, again: string, before: Heard[]) {
      const f = { rules: appeal(there()), content: asked(said, before, again), schema: RULING, what: 'ruling' };
      return large<Ruling>(f).catch(() => small<Ruling>(f));
    },
    /** A live voice. It connects at once, while the words are still being written. */
    voice(who: string, english: boolean, format = `pcm_${RATE}`) {
      const id = VOICE[who], ws = new WebSocket(`wss://api.elevenlabs.io/v1/text-to-dialogue/stream-input?model_id=eleven_v4_turbo&output_format=${format}&language_code=${english ? 'en' : 'el'}`);
      const send = (m: object) => void (ws.readyState === 1 && ws.send(JSON.stringify(m)));
      const open = new Promise<void>((ok) => {
        ws.onopen = () => (send({ voices: [id], xi_api_key: key('ELEVENLABS_API_KEY'), voice_settings: { stability: 0.45 } }), ok());
        ws.addEventListener('error', () => ok());
      });
      const v = {
        onaudio: null as ((base64: string) => void) | null,
        error: undefined as string | undefined,
        whole: false, // nothing is missing at the end
        over: new Promise<void>((ok) => {
          ws.onmessage = (e) => {
            const m = JSON.parse(e.data);
            if (m.audio) v.onaudio?.(m.audio);
            if (m.error) v.error = m.error;
            if (m.is_final) v.whole = !m.error;
            if (m.error || m.is_final) ok();
          };
          ws.onerror = () => ok();
          ws.onclose = (e) => ((v.error ??= e.reason || undefined), ok());
        }),
        write: async (text: string) => (await open, spent('voice-letters', text.length), send({ inputs: [{ text, voice_id: id }] })),
        end: async () => (await open, send({ flush: true }), send({ close_socket: true })),
        close: () => ws.close(),
      };
      return v;
    },
  };
}
