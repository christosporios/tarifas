// The talking half of the game. A passenger asks, the driver holds a key and tells them how things really are.
// The words go to app/talk, which answers in three layers: a recorded reaction at once, a recorded follow-up question
// or a new line in the passenger's own voice right behind it, and marks for the tip.
import { MOMENTS } from './moments.js';
import { sends } from './out.js';
import { declines } from './refuse.js';
import { TERMS, scribe } from './scribe.js';
import { Ears } from '../ui/ears.js';
import { euros, fetchPass } from '../ui/pay.js';
import { APP, DEAF, SAFARI, refused } from '../ui/where.js';
import { ABROAD, ADVICE, ASK, HEAVY, NODS, OPENERS, OPENERS_EN, PARDON, PEOPLE, REACT, isGreek, worth } from './tales.js';

const RATE = 24000; // of the live voice, as in lib/talk/voices.ts
const LONGEST = 45; // seconds of holding the key
const SHY = 2, SEEN = 2; // questions left without an answer before a passenger leaves the driver in peace, until spoken to, and odd sights they remark on in one ride
const ASKED = 15; // seconds, from when the passenger brings something up, in which somebody without a pass is shown how one would answer
const NEAR = 600; // metres before the end where the passenger comes back to what the driver told them, or the last third of the way
const NEWS = 1 / 3, FRESH = 600e3, KEEP = 60; // how many questions are about today's news, milliseconds until we ask for new ones, and how many we remember
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const all = (o) => Object.values(o).flat();
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
let ready = Promise.resolve(); // the shift has been written down, see record.js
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

/** What the server says about conversations for this player, or null. */
export const status = () => fetch('talk/status').then((r) => (r.ok && /json/.test(r.headers.get('content-type')) ? r.json() : null)).then((v) => v && { ...v, plain: v.paid !== undefined && !v.think }).catch(() => null);

