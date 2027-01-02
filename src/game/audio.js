import { DriverWindow } from './window.js';
// Engine, rain, wipers and horn are synthesised. The radio plays stations live, and a cassette.
import { TALK } from '#talk';
import { file, load, whole } from '../files.js';
import { aloud } from './aloud.js';
import { bought } from './bought.js';
import { key, levelled } from './cast.js';
import { Engine } from './engine.js';
import { Relay } from './flash.js';
import { sound } from './horns.js';
import { able, live } from './live.js';
import { CHILDREN } from './pairs.js';
import { Rain } from './rain.js';
import { Small } from './small.js';
import { SONGS } from './songs.js';
import { turn } from '../side.js';
const ERT = 'https://radiostreaming.ert.gr/ert-';
/** What can be heard in every city. */
const STATE = [
  { name: 'ΔΕΥΤΕΡΟ', fm: '103.7', url: ERT + 'deftero' },
  { name: 'KOSMOS', fm: '93.6', url: ERT + 'kosmos' },
  { name: 'ΤΡΙΤΟ', fm: '90.9', url: ERT + 'trito' },
  { name: 'ZEPPELIN', fm: '106.7', url: ERT + 'zeppelin' },
  { name: 'ΕΡΑ ΣΠΟΡ', fm: '101.8', url: ERT + 'erasport' },
  { name: 'ME GUSTA', by: 'radiomegusta.com', url: 'https://radiomegusta.com/radio/stream/radiomegusta' }, // on the internet alone, so it has no frequency. They asked for it on 27 Dec 2026
  // Two more without a frequency, which players asked for on 27 Dec 2026. «Ρεμπέτικο για λίγους» was asked for too: since March 2024 only its subscribers may listen, so it is not here
  { name: 'LAKKA SOULI', by: 'lakkasouliradio.gr', url: 'https://eco.onestreaming.com/proxy/lakkasouli/stream' },
  { name: 'MUST X', by: 'Radio Must', url: 'https://stream.radiomustathens.com/must-x' },
  // For whoever shows the game live: music that nobody can forbid them (songs.js). The word stands on the roof of a free taxi, too
  { name: 'ΕΛΕΥΘΕΡΟ', by: 'για streamers', songs: SONGS },
  // «Τουμπελέκι», recorded in Athens on 22 May 1931. Kostas Bezos, who called himself A. Kostis, wrote it, sang it and played the guitar. He died in 1943
  { name: 'ΚΑΣΕΤΑ', by: 'Α. Κωστής, 1931', url: '/cab/cassette.mp3', tape: true },
];
/** The dial of this city, from src/cities/<id>/talk.js. One of STATE stands there by its name, or with the frequency that it has there. */
export const STATIONS = TALK.radio.map((st) => (st.url ? st : { ...STATE.find((s) => s.name === (st.name ?? st)), ...(st.fm && { fm: st.fm }) }));
/** Where on it the music is that nobody has rights in. -1 in a city without it: there is no radio then for whoever wants nothing else. */
export const FREE = STATIONS.findIndex((st) => st.songs);
/** Decibels, as tools/voice-pack.py measures them: what the recordings are at, and what live voices arrive at. */
const LEVEL = -17, LIVE = { anna: -37 }, USUAL = -20;
const MASTER = 0.7;
const SAID = 1.6; // how loud the passenger is
const BESIDE = 0.3; // how far to the right whoever sits beside the driver is heard, of 1. All the way there would leave one ear without them
export const LOUDEST = 10, USUAL_VOLUME = 7; // the radio's own volume: from 0 to LOUDEST, and where it stands until somebody touches it
const VOLUME = 'tarifas-volume'; // kept in the browser
const YIELDS = 'tarifas-yields'; // so is whether the radio goes down for the wireless
const STREAMS = 'tarifas-streams'; // and whether it plays nothing that somebody has rights in
const FM = 0.8, HISS = 0.012; // adverts: makes up for what the station's compressor adds, and how much hiss there is
const LATE = 12e3, HELP = 2e3; // milliseconds that a station has to start, and after which the page fetches it itself, where that may help (live.js)
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const NAME = /^(στ[ηο]ν?|συνεχίζει [ηο]|along|onto|staying on) [^,]+, /; // of a street, in the middle of a sentence
const RESERVE = 0.25; // seconds that a live voice is held back before it begins, so that a piece which comes a little late makes no hole
/** And once it has run dry, seconds of sound that are gathered before it goes on: the first time, the second, and then all there is to come. One pause in place of many: a voice that is slow once stays slow to its end.
 *  Until 1 January 2027 each piece was played 10 ms after it came, and a voice that came more slowly than it speaks was heard in shreds. */
const GATHER = [1, 2, Infinity], HOLD = 6; // HOLD: for so many seconds at the most
const BREATH = 0.3; // seconds between two who answer one after the other
const PATIENCE = 800; // milliseconds that a direction waits for the name of the street. Then it is said without
const SILENCE = 4e3; // milliseconds without a byte until a recording is asked for once more, by the other way
const STALE = 10e3; // milliseconds after which a line is not said any more: «εδώ δεξιά» three streets later sends people the wrong way

