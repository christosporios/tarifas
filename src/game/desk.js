// The base of the wireless: an admin speaks to the drivers of a city on one channel, or on all, over the line on which they listen to them, and to those of the other cities as well if they ask for it (app/admin/(in)/listen.tsx). No player downloads this.
import { Coder } from './adpcm.js';
import { Line, ask } from './line.js';
import { Mic } from './talk.js';
import { Listener, lost } from './wireless.js';

const SLOW = 12_000; // bytes that wait to go out, as for the drivers (wireless.js): from here on the line is kept for what the others hear
const KEPT = 30; // pieces of a tenth of a second that wait until the city lets them through
const STORE = 'tarifas-desk', AWHILE = 60_000; // when the page went away with the wireless on, and for how many milliseconds the next one takes it from there
const RINGS = 10_000; // milliseconds that we wait for the word of who we are
const LOST = 20_000; // milliseconds for the line that somebody was taken off it
const PATIENCE = 4000; // milliseconds for the city to answer. Without this a word that is lost would leave the button dead
const LONGEST = 58_000; // milliseconds: about when the city ends it (`base` in server/city.ts). Sooner than that it was something else
const SHUT = { 2: 'Το 2 είναι κλειστό τώρα. Ακούτε το 1', 3: 'Το 3 είναι κλειστό. Ακούτε το 1' }; // the second channel is only there while the first is full, the third unless an admin has closed it
const NO = { NotFoundError: 'Δεν βρέθηκε μικρόφωνο', NotReadableError: 'Το μικρόφωνο το κρατάει άλλο πρόγραμμα' };

/** A line of a page of /admin: it says that it is somebody of its own, so that an admin has as many as they need (app/admin/ear/route.ts). Where there is no such word it is the player of this browser, as everywhere. */
export function badged(line) {
  line.asks = async () => {
    const r = await fetch('/admin/ear', { cache: 'no-store', signal: AbortSignal.timeout?.(RINGS) });
    if (!r.ok) throw new Error('ear ' + r.status);
    const { badge } = await r.json();
    return badge ? { badge } : ask();
  };
  return line;
}

/** Another city that hears the same. Each has a server of its own, maybe on another machine, so the page speaks to every one of them. If one does not take it the others hear it all the same, and `deaf` says why. */
export class Far {
  /** voice, changed: the desk's. It only watches there (server/index.ts): no driver is told that one more hears them. */
  constructor({ id, name }, voice, changed) {
    Object.assign(this, { name, voice, changed, wants: false, mine: false, ears: 0, deaf: '', kept: [], line: badged(new Line((m) => this.hear(m), () => {}, 'watch', id)) });
  }
  /** n: the channel, or 0 for all of them. */
  begin(n) {
    if (this.wants || this.deaf) return; // the desk's own city was a new one in the middle of it, and this one has gone on, or had said no
    Object.assign(this, { wants: true, n, kept: [] });
    this.wait();
    if (this.line.up) void this.ask(); // or as soon as we are through
  }
  wait() {
    clearTimeout(this.late);
    this.late = setTimeout(() => this.lose('δεν απαντά'), PATIENCE);
  }
  async ask() {
    const voice = await this.voice().catch(() => null);
    if (!this.wants || this.mine) return;
    if (!voice) return this.lose('δεν γίνεται τώρα');
    if (this.n && this.n !== this.line.n) this.line.say({ t: 'channel', n: (this.line.n = this.n) }); // it hears there when the city ends it
    this.line.say({ t: 'talk', voice, n: this.n });
  }
  hear(m) {
    if (m.t === 'mine') return this.go(m.ears, m.fine);
    if (!this.wants) return;
    if (m.t === 'up') (this.mine = false), this.wait(), void this.ask(); // also when a new city has taken over there, which does not know that we speak
    else if (m.t === 'busy') this.mine || this.lose('μιλάει άλλος από το κέντρο');
    else if (m.t === 'out' || (m.t === 'set' && !m.radio)) this.lose('δεν απαντά');
    else if (this.mine && (m.t === 'down' || (m.t === 'air' && m.licence === null))) this.lose('κόπηκε');
  }
  go(ears, fine) {
    if (!this.wants) return this.line.say({ t: 'over' });
    clearTimeout(this.late);
    Object.assign(this, { mine: true, ears, fine: !!fine });
    for (const pieces of this.kept.splice(0)) this.send(pieces);
    this.changed();
  }
  send(pieces) {
    if (this.mine) pass(this, pieces);
    else if (this.wants) this.kept = [...this.kept, pieces].slice(-KEPT);
  }
  lose(why) {
    this.end();
    this.deaf = why;
    this.changed();
  }
  end() {
    clearTimeout(this.late);
    if (this.wants) this.line.say({ t: 'over' });
    Object.assign(this, { wants: false, mine: false, deaf: '', ears: 0, kept: [] });
  }
}
/** What they hear, and the same once more in better sound for whoever writes it down, if the city asks for that and the line can take it. */
function pass(to, [piece, finer]) {
  to.line.send(piece);
  if ((to.fine &&= to.line.waiting < SLOW)) to.line.send(finer);
}

