import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOUDEST, STATIONS, Sound, USUAL_VOLUME } from './audio.js';

/** A Sound without a loudspeaker. played: what has been started, each to be ended by hand. */
function set() {
  const s = new Sound(), played = [];
  s.voice = {};
  s.duck = () => {};
  s.ctx = {
    state: 'running', currentTime: 0,
    createBuffer: (_, n, rate) => ({ duration: n / rate, getChannelData: () => new Float32Array(n) }),
    createBufferSource: () => { const b = { connect() {}, start: () => played.push(b), stop: () => (b.stopped = true), end: () => b.onended?.() }; return b; },
  };
  return { s, played };
}
const PIECE = btoa(String.fromCharCode(...new Uint8Array(480)));

test('a live voice that begins while the one before still sounds is heard to its end', async () => {
  const { s, played } = set(), one = s.stream(24000, 'anna');
  one.push(PIECE), one.end(); // broken off by the conversation, which starts another
  let started = 0;
  const two = s.stream(24000, 'anna', () => started++);
  two.push(PIECE);
  played[0].end();
  two.push(PIECE), two.end();
  assert.deepEqual([started, played.length, played[0].stopped, played[1].stopped, one.lost], [1, 3, true, undefined, true]);
  played[1].end(), played[2].end();
  await two.done;
  assert.equal(two.lost, false);
});
test('what cuts a live voice off is told apart from its end, and so is why nothing can be heard', async () => {
  const { s } = set(), v = s.stream(24000, 'anna');
  v.push(PIECE);
  assert.deepEqual([v.lost, s.deaf], [false, null]);
  s.quiet(true);
  await v.done;
  assert.deepEqual([v.lost, s.deaf], [true, 'mute']);
  s.quiet(false), (s.ctx.state = 'interrupted');
  assert.equal(s.deaf, 'interrupted');
});
test('while somebody is on the wireless the passenger and the radio are quieter, also when either begins or ends meanwhile', () => {
  const s = new Sound(), gain = () => { const g = { at: null, gain: { setTargetAtTime: (v) => (g.at = v) } }; return g; };
  Object.assign(s, { ctx: { currentTime: 0 }, street: gain(), said: gain(), live: {} });
  const now = () => [s.said.at, s.live.volume, s.live.muted];
  s.mix();
  const usual = now();
  s.wireless(true);
  const down = now();
  assert.ok(down[0] < usual[0] / 3 && down[1] < usual[1] / 3, `${usual} ${down}`);
  s.duck(true), s.duck(false); // a whole line of the passenger
  assert.deepEqual(now(), down);
  s.duck(true), s.wireless(false);
  assert.deepEqual([s.said.at, s.live.volume], [usual[0], down[1]]); // the passenger still talks over the radio
  s.duck(false);
  assert.deepEqual(now(), usual);
  s.fixedVolume = true, s.wireless(true); // an iPhone
  assert.equal(s.live.muted, true);
  s.wireless(false);
  assert.equal(s.live.muted, false);
});
test('the knob of the radio changes the radio alone, and a loud radio does not drown who speaks', () => {
  const s = new Sound(), gain = () => { const g = { at: null, gain: { setTargetAtTime: (v) => (g.at = v) } }; return g; }, spot = gain();
  Object.assign(s, { ctx: { currentTime: 0 }, street: gain(), said: gain(), live: {}, dialAt: 0 }), s.spots.add(spot);
  const radio = () => [s.live.volume, spot.at], others = () => [s.street.at, s.said.at];
  s.mix();
  const usual = radio(), rest = others();
  assert.deepEqual([s.volume, s.tuned], [USUAL_VOLUME, true]);
  s.setVolume(3), assert.ok(radio().every((v, i) => v > 0 && v < usual[i] / 4), `${radio()}`);
  s.setVolume(99), assert.equal(s.volume, LOUDEST);
  assert.ok(radio().every((v, i) => v > usual[i] * 1.5 && v <= 1), `${radio()}`);
  s.duck(true);
  const loud = radio();
  s.setVolume(USUAL_VOLUME), assert.deepEqual(radio(), loud);
  s.duck(false), s.setVolume(-1);
  assert.deepEqual([s.volume, radio(), s.tuned, others()], [0, [0, 0], false, rest]); // at nothing it is as good as off: no advert is played to it, or counted
  s.setVolume(1), assert.equal(s.tuned, true);
  s.dialAt = -1, assert.equal(s.tuned, false);
  s.setVolume(0), (s.dialAt = 0), (s.fixedVolume = true), s.mix(); // an iPhone does not let us
  assert.deepEqual([s.live.volume, s.tuned], [usual[0], true]);
});
test('the cassette goes round, and on where it was stopped, however many stations come between', () => {
  const made = [];
  globalThis.Audio = class { currentTime = 0; constructor() { made.push(this); } play() { return Promise.resolve(); } pause() {} load() { this.currentTime = 0; } removeAttribute() {} };
  try {
    const s = new Sound(), at = STATIONS.findIndex((st) => st.by), told = [];
    Object.assign(s, { ctx: { currentTime: 0 }, burst() {} });
    const dial = (to) => (s.dial((st) => told.push(st?.name), to), clearTimeout(s.lateT), made.at(-1));
    const first = dial(at);
    assert.deepEqual([first.loop, first.currentTime, first.src], [true, 0, STATIONS[at].url]);
    first.onplaying(), first.onplaying?.(); // the second time it has started over, and nobody needs to hear of it
    assert.deepEqual(told, ['ΚΑΣΕΤΑ', 'ΚΑΣΕΤΑ']); // tuning, and on
    first.currentTime = 71;
    const station = dial(0);
    assert.deepEqual([!!station.loop, station.currentTime], [false, 0]);
    station.currentTime = 9;
    dial(1);
    assert.equal(dial(at).currentTime, 71);
    dial(), assert.equal(told.at(-1), undefined); // it is the last one, and then the radio is off
  } finally {
    delete globalThis.Audio;
  }
});
test('every station says where it comes from and what the display shows', () => {
  for (const st of STATIONS) assert.ok(st.name && st.url && !st.by === !!st.fm, st.name);
});
test('a line that is heard only in part says how many letters were left out', () => {
  const s = new Sound(), clip = (url) => ({ url, secs: 1 });
  s.learn('anna', 'Καλησπέρα.', clip('a'));
  const line = 'Καλησπέρα. Σόλωνος 77, παρακαλώ.';
  assert.deepEqual([s.clips(line, 'anna').map((c) => c.url), s.clips(line, 'anna').left > 10, s.clips(line, 'nobody').left], [['a'], true, line.length]);
  s.learn('anna', 'Σόλωνος 77, παρακαλώ.', clip('b'));
  assert.deepEqual([s.clips(line, 'anna').map((c) => c.url), s.clips(line, 'anna').left], [['a', 'b'], 0]);
});
test('a recording that comes broken is asked for again, past what the browser has kept, and one that comes much too late is not said', async () => {
  const { s, played } = set(), node = () => ({ connect: (to) => to, frequency: {}, gain: {} }), asked = [], told = [], was = [globalThis.fetch, performance.now], idle = () => new Promise((ok) => setTimeout(ok, 700));
  let skip = 0, late = 0;
  Object.assign(s.ctx, { createGain: node, createBiquadFilter: node, decodeAudioData: async () => ({ duration: 1 }) });
  s.report = (id, what) => told.push([id, what.why ?? what.unheard]);
  performance.now = () => was[1].call(performance) + skip;
  globalThis.fetch = async (url, { cache }) => (asked.push([url, cache]), (skip += late), new Response('x', { status: url === 'gone' || (url === 'broken' && !cache) ? 502 : 200 }));
  try {
    for (const url of ['broken', 'gone', 'slow', 'late']) s.learn('anna', url, { url, secs: 1 });
    s.say('broken', 'anna'), await idle();
    assert.deepEqual([asked, played.length], [[['broken', undefined], ['broken', 'reload']], 1]);
    s.say('gone', 'anna'), await idle();
    assert.deepEqual([told.at(-1), played.length, s.left], [['fault', 'gone HTTP 502'], 1, 0]);
    late = 3e3, s.say('slow', 'anna'), await idle();
    assert.equal(played.length, 2);
    late = 11e3, s.say('late', 'anna'), await idle();
    assert.deepEqual([told.at(-1), played.length, s.turn], [['late', undefined], 2, null]);
  } finally {
    [globalThis.fetch, performance.now] = was;
  }
});
