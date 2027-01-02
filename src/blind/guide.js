// The game for somebody who does not see it: says what there is at each junction, where customers stand and where the destination lies, and takes the answers from a few large buttons or keys. The cab drives itself meanwhile,
// see pilot.js. A prototype (1 January 2027): main.js brings it only for who opens the game with ?akouo.
// Everything is said once: by the screen reader of the phone, through a live region, or by the voice of the browser for who has none.
import { called } from '../game/way.js';
import { PACES, Pilot } from './pilot.js';

const KEY = 'tarifas-akouo';
const TELLS = 75, NEAR = 32; // metres before a junction from which it is said, and from which on without the distance
const READS = 15, THINKS = 1.8; // letters that are heard in a second, and seconds to choose
const STALE = 12; // seconds after which something that waits to be said is no longer true
const SIGHT = 45, WAITS = 5; // metres from the destination where a cab that finds the way by itself looks for a place to stop, and seconds until it says why it stands
const REACH = 20; // metres: whoever waits comes that far to a cab
const NAMES = { left: 'αριστερά', ahead: 'ευθεία', right: 'δεξιά' }, PAN = { left: -0.9, ahead: 0, right: 0.9 };
const AROUND = ['μπροστά', 'μπροστά δεξιά', 'δεξιά', 'πίσω δεξιά', 'πίσω', 'πίσω αριστερά', 'αριστερά', 'μπροστά αριστερά'];
const cap = (t) => t[0].toUpperCase() + t.slice(1);
/** «80 μέτρα», «1,2 χιλιόμετρα» */
export const far = (d) => (d < 950 ? `${Math.max(10, Math.round(d / (d < 200 ? 10 : 50)) * (d < 200 ? 10 : 50))} μέτρα` : `${(d / 1000).toFixed(1).replace('.', ',').replace(',0', '')} χιλιόμετρ${Math.round(d / 100) === 10 ? 'ο' : 'α'}`);
/** Where something is, for somebody at the wheel. */
export const toward = (car, x, z) => AROUND[(Math.round((Math.atan2(z - car.z, x - car.x) - car.h) / (Math.PI / 4)) + 16) % 8];

/** What is at a junction, in words: «Σε 60 μέτρα: αριστερά Σόλωνος, ευθεία.» name: what a street is called, or ''. */
export function junction({ options }, metres, name, on) {
  const said = ['left', 'ahead', 'right'].filter((k) => options[k]).map((k) => { const n = name(options[k].e); return `${NAMES[k]}${n && !(k === 'ahead' && n === on) ? ` ${n}` : ''}`; });
  const t = said.join(', ');
  return metres > NEAR ? `Σε ${far(metres)}: ${t}.` : `${cap(t)}.`;
}

const CSS = `
.blind .pads, .blind .talkbar .off { display: none !important }
#blind { position: fixed; inset: auto 0 0; z-index: 30; display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; padding: 10px max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); background: #111d; font: 700 17px/1.2 inherit; pointer-events: auto }
#blind[hidden] { display: none }
#blind button { min-height: 56px; grid-column: span 2; border: 2px solid #fff; border-radius: 12px; background: #1b1a17; color: #fff; font: inherit; padding: 6px; touch-action: manipulation }
#blind button.way { min-height: 84px; background: #ffd21f; color: #111 } #blind button.way[aria-disabled=true] { background: #444; color: #ddd } #blind button.main { background: #fff; color: #111 } #blind button[aria-pressed=true] { outline: 4px solid #7cf }
#blind button:focus-visible { outline: 4px solid #7cf; outline-offset: 2px }
#blind p { grid-column: 1 / -1; margin: 0; min-height: 2.4em; color: #fff; text-align: center }
#blind .asks, #blind .half { grid-column: span 3 } #blind .live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
.blind .talkbar .hold, .blind .air .key { display: none !important } .blind .talkbar, .blind .choices, .blind .air { bottom: 410px !important; z-index: 31 }`;

