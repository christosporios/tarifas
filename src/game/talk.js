// The talking half of the game. A passenger asks, the driver holds a key and tells them how things really are.
// The words go to app/talk, which answers in three layers: a recorded reaction at once, a recorded follow-up question
// or a new line in the passenger's own voice right behind it, and marks for the tip.
import { CITY } from '#here';
import { TALK } from '#talk';
import { Coder } from './adpcm.js';
import { keyFor } from '../ui/keys.js';
import { sight } from './admire.js';
import { NOTHING, hears } from './aloud.js';
import { TRACES } from './bougatsa.js';
import { bought } from './bought.js';
import { GUESTS } from './guests.js';
import { deals, purse } from './haggle.js';
import { told } from './local.js';
import { KNOWS, newYear } from './wishes.js';
import { MOMENTS } from './moments.js';
import { doubts, sends } from './out.js';
import { BUSY, trip } from './trips.js';
import { knows } from './pita.js';
import { knows as card } from './pos.js';
import { scribe, terms } from './scribe.js';
import { Ears } from '../ui/ears.js';
import { euros, fetchPass, till, used } from '../ui/pay.js';
import { keeps } from './updates.js';
import { APP, DEAF, SAFARI, elsewhere, friend, refused, said, tuck } from '../ui/where.js';
import { ABROAD, ADVICE, ASK, HEARD, HEAVY, HMM, LOUD, NODS, OPENERS, OPENERS_EN, PARDON, REACT, WELL, earns, isGreek, nodding, sofar, twice, worth } from './tales.js';
import { PAIRS, voiceOf } from './pairs.js';
import { OWNERS, deal } from './workshop.js';

const RATE = 24000; // of the live voice, as in lib/talk/voices.ts
const LONGEST = 45; // seconds of holding the key
const SHY = 2, SEEN = 2; // questions left without an answer before a passenger leaves the driver in peace, until spoken to, and odd sights they remark on in one ride
const SOON = 5; // minutes before a pass is over: who has a story to tell should not be cut off without a word
const AGAIN = 25; // seconds that the way to another one stands there when it is
const WORDS = 8; // seconds that the button says in words that one can talk with a pass. After that it is a small one, for the rest of the ride
const ASKED = 15; // seconds, from when the passenger brings something up, in which somebody without a pass is shown how one would answer
const NEAR = 600; // metres before the end where the passenger comes back to what the driver told them, or the last third of the way
const PACE = 14; // letters that a voice says in a second
const NEWS = 1 / 6, FRESH = 600e3, KEEP = 60; // how many questions are about today's news, milliseconds until we ask for new ones, and how many we remember
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const all = (o) => Object.values(o).flat();
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** What was heard of a line that was broken off after so many seconds, in whole words. Nothing, if that was not even one. */
export const cut = (text, secs) => {
  const n = Math.floor(secs * PACE);
  if (n >= text.length) return text;
  const part = text.slice(0, n + 1).replace(/\s*\S*$/, '').replace(/[,;:.·…\s]+$/, '');
  return part && part + '…';
};
const reading = (text) => 1.2 + text.length * 0.055; // seconds
const mute = (text) => text.replace(/\[[a-z ]+\]\s*/gi, ''); // without how the voice is to say it
let ready = Promise.resolve(); // the shift has been written down, see record.js
/** How a live voice came, for the log, in milliseconds: how long it is, how long it took from its first piece to the last, how often it stopped in between because the next one was late, and for how long in all. */
const pieces = (w) => w && [w.secs, w.last - w.from, w.holes, w.dry].map((v, i) => Math.round(i === 2 ? v : v * 1000));
const post = (path, data, signal) => ready.then(() => fetch('talk/' + path, { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }));
const json = async (path, data) => {
  const r = await post(path, data), v = await r.json();
  if (!r.ok) throw Object.assign(new Error(v.error || r.status), { who: v.who });
  return v;
};
async function* rows(res) {
  const rd = res.body.pipeThrough(new TextDecoderStream()).getReader();
  for (let s = ''; ; ) {
    const { value, done } = await rd.read();
    if (value) s += value;
    for (let i; (i = s.indexOf('\n')) >= 0; s = s.slice(i + 1)) if (i) yield JSON.parse(s.slice(0, i));
    if (done) return;
  }
}

const DEALT = 'tarifas-deal'; // where it is written down that they know of the pass for less
/** What the server says about conversations for this player, or null. */
export const status = () => fetch(`talk/status${friend() ? `?f=${encodeURIComponent(friend())}` : ''}`).then((r) => (r.ok && /json/.test(r.headers.get('content-type')) ? r.json() : null)).then((v) => v && { ...v, plain: v.paid !== undefined && !v.think }).catch(() => null);