export class Desk extends Listener {
  /** voice(): what the city wants to see before an admin may speak, or null if whoever is here is none any more. city: whose drivers. others: the cities that can hear it as well, { id, name }. */
  constructor(voice, city, others = []) {
    super(city);
    badged(this.line);
    Object.assign(this, { voice, mic: new Mic(), held: false, opening: false, asking: false, mine: false, all: false, wide: false, ears: 0, note: '', lost: '', far: others.map((c) => new Far(c, voice, () => this.show())) }); // all: the next time they speak it is on every channel. wide: and in every city
  }
  turn(on, why) {
    if (on === this.on) return;
    if (!on) this.drop(), this.mic.drop(), (this.mic.asked = null), (this.opening = false), this.near();
    this.note = '';
    super.turn(on, why);
    if (on) this.A.onstatechange = () => this.show();
  }
  /** Over to a channel, and on with it if it is off. The city says who speaks there, or that it is closed. */
  to(n) {
    if (this.up && ((n === 2 && !this.two) || (n === 3 && !this.three) || !this.channel)) return this.say(SHUT[n] || '');
    this.line.n = n; // for when it calls
    if (!this.on) this.turn(true);
    else if (this.up && n !== this.channel) this.line.say({ t: 'channel', n });
  }

  // ---- the page is loaded anew: the first click after every release does that, whatever it was on
  leave() {
    sessionStorage.setItem(STORE, this.on ? `${Date.now()} ${this.line.n}` : '');
  }
  back() {
    const [at, n] = (sessionStorage.getItem(STORE) || '').split(' ');
    if (Date.now() - at < AWHILE) this.to(+n || 1);
  }
  /** On, but the browser wants a press on this page first. Safari does each time, Chrome only if nobody had pressed anything on the one before. */
  get silent() {
    return this.on && this.A.state !== 'running';
  }
  /** Somebody has pressed something, anywhere. */
  wake() {
    if (this.silent) this.A.resume().catch(() => {});
  }
  hear(m) {
    if (m.t === 'busy') return this.mine || this.drop('Μιλάει ήδη άλλος από το κέντρο');
    if (m.t === 'mine') return this.go(m.ears, m.fine);
    if (m.t === 'down' && (this.mine || this.asking)) this.drop('Η γραμμή κόπηκε. Πατήστε ξανά');
    if (m.t === 'air' && m.licence === null && this.mine) this.drop(performance.now() - this.mine > LONGEST ? 'Ως ένα λεπτό τη φορά. Πατήστε ξανά' : 'Η γραμμή κόπηκε. Πατήστε ξανά'); // the city has ended it
    if (m.t === 'set' && m.radio && ((this.line.n === 2 && !m.channel) || (this.line.n === 3 && !m.third))) this.all || this.drop(), (this.note = SHUT[this.line.n]); // it has closed, or was not there. Whoever was speaking on it does not go on to others
    if (m.t === 'set' && (m.cuts || m.cut)) (this.lost = m.cuts ? lost(m.cuts) : 'Ένας οδηγός έχασε τον ασύρματο για πάντα, για εξτρεμισμό.'), clearTimeout(this.lostT), (this.lostT = setTimeout(() => ((this.lost = ''), this.show()), LOST)); // what the drivers read as well
    super.hear(m);
    if (m.t === 'up' && this.mine) (this.mine = false), (this.asking = true), (this.kept = []); // a new city has taken over, and does not know that we speak
    if (m.t === 'up' && this.asking) void this.ask();
  }