/** Says things. own: with the voice of the browser, and not through the screen reader. */
export class Voice {
  constructor(box) {
    this.live = [0, 1].map(() => box.appendChild(Object.assign(document.createElement('div'), { className: 'live' })));
    for (const l of this.live) l.setAttribute('aria-live', 'assertive'), l.setAttribute('aria-atomic', 'true');
    this.shown = box.querySelector('p');
    (this.own = false), (this.last = ''), (this.queue = []), (this.till = 0), (this.turn = 0);
  }
  /** One thing after the other, for a new one cuts off what a screen reader is saying. now: the answer to a press, which does. first: before all else that waits. */
  say(text, now, first) {
    if (!text) return;
    if (now) return this.speak(text, true);
    this.queue[first ? 'unshift' : 'push']({ text, first, at: performance.now() });
    this.next();
  }
  /** Seconds until what is being said should be over. */
  get left() { return Math.max(0, (this.till - performance.now()) / 1000); }
  next() {
    while (this.queue.length && !this.left) {
      if (this.waits?.() && !this.queue[0].first) return; // they are speaking: only what cannot wait
      const { text, at } = this.queue.shift(); if (performance.now() - at < STALE * 1000) this.speak(text); }
  }
  speak(text, now) {
    this.last = text, this.till = performance.now() + (text.length / READS + 0.4) * 1000;
    this.shown.textContent = text; // for who helps, or sees a little
    if (!this.own) {
      const [a, b] = (this.turn ^= 1) ? this.live : [...this.live].reverse(); // the other one each time: the same words again would be no change, and not be read
      return (b.textContent = ''), void (a.textContent = text);
    }
    const S = globalThis.speechSynthesis;
    if (!S) return;
    if (now) S.cancel();
    const u = Object.assign(new SpeechSynthesisUtterance(text), { lang: 'el-GR', rate: 1.15 });
    u.voice = S.getVoices().find((v) => v.lang?.startsWith('el')) || null;
    S.speak(u);
  }
}

