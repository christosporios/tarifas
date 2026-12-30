import assert from 'node:assert/strict';
import test from 'node:test';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { LENT, LIVE } = await import('./talk/voices'), { heeding, lends } = await import('./talk/lent'), { ROLES } = await import('./talk/roles'), { services } = await import('./talk/services'), { Turn } = await import('./play'), { GUESTS } = await import('../src/game/guests.js');
const warn = console.warn;
test.before(() => void (console.warn = () => {}));
test.after(() => void (console.warn = warn));

type M = Record<string, unknown>;
/** One answer in a voice. at: when. */
const say = (who: string, voice: { error?: string; whole: boolean }, all: M[], at: number) => { const out: M[] = [], to = heeding(who, voice, (m) => void out.push(m), () => at); all.forEach(to); return out.map((m) => (m.error ? `${m.t}: ${m.error}` : m.t)); };
const WORDS = { t: 'words', line: 'Είναι νωρίς.' }, PCM = { t: 'pcm', a: '' }, END = { t: 'end' }, MIN = 60e3;

test('every rare passenger can answer, and the voice that is lent is the one whose recordings the page keeps to', () => {
  assert.deepEqual(Object.entries(GUESTS).flatMap(([id, g]) => ('recorded' in g ? [id] : [])), [...LENT]);
  for (const id of Object.keys(GUESTS)) assert.ok(LIVE.includes(id) && ROLES[id] && Turn.shape.who.safeParse(id).success, id);
});
test('a voice that is lent and refused is silent at once, without a word of why, and is not asked for again for ten minutes', () => {
  const no = { error: 'voice_not_found', whole: false };
  assert.deepEqual(say('dionysis', no, [WORDS, { t: 'end', error: no.error }], MIN), ['words', 'mute', 'end']);
  assert.deepEqual([2, 10.9, 11].map((m) => lends('dionysis', m * MIN)), [false, false, true]);
  assert.deepEqual([lends('anna', 2 * MIN), say('anna', no, [WORDS, { t: 'end', error: no.error }], MIN)], [true, ['words', `end: ${no.error}`]]);
});
test('nor when nothing at all is heard of it, but an answer without words is no refusal', () => {
  assert.deepEqual([say('dionysis', { whole: false }, [WORDS, END], 100 * MIN), lends('dionysis', 101 * MIN)], [['words', 'mute', 'end'], false]);
  assert.deepEqual([say('dionysis', { whole: false }, [{ t: 'quick' }, END], 200 * MIN), lends('dionysis', 200 * MIN)], [['quick', 'end'], true]);
  assert.deepEqual([say('dionysis', { whole: true }, [PCM, WORDS, END], 200 * MIN), lends('dionysis', 200 * MIN)], [['pcm', 'words', 'end'], true]);
  assert.deepEqual(say('dionysis', { whole: false }, [{ t: 'end', error: 'overloaded' }], 200 * MIN), ['end: overloaded'], 'what goes wrong elsewhere is told as always');
});
test('what was heard of it before it broke off is not taken back', () => {
  assert.deepEqual([say('dionysis', { error: 'quota', whole: false }, [PCM, WORDS, { t: 'end', error: 'quota' }], 300 * MIN), lends('dionysis', 301 * MIN)], [['pcm', 'words', 'end'], false]);
});
test('the voice that is lent has a key of its own where there is one, and nobody else gets that', async () => {
  const was = globalThis.WebSocket, sent: { who: string; key: string }[] = [];
  let who = '';
  globalThis.WebSocket = class { readyState = 1; onopen = () => {}; constructor() { queueMicrotask(() => this.onopen()); } addEventListener() {} close() {} send(m: string) { const k = JSON.parse(m).xi_api_key; if (k) sent.push({ who, key: k }); } } as unknown as typeof WebSocket;
  try {
    for (const own of ['theirs', '']) for (who of ['dionysis', 'anna']) await services((name) => ({ ELEVENLABS_API_KEY: 'ours', DIONYSIS_VOICE_KEY: own })[name] || '').voice(who, false).write('Ναι.');
  } finally {
    globalThis.WebSocket = was;
  }
  assert.deepEqual(sent.map((s) => `${s.who}: ${s.key}`), ['dionysis: theirs', 'anna: ours', 'dionysis: ours', 'anna: ours']);
});