// ---------------------------------------------------------------- hearing
const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.at = this.sum = this.n = this.i = this.top = 0; this.buf = new Int16Array(1600); this.port.onmessage = () => this.send(true); }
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
    return true;
  }
});`;

const ENOUGH = {
  you: 'Για σήμερα τα είπατε όλα.',
  dry: 'Τα credits μας τελείωσαν.',
  waits: 'Τα credits μας τελείωσαν. Όσο δεν σας απαντούν, οι ώρες του πάσου σας δεν μετρούν.',
  own: 'Τα κλειδιά σας δεν έχουν άλλα credits.',
  off: 'Οι ώρες σας με κουβέντα τελείωσαν.',
};
const NO_MIC = {
  NotFoundError: 'Δεν βρέθηκε μικρόφωνο. Συνδέστε ένα και πατήστε ξανά.',
  NotReadableError: 'Το μικρόφωνο το κρατάει άλλο πρόγραμμα. Κλείστε το και πατήστε ξανά.',
};
const HAS_MIC = 'Τώρα έχετε μικρόφωνο. Μιλήστε στον πελάτη.';
const SLOW = 1500, STUCK = 4000; // milliseconds until we say what the microphone is waiting for, and until another press asks for it anew
const WAITS = { permission: 'Ο browser περιμένει την άδειά σας για το μικρόφωνο.', module: 'Το μικρόφωνο αργεί να ανοίξει. Πατήστε ξανά σε λίγο.' };

/** The microphone, as 16 kHz pieces of a tenth of a second. It is open while there is a passenger, but only what is said with the key down goes anywhere. */
export class Mic {
  wide() {} // fills the screen again, see main.js
  id = localStorage.getItem('tarifas-mic') || ''; // the one the driver has chosen
  just = []; // the last moment before the key: people start talking as they press it
  /** However often it is asked for, only one is opened. But one question that gets no answer must not swallow every press after it: a later one asks anew, and the first answer counts. */
  allow(ctx) {
    if (this.asked && performance.now() - this.since < STUCK) return this.asked;
    this.since = performance.now();
    const asked = (this.asked = this.start(ctx).finally(() => this.asked === asked && (this.asked = null)));
    return asked;
  }
  async start(ctx) {
    if (this.node) return;
    if (!navigator.mediaDevices) throw Object.assign(new Error('no microphone on this page'), { name: 'NotFoundError' });
    const { id } = this, full = SAFARI && !!document.fullscreenElement;
    this.waits = 'permission';
    // Safari asks behind a page that fills the screen, where nobody sees it, and waits (bugs.webkit.org/show_bug.cgi?id=274820)
    if (full) await document.exitFullscreen().catch(() => {});
    // As it comes. With the browser's own clean-up switched on, Firefox takes the voice for noise and hands over silence.
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1, ...(id && { deviceId: id }) } }).finally(() => full && this.wide());
    const late = () => (this.node || id !== this.id) && (stream.getTracks().forEach((t) => t.stop()), true); // another press has opened one meanwhile, or they have chosen another one
    if (late()) return;
    this.waits = 'module';
    const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    if (late()) return;
    this.tracks = stream.getAudioTracks();
    for (const t of this.tracks) t.onended = () => this.drop(); // unplugged: the next press opens another
    this.listen(ctx, ctx.createMediaStreamSource(stream));
  }
  drop() {
    for (const t of this.tracks || []) (t.onended = null), t.stop();
    this.node?.disconnect();
    this.node = this.tracks = null;
  }
  /** Another one of those that are plugged in. */
  change(ctx, id) {
    this.id = id;
    localStorage.setItem('tarifas-mic', id);
    this.drop();
    this.asked = null;
    return this.allow(ctx);
  }
  listen(ctx, source) {
    this.node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 });
    this.node.port.onmessage = ({ data }) => {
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

let shut = false; // this browser cannot reach ElevenLabs by itself: found out the first time, so that the next ones do not wait for it
/**
 * One press of the key, written down by ElevenLabs twice: while it is being said, to notice when the driver has stopped and as a spare,
 * and all of it once more at the end, by the model that hears best.
 * The passenger is silent meanwhile: the microphone would take a «ναι;» from the speakers for the driver's own.
 */
export class Ear {
  constructor(pass, { english, onText }) {
    Object.assign(this, { pass, english, queue: [], all: [], sure: '', part: '' });
    this.live = new Promise((ok) => (this.finish = ok));
    pass.then(({ token }) => {
      const u = new URL('wss://api.elevenlabs.io/v1/speech-to-text/realtime');
      const set = { model_id: 'scribe_v3_live', token, audio_format: 'pcm_16000', commit_strategy: 'manual' };
      for (const k in set) u.searchParams.set(k, set[k]);
      // a tourist may be answered in either language
      if (!english) u.searchParams.set('language_code', 'el'), TERMS.forEach((t) => u.searchParams.append('keyterms', t));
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
          if (this.over) this.finish();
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
    const best = await this.whole().catch((e) => void (this.error = e.message));
    if (best) return best;
    await Promise.race([this.live, wait(1500)]);
    return this.text;
  }
  async whole() {
    const { whole } = await this.pass, pcm = new Blob(this.all), { english } = this;
    if (!whole) throw new Error('no pass for the whole story');
    if (!shut || this.up) try {
      return await scribe(pcm, { token: whole, english, signal: AbortSignal.timeout(5000) });
    } catch (e) {
      if (e.status || this.up) throw e; // they were reached
    }
    // a blocker in this browser, or the network it is in, does not let it through to ElevenLabs. Our server is let through, and passes it on
    const r = await fetch('talk/hear' + (english ? '?english' : ''), { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-pass': whole }, body: pcm, signal: AbortSignal.timeout(10e3) });
    if (!r.ok) throw new Error('hear ' + r.status);
    this.round = shut = true;
    return (await r.json()).text;
  }
  close() {
    this.finish();
    this.ws?.close();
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
    this.openers = { greek: OPENERS, tourist: OPENERS_EN, news: [] };
    ready = fares.g.record.ready;
    this.learn();
    this.ready = this.friend().then(() => this.bought()).then(() => this.look());
    ready.then((on) => on || (this.can = {})); // nobody to write it down: no conversations
  }
  /** What passengers may bring up, and where the recordings of the new ones are. If nobody answers, what the game came with. */
  learn() {
    this.learnt = performance.now();
    fetch('prompts').then((r) => r.json()).then((v) => {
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
    const all = await fetch('prompts/streets?who=' + who).then((r) => r.json()).catch(() => (this.named.delete(who), []));
    for (const [text, plain, id, secs] of all) this.g.sound.learn(who, text, { url: 'spoken/' + id, secs, raw: true, street: plain || true });
  }
  /** Somebody came with a friend's link: the key in it goes into a cookie, and out of the address. */
  async friend() {
    const u = new URL(location), key = u.searchParams.get('k');
    if (!key) return;
    const r = await fetch('talk/friend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }) }).catch(() => null);
    if (!r || r.status > 499) return; // no answer: the key stays where it is, for the next time
    this.stale = !r.ok;
    if (APP) return; // they may have to open the same address in a real browser
    u.searchParams.delete('k');
    history.replaceState(null, '', u);
  }
  /** Somebody comes back from paying, or has opened the link of a code: from now on the pass is in this browser. */
  async bought() {
    const u = new URL(location), code = u.searchParams.get('code'), what = u.searchParams.get('pay') || code;
    if (!what) return;
    const { is, says } = await fetchPass(what, code === what);
    this.told = says;
    this.g.record.note(code === what ? 'code' : 'paid', is);
    if (APP || is === 'failed' || is === 'enough' || is === 'wait') return; // it stays in the address, for the next time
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
    const { is, says } = await fetchPass(text, true);
    this.g.record.note('code', is);
    if (says) return says;
    this.told = '';
    await (this.ready = this.look());
  }
  /** Whether the passengers answer this driver, and with whose keys. keep: without an answer everything stays as it is. */
  look(keep) {
    this.looked = performance.now();
    return status().then((v) => {
      if (v || !keep) this.can = { ...v, stale: this.stale, told: this.told };
      if (APP && v?.paid?.code) this.carry(v.paid.code);
      this.g.hud.plain(this.plain);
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
  /** What it would cost a driver without a pass to be heard. Null for everybody else, and where the menu has nothing for sale. */
  get price() {
    return this.plain && this.can.passes && !DEAF ? euros(this.can.passes[0].cents) : null;
  }
  /** Without a pass: where the button to talk would be there is a way to get one, for so many seconds. asked: the passenger has just brought something up. Whether there is. */
  offers(secs, asked) {
    const { price } = this;
    if (!price || !this.f.ride) return false;
    this.chance = secs;
    this.g.hud.offers(price, asked);
    return true;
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
    try {
      await this.mic.allow(this.g.sound.ctx);
    } catch (e) {
      this.g.record.note('mic', e.name);
      console.warn('[talk] microphone:', e.name, e.message);
      return NO_MIC[e.name] || refused();
    }
    if (this.noted !== this.mic.node) (this.noted = this.mic.node), this.g.record.note('mic', 'ok'); // once, however many presses have waited for it
    this.quiet = false;
    this.mic.open(!!this.f.ride?.person);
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
    this.mic.open(this.on && !!this.f.ride?.person);
  }
  get device() {
    return this.mic.tracks?.[0]?.getSettings?.().deviceId;
  }
  /** Says what is wrong with the other microphone, if anything is. */
  async change(id) {
    this.stop();
    const why = await this.mic.change(this.g.sound.ctx, id).then(() => '', (e) => NO_MIC[e.name] || refused());
    this.g.record.note('mic', why ? 'other: no' : 'other');
    this.mic.open(this.on && !!this.f.ride?.person);
    return why;
  }
  /** A one-time pass for the next press, fetched ahead of time. They last fifteen minutes. */
  pass() {
    this.passAt = performance.now();
    this.next = json('ear', {});
    this.next.catch((e) => this.enough(e));
  }

  /** Passengers have stopped answering, and ENOUGH says why. The driver drives on without. */
  enough(e) {
    if (e.message !== 'enough' || !this.on) return;
    this.g.record.note('enough', e.who);
    this.leave();
    this.can = { ...this.can, hear: false, speak: false, quick: false, think: false, plain: true };
    this.g.hud.plain(true);
    this.g.hud.toast(`${ENOUGH[e.who === 'dry' && this.can.paid ? 'waits' : e.who] || ENOUGH.off} Η βάρδιά σας συνεχίζεται.`, 9);
  }

  // ---- a ride
  board(R, was) {
    this.leave();
    const who = pick(PEOPLE.filter((p) => p.is === R.p.voice));
    R.person = { ...who, woman: R.p.woman, facts: [...who.facts].sort(() => Math.random() - 0.5).slice(0, 2) };
    Object.assign(R, { talk: [], asked: [], used: new Set(), worth: 0, turns: 0, openAt: this.tales.length ? 14 + Math.random() * 7 : 11, still: 0, run: 0, shy: 0 });
    if (was) {
      Object.assign(R, was, { openAt: was.t + 12 });
      if (R.turns) this.g.hud.thirst(this.f.shown(R.worth));
    }
    const known = this.tales.filter((t) => t.worth >= 2 && t.title);
    if (!was && known.length && Math.random() < 0.3) R.rumour = pick(known).title;
    this.mic.open(this.on);
    // what may be needed later, once the address has had the connection to itself
    if (this.on) setTimeout(() => this.f.ride === R && this.g.sound.preload([...all(REACT), ...all(ASK), ...NODS, ...(R.tourist ? ABROAD : [])].map((l) => l[R.tourist ? 1 : 0]), R.p.voice), 4000);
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
  }
  /** Breaks off whatever is going on. */
  stop() {
    this.abort?.abort();
    this.ear?.close();
    this.mic.on = this.ear = this.abort = null;
    this.f.tape.stop();
    if (this.state === 'listening') this.g.sound.listen(false);
    this.state = this.mic.air ? 'air' : 'idle';
  }
  /** The driver speaks to somebody else, and the passenger waits. to: gets everything the microphone hears. Null when it is over. */
  air(to) {
    if (to) this.stop(), this.f.hold();
    this.mic.air = to;
    this.mic.open(this.on && !!this.f.ride?.person);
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
    const R = this.f.ride, { hud } = this.g;
    if (this.chance > 0 && (this.chance -= dt) <= 0 && this.plain) hud.offers(null);
    if (this.g.touch && !(this.chance > 0) && R?.person && this.price) hud.mic('unpaid', 'Tap'); // a phone has no key to try: without the button nobody finds out that one can talk
    if (this.quiet && this.can.think && R?.person) hud.mic('quiet', this.g.touch ? 'Tap' : 'Space');
    if (!this.on || !R?.person) return;
    hud.mic(this.state, this.g.touch ? 'Tap' : 'Space', this.loud);
    if (this.state === 'listening') return this.listening(dt);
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
    } else if (R.t > R.openAt && R.still > 6 && R.shy < SHY) this.open(R);
  }
  /** Something odd has just shown itself in the street, and the passenger saw it too. */
  saw(R, d) {
    const s = this.g.street?.sights.at(-1), age = s && (performance.now() - s.time) / 1000;
    if (!s || s.said || age > 8 || age > R.t || d < 90 || this.f.turning) return false;
    s.said = true;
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
    const o = this.choose(R, (o) => this.g.sound.recorded(R.tourist ? o.en : o.el, R.p.voice));
    if (!o) return false;
    this.g.record.note('says', o.id);
    this.f.tell([[o.el, o.en, undefined, undefined, this.can.think ? o.id : undefined]]); // a question that nobody can answer does not count as one without an answer
    if (this.price && !this.g.first.on && this.offers(ASKED, true)) this.g.record.note('pass', { at: 'question' }); // it is now that one would want to say something
    return true;
  }
  /** The passenger brings something up. */
  open(R) {
    const o = this.choose(R);
    this.g.record.note('asks', o.id);
    R.waiting = o;
    R.still = R.run = 0;
    // one that was written a minute ago has no recording yet: a live voice reads it
    const line = [o.el, o.en, o.id];
    if (this.g.sound.recorded(line[R.tourist ? 1 : 0], R.p.voice) || !this.speak([line])) this.f.tell([[o.el, o.en, undefined, undefined, o.id]]);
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
    if (!this.on) return hud.toast('Η κουβέντα είναι κλειστή προς το παρόν');
    if (!R?.person) return this.g.record.use('talk without a passenger'), hud.toast('Δεν έχετε κανέναν να τα πείτε. Βρείτε πρώτα πελάτη.');
    if (!this.mic.node) return void this.asks(HAS_MIC);
    const just = sound.speaking ? [] : this.mic.just; // not the end of what the passenger was saying
    this.stop();
    this.f.hold();
    sound.listen(true);
    this.state = 'listening';
    this.latched = false;
    this.finger = finger;
    this.t = this.quietFor = this.loud = this.most = 0;
    this.peak = 0.02;
    if (!this.next || performance.now() - this.passAt > 13 * 60e3) this.pass();
    const ear = (this.ear = new Ear(this.next, { english: R.tourist, onText: () => this.ear === ear && (this.quietFor = 0) }));
    this.next = null;
    for (const pcm of just) ear.hear(pcm);
    this.mic.on = ({ pcm, level, last }) => {
      this.peak = Math.max(this.peak * 0.995, level);
      this.most = Math.max(this.most, level);
      this.loud = level / this.peak; // microphones differ: loud is loud for this one
      if (!ear.up && this.loud > 0.4) this.quietFor = 0; // nobody writes it down as it is said, so this is how we know that they are still talking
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
    await wait(180); // the last syllable often comes after the finger
    this.letGo = false;
    if (this.ear !== ear) return;
    const t0 = performance.now();
    if (this.mic.node) await this.mic.flush();
    else ear.hear(new Int16Array(), true);
    if (this.ear !== ear) return;
    this.mic.on = null;
    this.g.sound.listen(false);
    this.state = 'thinking';
    const dead = this.most < 0.001, text = held < 0.35 || dead ? '' : await ear.words(); // a dead microphone: there is nothing to wait for
    if (this.ear !== ear || R !== this.f.ride) return;
    ear.close();
    this.ear = null;
    this.pass();
    const heard = Math.round(performance.now() - t0);
    this.g.record.note('said', { held: +held.toFixed(1), letters: text.length, heard, by: this.finger ? 'finger' : 'key', loudest: +this.peak.toFixed(3), ...(ear.round && { round: true }) });
    if (ear.error) this.g.record.fault('talk ear', ear.error);
    if (text.length < 2) {
      this.state = 'idle';
      if (held < 0.35) return this.g.hud.toast(this.finger ? 'Πείτε και κάτι' : 'Κρατήστε το Space όσο μιλάτε');
      if (!dead && (this.most > 0.02 || ear.error)) return this.f.say(...pick(PARDON));
      this.g.record.note('mic', 'silent');
      return this.check(this.g.hud.deaf(() => this.check(null)), () => setTimeout(() => (this.check(null), this.g.hud.deaf(null)), 1800));
    }
    this.turn(text, heard, ear.all);
  }
  listening(dt) {
    this.t += dt;
    this.quietFor += dt;
    if (this.t > LONGEST || (this.latched && this.quietFor > (this.ear?.text ? 1.9 : 6))) return this.release();
  }
  // ---- an answer
  line(set) {
    // one that this passenger has not said yet, and that can be heard: new ones are recorded within minutes of an update
    const R = this.f.ride, fresh = (of) => of.filter((l) => !R.used.has(l[0]) && this.g.sound.recorded(l[R.tourist ? 1 : 0], R.p.voice)), l = pick([fresh(set), fresh(REACT.plain), set].find((a) => a.length));
    R.used.add(l[0]);
    return l;
  }
  /** What suits the passenger now, see RHYTHM in lib/talk/ask.ts: ask, tell something, ask... and after a few rounds let the subject go.
      Once in a ride they bring back what the driver said, near the end, and once they say something odd to one who gives sensible answers. */
  beat(R, asks) {
    const paying = this.f.state === 'paying';
    if (R.turns > 2 && !R.recalled && (paying || R.left < Math.max(NEAR, R.dist / 3))) return 'back';
    if (paying || (R.run > 4 && !asks)) return 'rest';
    if (R.sane > 1 && !R.baited && !asks) return 'odd';
    return R.questioned ? 'give' : 'ask';
  }
  /** sound: what the microphone heard of it, for the tape. */
  async turn(text, heard, sound) {
    const R = this.f.ride, { tape } = this.f, my = (this.abort = new AbortController());
    this.note('d', text);
    const { refusal } = this.f, fresh = refusal.on, told = sends(text, this.f.here);
    if (fresh && (told || declines(text, `${R.dest.el} ${R.dest.en}`))) return (this.state = 'idle'), refusal.no('voice');
    if (told) return (this.state = 'idle'), this.f.out();
    this.state = 'thinking';
    R.turns++;
    R.run++;
    R.shy = 0;
    R.waiting = null;
    const asks = /[;?]\s*$/.test(text), rhythm = this.beat(R, asks);
    R.questioned = rhythm !== 'give';
    const log = { heard, words: text.length, asks }, t0 = performance.now(), take = tape.heard(text, sound);
    await this.answer(R, rhythm, log, my);
    if (!my.signal.aborted && !log.unheard) tape.done(take);
    const { react, begun, first, voice, short, unheard } = log; // milliseconds after the words were clear
    this.g.record.note('answer', { rhythm, short, react, begun, first, voice, over: Math.round(performance.now() - t0), ...(unheard && { unheard }), ...(my.signal.aborted && { cut: true }) });
    if (first !== undefined && rhythm === 'back') R.recalled = true;
    if (first !== undefined && rhythm === 'odd') R.baited = true;
    const over = rhythm === 'rest' || rhythm === 'back';
    if (over) R.run = 0;
    R.openAt = R.t + (over ? 45 : 32) + Math.random() * 20; // the next subject, if this one is over
  }
  async answer(R, rhythm, log, my = (this.abort = new AbortController())) {
    const { hud, sound } = this.g;
    this.state = 'thinking';
    const t0 = performance.now(), at = () => Math.round(performance.now() - t0);
    this.log.push(log);
    const kept = []; // the sound of it, for the tape
    let voice = null, line = '', other = '', showAt = 0, spoke = false; // other: what a tourist said, in Greek
    const astray = R.tourist && rhythm !== 'alone' && isGreek(R.talk.at(-1)?.text || ''); // spoken to in Greek, they have nothing to react to
    const show = () => {
      if (my.signal.aborted || !line) return;
      const l = line.replace(/\[[a-z ]+\]\s*/gi, '').trim();
      this.f.show(R.tourist ? other : l, undefined, R.tourist && l);
    };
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
      const q = { session: this.g.record.session, ride: R.key, prompt: R.topic, who: R.p.voice, english: !!R.tourist, person: R.person, scene: this.ride(R), talk: R.talk.slice(from), asked: R.asked, rumour: R.rumour, map: rhythm === 'alone' ? '' : this.f.facts(R), rhythm, ...(this.f.refusal.on && { fresh: true }) };
      const res = await post('turn', q, AbortSignal.any([my.signal, net.signal]));
      if (res.status === 429) return this.enough({ message: 'enough', ...(await res.json()) });
      if (!res.ok) throw new Error('talk ' + res.status);
      for await (const m of rows(res)) {
        if (my.signal.aborted) return;
        alive();
        if (m.t === 'enough') this.enough({ message: 'enough', who: m.who });
        else if (m.t === 'quick') {
          if (m.error) this.g.record.fault('talk quick', m.error);
          const { refusal } = this.f, no = refusal.on && (m.way === 'no' || m.way === 'out');
          if (!no && rhythm !== 'alone') refusal.settle(true); // whatever else they say to somebody who has just got in, they take them
          if (m.way) {
            // «από πού πάμε;» is a question for the passenger, not a story, unless there was one in it as well
            if (m.marks?.absurd > 3.5) this.mark(m.marks);
            else R.turns--;
            if (m.way === 'other') {
              this.f.charge(R); // something the map cannot put into words by itself: the passenger does
              continue;
            }
            this.stop();
            if (no || m.way === 'no') return void refusal.no('voice');
            return m.way === 'out' ? this.f.out() : this.f.ask(m.way);
          }
          if (m.theme && m.marks?.absurd > 3.5) this.g.street?.omen(m.theme); // the city has heard it too
          if (rhythm === 'alone') continue;
          if (m.marks) (R.sane = m.marks.absurd < 2 ? (R.sane || 0) + 1 : 0), this.mark(m.marks);
          else this.weigh();
          // a recorded word at once, but only one that fits. When in doubt a small «μμμ», and the answer itself does the rest.
          const fits = m.firm || !HEAVY.includes(m.mood) ? REACT[m.mood] : REACT.plain;
          if (!m.reply) (log.short = true), astray ? react(ABROAD) : rhythm === 'ask' ? react(ASK[m.follow], true) : react(fits);
          else if (fits && m.firm && !astray && !log.asks && (m.mood !== 'curious' || rhythm === 'ask')) react(fits);
          else sound.say(pick(NODS)[R.tourist ? 1 : 0], R.p.voice, 'soft');
        } else if (m.t === 'say') {
          line += m.text;
          if (showAt) show();
        } else if (m.t === 'words') {
          line = m.line;
          other = m.other;
          (log.begun = m.begun), (log.first = m.first);
          if (showAt) show();
        } else if (m.t === 'pcm') {
          voice ??= sound.ctx && !sound.mute ? sound.stream(RATE, R.p.voice, (s) => ((log.voice = at() + Math.round(s * 1000)), setTimeout(() => ((showAt = 1), show()), s * 1000)), kept) : { push() {}, end() {} };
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
      this.note('p', line.replace(/\[[a-z ]+\]\s*/gi, ''));
      log.unheard = sound.deaf;
      if (voice?.done) voice.end(), await voice.done, (log.unheard ||= voice.lost && 'cut');
      else {
        // no live voice: let the reaction finish, then show the words
        while (this.f.hush > 0 && !my.signal.aborted) await wait(100);
        show();
        await wait(1200 + line.length * 55);
      }
      if (!my.signal.aborted && !log.unheard) this.f.tape.put({ who: 'p', text: ((R.tourist && other) || line).replace(/\[[a-z ]+\]\s*/gi, '').trim(), sound: kept, gap: 0, read: true });
    } else if (!spoke && rhythm !== 'alone') react(astray ? ABROAD : REACT.plain); // never leave the driver hanging
    if (my.signal.aborted) return;
    this.abort = null;
    this.state = 'idle';
    this.f.hush = Math.max(this.f.hush, 0.4);
  }
  ride(R) {
    const { clock, weather, car } = this.g, h = Math.floor(clock.hour), m = Math.floor((clock.hour % 1) * 60), [k] = this.f.closest(car.x, car.z);
    return `${h}:${String(m).padStart(2, '0')}, ${weather.rain > 0.3 ? 'raining' : weather.rain > 0.03 ? 'raining a little' : 'dry'}, minute ${Math.ceil(R.t / 60)} of the ride to ${R.dest.en}, ${Math.abs(car.v) < 1 ? 'standing still' : 'driving'} near ${k[1]}.${this.f.state === 'paying' ? ' They have arrived, and the passenger is about to pay and get out.' : ''}${R.quits?.what === 'had enough' ? ' The driver has crashed so often that the passenger wants to get out now.' : R.notice ? ' The driver has crashed again and again, and the passenger has said that at the next crash they get out.' : R.hits ? ' The driver has already hit something.' : ''}${R.lost ? ' The driver seems lost.' : ''}${R.extra ? ` The driver did not want to go there at first, and the passenger has promised ${R.extra} euros more.` : ''}`;
  }

  /** Lines with street names in them, which nobody could record beforehand, in the passenger's voice. False if there is no such voice. */
  speak(lines) {
    const { sound } = this.g;
    if (!this.can.speak || !sound.ctx || sound.mute) return false;
    this.read(lines);
    return true;
  }
  async read(lines) {
    this.stop();
    const R = this.f.ride, { sound } = this.g, my = (this.abort = new AbortController()), i = R.tourist ? 1 : 0;
    this.state = 'answering';
    const kept = [];
    let voice = null;
    const captions = (at) => {
      for (const l of lines) {
        setTimeout(() => my.signal.aborted || this.f.show(l[0], undefined, R.tourist && l[1]), at * 1000);
        at += l[i].length / 14;
      }
    };
    // directions cannot wait, and most of each is recorded. Anything else would be left without a voice
    const slow = setTimeout(() => {
      if (voice || my.signal.aborted) return;
      this.g.record.fault('talk speak', 'too slow');
      my.abort();
    }, lines.every((l) => sound.clips(l[i], R.p.voice).length) ? 2500 : 7000);
    try {
      const res = await post('speak', { who: R.p.voice, english: !!R.tourist, text: lines.map((l) => l[i]).join(' ') }, my.signal);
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
    if (voice) this.note('p', lines.map((l) => l[i]).join(' '), lines[0][2]), lines[0][2] && this.f.tape.put({ who: 'p', text: lines.map((l) => l[0]).join(' '), sound: kept, gap: 0 }, true);
    else this.f.queue.unshift(...lines.map(([el, en, id]) => [el, en, undefined, !id, id]));
  }

  // ---- what it is worth
  mark(m) {
    const R = this.f.ride, w = worth(m), { hud } = this.g;
    this.f.tape.mark(w, m.mean);
    R.worth = m.mean ? 0 : Math.min(3, Math.max(R.worth, w) + (R.turns > 1 && w > 1 ? 0.2 : 0));
    hud.thirst(this.f.shown(R.worth));
    if (w > 1.3 || R.advised || this.tales.length > 5) return;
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
    return (R.verdict = json('judge', { ride: R.key, talk, person: R.person }).then((v) => (this.f.ride === R && !this.can.quick && this.mark(v), v)).catch((e) => (e.who !== 'off' && this.g.record.fault('talk judge', e), null)));
  }
  /** Remembers a good one: word gets around. */
  keep(v, w) {
    this.tales = [...this.tales, { title: v?.title || '', worth: w }].slice(-20);
    localStorage.setItem('tarifas-tales', JSON.stringify(this.tales));
  }
}