/** Brings a live voice to the level of the recordings while it arrives. From one voice to the next they are up to twenty decibels apart. */
class Leveller {
  constructor(who) {
    this.dB = LIVE[who] ?? USUAL;
    this.gain = this.wanted;
    this.line();
  }
  /** A new line: what is known about the voice counts as one second of it. */
  line() {
    this.secs = 1;
    this.top = 0;
  }
  get wanted() {
    return Math.min(16, Math.max(0.4, 10 ** ((LEVEL - this.dB) / 20)));
  }
  run(d, rate) {
    const n = Math.round(rate / 50);
    for (let at = 0; at + n <= d.length; at += n) {
      let p = 0;
      for (let i = at; i < at + n; i++) p += d[i] * d[i];
      p /= n;
      this.top = Math.max(this.top, p);
      if (p < this.top * 0.04 || p < 1e-7) continue; // a pause
      this.secs += n / rate;
      this.dB += ((10 * Math.log10(p) + 2.5 - this.dB) * n) / rate / this.secs; // the mean of decibels is lower than the level by about so much
    }
    const from = this.gain, to = this.wanted;
    for (let i = 0; i < d.length; i++) d[i] *= from + ((to - from) * i) / d.length;
    this.gain = to;
  }
}

/** The volume from the last time. Of a radio left at nothing we make the usual: nobody would know why it is silent. */
function kept() {
  try {
    const v = Number(localStorage.getItem(VOLUME));
    return v >= 1 && v <= LOUDEST ? Math.round(v) : USUAL_VOLUME;
  } catch {
    return USUAL_VOLUME;
  }
}
/** Whether they have asked for something: for the radio to go down for the wireless (YIELDS), or for free music alone (STREAMS). */
function asked(what) {
  try {
    return localStorage.getItem(what) === '1';
  } catch {
    return false;
  }
}

