// The garages of the city: a few real workshops, far fewer than petrol stations, and behind the door of each is the same one (ui/garage.js). One drives there and stops in front, as for petrol, and there is no other way in.
// The places: tools/garages.mjs. What stands there: world/mechanic.js.
import { means } from './answers.js';
import { beside, nearest, plan } from './stations.js';

// Until 29 Dec 2026 one had to stand still on the painted place and answer within eleven seconds. «Πώς μπαίνω μέσα;» was asked all day, and a player filmed how it goes wrong: so anywhere near is enough now, and the question stays.
const ALONG = 17, ACROSS = 16; // metres from the door, along the street and from the kerb over it: on either side of most streets
const OFF = 7; // and so much further it is over: they have driven off
const SLOW = 3, SURE = 0.5; // m/s, and for how many seconds: whoever drives past, or rolls up to a light, is not asked
const HAIL = 14, LETS = 2.5; // metres to somebody who looks for a cab: they get in first, if that is what the driver has stopped for, which takes no more than so many seconds
const PULLED = 3, LONG = 4; // at a light or in a queue nobody is asked who is not on the orange place, or so near the kerb, in metres, for so many seconds: some garages are just before a light
const FLEES = 6; // m/s at which one drives away from the question
const AGAIN = 4; // metres: whoever has been asked or inside, rolls on so far and stops on the yellow place once more, wants in again. «Δεν μπορώ να ξαναμπώ να αλλάξω τα νύχια», 1 January 2027: one had to drive off first
const DOOR = 3.4, SIDE = 4, INTO = 0.3; // the cab is in the door: its middle so near the wall, so far from the middle of it at most, nose or tail first, for so many seconds
const HEARD = 11; // seconds for which it can be answered aloud. After that the microphone has nothing to do with it
const WAITS = 4, SOON = 1.2; // seconds that one stands there with a passenger before it says why nobody asks: on the street, where most stop for a moment, and on the pavement
const NEAR = 45, FAST = 14, TIMES = 3; // metres and m/s of a cab that is told that it can go in there, and how often a driver is told who has never been inside
const BUSY = /boarding|paying|leaving/;
export const STOP = 'Για το γκαράζ σταματήστε εδώ μπροστά';
export const UNCLEAR = 'Να μπείτε στο γκαράζ; Πείτε «ναι» ή «όχι»';
export const LATER = 'Στο γκαράζ μπαίνετε χωρίς πελάτη', WAY = 'Σταματήστε μπροστά σε γκαράζ, χωρίς πελάτη. Στον χάρτη είναι τα πορτοκαλί κλειδιά.';

/** What is said there. kind: what the question is called in the log, and in tips.js. gate: whether one can also drive into the door. */
const WORDS = { kind: 'garage', stop: STOP, unclear: UNCLEAR, later: LATER, yes: 'Μπαίνω στο γκαράζ', gate: true };