// ---------------------------------------------------------------- hearing
const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.at = this.sum = this.n = this.i = this.top = 0; this.buf = new Int16Array(1600); this.port.onmessage = ({ data }) => (data ? (this.over = true) : this.send(true)); }
  send(last) { this.port.postMessage({ pcm: this.buf.slice(0, this.i), level: this.top, last }); this.i = this.top = 0; }
  process([input]) {
    for (const s of input[0] || []) {
      this.sum += s; this.n++; this.at++;
      if (this.at < this.k) continue;
      const v = Math.max(-1, Math.min(1, this.sum / this.n));
      this.at -= this.k; this.sum = this.n = 0;
      this.top = Math.max(this.top, Math.abs(v));
      this.buf[this.i++] = v * 32767;
      if (this.i === 1600) this.send(false);
    }
    return !this.over;
  }
});`;

const ENOUGH = {
  you: 'Τα είπατε όλα.',
  dry: 'Τα credits μας τελείωσαν.',
  waits: 'Τα credits μας τελείωσαν. Όσο δεν σας απαντούν, ο χρόνος του πάσου σας δεν μετράει.',
  own: 'Τα κλειδιά σας δεν έχουν άλλα credits.',
  off: 'Το πάσο σας τελείωσε.',
  rider: 'Το πάσο του Χρήστου τελείωσε.',
};
const TASTED = 'Η πρώτη κουβέντα ήταν κερασμένη. Για τις επόμενες υπάρχει το πάσο.';
const NO_MIC = {
  NotFoundError: 'Δεν βρέθηκε μικρόφωνο. Συνδέστε ένα και πατήστε ξανά.',
  NotReadableError: 'Το μικρόφωνο το κρατάει άλλο πρόγραμμα. Κλείστε το και πατήστε ξανά.',
};
const HAS_MIC = 'Τώρα έχετε μικρόφωνο. Μιλήστε.';
const SLOW = 1500, STUCK = 4000; // milliseconds until we say what the microphone is waiting for, and until another press asks for it anew
const WAITS = { permission: 'Ο browser περιμένει την άδειά σας για το μικρόφωνο.', module: 'Το μικρόφωνο αργεί να ανοίξει. Πατήστε ξανά σε λίγο.' };

const CHOSEN = 'tarifas-mic-is';
/** The one the driver has chosen. Until 31 Dec 2026 it was asked for as a wish, and Chrome and its relatives opened the usual one all the same. What was kept there until then says nothing: it was never tried. */
const chosen = () => localStorage.getItem(CHOSEN) ?? ((!/Chrome\//.test(navigator.userAgent) && localStorage.getItem('tarifas-mic')) || '');

/** The microphone, as 16 kHz pieces of a tenth of a second. It is open while there is somebody to talk to, but only what is said with the key down goes anywhere. */
export class Mic {
  wide() {} // fills the screen again, see main.js
  id = chosen();
  just = []; // the last moment before the key: people start talking as they press it
  /** However often it is asked for, only one is opened. But one question that gets no answer must not swallow every press after it: a later one asks anew, and the first answer counts. */
  allow(ctx) {
    if (this.asked && performance.now() - this.since < STUCK) return this.asked;
    const at = (this.since = performance.now());
    const asked = (this.asked = this.start(ctx).finally(() => this.asked === asked && ((this.asked = null), hears(!!this.node))));
    asked.then(() => said(false), (e) => said(e.name === 'NotAllowedError', performance.now() - at));
    return asked;
  }
  async start(ctx) {
    if (this.node) return;
    if (!navigator.mediaDevices) throw Object.assign(new Error('no microphone on this page'), { name: 'NotFoundError' });
    const { id } = this, full = SAFARI && !!document.fullscreenElement;
    this.waits = 'permission';
    hears(true);
    // Safari asks behind a page that fills the screen, where nobody sees it, and waits (bugs.webkit.org/show_bug.cgi?id=274820)
    if (full) await document.exitFullscreen().catch(() => {});
    // As it comes. With the browser's own clean-up switched on, Firefox takes the voice for noise and hands over silence.
    const get = (exact) => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1, ...(exact && { deviceId: { exact } }) } });
    const stream = await get(id).catch((e) => (id && e.name !== 'NotAllowedError' && id === this.id ? get('') : Promise.reject(e))).finally(() => full && this.wide()); // unplugged since, or another program holds it: then the usual one
    const late = () => (this.node || id !== this.id) && (stream.getTracks().forEach((t) => t.stop()), true); // another press has opened one meanwhile, or they have chosen another one
    if (late()) return;
    this.waits = 'module';
    const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    if (late()) return;
    this.tracks = stream.getAudioTracks();
    for (const t of this.tracks) t.onended = () => ((this.tried = null), this.drop()); // unplugged: the next press opens another
    this.listen(ctx, ctx.createMediaStreamSource(stream));
  }
  /** For one that gives nothing at all, not even the noise of a room: the others that are there, each of them once, and at the end the usual one opened anew. Whether there was any left to try. */
  async next(ctx) {
    const all = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter((d) => d.kind === 'audioinput' && d.deviceId), tried = (this.tried ??= new Set([this.tracks?.[0]?.getSettings?.().deviceId]));
    const id = all.find((d) => !tried.has(d.deviceId))?.deviceId ?? '';
    if (tried.has(id)) return false;
    tried.add(id);
    await this.change(ctx, id);
    return true;
  }
  drop() {
    this.shut();
    hears(false);
  }
  /** Nothing more comes from this one. A microphone that has been stopped goes on giving silence, a piece every tenth of a second: until 26 Dec 2026 whoever had opened another one sent that between the pieces of their voice, and was heard in shreds on the wireless until they loaded the page again. */
  shut() {
    for (const t of this.tracks || []) (t.onended = null), t.stop();
    this.source?.disconnect();
    if (this.node) (this.node.port.onmessage = null), this.node.port.postMessage('over');
    this.node = this.source = this.tracks = null;
  }
  /** Another one of those that are plugged in. */
  change(ctx, id) {
    this.id = id;
    localStorage.setItem(CHOSEN, id);
    this.shut(); // and not drop(): an iPhone would go over to playing only, and back again before the next one has opened
    this.asked = null;
    return this.allow(ctx);
  }
  listen(ctx, source) {
    this.source = source;
    this.node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 });
    this.node.port.onmessage = ({ data }) => {
      if (data.level >= NOTHING) this.tried = null; // it works. If a call or another app takes it away later, it can be opened anew once more
      this.air?.(data);
      this.test?.(data.level);
      if (this.on) this.on(data);
      else this.just = [...this.just, data.pcm].slice(-2);
      if (data.last) this.flushed?.();
    };
    // what 16 kHz cannot hold would come back as a hiss
    const low = [0.54, 1.31].map((Q) => new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 7000, Q: 20 * Math.log10(Q) }));
    source.connect(low[0]).connect(low[1]).connect(this.node);
    this.open(false);
  }
  open(on) {
    this.just = [];
    for (const t of this.tracks || []) t.enabled = on || !!this.air || !!this.test;
  }
  /** Settles when everything said so far has been handed over. */
  flush() {
    const done = new Promise((ok) => (this.flushed = ok));
    this.node.port.postMessage(0);
    return Promise.race([done, wait(300)]);
  }
}

let round = ''; // why this page goes by our server and not straight to ElevenLabs. Found out the first time, so that the next ones do not wait for it. shut: a blocker in this browser, or the network it is in, does not let it through. slow: its line carries less than somebody says meanwhile
const patience = (secs) => Math.round(2000 + 50 * secs); // milliseconds for the straight way. Of 316 times on good lines, 308 were through by then
/**
 * One press of the key, written down by ElevenLabs twice: while it is being said, to notice when the driver has stopped and as a spare,
 * and all of it once more at the end, by the model that hears best.
 * The passenger is silent meanwhile: the microphone would take a «ναι;» from the speakers for the driver's own.
 */
export class Ear {
  /** again: fetches another pass, for when ElevenLabs does not know this one. */
  constructor(pass, { english, onText, again }) {
    Object.assign(this, { pass, english, again, queue: [], all: [], sure: '', part: '' });
    this.live = new Promise((ok) => (this.finish = () => ((this.at ??= performance.now()), ok())));
    if ((this.round = round)) return void this.finish(); // there it would only be in the way of the whole story, at the end
    pass.then(({ token }) => {
      const u = new URL('wss://api.elevenlabs.io/v1/speech-to-text/realtime');
      const set = { model_id: 'scribe_v3_live', token, audio_format: 'pcm_16000', commit_strategy: 'manual' };
      for (const k in set) u.searchParams.set(k, set[k]);
      // a tourist may be answered in either language, but in no third one
      u.searchParams.set('language_code', english ? 'en' : 'el');
      if (english) u.searchParams.append('secondary_languages', 'el');
      else for (const t of terms(CITY)) u.searchParams.append('keyterms', t);
      const ws = (this.ws = new WebSocket(u));
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.message_type === 'session_started') (this.up = true), this.drain();
        else if (m.message_type === 'partial_transcript') {
          // the same words come again and again while nobody speaks
          if (m.text !== this.part) onText();
          this.part = m.text;
        } else if (m.message_type === 'committed_transcript') {
          // a long story is written down in more than one go
          this.sure += ' ' + m.text;
          this.part = '';
          if (this.over) (this.done = true), this.finish();
        } else if (/error|exceeded|limited|unaccepted|insufficient/i.test(m.message_type)) (this.error = m.error || m.message_type), this.finish();
      };
      ws.onclose = ws.onerror = () => this.finish();
    }).catch((e) => ((this.error = e.message), this.finish()));
  }
  /** What has been understood so far. */
  get text() {
    return `${this.sure} ${this.part}`.trim();
  }
  hear(pcm, last) {
    this.all.push(pcm);
    this.queue.push([pcm, last]);
    this.drain();
  }
  drain() {
    if (this.up && this.ws.readyState === 1) for (const [pcm, last] of this.queue.splice(0)) {
      const b = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
      this.ws.send(JSON.stringify({ message_type: 'input_audio_chunk', audio_base_64: btoa(String.fromCharCode(...b)), commit: last, sample_rate: 16000 }));
      if (last) this.over = true;
    }
  }
  /** The final word, when the key is up. */
  async words() {
    let refused;
    const best = await this.whole().catch((e) => ((this.error = e.message), void (refused = e.status === 403 || e.status === 502)));
    if (best) return best;
    await Promise.race([this.live, wait(1500)]);
    // from 28 Dec 2026 on up to one in a hundred was refused as «not found or expired», long before its time. Most were heard all the same, as they were said; the others were lost.
    // By way of our server nothing is heard meanwhile, so there every refusal was a lost one. 502: ElevenLabs did not answer it, or not with what was said
    if (!this.text && refused && this.again) return (await this.again().then((next) => ((this.pass = next), this.whole())).catch(() => '')) || this.text;
    return this.text;
  }
  async whole() {
    const { whole } = await this.pass, { all, english } = this, secs = all.reduce((n, pcm) => n + pcm.length, 0) / 16000;
    if (!whole) throw new Error('no pass for the whole story');
    let way = round;
    const signal = AbortSignal.timeout(patience(secs));
    if (!way) try {
      return await scribe(new Blob(all), { token: whole, city: CITY, english, signal });
    } catch (e) {
      if (e.status) throw e; // they were reached
      way = signal.aborted ? (round = 'slow') : 'shut';
      if (this.done) throw e; // the spare one is ready, and nobody has to wait for the better one
    }
    this.ws?.close(); // it would share the line with what goes now
    // a quarter of the size: on 25 Dec 2026 a driver with a pass had to wait 6.5 seconds after everything they said, and every fourth time they were not understood
    const pcm = new Int16Array(Math.round(secs * 16000));
    all.reduce((at, piece) => (pcm.set(piece, at), at + piece.length), 0);
    const r = await fetch(`talk/hear?fine&city=${CITY.id}${english ? '&english' : ''}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-pass': whole }, body: new Coder(true).code(pcm), signal: AbortSignal.timeout(Math.round(10e3 + 500 * secs)) });
    if (!r.ok) {
      const { scribe: said } = await r.json().catch(() => ({}));
      throw Object.assign(new Error(`hear ${r.status}${said ? ` scribe ${said}` : ''}`), { status: r.status });
    }
    this.round = round = way; // only now: it may have been the whole network
    return (await r.json()).text;
  }
  close() {
    this.finish();
    this.ws?.close();
  }
}

