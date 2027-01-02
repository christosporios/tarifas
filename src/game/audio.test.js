import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FREE, LOUDEST, STATIONS, Sound, USUAL_VOLUME } from './audio.js';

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
test('a live voice has something in reserve, and once it has run dry it waits for more instead of stopping at every piece', async () => {
  const { s, played } = set(), at = [], make = s.ctx.createBufferSource, piece = (ms) => btoa(String.fromCharCode(...new Uint8Array(ms * 48)));
  s.ctx.createBufferSource = () => { const b = make(), { start } = b; return Object.assign(b, { start: (t) => (start(), at.push(+t.toFixed(2))) }); };
  const v = s.stream(24000, 'anna'), push = (now, ms = 100) => { s.ctx.currentTime = now; v.push(piece(ms)); };
  push(0), push(0.3); // it comes 200 ms late, and nobody hears that
  assert.deepEqual([at, v.went.holes], [[0.25, 0.35], 0]);
  push(0.6, 400), push(1, 400); // it had been said at 0.45
  assert.deepEqual([at.length, v.went.holes], [2, 1]);
  push(1.4, 400); // now there is more than a second of it
  assert.deepEqual([at.slice(2), +v.went.dry.toFixed(2)], [[1.41, 1.81, 2.21], 0.96]);
  push(3, 500);
  assert.equal(at.length, 5);
  v.end(); // no more will come, so nobody waits for it
  assert.deepEqual([at.slice(5), v.went.holes, +v.went.dry.toFixed(2), +v.went.secs.toFixed(1), v.went.last], [[3.01], 2, 1.36, 1.9, 3]);
  for (const b of played) b.end();
  await v.done;
  assert.equal(v.lost, false);
});
test('what is gathered of a live voice is never heard once something else has cut it off', async () => {
  const { s, played } = set(), v = s.stream(24000, 'anna');
  v.push(PIECE), (s.ctx.currentTime = 1), v.push(PIECE), s.hushNow(), v.end();
  await v.done;
  assert.deepEqual([played.length, v.lost], [1, true]);
});
const gauge = () => { const g = { at: null, gain: { setTargetAtTime: (v) => (g.at = v) } }; return g; };
test('while somebody is on the wireless the passenger is quieter, and the radio plays on as it was', () => {
  const s = new Sound(), spot = gauge();
  Object.assign(s, { ctx: { currentTime: 0, state: 'running' }, street: gauge(), said: gauge(), live: {} }), s.spots.add(spot);
  const radio = () => [s.live.volume, s.live.muted, spot.at];
  s.mix();
  const usual = radio(), [said, street] = [s.said.at, s.street.at];
  s.wireless(true);
  assert.deepEqual([s.yields, radio()], [false, usual]);
  assert.ok(s.said.at < said / 3 && s.street.at < street);
  assert.equal(s.clear, false); // an advert under their voice is not counted as heard
  s.listen(true); // the driver answers, and the microphone must not hear the radio
  assert.ok(s.live.volume < usual[0] / 3);
  s.listen(false), assert.deepEqual(radio(), usual);
  s.fixedVolume = true, s.mix(); // an iPhone
  assert.equal(s.live.muted, false);
});
test('whoever wants it has the radio go down for the wireless, also when either begins or ends meanwhile, and it stays so', () => {
  const kept = {}, was = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = String(v)) } });
  try {
    const s = new Sound();
    Object.assign(s, { ctx: { currentTime: 0 }, street: gauge(), said: gauge(), live: {} });
    const now = () => [s.said.at, s.live.volume, s.live.muted];
    s.mix();
    const usual = now();
    s.wireless(true), s.setYields(true); // in the middle of somebody's words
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
    assert.equal(new Sound().yields, true);
    s.setYields(false), assert.equal(new Sound().yields, false);
  } finally {
    if (was) Object.defineProperty(globalThis, 'localStorage', was);
    else delete globalThis.localStorage;
  }
});
test('who sits beside the driver is heard from the right, and until somebody does there is no panner', () => {
  const s = new Sound(), was = [globalThis.GainNode, globalThis.StereoPannerNode], node = () => ({ to: null, pan: { value: 0 }, connect(n) { return (this.to = n); }, disconnect() { this.to = null; } });
  let made = 0;
  globalThis.GainNode = class { constructor(_, how) { Object.assign(this, node(), how); } }, globalThis.StereoPannerNode = class { constructor() { made++, Object.assign(this, node()); } };
  try {
    s.beside(true), assert.equal(made, 0, 'before the first touch there is no sound at all');
    Object.assign(s, { ctx: {}, voice: node(), said: node(), master: node() }), s.said.connect(s.master);
    s.beside(false), assert.deepEqual([made, s.said.to], [0, s.master]);
    s.beside(true), s.beside(true);
    assert.ok(made === 1 && s.side.pan.value > 0.1 && s.said.to.channelCount === 2 && s.said.to.to === s.side && s.side.to === s.master);
    s.beside(false), assert.deepEqual([made, s.side.pan.value], [1, 0]);
  } finally {
    [globalThis.GainNode, globalThis.StereoPannerNode] = was;
  }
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
    const s = new Sound(), at = STATIONS.findIndex((st) => st.tape), told = [];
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
/** Players as Safari has them: one makes no sound by itself until a finger has started it once. dead: addresses that do not answer. */
async function safari(dead, run) {
  const world = { finger: false }, settle = () => new Promise((ok) => setTimeout(ok));
  globalThis.Audio = class {
    play() {
      if (!world.finger && !this.free) return Promise.reject(Object.assign(new Error(), { name: 'NotAllowedError' }));
      this.free = true;
      if (dead.includes(this.src)) return Promise.reject(Object.assign(new Error(), { name: 'NotSupportedError' }));
      queueMicrotask(() => this.onplaying?.());
      return Promise.resolve();
    }
    pause() {} load() {} removeAttribute() {}
  };
  const s = new Sound(), told = [], faults = [];
  Object.assign(s, { ctx: { currentTime: 0 }, burst() {}, report: (_, { why }) => faults.push(why) });
  const press = async (does) => { world.finger = true, does(), world.finger = false; await settle(); };
  try {
    await run({ s, told, faults, press, settle, dial: (to) => s.dial((st, state) => told.push(st ? `${st.name} ${state}` : 'off'), to) });
  } finally {
    clearTimeout(s.lateT);
    delete globalThis.Audio;
  }
}
test('a station that does not answer is passed over, and does not take the rest of the dial with it', () => safari([STATIONS[1].url, STATIONS[2].url], async ({ told, faults, press, dial }) => {
  await press(() => dial(1));
  assert.equal(told.at(-1), `${STATIONS[3].name} on`);
  assert.deepEqual(faults, [1, 2].map((i) => `${STATIONS[i].name}: NotSupportedError`));
}));
test('where the browser wants a finger first the station waits for it, and the radio does not go off', () => safari([], async ({ s, told, faults, press, settle, dial }) => {
  dial(0), await settle();
  assert.deepEqual([told, faults], [[`${STATIONS[0].name} tuning`], []]);
  s.held(), await settle(); // the beginning of a touch, which an iPhone does not take for one
  await press(() => s.held());
  assert.equal(told.at(-1), `${STATIONS[0].name} on`);
  assert.equal(s.held, null);
}));
test('a station whose line is cut is asked for once more, and one that ends at once is passed over', () => safari([], async ({ s, told, faults, press, dial, settle }) => {
  const { now } = performance;
  try {
    await press(() => dial(0));
    performance.now = () => now.call(performance) + 60e3;
    s.live.onended(), await settle();
    assert.deepEqual([told.slice(-2), faults], [[`${STATIONS[0].name} tuning`, `${STATIONS[0].name} on`], []]);
    s.live.onended(), await settle();
    assert.deepEqual([told.at(-1), faults], [`${STATIONS[1].name} on`, [`${STATIONS[0].name}: ended`]]);
  } finally {
    performance.now = now;
  }
}));
test('every station says where it comes from and what the display shows', () => {
  for (const st of STATIONS) assert.ok(st.name && (st.url || st.songs?.length) && !st.by === !!st.fm, st.name);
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

test('two who answer one after the other are one live voice: a breath between them, a child higher than it came, and one without a sound has time to be read', async () => {
  const { s, played } = set(), when = [], keep = [], sound = btoa(String.fromCharCode(...new Uint8Array(Int16Array.from({ length: 9600 }, (_, i) => 9000 * Math.sin(i / 19)).buffer)));
  const v = s.stream(24000, 'anna', (t) => when.push(['anna', t]));
  v.push(sound);
  v.next('girl', (t) => when.push(['girl', t]), keep), v.push(sound);
  v.next('anna', (t) => when.push(['read', t]), []), v.dumb(0.05);
  v.end();
  assert.deepEqual(when.map(([who]) => who), ['anna', 'girl', 'read']);
  assert.ok(Math.abs(when[1][1] - when[0][1] - 0.7) < 0.02, 'as long as it takes, and a breath');
  assert.ok(Math.abs(keep.reduce((a, b) => a + b.duration, 0) - 0.4) < 0.001, 'nothing of the child is lost');
  for (const p of played) p.end();
  await v.done;
  assert.equal(v.lost, false);
});
test('the music for streamers: every song has a file and says where it is from', async () => {
  const { existsSync } = await import('node:fs'), { songs } = STATIONS[FREE];
  for (const { url, from, title } of songs) assert.ok(existsSync(new URL(`../../public${url}`, import.meta.url)) && from.startsWith('https://archive.org/details/') && title, url);
  assert.equal(new Set(songs.map((s) => s.url)).size, songs.length);
});
test('the music for streamers goes from song to song and past one that does not come, is told once, and goes on where it was', () => {
  const { songs } = STATIONS[FREE];
  return safari([songs[2].url], async ({ s, told, faults, press, settle, dial }) => {
    s.song = { n: 0 };
    await press(() => dial(FREE));
    assert.equal(s.live.src, songs[0].url);
    s.live.onended(), await settle(), assert.equal(s.live.src, songs[1].url);
    s.live.onended(), await settle(), await settle(), assert.equal(s.live.src, songs[3].url);
    assert.deepEqual([told, faults], [[`${STATIONS[FREE].name} tuning`, `${STATIONS[FREE].name} on`], []]);
    s.live.currentTime = 50;
    dial(-1), await press(() => dial(FREE)), assert.deepEqual([s.live.src, s.live.currentTime], [songs[3].url, 50]);
  });
});
test('when no song comes the radio goes on to the next station, but for a streamer it goes off', () => {
  const dead = STATIONS[FREE].songs.map((song) => song.url), after = async () => { for (let i = 0; i < 40; i++) await new Promise((ok) => setTimeout(ok)); };
  return safari(dead, async ({ s, told, press, dial }) => {
    await press(() => dial(FREE)), await after(), assert.equal(told.at(-1), `${STATIONS[FREE + 1].name} on`);
    s.streams = true;
    await press(() => dial(FREE)), await after(), assert.equal(told.at(-1), 'off');
  });
});
test('whoever streams gets the free music from the first press on, never another station, and then off', () => safari([], async ({ s, told, press, dial }) => {
  s.streams = true;
  for (const to of [undefined, 3]) await press(() => dial(to)), assert.equal(told.at(-1), `${STATIONS[FREE].name} on`), await press(() => dial()), assert.deepEqual([told.at(-1), s.dialAt], ['off', -1]);
  assert.ok(told.every((t) => t === 'off' || t.startsWith(STATIONS[FREE].name)), `${told}`);
}));
