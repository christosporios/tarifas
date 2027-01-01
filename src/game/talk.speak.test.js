import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Sound } from './audio.js';

const clip = (url, more = {}) => ({ url, secs: 1, ...more });

test('a skipped street name does not count as a fully recorded sentence', () => {
  const sound = new Sound();
  sound.learn('anna', 'turn right', clip('turn.mp3'));
  sound.learn('anna', 'then go on.', clip('then.mp3'));
  const clips = sound.clips('Turn right onto Missing, then go on.', 'anna');
  assert.equal(clips.left, 0, 'the old check would accept this sentence');
  assert.ok(clips.missing > 0);
  assert.equal(sound.fullyRecorded('Turn right onto Missing, then go on.', 'anna'), false);
});

test('a missing part before a recorded street does not count as fully recorded', () => {
  const sound = new Sound();
  sound.learn('anna', 'go on', clip('go.mp3'));
  sound.learn('anna', 'right onto Stadiou', clip('street.mp3', { street: true }));
  const clips = sound.clips('Go on past Missing right onto Stadiou.', 'anna');
  assert.ok(clips.left > 0);
  assert.equal(sound.fullyRecorded('Go on past Missing right onto Stadiou.', 'anna'), false);
});

test('a pass holder loads street recordings as well', async () => {
  globalThis.location = new URL('http://localhost/');
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  const { Talk } = await import('./talk.js?speak-streets');
  const asked = [];
  const learned = [];
  const talk = Object.create(Talk.prototype);
  Object.assign(talk, { can: { speak: true }, named: new Set(), g: { sound: { learn: (...args) => learned.push(args) } } });
  globalThis.fetch = async (url) => (asked.push(String(url)), Response.json([['Turn right onto Stadiou,', 'Turn right', 'street-id', 1.2]]));
  await talk.streets('anna');
  assert.equal(asked.length, 1);
  assert.equal(learned[0][0], 'anna');
  assert.equal(learned[0][1], 'Turn right onto Stadiou,');
  assert.equal(learned[0][2].street, 'Turn right');
});

/** A passenger who reads out these sentences. recorded: those that need no live voice. ago: for how many seconds the last one has been heard when nothing more arrives. */
async function reading(lines, { recorded, rows = [], ago = 1, fails }) {
  globalThis.location = new URL('http://localhost/');
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  const { Talk } = await import('./talk.js?speak-streets');
  const t = Object.create(Talk.prototype), R = { p: { voice: 'anna' }, talk: [] }, heard = [], sent = [], faults = [];
  const never = new Promise(() => {}), last = lines.at(-1)[0];
  const sound = {
    ctx: {}, deaf: null, fullyRecorded: (text) => recorded.includes(text),
    play: async (text, who, keep, onstart) => (onstart(text === last ? -ago : 0), heard.push(text), text !== last || never),
    stream: (rate, who, onstart) => { const n = sent[0].lines[heard.filter((l) => l.live).length], stays = n === last; return onstart(stays ? -ago : 0), heard.push({ live: n }), { push() {}, end() {}, lost: false, done: stays ? never : Promise.resolve() }; },
  };
  Object.assign(t, { can: { speak: true }, state: 'idle', mic: {}, g: { sound, record: { fault: (...e) => faults.push(e) } }, f: { ride: R, queue: [], show() {}, tape: { put() {}, stop() {} } } });
  globalThis.fetch = async (_, o) => {
    sent.push(JSON.parse(o.body));
    if (fails) throw new TypeError('gone');
    return new Response(new ReadableStream({ start(c) { for (const r of rows) c.enqueue(new TextEncoder().encode(JSON.stringify(r) + '\n')); rows.length ? c.close() : o.signal.addEventListener('abort', () => c.error(o.signal.reason)); } })); // without any, the server is still at it
  };
  const over = t.read(lines);
  await Promise.race([over, new Promise((ok) => setTimeout(ok, 30))]);
  return { t, R, heard: heard.map((l) => l.live || l), sent, faults, said: () => R.talk.map((l) => l.text) };
}
const A = ['Εδώ δεξιά.', 'Right here.'], B = ['Ευθεία στη Σταδίου.', 'Straight on.'], C = ['Μετά αριστερά στη γωνία.', 'Then left.'], pcm = { t: 'pcm', a: '' };

test('a driver who talks over directions has heard the sentences before, and the words of this one until then', async () => {
  for (const recorded of [[A[0], C[0]], [B[0], C[0]], [A[0]], []]) {
    const all = [A, B, C], live = all.filter(([el]) => !recorded.includes(el)), rows = live.flatMap((_, i) => [{ t: 'line', i }, pcm]);
    const { t, heard, sent, said } = await reading(all, { recorded, rows });
    assert.deepEqual([heard, sent[0].lines], [all.map(([el]) => el), live.map(([el]) => el)], 'in order, and only what is missing is asked for');
    assert.deepEqual(said(), []);
    t.stop();
    assert.deepEqual([said(), t.f.queue], [['Εδώ δεξιά. Ευθεία στη Σταδίου. Μετά αριστερά…'], []]);
  }
});
test('of a sentence that has only just begun nothing was heard, but what came before it was', async () => {
  const { t, said } = await reading([A, C], { recorded: [A[0], C[0]], ago: 0 });
  t.stop();
  assert.deepEqual(said(), ['Εδώ δεξιά.']);
});
test('while the live sentence is still on its way, only the recorded one before it was heard', async () => {
  const { t, said } = await reading([A, B, C], { recorded: [A[0], C[0]] });
  t.stop();
  assert.deepEqual(said(), ['Εδώ δεξιά.']);
});
test('if the connection is gone, what was heard is kept and only the rest is said anew', async () => {
  const { t, said, faults } = await reading([A, B, C], { recorded: [A[0], C[0]], fails: true });
  assert.deepEqual([said(), t.f.queue.map(([el]) => el), faults.length], [['Εδώ δεξιά.'], [B[0], C[0]], 1]);
});
test('a recording tells when it is heard, and not at all if it was broken off before', async () => {
  const param = () => ({ value: 0, setTargetAtTime() {} }), node = () => ({ gain: param(), frequency: param(), connect: (to) => to, start() {}, stop() {} });
  const of = async (early) => {
    const sound = new Sound(), at = [];
    Object.assign(sound, { ctx: { state: 'running', currentTime: 0, createGain: node, createBiquadFilter: node, createBufferSource: node }, voice: node(), duck() {}, clip: async () => ({ duration: 1 }) });
    sound.learn('anna', 'go on', clip('go.mp3'));
    const over = sound.play('Go on.', 'anna', undefined, (s) => at.push(s));
    if (early) sound.hushNow();
    await new Promise((ok) => setTimeout(ok, 5));
    const n = at.length;
    sound.hushNow();
    return [n, await over];
  };
  assert.deepEqual([await of(false), await of(true)], [[1, false], [0, false]]);
});