const OPENED = 'tarifas-code';
/** The code out of the address, until the server has said yes or no to it. code: puts it there, or '' takes it away. Says what is there; nothing if the browser keeps nothing. */
function waiting(code) {
  try {
    if (code) sessionStorage.setItem(OPENED, code);
    else if (code === '') sessionStorage.removeItem(OPENED);
    return sessionStorage.getItem(OPENED) || '';
  } catch {
    return '';
  }
}

// ---------------------------------------------------------------- the conversation
export class Talk {
  constructor(fares) {
    this.f = fares;
    this.g = fares.g;
    this.can = {};
    this.mic = new Mic();
    this.state = 'idle';
    this.opened = JSON.parse(localStorage.getItem('tarifas-opened') || '[]'); // what was asked lately, on earlier shifts too
    this.tales = JSON.parse(localStorage.getItem('tarifas-tales') || '[]');
    this.log = []; // how long each step took, for tuning
    this.named = new Set(); // voices that know the streets by name
    this.openers = { greek: [...OPENERS, ...TALK.openers], tourist: [...(TALK.english ? [] : OPENERS_EN), ...TALK.openersEn], news: [] }; // those of more.js come with their recordings, from the server
    ready = fares.g.record.ready;
    this.learn();
    this.ready = this.bought().then(() => this.look());
    ready.then((on) => on || (this.can = {})); // nobody to write it down: no conversations
    fares.g.record.onLate = () => { // now there is
      ready = fares.g.record.ready;
      void this.look(true).then((can) => this.g.hud.talks(can));
    };
  }
  /** What passengers may bring up, and where the recordings of the new ones are. If nobody answers, what the game came with. */
  learn() {
    this.learnt = performance.now();
    fetch('prompts?city=' + CITY.id).then((r) => r.json()).then((v) => {
      const learn = (l, text) => Object.entries(l.say || {}).forEach(([who, [id, secs]]) => this.g.sound.learn(who, text, { url: 'spoken/' + id, secs, raw: true }));
      for (const l of v.said || []) learn(l, l.text);
      if (!v.greek?.length) return;
      for (const k in this.openers) if (v[k]?.length || k === 'news') this.openers[k] = v[k] || [];
      for (const k in this.openers) for (const o of this.openers[k]) learn(o, k === 'tourist' ? o.en : o.el);
    }).catch(() => {});
  }
  /** How this voice says the streets that come up most: «Δεξιά στη Σταδίου». Asked for once somebody with it gets in, so that the start of the game waits for nothing. A live voice says them all. */
  async streets(who) {
    if (this.can.speak || this.named.has(who)) return;
    this.named.add(who);
    const all = await fetch(`prompts/streets?who=${who}&city=${CITY.id}`).then((r) => r.json()).catch(() => (this.named.delete(who), []));
    for (const [text, plain, id, secs] of all) this.g.sound.learn(who, text, { url: 'spoken/' + id, secs, raw: true, street: plain || true });
  }
  /** Somebody comes back from paying, or has opened the link of a code: from now on the pass is in this browser. */
  async bought() {
    tuck();
    const u = new URL(location), code = u.searchParams.get('code') || waiting(), what = u.searchParams.get('pay') || code;
    if (!what) return;
    if (!APP && waiting(code)) u.searchParams.delete('code'), history.replaceState(history.state, '', u); // before anything else: others may see the address
    const { is, says, got } = await fetchPass(what, code === what);
    this.got = got; // until they are at the wheel
    if (got?.things) this.things = got.things; // for the cab, and until it is theirs (main.js)
    this.told = says;
    this.g.record.note(code === what ? 'code' : 'paid', is);
    if (APP || is === 'failed' || is === 'enough' || is === 'wait') return; // it stays there, for the next time
    waiting('');
    u.searchParams.delete('pay'), u.searchParams.delete('code');
    history.replaceState(null, '', u);
  }
  /** An app keeps the code in the address, for a real browser. There one that many have seen is good for nothing any more, but the one they got for it is. */
  carry(code) {
    const u = new URL(location);
    if (!u.searchParams.has('code')) return;
    u.searchParams.set('code', code);
    history.replaceState(null, '', u);
  }
  /** Somebody has typed in a code. Says what is wrong with it, if anything is. */
  async redeem(text) {
    const { is, says, got } = await fetchPass(text, true);
    this.g.record.note('code', is);
    if (says) return says;
    this.told = '';
    this.got = got;
    if (got?.things) this.things = got.things;
    await (this.ready = this.look());
  }
  /** Whether the passengers answer this driver, and with whose keys. keep: without an answer everything stays as it is. */
  look(keep) {
    this.looked = performance.now();
    return status().then((v) => {
      const { tasting, paid: had } = this.can;
      if (v || !keep) this.can = { ...v, told: this.told, ...(this.got && { got: this.got }) };
      if (v && (tasting || this.f.ride?.host)) this.pour(); // or the server knows only since a moment ago that their first passenger answers them
      if (APP && v?.paid?.code) this.carry(v.paid.code);
      this.g.hud.plain(this.plain);
      if (had?.waits && v?.paid?.rider && !v.paid.waits) this.g.hud.toast(`Οι 2 ώρες σας άρχισαν: ως ${till(v.paid.until)}.`, 6);
      return this.can;
    });
  }
  /** The driver's own keys, or null to take them out. Says what is wrong with them, if anything is. */
  async keys(keys) {
    const r = await fetch('talk/keys', keys ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(keys) } : { method: 'DELETE' }).catch(() => null);
    if (!r?.ok) return (await r?.json().catch(() => null)) || { error: 'failed' };
    this.ready = this.look();
    await this.ready;
    return null;
  }
  get on() {
    return !!this.can.think && !this.quiet;
  }
  /** They have no pass, or nothing left of it: passengers say what was recorded, and nobody expects an answer. */
  get plain() {
    return !!this.can.plain;
  }
  /** That first passenger answers without a pass, as often as the server says (lib/tutorial.ts). Any other first passenger did so as well, for half of those who were new, from 28 Dec 2026 to 1 Jan 2027: they came back no more often. Without a live voice for anything but the answers: directions and remarks stay recorded, as for everybody without a pass. */
  pour() {
    const { taste } = this.can;
    if (!this.plain || !taste?.left || DEAF) return;
    this.can = { ...this.can, ...taste, speak: false, plain: false, tasting: true };
    this.g.hud.plain(false);
  }
  /** And that was it: the ride is over, or they have had them all. says: in the middle of the ride, where the next word would be to nobody. */
  tasted(says) {
    const { can, mic, g: { hud, record } } = this;
    if (!can.tasting) return;
    this.can = { ...can, hear: false, quick: false, think: false, plain: true, tasting: false, taste: { ...can.taste, left: can.left } };
    hud.plain(true);
    if (this.lent && !mic.air) mic.drop(); // it was only for this. A phone says so for as long as it is open, and an iPhone plays everything softer
    this.lent = false;
    if (!says) return;
    record.note('enough', 'taste');
    this.leave();
    if (this.sipped) hud.toast(TASTED, 9); // or the day has none left, and they never had any
    this.offers(AGAIN);
  }
  /** The month for less, for whoever has driven for two hours and has no pass (lib/passes.ts), or nothing. */
  get deal() {
    return (this.price && this.can.passes.find((p) => p.was)) || null;
  }
  /** The same, but only once in a player's life: a receipt tells them of it, and from then on it waits on the page about the pass. */
  tells() {
    const { deal } = this;
    if (!deal || this.dealt) return null;
    this.dealt = true;
    try {
      if (localStorage.getItem(DEALT)) return null;
      localStorage.setItem(DEALT, 1);
    } catch {}
    this.g.record.note('less', {});
    return { days: deal.hours / 24, price: euros(deal.cents), was: euros(deal.was) };
  }
  /** What it would cost a driver without a pass to be heard. Null for everybody else, and where the menu has nothing for sale. */
  get price() {
    return (this.plain || this.can.tasting) && this.can.passes && !DEAF ? euros(this.can.passes[0].cents) : null;
  }
  /** Without a pass: where the button to talk would be there is a way to get one, for so many seconds. asked: the passenger has just brought something up. Whether there is. */
  offers(secs, asked) {
    const { price } = this;
    if (!price || !this.f.ride) return false;
    this.chance = secs;
    this.f.ride.read = WORDS; // the price says it too
    this.g.hud.offers(price, asked, !!this.can.paid?.spent);
    return true;
  }
  /** Whether anybody is there to talk to: a passenger, or somebody at the window who has asked the driver something. */
  get near() {
    return !!this.f.ride?.person || !!this.f.answers.now?.window;
  }
  /** Somebody at the window asks something, or has their answer. Without a passenger the microphone is open only as long as that takes. */
  window(on) {
    if (this.f.ride?.person) return;
    if (on) this.mic.open(this.on);
    else this.leave();
  }
  /** Somebody is telling something, or an answer is on its way. */
  get busy() {
    return this.state !== 'idle';
  }
  /** Seconds since anybody said anything. */
  get still() {
    return this.busy ? 0 : this.f.ride?.still || 0;
  }
  /** Asks for the microphone, before the shift starts: the game is played by talking. Says what is wrong, if anything is. */
  async allow() {
    await this.ready;
    if (!this.can.think || !this.can.hear) return ''; // nobody would listen
    const had = !!this.mic.node; // from the wireless
    try {
      await this.mic.allow(this.g.sound.ctx);
      this.lent ||= !had && !!this.can.tasting;
    } catch (e) {
      this.g.record.note('mic', e.name);
      console.warn('[talk] microphone:', e.name, e.message);
      return NO_MIC[e.name] || refused();
    }
    if (this.noted !== this.mic.node) (this.noted = this.mic.node), this.g.record.note('mic', 'ok'); // once, however many presses have waited for it
    this.quiet = false;
    this.mic.open(this.near);
    if (!this.next) this.pass();
    return '';
  }
  /** The same in the middle of a shift, where one is told how it went. done: what to say when there is one. */
  async asks(done) {
    const { mic, g: { hud, record } } = this, late = setTimeout(() => {
      if (!mic.asked) return;
      hud.toast(WAITS[mic.waits], 7);
      if (this.noted !== mic.asked) (this.noted = mic.asked), record.note('mic', 'waits: ' + mic.waits);
    }, SLOW);
    const why = await this.allow();
    clearTimeout(late);
    const out = why && elsewhere(this.can.paid?.code);
    if (out?.code) return void hud.deaf(() => {}, out, why);
    hud.deaf(null);
    hud.toast(why || done, 7);
  }
  /** No microphone, and they drive all the same: passengers keep to their small talk. The talk key asks for it again. */
  without() {
    this.quiet = true;
    this.g.record.note('mic', 'without');
  }
  /** A bar that shows whether the microphone hears anything, in the box `into`. Null takes it away. */
  check(into, good) {
    if (into && !this.mic.node) into = null;
    if (!into && !this.ears?.on) return;
    this.ears ??= new Ears(this);
    this.mic.test = into && ((level) => this.ears.hear(level));
    this.ears.show(into, good);
    this.mic.open(this.on && this.near);
  }
  get device() {
    return this.mic.tracks?.[0]?.getSettings?.().deviceId;
  }
  /** Says what is wrong with the other microphone, if anything is. */
  async change(id) {
    this.stop();
    const why = await this.mic.change(this.g.sound.ctx, id).then(() => '', (e) => NO_MIC[e.name] || refused());
    this.g.record.note('mic', why || (id && this.device && this.device !== id) ? 'other: no' : 'other');
    this.mic.open(this.on && this.near);
    return why || (id && this.device && this.device !== id ? 'Αυτό το μικρόφωνο δεν ανοίγει. Μείναμε στο συνηθισμένο.' : '');
  }
  /** On 25 Dec 2026 two drivers on iPhones paid, and their microphone was open and gave nothing. One of them chose another one from the list, and was heard at once. The other one never was: so we do it for them.
      Not on computers, where whoever has switched the microphone off did mean this one. */
  async another() {
    const { mic, g: { sound, record, touch, hud } } = this, [t] = mic.tracks || [];
    if (!touch || !SAFARI) return false;
    const was = { muted: !!t?.muted, rate: t?.getSettings?.().sampleRate, ours: sound.ctx.sampleRate }, found = await mic.next(sound.ctx).catch((e) => e.name);
    record.note('mic', { next: found, ...was });
    mic.open(this.on && this.near);
    if (found === true) hud.toast('Το μικρόφωνο δεν έδινε ήχο και το ανοίξαμε ξανά. Πείτε το άλλη μία φορά.', 7);
    return found === true;
  }
  /** A one-time pass for the next press, fetched ahead of time. They last fifteen minutes. */
  pass() {
    this.passAt = Date.now(); // and not performance.now(), which stands still while a phone or a laptop sleeps
    const next = (this.next = json('ear', {}));
    next.catch((e) => {
      if (this.next === next) this.next = null; // the next press asks for another one, or what is said then would be lost
      this.enough(e);
    });
  }

  /** Passengers have stopped answering, and ENOUGH says why. The driver drives on without. */
  enough(e) {
    if (e.message !== 'enough' || !this.on) return;
    if (this.can.tasting) return this.tasted(true);
    this.can = { ...this.can, hear: false, speak: false, quick: false, think: false, plain: true };
    const { paid } = this.can, { rider } = paid || {};
    if (e.who === 'you' && paid) return void this.look(true).then(() => (this.over('you'), this.goesOn())); // the server says whether it was all that their pass has
    this.over(e.who, rider);
    if (e.who === 'off') void this.look(true).then(() => this.goesOn(rider)); // as long as they had a pass there was none for sale to them
  }
  /** Another pass, for whoever's is over: in the button, and to whoever had only the two hours that a passenger left them also in words. Not a word while none is to be had. */
  goesOn(rider) {
    if (this.can.full) return;
    this.offers(AGAIN);
    if (rider && this.price) this.g.updates?.tell(keeps(this.price));
  }
  over(who, rider) {
    this.g.record.note('enough', who);
    this.leave();
    this.g.hud.plain(true);
    const { spent } = this.can.paid || {};
    if (spent) return this.explains(spent);
    this.g.hud.toast(`${ENOUGH[who === 'dry' && this.can.paid ? 'waits' : who === 'off' && rider ? 'rider' : who] || ENOUGH.off} Η βάρδιά σας συνεχίζεται.`, 9);
  }
  /** Once in a shift: whoever comes back with a pass that is still good, and is not answered, takes it for broken. */
  explains(spent) {
    if (this.explained) return;
    this.explained = true;
    this.g.hud.toast(`${used(spent)} Χωρίς ουρά μπαίνετε ως ${till(this.can.paid.until)}.`, 12);
  }
  /** The city says that what they have may have changed, in the middle of a shift: most often their pass is over. Whoever is talking finishes first. */
  async changed() {
    if (this.asking) return;
    this.asking = true;
    while (this.busy) await wait(300);
    const had = this.can.paid && this.can.think, rider = this.can.paid?.rider, { paid } = await this.look(true); // think: or a passenger who fell silent has told them already
    this.asking = false;
    if (had && !(paid && (paid.talk ?? 1)) && this.plain) this.over('off', rider), this.goesOn(rider);
  }

  // ---- a ride
  board(R, was) {
    this.leave();
    if (this.can.soon && performance.now() - this.looked > this.can.soon * 1000) void this.look(true); // by the end of this ride they may have driven long enough for it
    let who = R.p.guest ? this.f.rare.person(R) : R.p.pair ? this.f.pair.person(R) : pick(({ gps: TALK.dealers, brakes: OWNERS }[R.repair?.part] || TALK.people).filter((p) => p.is === R.p.voice && !(R.air && BUSY.test(p.about))));
    const next = !R.p.guest && !R.p.pair && !R.p.tourist && !R.repair && TALK.people.find((p) => p.name === this.g.record.next && p.is === R.p.voice); // somebody has something to tell
    if (next) who = next;
    R.person = { ...who, woman: R.p.woman, facts: [...who.facts].sort(() => Math.random() - 0.5).slice(0, 2) };
    R.trip = R.start && trip(R.start, R.dest, this.g.clock.hour, who, { tourist: R.tourist, old: R.p.old, own: !!(R.p.guest || R.p.pair) });
    Object.assign(R, { talk: [], asked: [], used: new Set(), worth: 0, turns: 0, openAt: this.tales.length ? 14 + Math.random() * 7 : 11, still: 0, run: 0, shy: 0 });
    if (this.f.ride?.host) this.pour(); // who says how things are done, and is there to be asked (host.js)
    if (this.can.paid?.spent) this.explains(this.can.paid.spent);
    if (this.can.paid?.waits && this.on && !was && !R.p.guest) this.g.hud.toast('Μιλήστε στον πελάτη: με την πρώτη κουβέντα αρχίζουν οι 2 ώρες που σας άφησε ο Χρήστος.', 9);
    if (was) {
      Object.assign(R, was, { openAt: was.t + 12 });
      if (R.turns) this.g.hud.thirst(this.f.shown(R.worth));
    }
    const known = this.tales.filter((t) => t.worth >= 2 && t.title);
    if (!was && known.length && Math.random() < 0.3) R.rumour = pick(known).title;
    this.mic.open(this.on);
    // what may be needed later, once the address has had the connection to itself
    if (this.on) setTimeout(() => this.f.ride === R && this.g.sound.preload([...all(REACT), ...all(ASK), ...NODS, ...HMM, ...WELL, ...(R.tourist ? ABROAD : [])].map((l) => told(l, R)[R.tourist ? 1 : 0]), R.p.voice), 4000);
  }
  /** A new game: nobody has heard any stories yet. */
  forget() {
    this.tales = [];
    localStorage.removeItem('tarifas-tales');
  }
  leave() {
    this.stop();
    this.chance = 0;
    this.mic.open(false);
    this.g.hud.thirst(null);
    this.g.hud.advice(null);
    this.g.hud.mic(null);
    this.tasted();
  }
  /** Breaks off whatever is going on. */
  stop() {
    this.abort?.abort();
    this.ear?.close();
    this.mic.on = this.ear = this.abort = null;
    this.f.tape.stop();
    this.f.pair?.live(null);
    if (this.state === 'listening') this.g.sound.listen(false);
    this.state = this.mic.air ? 'air' : 'idle';
  }
  /** The driver speaks to somebody else, and the passenger waits. to: gets everything the microphone hears. Null when it is over. */
  air(to) {
    if (to) this.stop(), this.f.hold();
    this.mic.air = to;
    this.mic.open(this.on && this.near);
    this.state = to ? 'air' : 'idle';
    this.g.sound.listen(!!to);
  }
  /** Keeps what was said in the cab, so that the passenger knows it too. */
  note(who, text, prompt) {
    const R = this.f.ride;
    if (!R?.talk || !text) return;
    R.talk.push({ who, text, ...(prompt && { prompt }) });
    if (prompt) R.topic = prompt; // what the next answers are about
  }

  update(dt, d) {
    const R = this.f.ride, { hud } = this.g, { until: all, talk } = this.can.paid || {}, until = talk || all, left = (until - this.g.clock?.now) / 60e3;
    if (left > 1 && left < SOON && this.warned !== until) (this.warned = until), hud.toast(`Το πάσο σας τελειώνει σε ${Math.ceil(left)} λεπτά.`, 6);
    if (this.chance > 0 && (this.chance -= dt) <= 0 && this.plain) hud.offers(null);
    if (!(this.chance > 0) && R?.person && this.plain && this.price) {
      // without the button nobody finds out that one can talk. In words only for a while and with the first few passengers: it used to stand there on every ride, all the way
      const words = !!this.g.tips?.shows(R), { touch } = this.g;
      if (words || touch) hud.mic(words && (R.read = (R.read || 0) + dt) <= WORDS ? 'unpaid' : 'small', touch ? 'Tap' : 'Enter');
    }
    if (this.quiet && this.can.think && this.near) hud.mic('quiet', this.g.touch ? 'Tap' : 'Space');
    if (!this.on || !this.near) return;
    const fresh = this.state === 'idle' && R?.person && !R.turns && !this.tales.length; // they have never talked to a passenger
    hud.mic(fresh ? (R.waiting ? 'asked' : R.invited ? 'invited' : 'new') : this.state, this.g.touch ? 'Tap' : 'Space', this.loud);
    if (this.state === 'listening') return this.listening(dt);
    if (!R?.person || R.host) return; // that one says what is to be said by themselves, and asks nothing
    if (this.busy || this.f.hush > -0.7 || this.f.queue.length || this.f.asking) return (R.still = 0);
    if (this.saw(R, d)) return;
    R.still += dt;
    if (d < 170 || R.told || R.quits || this.f.turning || this.f.refusal.step) return; // not now: a turn is coming up, or the end of the ride
    if (R.waiting) {
      // no answer is an answer. The passenger rounds the thought off alone and looks out of the window.
      if (R.still < 14) return;
      this.g.record.note('silence', R.waiting.id);
      R.waiting = null;
      R.run = 0;
      R.openAt = R.t + (this.tales.length ? 50 + ++R.shy * 40 : ++R.shy * 20); // somebody new may not have known what to do
      this.g.hud.advice(null);
      if (this.can.speak && !R.tourist && R.shy < SHY) this.muse(R);
    } else if (!R.p.guest && !R.p.pair && R.t > R.openAt && R.still > 6 && R.shy < SHY) this.open(R);
  }
  /** Something odd has just shown itself in the street, and the passenger saw it too. */
  saw(R, d) {
    const s = this.g.street?.sights.at(-1), age = s && (performance.now() - s.time) / 1000;
    if (!s || s.said || R.p.guest || R.p.pair || age > 8 || age > R.t || d < 90 || this.f.turning) return false;
    s.said = true;
    if (R.used.has(s.el)) return false; // the same thing again further on: they have said so
    R.used.add(s.el);
    if ((R.seen = (R.seen || 0) + 1) > SEEN) return false;
    R.still = 0;
    R.waiting = null; // whatever was asked before can wait
    R.openAt = Math.max(R.openAt, R.t + 20);
    const line = [s.el, s.en];
    if (!this.speak([line])) this.f.tell([line]);
    return true;
  }
  /** One more sentence about what was asked, to nobody in particular. */
  async muse(R) {
    R.still = 0;
    await this.answer(R, 'alone', { heard: 0, words: 0 });
  }
  /** Whether it can be heard from this passenger, in the words that they have for it here. */
  recorded({ el, en }, R) {
    return this.g.sound.recorded(told([el, en], R)[R.tourist ? 1 : 0], R.p.voice);
  }
  /** What this passenger could bring up now, or undefined. can: whether it could be this one at all. */
  choose(R, can = () => true) {
    if (performance.now() - this.learnt > FRESH) this.learn(); // for the next one
    const c = this.f.scene(), all = this.openers[R.tourist ? 'tourist' : 'greek'].filter(can), lately = this.opened.filter((id) => all.some((o) => o.id === id)).slice(-Math.max(1, Math.min(26, all.length - 2)));
    const news = !R.tourist && Math.random() < NEWS ? this.openers.news.filter((o) => can(o) && !this.opened.includes(o.id) && (!o.old || c.old)) : [], pool = news.length ? news : all, suits = (o) => MOMENTS[o.when]?.ok;
    // the shift always starts at the same place, next to Parliament: the first question does not go by the place
    const fits = pool.filter((o) => !lately.includes(o.id) && (this.begun || o.when !== 'parliament') && (!o.old || c.old) && (!suits(o) || suits(o)(c)));
    const now = this.begun ? fits.filter(suits) : [], o = pick(now.length && Math.random() < 0.4 ? now : fits.length ? fits : pool);
    if (!o) return;
    this.opened = [...this.opened, o.id].slice(-KEEP);
    this.begun = true;
    localStorage.setItem('tarifas-opened', JSON.stringify(this.opened));
    return o;
  }
  /** Nobody can answer them, or there is no microphone: they bring something up all the same. Only what is recorded: a live voice would cost money. */
  bring(R) {
    const o = this.choose(R, (o) => this.recorded(o, R));
    if (!o) return false;
    this.g.record.note('says', o.id);
    this.f.tell([[o.el, o.en, undefined, undefined, this.can.think ? o.id : undefined]]); // a question that nobody can answer does not count as one without an answer
    if (this.price && !this.g.first.on && this.offers(ASKED, true)) this.g.record.note('pass', { at: 'question' }); // it is now that one would want to say something
    return true;
  }
  /** The passenger brings something up. */
  open(R) {
    const o = this.choose(R, this.can.speak ? undefined : (o) => this.recorded(o, R));
    if (!o) return void (R.openAt = Infinity);
    this.g.record.note('asks', o.id);
    R.waiting = o;
    R.still = R.run = 0;
    this.f.answers.gone = null; // what they say next is about this, and no answer to what was offered before
    // one that was written a minute ago has no recording yet: a live voice reads it
    const line = [o.el, o.en, o.id];
    if (this.recorded(o, R) || !this.speak([line])) this.f.tell([[o.el, o.en, undefined, undefined, o.id]]);
    if (this.tales.length < 4 && o.go) setTimeout(() => R === this.f.ride && R.waiting === o && this.g.hud.advice(this.tales.length ? null : ADVICE.start, o.go), 2200);
  }

  // ---- hold to talk
  /** Held down, or a tap to begin and another tap or a pause to end. */
  press(finger) {
    const { hud, sound } = this.g, R = this.f.ride;
    if (this.state === 'air') return;
    if (this.state === 'listening') return this.latched && this.release();
    if (this.quiet && this.can.think) return void this.asks(HAS_MIC);
    if (this.plain) return this.g.tips?.unheard(this);
    if (!this.on) return void this.g.record.again(), hud.toast('Η κουβέντα είναι κλειστή προς το παρόν');
    if (!this.near) return this.g.record.use('talk without a passenger'), hud.toast('Δεν έχετε κανέναν να τα πείτε. Βρείτε πρώτα πελάτη.');
    if (this.can.tasting && !this.can.left) return this.tasted(true);
    if (!this.mic.node && this.can.tasting && finger === undefined && !R?.waiting && !R?.invited && !this.braked) return (this.braked = true), hud.toast(`Με το ${this.g.pad?.on ? this.g.pad.names.lb : keyFor('Space')} μιλάτε στον πελάτη. Πατήστε το ξανά και δώστε μικρόφωνο.`, 6); // many take it for the brake, and would get a question from the browser
    if (!this.mic.node) return void this.asks(HAS_MIC);
    const just = sound.speaking ? [] : this.mic.just; // not the end of what the passenger was saying
    this.stop();
    this.f.hold(true);
    sound.listen(true);
    this.state = 'listening';
    this.latched = false;
    this.finger = finger;
    this.t = this.quietFor = this.loud = this.most = this.voice = 0;
    this.peak = 0.02;
    if (!this.next || Date.now() - this.passAt > 13 * 60e3) this.pass();
    const ear = (this.ear = new Ear(this.next, { english: R?.tourist && !this.f.answers.now?.window, onText: () => this.ear === ear && (this.quietFor = 0), again: () => json('ear', {}) }));
    this.next = null;
    for (const pcm of just) ear.hear(pcm);
    this.mic.on = ({ pcm, level, last }) => {
      this.peak = Math.max(this.peak * 0.995, level);
      this.most = Math.max(this.most, level);
      this.loud = level / this.peak; // microphones differ: loud is loud for this one
      if (!ear.up && this.loud > 0.4) (this.quietFor = 0), this.voice++; // nobody writes it down as it is said, so this is how we know that they are still talking
      ear.hear(pcm, !!last);
    };
    hud.advice(null);
  }
  /** tap: letting go at once means that it was a tap. */
  async release(tap) {
    if (this.state !== 'listening' || this.letGo) return;
    if (tap && !this.latched && this.t < 0.45) return void (this.latched = true);
    const { ear } = this, R = this.f.ride, held = this.t;
    this.letGo = true;
    if (!this.latched || this.quietFor < 1) await wait(180); // the last syllable often comes after the finger. Whoever has been silent for long has said it
    this.letGo = false;
    if (this.ear !== ear) return;
    const t0 = performance.now();
    if (this.mic.node) await this.mic.flush();
    else ear.hear(new Int16Array(), true);
    if (this.ear !== ear) return;
    this.mic.on = null;
    this.g.sound.listen(false);
    this.state = 'thinking';
    const dead = this.most < NOTHING, text = held < 0.35 || dead ? '' : await ear.words(); // a dead microphone: there is nothing to wait for
    if (this.ear !== ear || R !== this.f.ride) return;
    const bare = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), spare = ear.done && { spare: Math.round(ear.at - t0), same: bare(ear.text) === bare(text) }; // whether an answer could begin with what was written down while they spoke, and how much sooner
    ear.close();
    this.ear = null;
    this.pass();
    const heard = Math.round(performance.now() - t0);
    this.g.record.note('said', { held: +held.toFixed(1), letters: text.length, heard, by: this.finger ? 'finger' : 'key', loudest: +this.peak.toFixed(3), ...(this.most < 0.02 && { most: +this.most.toFixed(4) }), ...(ear.round && { round: true }), ...(ear.round === 'slow' && { slow: true }), ...spare });
    if (ear.error) this.g.record.fault('talk ear', ear.error);
    if (text.length < 2) {
      this.state = 'idle';
      if (held < 0.35) return this.g.hud.toast(this.finger ? 'Πείτε και κάτι' : `Κρατήστε το ${this.g.pad?.on ? this.g.pad.names.lb : keyFor('Space')} όσο μιλάτε`);
      if (!dead && (this.most > 0.02 || ear.error)) return this.f.answers.now?.window ? this.f.answers.now.again() : this.f.say(...(R.p.guest ? this.f.rare.mum(R) : pick(PARDON)));
      this.g.record.note('mic', 'silent');
      if (dead && (await this.another())) return;
      return this.check(this.g.hud.deaf(() => this.check(null), elsewhere(this.can.paid?.code)), () => setTimeout(() => (this.check(null), this.g.hud.deaf(null)), 1800));
    }
    this.turn(text, heard, ear.all);
  }
  listening(dt) {
    this.t += dt;
    this.quietFor += dt;
    if (this.t > LONGEST || (this.latched && this.quietFor > (this.ear?.text ? 1.9 : this.voice > 4 && !this.ear?.up ? 2.6 : 6))) return this.release();
  }
  // ---- an answer
  line(set) {
    // one that this passenger has not said yet, and that can be heard: new ones are recorded within minutes of an update
    const R = this.f.ride, here = set.map((l) => told(l, R)), fresh = (of) => of.filter((l) => !R.used.has(l[0]) && this.g.sound.recorded(l[R.tourist ? 1 : 0], R.p.voice)), l = pick([fresh(here), fresh(REACT.plain), here].find((a) => a.length));
    R.used.add(l[0]);
    return l;
  }
  /** A small sound, in passing. Not the same twice in a row, and only one that can be heard: new ones are recorded within minutes of an update. */
  small(set) {
    const R = this.f.ride, { sound } = this.g, i = R.tourist ? 1 : 0, can = set.filter((l) => sound.recorded(l[i], R.p.voice)), other = can.filter((l) => l[0] !== R.small), l = pick([other, can, [NODS[1]]].find((a) => a.length));
    R.small = l[0];
    sound.say(l[i], R.p.voice, 'soft');
  }
  /** What suits the passenger now, see RHYTHM in lib/talk/ask.ts: ask, tell something, ask... and after a few rounds let the subject go.
      Once in a ride they bring back what the driver said, near the end, and once they say something odd to one who gives sensible answers.
      told: the driver has just answered what the passenger brought up. That may be the story of the ride, and nothing comes in between. */
  beat(R, asks, told) {
    const paying = this.f.state === 'paying';
    if (R.host || purse(this.f, R)) return 'give'; // they answer, also at the kerb, and ask nothing back
    if (R.turns > 2 && !R.recalled && !asks && !told && (paying || R.left < Math.max(NEAR, R.dist / 3))) return 'back';
    if (paying || (R.run > 4 && !asks)) return 'rest';
    if (R.sane > 1 && !R.p?.guest && !R.baited && !asks && !told) return 'odd';
    return R.questioned || asks ? 'give' : 'ask'; // who is asked something answers, and does not always hand it back: «όχι ακόμα, εσείς;»
  }
  /** sound: what the microphone heard of it, for the tape. */
  async turn(text, heard, sound) {
    const R = this.f.ride, { tape, answers } = this.f, { now } = answers;
    this.state = 'idle';
    if (!now?.window) this.note('d', text);
    if (answers.hears(text)) return;
    if (now?.window) return now.again();
    answers.gone = null; // from here on a yes may be one to something else
    if (sends(text, this.f.here)) return this.f.out('voice');
    if (doubts(text, this.f.stopFor > 0) && !this.f.refusal.on && this.f.kick('voice')) return;
    if (GUESTS[R.p.guest]?.recorded) return nodding(text) || this.f.say(...this.f.rare.mum(R)), tape.done(tape.heard(text, sound));
    const asks = /[;?]\s*$/.test(text);
    if (nodding(text) && !asks && !R.waiting && !R.p.guest && !this.f.refusal.on) return this.nods(R, tape.heard(text, sound));
    const my = (this.abort = new AbortController());
    this.state = 'thinking';
    R.turns++;
    R.run++;
    R.shy = 0;
    const last = this.can.tasting && !(this.can.left = Math.max(0, this.can.left - 1)), rhythm = last ? 'rest' : this.beat(R, asks, !!R.waiting); // the last one asks nothing more
    this.sipped ||= !!this.can.tasting;
    R.waiting = null;
    R.questioned = rhythm !== 'give';
    const log = { heard, words: text.length, asks }, t0 = performance.now(), take = tape.heard(text, sound);
    await this.answer(R, rhythm, log, my);
    if (!my.signal.aborted && !log.unheard) tape.done(take);
    const { react, begun, first, voice, short, unheard, lost, sound: came } = log; // milliseconds after the words were clear
    this.g.record.note('answer', { rhythm, short, react, begun, first, voice, over: Math.round(performance.now() - t0), ...(lost > 0.2 && { lost }), ...(unheard && { unheard }), ...(came && { sound: came }), ...(my.signal.aborted && { cut: true }) });
    if (first !== undefined && rhythm === 'back') R.recalled = true;
    if (first !== undefined && rhythm === 'odd') R.baited = true;
    const over = rhythm === 'rest' || rhythm === 'back';
    if (over) R.run = 0;
    R.openAt = R.t + (over ? 75 : 55) + Math.random() * 25; // the next subject, if this one is over
    if (last && !my.signal.aborted && this.f.ride === R && this.f.state === 'ride') this.tasted(true);
  }
  /** «Ναι, ναι.» The driver leaves it at that, and so does the passenger: a word if they had asked something, or else a small sound. */
  nods(R, take) {
    const { f, g: { sound, record } } = this, asked = /[;?]\s*$/.test(R.talk.at(-2)?.text || '');
    if (asked) {
      const l = HEARD.find((l) => !R.used.has(l[0])) || pick(HEARD);
      R.used.add(l[0]);
      f.say(...l);
    } else this.small(NODS);
    R.questioned = false;
    R.shy = 0;
    R.openAt = Math.max(R.openAt, R.t + 30);
    f.tape.done(take);
    record.note('answer', { rhythm: 'none', short: true });
  }
  async answer(R, rhythm, log, my = (this.abort = new AbortController())) {
    const { hud, sound } = this.g;
    this.state = 'thinking';
    const t0 = performance.now(), at = () => Math.round(performance.now() - t0);
    this.log.push(log);
    const kept = []; // the sound of it, for the tape
    const { pair } = R.p, turns = []; // of two who answer: { who, text, sound, dumb, begins }
    let voice = null, line = '', other = '', showAt = 0, spoke = false, begins = Infinity, noted = false, now = -1, on = -1, shown = -1; // now: whose sound arrives, on: whose the voice was set to, shown: whose words are to be read // other: what a tourist said, in Greek
    const astray = R.tourist && rhythm !== 'alone' && isGreek(R.talk.at(-1)?.text || ''); // spoken to in Greek, they have nothing to react to
    const show = () => {
      if (my.signal.aborted || !line) return;
      const l = mute(line).trim();
      this.f.show(R.tourist ? other : l, undefined, R.tourist && l);
    };
    /** As it stands in the conversation: the second of two says who they are. */
    const signed = (t, text) => text && (t.who ? PAIRS[pair].who[1].name + ': ' : '') + text;
    /** Of two: this one is heard from here on. */
    const turn = (n) => {
      if (my.signal.aborted) return;
      this.f.show(mute(turns[(shown = n)].text).trim(), turns[n].who ? 'two' : undefined);
      this.f.pair.live(turns[n], n);
    };
    const starts = (n) => (s) => ((turns[n].begins = performance.now() + s * 1000), n || (log.voice = at() + Math.round(s * 1000)), setTimeout(turn, s * 1000, n));
    /** The voice goes over to the one whose turn it is. */
    const over = () => {
      if (on === now || !sound.ctx || sound.mute) return;
      const t = turns[now], to = [voiceOf(pair, t.who), starts(now), t.sound];
      if (voice) voice.next(...to);
      else voice = sound.stream(RATE, ...to);
      on = now;
    };
    // the driver talks over them: what was heard until then has been said, and the passenger knows it. Until 29 Dec 2026 it was forgotten, and they told their name twice
    my.signal.addEventListener('abort', () => {
      if (noted || this.f.ride !== R || sound.deaf) return;
      const now = performance.now(), heard = (text, from) => cut(mute(text).trim(), (now - from) / 1000);
      // of two whoever has given way to the other was heard to the end
      for (const part of pair ? turns.map((t, n) => t.begins <= now && signed(t, turns[n + 1]?.begins <= now ? mute(t.text).trim() : heard(t.text, t.begins))) : [heard(line, begins)]) if (part) this.note('p', part);
    }, { once: true });
    const react = (set, ask) => {
      const l = this.line(set);
      if (ask && set.includes(l)) R.asked.push(l[1]);
      this.f.say(...l);
      log.react ??= at();
      spoke = true;
    };
    // nothing for so long means the connection is gone, on a phone in a tunnel for instance
    const net = new AbortController();
    let quiet;
    const alive = () => (clearTimeout(quiet), (quiet = setTimeout(() => net.abort(), 12e3)));
    alive();
    try {
      // the oldest lines go twenty at a time: as long as the beginning stays the same, the server has it in its cache
      const from = Math.max(0, Math.ceil((R.talk.length - 40) / 20) * 20);
      const money = rhythm === 'alone' ? undefined : purse(this.f, R);
      const q = { city: CITY.id, session: this.g.record.session, ride: R.key, prompt: R.topic, who: R.p.voice, english: !!R.tourist, person: R.person, scene: this.ride(R), talk: R.talk.slice(from), asked: R.asked, rumour: R.rumour, map: rhythm === 'alone' ? '' : this.f.facts(R), rhythm, ...(this.f.refusal.on && { fresh: true }), ...(this.f.workshop.sells(R) && { sells: true }), ...(pair && { pair }), ...(R.host && { host: this.f.host.pass ? 'pass' : 'none' }), ...(money && { money }) };
      const res = await post('turn', { ...q, gathers: true }, AbortSignal.any([my.signal, net.signal]));
      if (res.status === 429) return this.enough({ message: 'enough', ...(await res.json()) });
      if (!res.ok) throw new Error('talk ' + res.status);
      for await (const m of rows(res)) {
        if (my.signal.aborted) return;
        alive();
        if (m.t === 'enough') this.enough({ message: 'enough', who: m.who });
        else if (m.t === 'quick') {
          if (m.error) this.g.record.fault('talk quick', m.error);
          log.lost = m.lost;
          const { refusal } = this.f, no = refusal.on && (m.way === 'no' || m.way === 'out');
          if (!no && rhythm !== 'alone') refusal.settle(true); // whatever else they say to somebody who has just got in, they take them
          if (m.way) {
            // «από πού πάμε;» is a question for the passenger, not a story, unless there was one in it as well
            if (m.marks?.absurd > 3.5) this.mark(m.marks);
            else R.turns--;
            if (m.way === 'take') return this.stop(), void this.f.answers.takes('dealer');
            if (m.way === 'other') {
              this.f.charge(R); // something the map cannot put into words by itself: the passenger does
              continue;
            }
            if (m.way === 'again') {
              this.g.record.note('way', { kind: 'again', cost: 0 }); // they say it in their own words: what they said as they got in begins with a «καλησπέρα»
              continue;
            }
            this.stop();
            if (no || m.way === 'no') return void refusal.no('voice');
            if (m.way !== 'out') return this.f.ask(m.way);
            return void (this.f.here || !this.f.kick('voice') ? this.f.out('voice') : 0); // the server only thinks that it was an order, and that costs stars: the driver says whether it was
          }
          if (m.theme && m.marks?.absurd > 3.5) this.g.street?.omen(m.theme); // the city has heard it too
          if (rhythm === 'alone') continue;
          if (m.marks) (R.sane = m.marks.absurd < 2 && m.mood !== 'cold' && m.mood !== 'shame' ? (R.sane || 0) + 1 : 0), this.mark(m.marks);
          else this.weigh();
          if (R.host) { this.small(log.asks ? WELL : HMM); continue; } // a question about the game wants an answer, and no «σοβαρά;»
          if (R.p.guest) continue; // they have a word of their own for everything, and it is on its way
          // a recorded word at once, but only one that fits. When in doubt a small «μμμ», and the answer itself does the rest.
          const fits = m.firm || !HEAVY.includes(m.mood) ? REACT[m.mood] : REACT.plain;
          const spent = m.mood === 'cold' && REACT.cold.every((l) => R.used.has(l[0])); // «τι μαθαίνει κανείς…» is no answer to an insult: only the live line, then
          if (!m.reply) (log.short = true), astray ? react(ABROAD) : rhythm === 'ask' ? react(ASK[m.follow], true) : react(fits);
          else if (spent) continue;
          else if (m.firm && LOUD.includes(m.mood) && m.marks?.absurd > 3.5 && !astray && !log.asks) react(fits); // it is worth two. Anything else gets the answer alone
          else this.small(log.asks ? WELL : HMM);
        } else if (m.t === 'pays') deals(this.f, m.sum);
        else if (pair && m.t === 'say') {
          (turns[m.n] ??= { who: m.who, text: '', sound: [] }).text += m.text;
          line += m.text;
          if (shown === m.n) turn(m.n);
        } else if (pair && m.t === 'turn') turns[(now = m.n)] ??= { who: m.who, text: '', sound: [] };
        else if (pair && m.t === 'pcm') over(), (this.state = 'answering'), voice?.push(m.a);
        else if (pair && m.t === 'dumb') over(), voice?.dumb(reading(turns[m.n].text)), (turns[m.n].dumb = true);
        else if (m.t === 'say') {
          line += m.text;
          if (showAt) show();
        } else if (m.t === 'words') {
          line = m.line;
          other = m.other;
          (log.begun = m.begun), (log.first = m.first);
          if (showAt) show();
        } else if (m.t === 'pcm') {
          voice ??= sound.ctx && !sound.mute ? sound.stream(RATE, R.p.voice, (s) => ((log.voice = at() + Math.round(s * 1000)), (begins = performance.now() + s * 1000), setTimeout(() => ((showAt = 1), show()), s * 1000)), kept) : { push() {}, end() {} };
          this.state = 'answering';
          voice.push(m.a);
        } else if (m.t === 'end') {
          if (m.error) this.g.record.fault('talk', m.error);
          break; // the server still has things to write down
        }
      }
    } catch (e) {
      if (my.signal.aborted) return;
      this.g.record.fault('talk', e);
    } finally {
      clearTimeout(quiet);
    }
    if (my.signal.aborted) return;
    if (line) {
      if (pair) for (const t of turns) this.note('p', signed(t, mute(t.text).trim()));
      else this.note('p', mute(line));
      noted = true;
      log.unheard = sound.deaf;
      if (voice?.done) voice.end(), await voice.done, (log.unheard ||= voice.lost && 'cut'), (log.sound = pieces(voice.went));
      else {
        // no live voice: let the reaction finish, then show the words
        while (this.f.hush > 0 && !my.signal.aborted) await wait(100);
        if (pair) for (const n of turns.keys()) turn(n), await wait(reading(turns[n].text) * 1000);
        else show(), await wait(reading(line) * 1000);
      }
      if (pair && !my.signal.aborted && !log.unheard) for (const t of turns) this.f.tape.put({ who: 'p', text: mute(t.text).trim(), sound: t.sound, gap: 0, read: true, ...(t.who && { two: true }) });
      else if (!my.signal.aborted && !log.unheard) this.f.tape.put({ who: 'p', text: mute((R.tourist && other) || line).trim(), sound: kept, gap: 0, read: true });
    } else if (R.p.guest) this.f.say(...this.f.rare.mum(R));
    else if (!spoke && rhythm !== 'alone') react(astray ? ABROAD : REACT.plain); // never leave the driver hanging
    if (my.signal.aborted) return;
    if (pair) this.f.pair.live(null);
    this.abort = null;
    this.state = 'idle';
    this.f.hush = Math.max(this.f.hush, 0.4);
    if (this.can.paid?.waits && rhythm !== 'alone') void this.look(true); // that was their first word, and now it has begun
  }
  ride(R) {
    const { clock, weather, car, cabin } = this.g, h = Math.floor(clock.hour), m = Math.floor((clock.hour % 1) * 60), [k] = this.f.closest(car.x, car.z);
    return `${h}:${String(m).padStart(2, '0')}, ${weather.snow > 0.03 ? 'snowing' : weather.rain > 0.3 ? 'raining' : weather.rain > 0.03 ? 'raining a little' : 'dry'}, minute ${Math.ceil(R.t / 60)} of the ride to ${R.dest.en}, ${Math.abs(car.v) < 1 ? 'standing still' : 'driving'} near ${k[1]}.${R.trip || ''}${R.p.walkout ? ' The metro is on strike, for 48 hours once again, so they had to take a cab.' : ''}${R.smells ? ' The cab smells of souvlaki with onion.' : ''}${R.sugar ? ` ${TRACES[bought.inside]}` : ''}${cabin?.smoker?.cigar && !R.p.mate?.child ? ' The driver is smoking a fat cigar at the wheel.' : ''}${this.f.state === 'paying' ? ' They have arrived, and the passenger is about to pay and get out.' : ''}${R.quits?.what === 'had enough' ? ' The driver has crashed so often that the passenger wants to get out now.' : R.notice ? ' The driver has crashed again and again, and the passenger has said that at the next crash they get out.' : R.hits ? ' The driver has already hit something.' : ''}${R.lost ? ' The driver seems lost.' : ''}${deal(R.repair)}${R.extra ? ` The driver did not want to go there at first, and the passenger has promised ${R.extra} euros more.` : ''}${knows(R)}${card(R)}${sight(clock.hour, undefined, this.g.seats)}${newYear(clock.now) ? KNOWS : ''}`;
  }

  /** Lines with street names in them, which nobody could record beforehand, in the passenger's voice. False if there is no such voice. */
  speak(lines) {
    const { sound } = this.g;
    if (!this.can.speak || !sound.ctx || sound.mute || GUESTS[this.f.ride?.p.guest]?.recorded) return false;
    this.read(lines);
    return true;
  }
  async read(lines) {
    this.stop();
    const R = this.f.ride, { sound } = this.g, my = (this.abort = new AbortController()), i = R.tourist ? 1 : 0;
    this.state = 'answering';
    const kept = [];
    let voice = null;
    const text = mute(lines.map((l) => l[i]).join(' '));
    let from = Infinity;
    my.signal.addEventListener('abort', () => {
      const part = this.f.ride === R && !sound.deaf && cut(text, (performance.now() - from) / 1000); // as in `answer`
      if (part) this.note('p', part, lines[0][2]);
    }, { once: true });
    const captions = (at) => {
      from = performance.now() + at * 1000;
      for (const l of lines) {
        setTimeout(() => my.signal.aborted || this.f.show(mute(l[0]), undefined, R.tourist && l[1]), at * 1000);
        at += l[i].length / PACE;
      }
    };
    // directions cannot wait, and most of each is recorded. Anything else would be left without a voice
    const slow = setTimeout(() => {
      if (voice || my.signal.aborted) return;
      this.g.record.fault('talk speak', 'too slow');
      my.abort();
    }, lines.every((l) => sound.clips(l[i], R.p.voice).length) ? 2500 : 7000);
    try {
      const res = await post('speak', { who: R.p.voice, english: !!R.tourist, text: lines.map((l) => l[i]).join(' '), gathers: true }, my.signal);
      if (!res.ok) throw new Error('speak ' + res.status);
      for await (const m of rows(res)) {
        if (m.t === 'pcm') (voice ??= sound.stream(RATE, R.p.voice, captions, kept)).push(m.a);
        else if (m.t === 'enough') this.enough({ message: 'enough', who: m.who });
      }
      if (voice) voice.end(), await voice.done;
    } catch (e) {
      if (!my.signal.aborted) this.g.record.fault('talk speak', e);
    }
    clearTimeout(slow);
    if (this.abort !== my) return; // the driver has started to talk
    this.abort = null;
    this.state = 'idle';
    this.f.hush = 0.4;
    if (voice) this.note('p', text, lines[0][2]), lines[0][2] && this.f.tape.put({ who: 'p', text: lines.map((l) => l[0]).join(' '), sound: kept, gap: 0 }, true);
    else this.f.queue.unshift(...lines.map(([el, en, id]) => [mute(el), en, undefined, !id, id]));
  }

  // ---- what it is worth
  /** all: these are marks for the whole conversation, and not for the last line. */
  mark(m, all) {
    const R = this.f.ride, w = worth(m), { hud } = this.g;
    this.f.tape.mark(w, m.mean);
    const mine = R.talk.filter((l) => l.who === 'd').map((l) => l.text), again = !m.mean && mine.length > 1 && twice(mine.at(-1), mine.slice(0, -1));
    if (again) return; // until 1 January 2027 every «φάντασμα» after the first brought another 0.2
    R.marked = m.mean ? [] : [...(R.marked || []), m];
    R.worth = all ? earns(m) : sofar(R.marked);
    hud.thirst(this.f.shown(R.worth));
    if (w > 1.3 || m.company >= 6 || R.advised || this.tales.length > 5) return; // nobody who is good company is told to talk of agents
    R.advised = true; // one word of advice on a ride is plenty
    hud.advice(pick(ADVICE[['absurd', 'real', 'taxi'].sort((a, b) => m[a] - m[b])[0]]));
  }
  /** The proper marks, from the whole conversation. Asked for on arrival, or after every turn if there are no quick ones. */
  weigh() {
    const R = this.f.ride;
    if (!R?.turns) return null;
    if (R.weighed === R.turns) return R.verdict;
    R.weighed = R.turns;
    const talk = R.talk.slice(-40);
    return (R.verdict = json('judge', { city: CITY.id, ride: R.key, talk, person: R.person }).then((v) => (this.f.ride === R && !this.can.quick && this.mark(v, true), v)).catch((e) => (e.who !== 'off' && this.g.record.fault('talk judge', e), null)));
  }
  /** Remembers a good one: word gets around. */
  keep(v, w) {
    this.tales = [...this.tales, { title: v?.title || '', worth: w }].slice(-20);
    localStorage.setItem('tarifas-tales', JSON.stringify(this.tales));
  }
}