export class Guide {
  /** game: as everybody gets it from main.js. playing(): whether there is a shift, and nothing lies over the street. */
  constructor(game, root, playing) {
    Object.assign(this, { g: game, playing });
    const { car, nav, traffic, fares } = game;
    this.pilot = new Pilot({ car, nav, flow: traffic, way: fares.ways }, (what, more) => this.hears(what, more));
    document.body.classList.add('blind');
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    document.getElementById('view')?.setAttribute('aria-hidden', 'true');
    this.box = Object.assign(document.createElement('section'), { id: 'blind', hidden: true });
    this.box.setAttribute('aria-label', 'Οδήγηση με ήχο');
    this.box.append(document.createElement('p'));
    this.box.firstChild.setAttribute('aria-hidden', 'true');
    this.voice = new Voice(this.box);
    root.append(this.box);
    const b = (key, text, does, kind = '') => { const e = Object.assign(document.createElement('button'), { type: 'button', textContent: text, className: kind, onclick: () => does() }); return this.box.append(e), (this.b[key] = e); };
    this.b = {};
    b('reader', 'Έχω αναγνώστη οθόνης', () => this.begins(false), 'asks'), b('speaks', 'Να μιλάει το παιχνίδι', () => this.begins(true), 'asks');
    b('main', 'Πάμε', () => this.main(), 'main'), b('brake', 'Φρένο', () => this.brake()), b('menu', 'Μενού', () => { this.pilot.halt(), game.hud.onMenu?.(this.b.menu); });
    b('where', 'Πού είμαι;', () => this.where()), b('ask', 'Ρωτήστε τον δρόμο', () => this.ask()), b('again', 'Ξαναπές το', () => this.voice.say(this.voice.last, true));
    b('talk', '', () => this.talk(), 'half'), b('radio', '', () => this.radio(), 'half');
    b('pace', '', () => this.faster()), b('auto', '', () => this.leads(!this.auto)), b('voice', '', () => this.speaks(!this.voice.own));
    this.voice.waits = () => this.speaking;
    for (const k of ['left', 'ahead', 'right']) b(k, cap(NAMES[k]), () => this.turn(k), 'way');
    (this.auto = false), (this.told = this.wish = null), (this.stands = 0), (this.why = null), (this.seen = null), (this.state = ''), (this.ping = 0);
    this.was = localStorage.getItem(KEY); // 'own' or 'reader', once they have said
    this.labels();
    addEventListener('keydown', (e) => this.key(e), true);
    document.addEventListener('visibilitychange', () => document.hidden && this.pilot.halt());
    this.listen();
  }
  /** What the game writes for everybody is said here. */
  listen() {
    const { hud, sound } = this.g, { toast, choices, subtitle } = hud;
    hud.toast = (text, ...more) => (toast.call(hud, text, ...more), this.playing() && !/Κρατήστε το κουμπί/.test(text) && this.voice.say(text)); // here nothing has to be held
    hud.choices = (says, ...more) => (choices.call(hud, says, ...more), says && this.playing() && this.voice.say(`Απαντήστε: 1, ${says[0]}. 2, ${says[1]}.`));
    hud.subtitle = (text, ...more) => (subtitle.call(hud, text, ...more), sound.mute && this.playing() && this.voice.say(text));
  }
  key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !this.playing() || this.g.hud.card || this.g.map.open || this.asks) return;
    const does = { ArrowLeft: () => this.turn('left'), KeyA: () => this.turn('left'), ArrowRight: () => this.turn('right'), KeyD: () => this.turn('right'), ArrowUp: () => this.turn('ahead'), KeyW: () => this.turn('ahead'), ArrowDown: () => this.main(), KeyS: () => this.brake(), KeyI: () => this.where(), KeyU: () => this.ask() }[e.code];
    if (!does) return;
    e.preventDefault(), e.stopImmediatePropagation();
    if (!e.repeat) does();
  }

  // ---- what the driver does
  begins(own) {
    this.asks = false, (this.voice.queue = []), this.speaks(own, true), this.labels();
    this.voice.say(`Καλώς ήρθατε. Το ταξί κρατά τη λωρίδα και φρενάρει μόνο του. Εσείς λέτε αριστερά, ευθεία ή δεξιά. ${this.place()} Πατήστε «Πάμε».`, true);
    this.b.main.focus();
  }
  speaks(own, quiet) {
    if (!own) globalThis.speechSynthesis?.cancel();
    this.voice.own = own, localStorage.setItem(KEY, (this.was = own ? 'own' : 'reader')), this.labels();
    if (!quiet) this.voice.say(own ? 'Μιλάει το παιχνίδι.' : 'Μιλάει ο αναγνώστης οθόνης.', true);
  }
  turn(side) {
    const { pilot, voice } = this, what = pilot.turn(side), to = pilot.next?.options[side];
    if (what === 'yes') this.tock(side, 880), voice.say(`${cap(this.into(side, to.e))}.${pilot.going ? '' : ' Πατήστε «Πάμε».'}`, true);
    else voice.say({ no: `Δεν έχει δρόμο ${NAMES[side]}.`, late: 'Δεν προλαβαίνουμε, στην επόμενη.', none: 'Δεν έχει διασταύρωση κοντά.' }[what], true);
    this.labels();
  }
  main() {
    const { pilot, voice, g: { fares } } = this;
    if (!pilot.going) {
      if (fares.state === 'boarding' || fares.state === 'paying') return voice.say(fares.state === 'boarding' ? 'Περιμένετε, μπαίνει ο πελάτης.' : 'Περιμένετε, πληρώνει ο πελάτης.', true);
      return pilot.go(), voice.say('Ξεκινάμε.', true), this.labels();
    }
    if (pilot.spot || this.wish) return (pilot.spot = this.wish = null), voice.say('Συνεχίζουμε.', true), this.labels();
    const at = this.goal(), near = at && this.metres(at) < 90 && pilot.pull(at, at.what);
    if (near) voice.say(at.what === 'dest' ? 'Σταματάω στον προορισμό.' : 'Σταματάω στον πελάτη.', true);
    else if (at && this.near(at) && this.metres(at) > REACH && this.before(at)) (this.wish = at.p || 'dest'), voice.say(`Θα σταματήσω ${at.what === 'dest' ? 'στον προορισμό' : 'στον πελάτη'}, σε ${far(this.metres(at))}.`, true);
    else if (at && this.near(at) && this.metres(at) > REACH) return voice.say(`Από εδώ δεν γίνεται, είναι ${toward(this.g.car, at.x, at.z)}, ${far(this.metres(at))}.`, true);
    else if (pilot.pull()) voice.say('Σταματάω στην άκρη.', true);
    else pilot.halt(), voice.say('Δεν έχει άκρη εδώ. Φρένο.', true);
    this.labels();
  }
  brake() {
    this.wish = null, this.pilot.halt(), this.voice.say('Φρένο.', true), this.labels();
  }
  ask() {
    const { fares } = this.g;
    if (fares.state !== 'ride') return this.voice.say('Δεν έχετε πελάτη για να ρωτήσετε.', true);
    fares.ask('turn');
  }
  /** Whether they are speaking, to the passenger or to the other drivers. */
  get speaking() { const { fares, licence } = this.g, air = licence?.extra; return fares.talk?.state === 'listening' || !!(air?.mine || air?.asking); }
  /** One press to begin and one to end: nobody has to hold anything, which is hard with a screen reader. */
  talk() {
    const { talk } = this.g.fares;
    if (talk.state === 'listening') return talk.release(), this.labels();
    globalThis.speechSynthesis?.cancel(), talk.press(), (talk.latched = talk.state === 'listening'), this.labels();
  }
  async radio() {
    const air = this.g.licence?.extra;
    if (!air) return this.voice.say('Ο ασύρματος δεν είναι διαθέσιμος τώρα.', true);
    if (air.mine || air.asking) return air.release(), this.labels();
    const { mic } = this.g.fares.talk, had = mic.node;
    globalThis.speechSynthesis?.cancel(), await air.press(), this.labels();
    if (!had && mic.node) this.voice.say('Έχετε μικρόφωνο. Πατήστε ξανά για να μιλήσετε, και άλλη μία για να τελειώσετε.', true); // the page says to hold the button
  }
  faster() {
    this.pilot.pace = (this.pilot.pace + 1) % PACES.length, this.labels();
    this.voice.say(`Ως ${PACES[this.pilot.pace]} χιλιόμετρα την ώρα.`, true);
  }
  /** The cab finds the way by itself, or the driver does. */
  leads(on) {
    this.auto = on;
    this.pilot.auto = on ? () => this.target() : null;
    const { next } = this.pilot, led = on && next?.loose && !this.pilot.late() && this.pilot.led(next.options);
    if (led) this.pilot.choose(led);
    this.labels(), this.voice.say(on ? 'Το ταξί βρίσκει μόνο του τον δρόμο.' : 'Τον δρόμο τον διαλέγετε εσείς.', true);
  }
  where() {
    this.voice.say(this.place() + this.about(), true);
  }

  // ---- what there is to say
  name(e) { const n = e && this.g.nav.names[e.name]; return n?.[0] ? called(n)[0] : ''; }
  /** «δεξιά στη Σταδίου» */
  into(side, e) {
    const n = e && this.g.nav.names[e.name], by = side === 'left' ? -1 : 1, t = this.g.fares.ways.act({ kind: 'turn', side: by, street: n?.[0] ? called(n) : null })[0];
    return side === 'ahead' ? t.replace(/^\S+/, NAMES.ahead) : t;
  }
  get on() { return this.name(this.pilot.legs[this.pilot.i]?.e || this.g.nav.under(this.g.car, 30, (e) => e.main && e.name)?.e); }
  place() {
    const { car, fares } = this.g, { on } = this, [k, d] = fares.closest(car.x, car.z);
    return `Είστε ${on ? `στην οδό ${on}` : 'σε δρόμο χωρίς όνομα'}${d < 400 ? `, κοντά ${k[0]}` : ''}. `;
  }
  metres(at) { const { car } = this.g; return Math.hypot(at.x - car.x, at.z - car.z); }
  /** Who or what they are looking for: the customer who waves, or the place where the one in the cab wants to go. */
  goal() {
    const { fares } = this.g, R = fares.ride;
    if (R) return R.out ? null : { x: R.dest.px, z: R.dest.pz, what: 'dest' };
    const p = fares.state === 'free' && (fares.sees || fares.closer());
    return p ? { x: p.x, z: p.z, what: 'customer', p } : null;
  }
  before(at) { const { car } = this.g; return Math.cos(Math.atan2(at.z - car.z, at.x - car.x) - car.h) > -0.1; }
  near(at) { return !!at && (at.what === 'dest' ? this.close : !!this.g.fares.sees); }
  about() {
    const { car, fares } = this.g, at = this.goal(), { next } = this.pilot, turns = next ? junction(next, this.pilot.before(), (e) => this.name(e), this.on) : '';
    const to = !at ? 'Δεν φαίνεται πελάτης. ' : `${at.what === 'dest' ? `Προορισμός: ${fares.ride.dest.el.replace(/^(στ[ηο]ν?|στους|στις|στα) /, '')},` : 'Πελάτης'} ${toward(car, at.x, at.z)}, ${far(this.metres(at))}. `;
    return to + turns;
  }
  /** Where `auto` leads to, on a street. */
  target() {
    const { fares, nav } = this.g, R = fares.ride;
    if (R) return R.dest;
    const p = fares.closer(), on = p && nav.nearest(p.x, p.z, 30, (e) => e.main && e.cls <= 4);
    return on ? { e: on.e, s: on.s, x: on.x, z: on.z } : null;
  }

  // ---- what happens
  hears(what, more) {
    const { voice, pilot } = this;
    if (what === 'junction') this.told = null;
    if (what === 'turned') { const n = this.name(more.e); if (n && n !== this.street) voice.say(`${n}.`); this.street = n; }
    if (what === 'missed' && !this.auto) voice.say(`Δεν άδειασε η λωρίδα για ${NAMES[more.side]}. Συνεχίζουμε ευθεία.`, true);
    if (what === 'round') voice.say('Προσπερνάω ένα σταματημένο.');
    if (what === 'stopped' && more.what === 'stop') voice.say('Σταματήσαμε στην άκρη.');
    if (what === 'stuck') { const free = this.g.free('car'); pilot.legs = [], pilot.next = null; if (free) voice.say(`Κολλήσαμε στην κίνηση και σας έβγαλαν παρακάτω. ${this.place()}`); }
    this.labels();
  }
  /** What the pedals and the wheel do in this picture. */
  drives(dt, movers) {
    const { people, traffic } = this.g, { pilot } = this;
    if (this.g.hud.card || this.g.map.open || this.asks) pilot.halt();
    return pilot.drive(dt, traffic.time, movers, [...people.walkers, ...people.others].filter((w) => w.on));
  }
  update(dt) {
    const on = this.playing() && !this.g.hud.card && !this.g.map.open;
    if (this.box.hidden === on) this.box.hidden = !on;
    if (!on) return;
    if (this.asks === undefined) { this.asks = true, this.labels(); if (this.was) this.begins(this.was === 'own'); else this.b.reader.focus(), this.voice.say('Διαλέξτε ποιος θα μιλάει.'); }
    this.voice.next();
    if (this.asks) return;
    const air = `${this.speaking}${this.g.licence?.extra?.on}`;
    if (air !== this.spoke) (this.spoke = air), this.labels();
    this.junctions(), this.rides(), this.standing(dt), this.beacon(dt);
  }
  junctions() {
    const { pilot, voice, g: { car } } = this, { next } = pilot;
    if (!next || this.told === next.options || !pilot.going) return;
    const d = pilot.before();
    if (d > TELLS) return;
    this.told = next.options;
    if (this.auto && !next.loose) { if (next.taken !== 'ahead') voice.say(`${cap(this.into(next.taken, next.options[next.taken].e))}.`); return void this.labels(); }
    const at = this.g.fares.ride && this.goal(), text = junction(next, d, (e) => this.name(e), this.on) + (at ? ` Προορισμός ${toward(car, at.x, at.z)}.` : '');
    let n = 0;
    for (const k of ['left', 'ahead', 'right']) if (next.options[k]) this.tock(k, 520, n++ * 0.11);
    pilot.thinks = voice.left + text.length / READS + THINKS;
    voice.say(text, false, true), this.labels();
  }
  /** The customers: who waves, who gets in, where they want to go, and what they have paid. */
  rides() {
    const { fares, car } = this.g, { pilot, voice } = this, { state, ride: R } = fares;
    if (state !== this.state) {
      const was = this.state;
      this.state = state;
      if (state === 'boarding') voice.say('Έρχεται ο πελάτης.');
      if (state === 'ride' && was !== 'paying') {
        (this.close = false), (this.late = fares.t + 3.5), (this.pays = fares.money);
      }
      if (state === 'leaving' && this.pays !== undefined) voice.say(`Η κούρσα τελείωσε. Πήρατε ${(fares.money - this.pays).toFixed(2).replace('.', ',')} ευρώ και ${String(fares.stars.at(-1)).replace('.', ',')} αστέρια.`), (this.pays = undefined);
      if (this.auto && state === 'free' && was === 'leaving') pilot.go();
      this.labels();
    }
    if (this.late && fares.t > this.late && R && !this.g.sound.speaking) { // once the customer has said it
      const at = this.goal();
      this.late = 0;
      if (at) voice.say(`Ο πελάτης πάει ${R.dest.el}. ${cap(toward(car, at.x, at.z))}, ${far(this.metres(at))}.${pilot.going || this.auto ? '' : ' Πατήστε «Πάμε».'}`);
      if (this.auto) pilot.go();
    }
    const sees = state === 'free' ? fares.sees : null;
    if (sees && sees !== this.seen) voice.say(`Πελάτης ${toward(car, sees.x, sees.z)}, ${far(this.metres(sees))}.${this.auto ? '' : ' Πατήστε «Στον πελάτη».'}`), this.labels();
    if (sees !== this.seen) (this.seen = sees), this.labels();
    if (R && !R.out && state === 'ride') {
      const d = this.metres({ x: R.dest.px, z: R.dest.pz }), close = d < 90;
      if (close && !this.close && !this.auto) voice.say(`Ο προορισμός είναι ${toward(car, R.dest.px, R.dest.pz)}, ${far(d)}. Πατήστε «Στον προορισμό».`);
      if (close !== this.close) (this.close = close), this.labels();
    }
    if (this.wish) { // they have said so, but it was too far to see where there is room
      const at = this.goal(), same = at && (at.p || 'dest') === this.wish;
      if (same && pilot.pull(at, at.what)) (this.wish = null), this.labels();
      else if (!same || !this.before(at)) (this.wish = null), same && voice.say(`Δεν βρήκα πού να σταματήσω, είναι ${toward(car, at.x, at.z)}, ${far(this.metres(at))}.`), this.labels();
    }
    if (!this.auto || !pilot.going || pilot.spot) return;
    const at = this.goal(), d = at ? this.metres(at) : Infinity;
    if (d < SIGHT && (R || sees)) { // in the street where that is, and not in the one behind the houses
      const on = this.target();
      if (on && pilot.legs.slice(pilot.i).some((l) => l.e === on.e)) pilot.pull(at, at.what);
    }
  }
  /** Why it stands, once and not at every stop of a queue. */
  standing(dt) {
    const { pilot, voice } = this, { why } = pilot;
    if (why !== this.why) {
      if (this.why === 'light' && !why && pilot.going && this.saidWhy) voice.say('Πράσινο.');
      (this.why = why), (this.stands = 0), (this.saidWhy = false);
    }
    if (!why || !pilot.going || this.saidWhy) return;
    this.stands += dt;
    const text = { light: 'Κόκκινο.', choose: `${junction({ options: pilot.next?.options || {} }, 0, (e) => this.name(e)).replace(/\.$/, '')};`, people: 'Περνάει πεζός.', police: 'Μπλόκο της αστυνομίας, περιμένουμε.', dead: 'Εδώ τελειώνει ο δρόμος.', car: 'Περιμένουμε, έχει κίνηση μπροστά.', yield: 'Δίνουμε προτεραιότητα.' }[why];
    if (text && this.stands > ({ light: 0.3, choose: 0.3, people: 0.5, dead: 1 }[why] ?? WAITS)) (this.saidWhy = true), voice.say(text);
  }
  labels() {
    const { b, pilot, g: { fares } } = this, { next } = pilot, set = (e, text) => e.textContent === text || (e.textContent = text);
    for (const [k, e] of Object.entries(b)) { const hide = (e.className === 'asks') !== !!this.asks; if (e.hidden !== hide) (e.hidden = hide), (e.style.display = hide ? 'none' : ''); }
    for (const k of ['left', 'ahead', 'right']) {
      const o = next?.options[k];
      set(b[k], o ? cap(this.into(k, o.e)) : cap(NAMES[k]));
      b[k].setAttribute('aria-disabled', String(!o)), b[k].setAttribute('aria-pressed', String(!!o && next.taken === k && !next.loose));
    }
    const at = this.goal(), near = this.near(at);
    set(b.main, !pilot.going ? 'Πάμε' : pilot.spot || this.wish ? 'Μη σταματάς' : near ? (at.what === 'dest' ? 'Στον προορισμό' : 'Στον πελάτη') : 'Στάση στην άκρη');
    const { talk } = fares, air = this.g.licence?.extra;
    set(b.talk, talk?.state === 'listening' ? 'Τέλος, τα είπα' : 'Μιλήστε στον πελάτη'), set(b.radio, air?.mine || air?.asking ? 'Τέλος στον ασύρματο' : air && !air.on ? 'Ανοίξτε τον ασύρματο' : 'Μιλήστε στον ασύρματο');
    set(b.pace, `Ταχύτητα ως ${PACES[pilot.pace]}`), set(b.auto, this.auto ? 'Δρόμος: μόνο του' : 'Δρόμος: εσείς'), set(b.voice, this.voice.own ? 'Μιλάει το παιχνίδι' : 'Μιλάει ο αναγνώστης');
  }

  // ---- sounds without words
  /** A short tone from one side. */
  tock(side, hz, late = 0) { this.tone(PAN[side], hz, 0.07, 0.16, late); }
  tone(pan, hz, secs, loud, late = 0) {
    const { ctx } = this.g.sound;
    if (ctx?.state !== 'running') return;
    const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(), t = ctx.currentTime + late;
    (o.frequency.value = hz), (p.pan.value = pan), (o.type = 'triangle');
    g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(loud, t + 0.008), g.gain.exponentialRampToValueAtTime(0.001, t + secs);
    o.connect(g).connect(p).connect(ctx.destination), o.start(t), o.stop(t + secs + 0.02);
  }
  /** Whoever waves, and the destination once it is near, can be heard: from their side, quicker the nearer they are, and lower from behind. */
  beacon(dt) {
    const { car, fares } = this.g, at = (fares.ride ? this.close : fares.sees) && this.goal(), d = at ? this.metres(at) : Infinity;
    if ((this.ping -= dt) > 0 || d > 130 || !['free', 'ride', 'follower'].includes(fares.state)) return;
    const a = Math.atan2(at.z - car.z, at.x - car.x) - car.h;
    this.ping = 0.35 + d / 70;
    this.tone(Math.sin(a), Math.cos(a) > 0 ? 1180 : 620, 0.12, 0.09);
  }
}