const EARSHOT = 120, HOARSE = 6, TAKEN = 1.5; // metres in which one hears which horn another player has; seconds until the same cab, and until any cab, is heard with it again
export class Sound {
  cast = {}; // for each voice, what there is of it: words to { url, secs }
  low = 0; // how far the station is turned down for an advert, 0 to 1
  spots = new Set(); // those of one break, each with its own volume
  volume = kept(); // the radio's, which its knob sets; everything else in the cab stays as loud as it is
  yields = asked(YIELDS); // whether it goes down for the wireless
  streams = asked(STREAMS); // whether nothing else is on the dial than the free music: on the way to it one would hear a second of every other station
  report() {} // (what, more): something for the record
  start() {
    if (this.ctx) return this.ctx.resume();
    const A = new AudioContext();
    this.build(A);
    this.loadVoices();
    // a call or a locked screen stops the sound on phones
    const wake = () => !document.hidden && A.state !== 'running' && A.resume().catch(() => {});
    A.addEventListener('statechange', wake);
    document.addEventListener('visibilitychange', wake);
    for (const what of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(what, () => (wake(), this.held?.())); // an iPhone takes only the end of a touch for a wish
    // on iPhones only the buttons at the side change the volume of the radio. It looks changed at first
    const a = new Audio();
    a.volume = 0.5;
    setTimeout(() => (this.fixedVolume = a.volume !== 0.5), 300);
  }
  /** All that sounds go through. A: also one that plays nothing and only writes down, for a film (src/clip/mix.js). */
  build(A) {
    this.ctx = A;
    this.out = A.createDynamicsCompressor();
    this.master = A.createGain();
    this.master.gain.value = MASTER;
    this.street = A.createGain(); // everything but the voices
    this.out.connect(this.street).connect(this.master).connect(A.destination);
    // the passenger: evened out and kept under the ceiling, so that every word is louder than the street
    this.voice = A.createGain();
    const even = new DynamicsCompressorNode(A, { threshold: -28, knee: 12, ratio: 4, attack: 0.004, release: 0.2 });
    const cap = new DynamicsCompressorNode(A, { threshold: -4, knee: 0, ratio: 20, attack: 0.001, release: 0.08 });
    this.voice.connect(even).connect(cap).connect((this.said = new GainNode(A, { gain: SAID }))).connect(this.master); // after the evening out, which would take back half of what we turn it down
    const len = A.sampleRate * 3;
    this.noise = A.createBuffer(1, len, A.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.engine = new Engine(A, this.out);
    if (typeof StereoPannerNode !== 'undefined') this.window = new DriverWindow(A, this.out, this.engine.loud);
    this.exterior = this.window?.input ?? this.out;
    this.road = this.loop('lowpass', 300, 0.3);
    this.wind = this.loop('lowpass', 300, 0.3);
    this.rain = new Rain(A, this.out);
    this.relay = new Relay(A, this.out);
    this.spray = this.loop('bandpass', 700, 0.4);
    this.skid = this.loop('bandpass', 1050, 5);
    this.town = this.loop('lowpass', 190, 0.4);
    this.town.gain.value = 0.05;
    if (A.createOscillator) {
      this.siren = A.createOscillator();
      this.siren.type = 'sawtooth';
      this.siren.frequency.value = 780;
      const horn = A.createBiquadFilter();
      horn.type = 'bandpass';
      horn.frequency.value = 1050;
      horn.Q.value = 1.4;
      this.sirenLevel = A.createGain();
      this.sirenLevel.gain.value = 0;
      this.sirenPan = typeof StereoPannerNode !== 'undefined' ? new StereoPannerNode(A) : A.createStereoPanner?.() || null;
      if (this.sirenPan) this.siren.connect(horn).connect(this.sirenPan).connect(this.sirenLevel).connect(this.exterior);
      else this.siren.connect(horn).connect(this.sirenLevel).connect(this.exterior);
      this.siren.start(0);
    }
  }
  /** When whatever comes next is to be heard. at: set by a film, which knows all of it beforehand. */
  get now() {
    return this.at ?? this.ctx.currentTime;
  }
  loop(type, f, q) {
    const A = this.ctx, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain();
    s.buffer = this.noise;
    s.loop = true;
    s.playbackRate.value = 0.9 + Math.random() * 0.2;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(this.out);
    s.start(0, Math.random() * 2);
    g.filter = b;
    return g;
  }
  /** hush: how much snow lies, which swallows the noise of the streets. */
  update(car, gas, rain, wet, hush = 0, cars) {
    if (!this.ctx) return;
    const t = this.now, set = (p, v, slow = 0.06) => p.setTargetAtTime(v, t, slow), sp = Math.abs(car.v);
    this.engine.update(set, car, gas);
    const air = this.open || 0; // the driver's window, from 0 to 1
    this.window?.update(air, this.town, this.wind, t);
    set(this.town.gain, (0.05 + air * 0.07) * (1 - 0.45 * hush));
    set(this.road.gain, Math.min(0.055, sp * 0.0026) * (1 + air * 0.7));
    set(this.road.filter.frequency, 220 + sp * 4 + wet * 160);
    set(this.wind.gain, Math.min(0.05, sp * sp * 0.00008) * (1 + air * 0.9) + air * Math.min(0.03, sp * 0.002));
    if (this.sirenLevel) {
      let nearest = 185, rescue = null;
      if (cars) for (const c of cars) if (c.look === 1003) {
        const d = Math.hypot(car.x - c.x, car.z - c.z);
        if (d < nearest) (nearest = d), (rescue = c);
      }
      if (rescue) {
        const x = rescue.x - car.x, z = rescue.z - car.z, d = Math.max(nearest, 1);
        const along = (h) => (x * Math.cos(h) + z * Math.sin(h)) / d;
        const closing = car.v * along(car.h) - rescue.v * along(rescue.h);
        const pitch = 860 + 288 * Math.sin(t * (nearest < 40 ? 8.6 : 3.4));
        set(this.siren.frequency, pitch * (1 + Math.max(-60, Math.min(60, closing)) / 343));
        if (this.sirenPan) set(this.sirenPan.pan, (0.93 * (z * Math.cos(car.h) - x * Math.sin(car.h))) / d);
      }
      set(this.sirenLevel.gain, rescue ? ((0.092 * (1 - nearest / 185)) / (1 + nearest / 32)) * (0.68 + air * 0.42) : 0);
    }
    set(this.spray.gain, wet * Math.min(0.03, sp * 0.002) * (1 + air)); // tyres on a wet road
    this.rain.update(set, rain * (1 + air * 0.5), this.speaking || this.listening);
    set(this.skid.gain, Math.min(0.13, Math.max(0, (car.slip || 0) - 0.7) * 0.09) * (1 - wet * 0.6));
  }
  burst(freq, q, dur, vol, type = 'bandpass', to = freq) {
    if (!this.ctx) return;
    const A = this.ctx, t = this.now, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain();
    s.buffer = this.noise;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(freq, t);
    b.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(b).connect(g).connect(this.out);
    s.start(t, Math.random() * 2, dur + 0.05);
  }
  tone(freq, dur, vol, type = 'sine', when = 0, dest = this.out) {
    if (!this.ctx) return;
    const A = this.ctx, t = this.now + when, o = A.createOscillator(), g = A.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.setValueAtTime(vol, t + Math.max(0.012, dur - 0.05));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  crash(force) {
    const v = Math.min(0.9, 0.18 + force * 0.07);
    this.burst(190, 0.7, 0.32, v, 'lowpass', 60);
    this.burst(2600, 0.8, 0.22, v * 0.35, 'bandpass', 900);
  }
  /** Another gear. went: it is in. Otherwise the teeth say no. */
  gear(went) {
    if (went) return this.burst(150, 0.8, 0.09, 0.2, 'lowpass', 60), this.burst(1500, 2, 0.03, 0.03);
    for (let k = 0; k < 5; k++) setTimeout(() => this.burst(700 + Math.random() * 500, 3, 0.05, 0.13), k * 38);
  }
  /** The engine dies, with a jolt, or the starter brings it back. */
  stall(died) {
    if (died) return [0, 90, 170].forEach((ms, k) => setTimeout(() => this.burst(120 - k * 20, 0.8, 0.1, 0.32 - k * 0.07, 'lowpass', 45), ms));
    for (let k = 0; k < 4; k++) setTimeout(() => this.burst(420 + (k % 2) * 90, 2, 0.07, 0.1), k * 75);
  }
  door() {
    this.burst(260, 1, 0.13, 0.5, 'lowpass', 80);
    setTimeout(() => this.burst(1900, 3, 0.04, 0.16), 60);
  }
  wipe() {
    this.burst(760, 2.2, 0.34, 0.035, 'bandpass', 480);
  }
  kerb(f) {
    this.burst(120, 0.8, 0.14, 0.45 * f, 'lowpass', 50);
  }
  /** Once for every time the ABS lets go: a dull knock under the foot, never twice the same. */
  abs() {
    this.burst(110 + Math.random() * 50, 0.7, 0.07, 0.05 + Math.random() * 0.03, 'lowpass', 60);
  }
  meter() {
    this.tone(1720, 0.05, 0.03, 'square');
  }
  cash() {
    [1318, 1760].forEach((f, i) => this.tone(f, 0.22, 0.07, 'triangle', i * 0.09));
  }
  /** The POS has taken the card. */
  card() {
    [0, 0.16].forEach((at) => this.tone(2093, 0.1, 0.05, 'square', at));
  }
  horn(on) {
    if (!this.ctx) return;
    if (on && !this.h) this.h = this.blow();
    else if (!on && this.h) this.h.end(), (this.h = null);
  }
  /** The horn that is in the cab. What is left of a tune makes room for it. */
  blow() {
    this.blown?.cut?.();
    return (this.blown = sound(this.ctx, this.exterior, this.noise, bought.horn));
  }
  /** What one of them sounds like, for whoever chooses in the garage. It goes past everything else, which is silent as long as that is open, like its music (tune.js). */
  sample(id) {
    if (!this.ctx) return;
    this.blown?.cut?.();
    if (!this.aside) (this.aside = this.ctx.createGain()), (this.aside.gain.value = MASTER), this.aside.connect(this.ctx.destination);
    const h = (this.blown = sound(this.ctx, this.aside, this.noise, id));
    setTimeout(() => h.end(), 500);
  }
  /** The horn of another player, c, dist metres away: the one that they have bought, no louder than any other (toot). Nobody is to be pestered with it: from one cab it comes once in a while and not from everybody at once, and from afar, in between and from whoever is muted it is the one that all cabs have. */
  honks(c, dist) {
    const { ctx } = this, id = dist < EARSHOT && !c.muted && c.fit?.horn, now = ctx?.currentTime;
    if (!ctx || !id || now < c.hoarse || now < this.taken) return this.toot(dist);
    (c.hoarse = now + HOARSE), (this.taken = now + TAKEN);
    const g = ctx.createGain();
    (g.gain.value = 0.7 / (1 + dist * 0.09)), g.connect(this.exterior);
    const h = sound(ctx, g, this.noise, id);
    setTimeout(() => h.end(), 450);
  }
  /** Somebody else's horn. dist in metres. */
  toot(dist) {
    const v = 0.1 / (1 + dist * 0.09), f = 350 + Math.random() * 130;
    for (const k of [0, 0.26]) this.tone(f, k ? 0.42 : 0.16, v, 'sawtooth', k, this.exterior), this.tone(f * 1.25, k ? 0.42 : 0.16, v * 0.8, 'sawtooth', k, this.exterior);
  }

  /** Turns the dial: next station, or off after the last one. tell(station, state) updates the display.
   *  All stations come out of one player. Safari lets a player make a sound once a finger or a key has started it, and that holds for whatever it plays later. With a new one for each station,
   *  the first that did not answer took all the others with it: the next one started by itself, was refused, and so on to the end of the dial, and the radio was off (29 Dec 2026). */
  dial(tell, to = (this.dialAt ?? -1) + 1) {
    if (!this.ctx) return;
    this.live?.pause();
    if (this.live?.loop) this.wound = this.live.currentTime; // a cassette goes on where it was stopped
    if (this.live && this.dialAt === FREE) this.song.at = this.live.currentTime; // and so does a song
    this.live?.removeAttribute('src');
    this.live?.load();
    this.live = this.held = null;
    clearTimeout(this.lateT), clearTimeout(this.helpT);
    this.quit?.abort();
    if (this.streams && to >= 0) to = this.dialAt === FREE && to !== FREE ? -1 : FREE;
    this.burst(2400, 0.7, 0.22, 0.05, 'bandpass', 900); // static between stations
    const st = STATIONS[to];
    this.dialAt = st ? to : -1;
    aloud('radio', !!st);
    if (!st) return tell(null);
    tell(st, 'tuning');
    const a = (this.live = this.player ??= new Audio()), set = (this.set = {}), mine = () => set === this.set && a === this.live;
    a.preload = 'none';
    a.loop = !!st.tape;
    a.volume = this.level();
    a.muted = this.silent;
    const fail = (why) => mine() && (this.report('fault', { where: 'radio', why: `${st.name}: ${why}` }), this.dial(tell));
    let on = 0, fed = false; // on: since when it plays
    a.onplaying = () => {
      if (!mine()) return;
      clearTimeout(this.lateT), clearTimeout(this.helpT);
      if (!fed) quit.abort();
      on ||= performance.now();
      this.feeds ||= fed; // this browser needs it: from the next station on at once
      if (a.loop) a.onplaying = null; // a cassette says so again whenever it starts over
      tell(st, 'on');
    };
    if (st.songs) return this.songs(a, st, mine, tell, fail);
    a.onerror = () => fail('error');
    a.onended = () => (on && performance.now() - on > LATE ? mine() && this.dial(tell, to) : fail('ended')); // a station has no end: the line was cut, and the display went on saying that it plays
    const quit = (this.quit = new AbortController()), help = !st.tape && able();
    const play = () => {
      clearTimeout(this.lateT);
      this.lateT = setTimeout(fail, LATE, 'late');
      a.play().catch((e) => {
        if (!mine() || e.name === 'AbortError') return;
        if (e.name !== 'NotAllowedError') return fail(e.name);
        clearTimeout(this.lateT); // nothing is wrong with the station: the browser wants a finger or a key first, and the next one will do (start)
        this.held = () => ((this.held = null), play());
      });
    };
    const plain = () => {
      a.src = st.url;
      if (st.tape) a.currentTime = this.wound || 0;
      play();
    };
    /** By way of the page. Meanwhile the player goes on trying, and whoever is first plays. */
    const feed = async () => {
      const from = await live(st.url, quit.signal).catch(() => null);
      if (!mine() || on) return quit.abort();
      if (!from) return void (a.src || plain());
      fed = true;
      from.into(a), play();
    };
    if (help && this.feeds) return (this.lateT = setTimeout(fail, LATE, 'late')), void feed();
    plain();
    if (help) this.helpT = setTimeout(feed, HELP);
  }
  /** One song after the other, for ever, from any of them on. It goes on with the one where it was left. One that does not come is passed over, and when none does, the station. */
  songs(a, st, mine, tell, fail) {
    const { songs } = st, went = this.song;
    let missed = 0, on = false;
    const play = (n, from = 0) => {
      const { url } = songs[n], next = (why) => mine() && this.song.n === n && (++missed < songs.length ? play((n + 1) % songs.length) : fail(why));
      this.song = { n };
      clearTimeout(this.lateT), (this.lateT = setTimeout(next, LATE, 'late'));
      a.onplaying = () => mine() && (clearTimeout(this.lateT), (missed = 0), (a.onplaying = null), on || tell(st, 'on'), (on = true)); // of the next song nobody needs to be told
      a.onerror = () => next('error');
      a.onended = () => mine() && play((n + 1) % songs.length);
      (a.src = url), (a.currentTime = from);
      a.play().catch((e) => {
        if (!mine() || e.name === 'AbortError') return;
        if (e.name !== 'NotAllowedError') return next(e.name);
        clearTimeout(this.lateT), (this.held = () => ((this.held = null), play(n, from)));
      });
    };
    play(went?.n ?? Math.floor(Math.random() * songs.length), went?.at);
  }
  /** Whether the car's radio can be heard: it is on, and not turned all the way down. */
  get tuned() {
    return this.dialAt >= 0 && this.knob > 0;
  }
  /** What the knob does to it: 1 is as loud as it comes. An iPhone leaves stations as they are, and then the rest has to go with them. */
  get knob() {
    return this.fixedVolume ? 1 : (this.volume / USUAL_VOLUME) ** 2;
  }
  /** Turns the knob, and it stays there for the next shifts. */
  setVolume(to) {
    this.volume = Math.min(LOUDEST, Math.max(0, Math.round(to)));
    try {
      localStorage.setItem(VOLUME, this.volume);
    } catch {}
    this.mix();
  }
  /** Whether the radio goes down while another driver speaks on the wireless. Only for whoever has asked for it: since 31 Dec 2026 it plays on, or the adverts on it are not heard. */
  setYields(on) {
    this.yields = on;
    try {
      localStorage.setItem(YIELDS, on ? 1 : 0);
    } catch {}
    this.mix();
  }
  /** Nothing but the free music, for whoever shows the game live, also the next time. */
  setStreams(on) {
    this.streams = on;
    try {
      localStorage.setItem(STREAMS, on ? 1 : 0);
    } catch {}
  }
  /** Somebody is on the wireless, and the radio goes down for them. While the driver speaks there it is down in any case (listen). */
  get yielding() {
    return !!(this.aired && this.yields);
  }
  /** The radio's, whatever it plays. However loud they like it, it does not drown a passenger, or the driver. */
  get loud() {
    const { knob } = this, under = Math.min(1, knob);
    return this.paused ? 0 : this.listening ? 0.02 * under : this.speaking || this.yielding ? 0.06 * under : this.guided ? 0.16 * under : 0.38 * knob;
  }
  /** The station's: during an advert there is nothing left of it. */
  level() {
    return this.loud * (1 - this.low);
  }
  /** Where the page cannot turn a station down it has to go. */
  get silent() {
    return !!(this.paused || this.listening || ((this.speaking || this.yielding || this.low > 0.5) && this.fixedVolume));
  }
  /** Nobody talks over the radio: also not another driver for whom it does not go down, or adverts would count as heard under somebody's voice. */
  get clear() {
    return !this.listening && !this.speaking && !this.aired && this.ctx.state === 'running';
  }
  /** An advert (onair.js). gain: makes it as loud as the others; wait: seconds until it starts; skip: seconds of it that are over by then. */
  advert(clip, gain, wait, skip) {
    const A = this.ctx, from = A.currentTime + wait, to = from + clip.duration - skip, out = new GainNode(A, { gain: 0 });
    const node = (type, frequency, Q = 0.7, gain = 0) => new BiquadFilterNode(A, { type, frequency, Q, gain }), source = (buffer) => Object.assign(A.createBufferSource(), { buffer });
    const s = source(clip), air = source(this.noise), hiss = new GainNode(A, { gain: 0 });
    // as it comes over FM: squeezed by the station, out of the loudspeakers in the doors, with the cab around it and a little hiss. A clean voice is taken for the passenger
    const dense = new DynamicsCompressorNode(A, { threshold: -26, knee: 8, ratio: 5, attack: 0.003, release: 0.14 }), door = node('peaking', 190, 0.8, 3);
    const cap = new DynamicsCompressorNode(A, { threshold: -3, knee: 0, ratio: 20, attack: 0.001, release: 0.08 }), cab = new ConvolverNode(A, { buffer: (this.cabin ??= this.box(0.11)) });
    s.connect(new GainNode(A, { gain })).connect(node('highpass', 95)).connect(dense).connect(new GainNode(A, { gain: FM })).connect(door);
    air.connect(node('highpass', 1200)).connect(hiss).connect(door);
    const speaker = door.connect(node('peaking', 2600, 0.8, 2)).connect(node('lowpass', 7000));
    speaker.connect(cap);
    speaker.connect(cab).connect(new GainNode(A, { gain: 0.3 })).connect(cap);
    cap.connect(out).connect(A.destination); // like the stations, which do not go through ours either
    air.loop = true;
    hiss.gain.setValueAtTime(0, from - 0.6).linearRampToValueAtTime(HISS, from - 0.1).setValueAtTime(HISS, to).linearRampToValueAtTime(0, to + 0.4);
    this.spots.add(out);
    this.mix();
    s.start(from, skip);
    air.start(from - 0.6), air.stop(to + 0.4);
    return { stop: () => (s.stop(), air.stop(), out.disconnect(), this.spots.delete(out)) };
  }
  /** What a small room adds to a sound, another one for each ear. */
  box(secs) {
    const A = this.ctx, b = A.createBuffer(2, Math.ceil(secs * A.sampleRate), A.sampleRate);
    for (const d of [b.getChannelData(0), b.getChannelData(1)]) for (let i = Math.round(0.004 * A.sampleRate); i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-6 * i) / d.length);
    return b;
  }
  /** The driver talks: nobody else does, the radio is off and the street is turned down, or the microphone hears them too. */
  listen(on) {
    if (on) this.hushNow();
    this.listening = on;
    this.duck(false);
  }
  /** The passenger sits beside the driver, and is heard from there. Whoever sits behind is heard from the middle, and until somebody sits in front there is no panner. */
  beside(front) {
    if (!this.voice || front === !!this.side?.on || typeof StereoPannerNode === 'undefined') return;
    if (!this.side) {
      const two = new GainNode(this.ctx, { channelCount: 2, channelCountMode: 'explicit' }); // the panner would take three decibels from one channel
      this.said.disconnect();
      this.said.connect(two).connect((this.side = new StereoPannerNode(this.ctx))).connect(this.master);
    }
    (this.side.on = front), (this.side.pan.value = front ? turn() * BESIDE : 0);
  }
  /** How loud the passenger speaks at this moment, 0 to 1, for their lips. */
  mouth() {
    if (!this.speaking || !this.ctx) return 0;
    if (!this.ear) this.voice.connect((this.ear = new AnalyserNode(this.ctx, { fftSize: 512 }))), (this.wave = new Float32Array(512));
    this.ear.getFloatTimeDomainData(this.wave);
    let sum = 0;
    for (const v of this.wave) sum += v * v;
    const now = Math.sqrt(sum / 512);
    this.loudest = Math.max(now, 0.03, (this.loudest || 0) * 0.998);
    return now / this.loudest;
  }
  /** While the passenger speaks the radio and the street go down. */
  duck(on) {
    this.speaking = on;
    this.mix();
  }
  /** Somebody is on the wireless, a colleague or the driver: the passenger and the street go down, and the radio for whoever wants that (setYields). */
  wireless(on) {
    if (on === !!this.aired) return;
    this.aired = on;
    this.mix();
  }
  /** The GPS speaks (cab/gps-voice.js). */
  guide(on) {
    this.guided = on;
    this.mix();
  }
  mix() {
    if (!this.ctx) return;
    const t = this.now, { listening, speaking, aired, guided } = this;
    this.street.gain.setTargetAtTime(listening ? 0.2 : aired ? 0.4 : speaking ? 0.5 : guided ? 0.65 : 1, t, 0.06);
    this.said.gain.setTargetAtTime(aired ? SAID * 0.25 : SAID, t, 0.08);
    if (this.live) (this.live.volume = this.level()), (this.live.muted = this.silent);
    for (const s of this.spots) s.gain.setTargetAtTime(this.fixedVolume ? (this.listening ? 0 : this.loud / 0.38) : this.loud, t, 0.05); // where stations are always at full volume, so is this
  }

  // ---- voices: recorded lines, see tools/voice-lines.mjs and tools/voice-pack.py
  async loadVoices() {
    const list = await load('voices/voices.json', 'json').catch(() => null);
    if (!list) return this.report('fault', { where: 'sound', why: 'no list of recordings' }); // subtitles alone, then
    const { lines, secs } = list;
    for (const [who, sets] of Object.entries(secs)) for (const [set, dur] of Object.entries(sets)) dur.forEach((d, i) => d && this.learn(who, lines[set][i], { url: file(`voices/${who}/${set}${i}.mp3`), secs: d }));
  }
  /** One more recording. raw: straight from the voice service. street: it ends with the name of a street, and this is how the same is called without it. */
  learn(who, text, clip) {
    const all = (this.cast[who] ??= new Map());
    if (all.get(key(text))?.url !== clip.url) all.set(key(text), clip);
  }
  /** The recordings that make up a line. Only the streets that come up most are recorded, each together with what to do there. Without that «Εδώ δεξιά στη Σταδίου, και αμέσως αριστερά.» is spoken as «Εδώ δεξιά, και αμέσως αριστερά». left: how many letters at the end nobody hears. */
  clips(text, who) {
    const all = this.cast[who], out = Object.assign([], { left: all ? 0 : text.length });
    for (let rest = key(text); all && rest; ) {
      const part = /^[^,]*/.exec(rest)[0], at = [0, ...[...part.matchAll(/ /g)].map((m) => m.index + 1)].find((i) => all.get(part.slice(i))?.street), before = at ? this.clips(part.slice(0, at), who) : [];
      let n = rest.length;
      if (at === 0 || before.length) out.push(...before, all.get(part.slice(at))), (n = part.length);
      else {
        while (n > 0 && (!all.has(rest.slice(0, n)) || all.get(rest.slice(0, n)).street || /^[\p{L}\d]/u.test(rest.slice(n)))) n--;
        const name = !n && out.length && NAME.exec(rest)?.[0].length;
        if (name) { rest = rest.slice(name); continue; }
        if (!n) { out.left = rest.length; break; }
        out.push(all.get(rest.slice(0, n)));
      }
      rest = rest.slice(n).replace(/^[\s,.;!]+/, '');
    }
    return out;
  }
  recorded(text, who) {
    return !!this.cast[who]?.has(key(text));
  }
  /** Loads recordings that will be needed at a moment's notice. */
  preload(texts, who) {
    if (this.ctx) for (const t of texts) for (const c of this.clips(t, who)) for (const v of [c, this.cast[who].get(c.street)]) if (v) this.clip(v);
  }
  /** «Δεξιά στη Σταδίου», or only «Δεξιά» where the name does not arrive in time. */
  async named(c, who) {
    const plain = this.cast[who].get(c.street);
    return (await Promise.race([this.clip(c), wait(PATIENCE)])) || (plain && this.clip(plain));
  }
  clip(c) {
    // only the latest stay decoded: a voice takes thirty megabytes
    this.heard ??= new Set();
    this.heard.delete(c), this.heard.add(c);
    if (this.heard.size > 60) { const old = this.heard.values().next().value; this.heard.delete(old), (old.buf = null); }
    const get = (how) => whole(c.url, how, SILENCE).then((b) => b.arrayBuffer()).then((b) => this.ctx.decodeAudioData(b)).then((b) => (c.raw ? levelled(this.ctx, b) : b));
    // if it is broken, the browser may have kept it like that: the second time we go past what it has kept
    return (c.buf ??= get().catch(() => wait(500).then(() => get({ cache: 'reload' }))).catch((e) => {
      this.report('fault', { where: 'sound', why: `${c.url.split('?')[0]} ${e.message}` });
      return (c.buf = null);
    }));
  }
  /**
   * Speaks a line and returns how long it takes.
   * outside: how near somebody in the street is, 0 to 1, heard through the glass; or 'soft': a small sound while the driver talks. keep: a list that gets what is played (tape.js).
   */
  say(text, who, outside, keep) {
    if (!this.ctx || this.mute) return 0;
    const list = this.clips(text, who), soft = outside === 'soft';
    if (!outside) this.hushNow();
    if (!outside && list.left) this.report('unspoken', list.left);
    if (!list.length) return 0;
    const A = this.ctx, secs = list.reduce((s, c) => s + c.secs + 0.1, 0), asked = performance.now();
    const turn = { on: [], secs, giveUp: asked + 5000 };
    if (!outside) this.turn = turn;
    if (A.state !== 'running') this.report('fault', { where: 'sound', why: A.state });
    const g = A.createGain(), f = A.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = outside && !soft ? 2200 : 9000;
    g.gain.value = soft ? 0.6 : outside ? 1.1 * outside : 1;
    f.connect(g).connect(outside ? this.master : this.voice);
    Promise.all(list.map((c) => (c.street ? this.named(c, who) : this.clip(c)))).then((bufs) => {
      const ms = Math.round(performance.now() - asked);
      if (!outside && ms > 600) this.report('late', { ms, ...(turn.off && { unheard: true }) });
      if (turn.off || turn.spoke || this.mute) return; // too late: the talk has moved on
      if (!outside && ms > STALE) return void (this.turn === turn && !turn.live && this.hushNow());
      if (!outside) this.duck(true);
      let t = A.currentTime + 0.02;
      for (const b of bufs) {
        if (!b) continue;
        const s = A.createBufferSource();
        s.buffer = b;
        s.connect(f);
        s.start(t);
        t += b.duration + 0.1;
        turn.on.push(s);
        keep?.push(b);
      }
      turn.end = t;
      if (turn.live) return; // a live voice carries on from here
      const last = turn.on.at(-1);
      if (last) last.onended = () => this.turn === turn && !turn.live && this.hushNow();
      else if (this.turn === turn) this.hushNow();
    });
    return secs;
  }
  /** Seconds of the passenger's line that are still to be heard. A recording that has not arrived yet is waited for, within reason. */
  get left() {
    const T = this.turn, now = performance.now();
    if (!T?.secs || T.off || this.ctx.state !== 'running' || now > T.giveUp + T.secs * 1000) return 0;
    if (T.end) return Math.max(0, T.end - this.ctx.currentTime);
    return now < T.giveUp ? T.secs : 0;
  }
  /**
   * A voice that is still being made: raw sound arrives in pieces and plays without gaps, after whatever is being said now.
   * who: whose voice it is. onstart gets the seconds until the first piece is heard; `done` settles when it has all been said or was cut off, and then `lost` says whether something else had cut it off. keep: as for `say`.
   */
  stream(rate, who, onstart, keep) {
    if (this.turn?.live) this.hushNow(); // what is left of the one before would take this one with it when it ends
    const A = this.ctx, turn = (this.turn ??= { on: [] });
    turn.live = true;
    let finish, ended = false, left = 0, even, small, fresh = true, held = null, timer; // fresh: nothing of whoever speaks now has come yet. held: what is gathered
    const went = { secs: 0, from: 0, last: 0, holes: 0, dry: 0 }, done = new Promise((ok) => (finish = turn.cut = ok));
    const over = () => ended && !left && ((turn.whole ||= !turn.off), finish(), this.turn === turn && this.hushNow());
    const speaker = () => {
      const child = CHILDREN[who];
      (even = (this.levels ??= {})[who] ??= new Leveller(child?.[0] ?? who)).line();
      small = child && new Small(rate, child[1], child[2]);
    };
    /** When the next thing is heard, and whoever waits for that is told. */
    const starts = () => {
      const first = !turn.spoke, t = Math.max(A.currentTime + (fresh ? RESERVE : 0.01), turn.end || 0);
      fresh = false;
      if (first) (turn.spoke = true), this.duck(true);
      onstart?.(t - A.currentTime), (onstart = null);
      return t;
    };
    const play = (d) => {
      if (!d.length) return;
      const now = A.currentTime;
      (went.from ||= now), (went.last = now), (went.secs += d.length / rate);
      if (!held && !fresh && now > turn.end) { // what was there has been said, and the next piece only comes now
        held = { all: [], secs: 0, until: GATHER[Math.min(went.holes++, GATHER.length - 1)] };
        timer = setTimeout(pour, HOLD * 1000);
      }
      if (!held) return sound(d);
      held.all.push(d);
      if ((held.secs += d.length / rate) >= held.until) pour();
    };
    /** What was gathered is heard from now on. */
    const pour = () => {
      clearTimeout(timer);
      const { all } = held || { all: [] }, was = turn.end;
      held = null;
      if (!all.length || turn.off || this.mute) return;
      sound(all[0]);
      went.dry += turn.end - all[0].length / rate - was;
      for (const d of all.slice(1)) sound(d);
    };
    const sound = (d) => {
      even.run(d, rate);
      const b = A.createBuffer(1, d.length, rate), s = A.createBufferSource(), t = starts();
      b.getChannelData(0).set(d);
      s.buffer = b;
      s.connect(this.voice);
      s.start(t);
      turn.end = t + b.duration;
      turn.on.push(s);
      keep?.push(b);
      left++;
      s.onended = () => (left--, over());
    };
    const rest = () => { if (small && !turn.off && !this.mute) play(small.end()); small = null, pour(); };
    speaker();
    return {
      done, went, // seconds: of sound in all, when the first piece came and the last, how often it stopped in the middle because the next one was late, and for how long in all
      get lost() { return !!turn.off && !turn.whole; },
      push: (b64) => {
        if (turn.off || this.mute) return;
        const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), d = new Float32Array(raw.length >> 1), pcm = new DataView(raw.buffer);
        for (let i = 0; i < d.length; i++) d[i] = pcm.getInt16(i * 2, true) / 32768;
        play(small && d.length ? small.push(d) : d);
      },
      /** Somebody else goes on from here, after a breath. */
      next: (...to) => {
        rest();
        [who, onstart, keep] = to;
        if (turn.end) turn.end = Math.max(turn.end, A.currentTime) + BREATH;
        fresh = true;
        speaker();
      },
      /** And nothing is heard of them: so many seconds to read it in. */
      dumb: (secs) => {
        if (turn.off) return;
        pour();
        const t = starts();
        turn.end = t + secs;
        left++;
        setTimeout(() => (left--, over()), (turn.end - A.currentTime) * 1000);
      },
      end: () => (rest(), (ended = true), over()),
    };
  }
  hushNow() {
    if (this.turn) {
      this.turn.off = true;
      for (const s of this.turn.on) s.onended = null, s.stop();
      this.turn.cut?.();
      this.turn = null;
    }
    this.duck(false);
  }
  /** Nothing of the game is heard while its driver watches the film of the ride. */
  pause(on) {
    if (!this.ctx) return;
    this.paused = on;
    this.master.gain.setTargetAtTime(on ? 0 : MASTER, this.now, 0.05);
    this.mix();
  }
  quiet(on) {
    this.mute = on;
    if (on) this.hushNow();
  }
  /** Why nothing of a line could be heard, if that is so. */
  get deaf() {
    return this.mute ? 'mute' : this.ctx?.state !== 'running' ? this.ctx?.state || 'none' : null;
  }
}

/** Who speaks for a person, going by how they look: narrow shoulders, grey hair. */
export function castFor(p) {
  p.woman = p.look.kind[0] < 0.94;
  p.old = p.look.hair.r > 0.15;
  return p.woman ? (p.old ? 'chrysa' : 'anna') : p.old ? 'miltiadis' : 'stavros';
}
/** The same for a passenger, who may turn out to be a tourist. There is one English voice, a young woman, except in a city that brings its own (`english` in its talk.js).
 * greek: not this time. */
export function voiceFor(p, greek) {
  const { english } = TALK; // a city where most people speak it, and with whose voices
  if (!p.voice) {
    p.voice = castFor(p);
    p.tourist = english ? Math.random() < english.share : !greek && p.voice === 'anna' && Math.random() < 0.5;
    if (p.tourist) p.voice = english?.cast[p.voice] ?? 'sloane';
  }
  return p.voice;
}
