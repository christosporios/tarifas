// The services behind the conversations.
//   ear    a one-time pass, so the browser can stream the microphone to ElevenLabs
//   quick  Jev: which recorded reaction fits, and is a full answer due?
//   think  Claude: the passenger's own words
//   judge  Claude Haiku: marks for the whole conversation
//   words, doubt, referee  ElevenLabs, Jev and Claude Haiku: what drivers say to each other on the wireless (lib/moderate.ts)
//   voice  ElevenLabs: those words, spoken
import type Anthropic from '@anthropic-ai/sdk';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { MAYBE } from '../../src/game/out.js';
import { JUDGE, MARKS, PASSENGER, WHICH, court, noAsk, outAsk, quickAsk, scene, type Person, type Question, type Said } from './ask';
import { DOUBTS, OFTEN, REFEREE, RULING, asked, type Heard, type Ruling } from './referee';
import { RATE, VOICE } from './voices';

export const MODEL = 'claude-opus-5-6';
/** Forty times cheaper, and good enough to give marks. */
const SMALL = 'claude-haiku-5-5';
const SURE = 0.6; // of Jev, from 0 to 1
const ONCE = { model: MODEL, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } satisfies Partial<Anthropic.Beta.MessageCreateParams>;

/** What the services answer once an account has nothing left. */
export const DRY = /credit|quota|billing|usage limit/i;

export type Verdict = { absurd: number; real: number; taxi: number; funny: number; mean: boolean; title: string; remark: string };
export type Quick = { theme?: string | null; way?: string | null; mood?: string | null; firm?: boolean; follow?: string | null; sure?: boolean; reply?: boolean; marks?: { absurd: number; real: number; taxi: number; mean: boolean }; error?: string };
export type Voice = ReturnType<Services['voice']>;
export type Services = ReturnType<typeof services>;
type Used = Pick<Anthropic.Beta.BetaUsage, 'input_tokens' | 'output_tokens' | 'cache_creation_input_tokens' | 'cache_read_input_tokens'>;
type Jev = Record<string, { choice: string; confidence: number; score: number; noul: number }>;

/** key: where the keys are. spent: told how much was used, for the statistics. */
export function services(key: (name: string) => string, spent: (what: string, n: number) => void = () => {}) {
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
  /** What was read again from the cache, and what was put there, has its own price: see PRICE in lib/money.ts. */
  const bill = (u: Used, who: 'claude' | 'haiku' = 'claude') => {
    spent(who + '-in', u.input_tokens);
    spent(who + '-write', u.cache_creation_input_tokens || 0);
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
  /** The small one, which answers in JSON. Agents, plots and curses can sound worse than they are, and it has nobody to pass them on to: what it declines the large one gets. */
  const small = async <T>(system: string, content: string, schema: object, what: string): Promise<T> => {
    const ask = { max_tokens: 4000, system, messages: [{ role: 'user' as const, content }] }, format = { type: 'json_schema' as const, schema: schema as Record<string, unknown> };
    let r: Anthropic.Message | Anthropic.Beta.BetaMessage = await (await client()).messages.create({ ...ask, model: SMALL, output_config: { effort: 'medium', format } });
    bill(r.usage, 'haiku');
    if (r.stop_reason === 'refusal') bill((r = await (await client()).beta.messages.create({ ...ask, ...ONCE, output_config: { effort: 'low', format } })).usage);
    if (r.stop_reason !== 'end_turn') throw new Error(`no ${what}: ${r.stop_reason}`);
    return JSON.parse(r.content.map((b) => (b.type === 'text' ? b.text : '')).join('')) as T;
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
      const a = await jev({ passenger_said: before, driver_said: said, already_asked: q.asked }, { ...quickAsk, ...(MAYBE.test(said) && outAsk), ...(q.fresh && noAsk) }, 1400), ten = (s: { score: number }) => Math.round((s.score / 3) * 100) / 10;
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
    /** The passenger's own words, piece by piece. begun: called when Claude has read it all and begins. It may think for a moment before the first word. */
    async *think(q: Question, signal: AbortSignal, begun = () => {}) {
      const { kept, now } = scene(q), text = (t: string) => ({ type: 'text' as const, text: t }), cache_control = { type: 'ephemeral' as const };
      const s = (await client()).beta.messages.stream({
        ...ONCE, max_tokens: 1500, output_config: { effort: 'low' },
        // two marks for the cache, which keeps things for five minutes: what is the same for every passenger and every player, and this conversation so far
        system: [{ ...text(PASSENGER), cache_control }],
        messages: [{ role: 'user', content: [...kept.map((t, i) => ({ ...text(t), ...(i === kept.length - 1 && { cache_control }) })), text(now)] }],
      }, { signal });
      // dropped half way it costs what was read and written until then; before the first word of it arrives, that is a guess
      let u: Used = { input_tokens: Math.round((now.length + kept.at(-1)!.length) / 3), cache_creation_input_tokens: 0, cache_read_input_tokens: Math.round((PASSENGER.length + kept.join('').length) / 3), output_tokens: 0 };
      try {
        for await (const e of s) {
          if (e.type === 'message_start') (u = { ...e.message.usage, output_tokens: 0 }), begun();
          if (e.type === 'message_delta') {
            u.output_tokens = e.usage.output_tokens;
            if (e.delta.stop_reason === 'refusal') throw new Error('declined');
          }
          if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') {
            u.output_tokens += Math.ceil(e.delta.text.length / 2);
            yield e.delta.text;
          }
        }
      } finally {
        bill(u);
      }
    },
    async judge(talk: Said[], person?: Person): Promise<Verdict> {
      const m = await small<Verdict>(JUDGE, court(talk, person), MARKS, 'verdict');
      for (const k of ['absurd', 'real', 'taxi', 'funny'] as const) m[k] = Math.min(10, Math.max(0, m[k]));
      return m;
    },
    /** What somebody said on the wireless. wav: all of it. Nothing, if there was only noise. */
    async words(wav: Uint8Array<ArrayBuffer>, secs: number): Promise<string> {
      const f = new FormData();
      for (const [k, v] of Object.entries({ model_id: 'scribe_v3', language_code: 'el', tag_audio_events: 'false', timestamps_granularity: 'none' })) f.set(k, v);
      for (const t of OFTEN) f.append('keyterms', t);
      f.set('file', new Blob([wav], { type: 'audio/wav' }), 'air.wav');
      const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', body: f, signal: AbortSignal.timeout(20_000), headers: { 'xi-api-key': key('ELEVENLABS_API_KEY') } });
      if (!r.ok) throw new Error('ElevenLabs ' + r.status + ' ' + (await r.text()).slice(0, 300));
      spent('air-ms', secs * 1000);
      return (await r.json()).text.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
    },
    /** How likely each of the things that are not allowed there is, from 0 to 1. */
    async doubt(said: string): Promise<Record<keyof typeof DOUBTS, number>> {
      const a = await jev({ said }, DOUBTS, 3000);
      return { attack: a.attack.noul, hate: a.hate.noul, filth: a.filth.noul };
    },
    /** Whether it is a strike. before: what was said just before it. */
    referee: (said: Heard, before: Heard[]) => small<Ruling>(REFEREE, asked(said, before), RULING, 'ruling'),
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