  // ---- hold to talk
  /** On every channel at once, for one time: whoever forgets it would go on interrupting everybody. Otherwise it is the one that they hear. */
  every(all) {
    if (this.mine || this.asking) return;
    this.all = all;
    this.say('');
  }
  /** The same for the other cities. Their lines are only there meanwhile, and already before the button is pressed. */
  widen(wide) {
    if (this.mine || this.asking) return;
    this.near();
    this.wide = wide;
    if (wide) for (const f of this.far) f.line.join();
    this.say('');
  }
  /** Only this city from now on. */
  near() {
    this.wide = false;
    for (const f of this.far) f.end(), f.line.stop();
  }
  async press() {
    this.held = true;
    this.note = '';
    if (!this.on) this.turn(true); // in the press itself, or it stays silent
    this.wake();
    if (this.mine || this.asking) return;
    if (!this.mic.node) {
      const { A } = this;
      this.opening = true;
      this.show();
      try {
        await this.mic.allow(A);
      } catch (e) {
        if (A !== this.A || !this.on) return; // switched off meanwhile
        this.opening = false;
        return this.say(NO[e.name] || 'Δώστε άδεια για το μικρόφωνο από τις ρυθμίσεις του browser');
      }
      if (A !== this.A || !this.on) return;
      this.opening = false;
      this.wake(); // Safari lets a page be heard once it may listen
      if (!this.held) return this.say('Έτοιμο. Κρατήστε το κουμπί και μιλήστε'); // the browser has asked them, and that took the finger away
      if (this.mine || this.asking) return;
    }
    const coder = new Coder(), finer = new Coder(true);
    this.asking = true;
    this.kept = [];
    this.mic.air = ({ pcm }) => {
      if (!pcm.length) return;
      const pieces = [coder.code(pcm), finer.code(pcm)];
      if (this.mine) this.send(pieces);
      else this.kept = [...this.kept, pieces].slice(-KEPT);
    };
    this.mic.open(true);
    this.show(); // they can speak: what they say now is kept
    if (this.up) void this.ask(); // or as soon as we are through to the city
  }
  async ask() {
    clearTimeout(this.late);
    this.late = setTimeout(() => this.asking && this.drop('Δεν απάντησε κανείς. Πατήστε ξανά'), PATIENCE);
    const voice = await this.voice().catch(() => null);
    if (!this.asking) return;
    if (!voice) return this.drop('Δεν γίνεται τώρα. Φορτώστε ξανά τη σελίδα');
    this.line.say({ t: 'talk', voice, n: this.all ? 0 : this.line.n });
  }
  /** They hear us from here on, and what was said while we asked. */
  go(ears, fine) {
    if (!this.asking) return this.line.say({ t: 'over' });
    clearTimeout(this.late);
    Object.assign(this, { asking: false, mine: performance.now(), ears, fine: !!fine, theirs: null });
    this.speaker.cut(); // not into this microphone
    if (this.wide) for (const f of this.far) f.begin(this.all ? 0 : this.line.n); // not before this city has said yes: without it nobody hears anything
    for (const pieces of this.kept.splice(0)) this.send(pieces);
    this.show();
    if (!this.held) void this.release(); // they had let go already
  }
  send(pieces) {
    pass(this, pieces);
    for (const f of this.far) f.send(pieces);
  }
  async release() {
    this.held = false;
    if (this.asking && !this.up) return this.drop();
    if (!this.mine || this.ending) return;
    this.ending = true;
    await new Promise((ok) => setTimeout(ok, 150)); // the last syllable often comes after the finger
    if (this.mic.node) await this.mic.flush();
    if (this.far.some((f) => f.wants && !f.mine)) {
      this.mic.air = null;
      this.mic.open(false);
      for (let i = 0; i < 10 && this.far.some((f) => f.wants && !f.mine); i++) await new Promise((ok) => setTimeout(ok, 100)); // a word or two was over before the other city had answered: it gets them all the same
    }
    this.ending = false;
    if (!this.mine) return;
    this.line.say({ t: 'over' });
    this.drop();
    if (this.held) void this.press(); // and have pressed again meanwhile
  }
  /** Off the air, whoever ended it. */
  drop(note = '') {
    clearTimeout(this.late);
    note ||= this.far.flatMap((f) => (f.deaf || (f.wants && !f.mine) ? `${f.name}: ${f.deaf || 'δεν απαντά'}` : [])).join('. '); // who did not hear it, also once the button is let go
    for (const f of this.far) f.end();
    if (this.mine) (this.all = false), this.near();
    this.mine = this.asking = false;
    this.kept = [];
    this.mic.air = null;
    this.mic.open(false);
    this.say(note);
  }
  say(note) {
    this.note = note;
    this.show();
  }
}