export class Garages {
  /** g: the game. list: the rows of garages-map.js. enter(): opens the page. words: see WORDS; the nail salons have others (salons.js). */
  constructor(g, list, enter, words = WORDS) {
    Object.assign(this, { g, enter, words, all: list.map(plan) });
    this.slow = this.stands = this.into = 0; // for how long they have been slow near one, have stood there, and have been in its door
    this.shown = null; // the garage of which they have been told that one can go in
    this.near = null; // the one that they are at, until they have driven off
    this.asked = null; // the question, while it is on the screen
    this.told = this.said = false; // whether they have had it there, or LATER
  }
  /** The one that they are at: { s, u, v } as in stations.js, or nothing. more: metres further than it takes to get there. */
  at(more = 0) {
    const { car } = this.g, { s } = nearest(this.all, car.x, car.z) || {};
    if (!s) return null;
    const [u, v] = s.of(car.x, car.z);
    return Math.abs(u) < ALONG + more && v < s.back && v > -s.kerb - ACROSS - more ? { s, u, v } : null;
  }
  /** Whoever comes by one and has never been inside is told that it is one. */
  shows(playing) {
    const { car, fares, hud, tips } = this.g, { s, metres } = nearest(this.all, car.x, car.z) || {};
    if (!s || metres > NEAR * 2) this.shown = null;
    if (!playing || !tips || !s || metres > NEAR || s === this.shown || Math.abs(car.v) > FAST || fares.ride || hud.full || hud.busy || BUSY.test(fares.state)) return;
    this.shown = s;
    const { kind, stop } = this.words;
    if ((tips.seen[kind] || 0) >= TIMES) return;
    (tips.seen[kind] = (tips.seen[kind] || 0) + 1), tips.save();
    hud.toast(stop, 5);
  }
  /** From here they have to move before they are asked again. */
  marks() { const { x, z } = this.g.car; this.from = { x, z }; }
  goes() {
    const { tips } = this.g;
    this.drop(), (this.told = true), this.marks();
    if (tips) (tips.seen[this.words.kind] = TIMES), tips.save(); // they are inside, so they know
    this.enter();
  }
  update(dt, playing) {
    this.shows(playing);
    const { car, fares, hud } = this.g, v = Math.abs(car.v), { near } = this, here = this.at(near ? OFF : 0);
    if (here?.s !== near) (this.near = here?.s ?? null), (this.told = this.said = false), (this.slow = this.stands = this.into = 0), this.drop();
    if (!here) return;
    const walk = here.v > -here.s.kerb, crosses = Math.abs(Math.sin(car.h - here.s.a)) > 0.5, door = this.words.gate && crosses && here.v > here.s.back - DOOR && Math.abs(here.u) < SIDE;
    this.slow = v < SLOW ? this.slow + dt : 0;
    this.stands = v < SLOW / 6 ? this.stands + dt : 0;
    const was = this.into;
    this.into = door ? (v < SLOW / 2 || was >= INTO ? was + dt : was) : 0;
    if (this.asked && (!playing || BUSY.test(fares.state) || fares.ride || v > FLEES)) this.drop(), (this.told = false); // when that is over it is asked again
    if (!playing || BUSY.test(fares.state)) return;
    if (fares.ride) {
      if (this.said || hud.full || this.stands < (walk ? SOON : WAITS) || (!walk && fares.stuck())) return;
      return (this.said = true), hud.toast(this.words.later, 4);
    }
    if (was < INTO && this.into >= INTO && (!hud.full || this.asked)) return this.goes(); // into the door: what else can they want
    if (this.asked) return this.hears(dt);
    if (fares.hail?.some((p) => Math.hypot(p.x - car.x, p.z - car.z) < HAIL) && this.stands < LETS) return; // they have slowed down for a passenger
    if (this.told && this.stands >= SURE && beside(here.s, car.x, car.z) && Math.hypot(car.x - this.from.x, car.z - this.from.z) > AGAIN) this.told = false;
    if (this.told || this.slow < SURE || hud.full || fares.answers.now || (!beside(here.s, car.x, car.z) && this.stands < (here.v > -here.s.kerb - PULLED ? LONG : Infinity) && fares.stuck())) return;
    (this.told = true), (this.heard = HEARD), this.marks();
    this.asked = fares.answers.ask({ to: this.words.kind, says: [this.words.yes, 'Όχι τώρα'], own: true, big: true, window: true, secs: Infinity, hears: means(), again: () => this.again(), give: (i) => ((this.asked = null), i || this.goes()) });
  }
  /** The question stays while they are there, but is not listened to for all that time. */
  hears(dt) {
    if (!this.asked.window || this.g.fares.talk?.busy || (this.heard -= dt) > 0) return; // nobody is cut off in the middle of a word
    (this.asked.window = false), this.g.fares.answers.show();
  }
  /** They have said something else than yes or no. Until 31 Dec 2026 nobody had thought of that here: the game broke at it, and the driver heard nothing. */
  again() {
    this.heard = HEARD;
    this.g.hud.toast(this.words.unclear, 5);
  }
  drop() {
    if (this.asked) this.g.fares.answers.drop(this.asked), (this.asked = null);
  }
}
