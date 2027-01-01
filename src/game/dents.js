// What a hard crash leaves on the cab, until a panel beater in one of the garages has put it right (ui/bench.js). It changes how the cab looks and what passengers leave as a tip, and never how it drives: nobody is ever stuck with one that they cannot pay for.
// Another player never costs anybody a dent (Christos, 31 Dec 2026: or trolls would live from it). So nothing counts that has to do with one: neither the crash itself, whosever fault it was, nor where that throws the cab, nor a wall that somebody ends in because a colleague has just cut across.

export const SIDES = ['front', 'back', 'left', 'right'];
export const CALLED = { front: 'Μπροστά', back: 'Πίσω', left: 'Αριστερά', right: 'Δεξιά' };
export const WHAT = ['Εντάξει', 'Γρατζουνιά', 'Βαθούλωμα'];
/** m/s at which the cab itself has run into something, straight on: 36 and 58 km/h. Of 12,115 crashes in 280 hours of 31 Dec 2026 one in six reached the first and one in eighteen the second: a dent for every half an hour of driving, a scratch a little more often. */
export const SCRATCH = 10, DENT = 16;
/** Euros of the game for a side that is scratched, or dented: 16 for a wreck. A driver keeps about 34 of them from an hour. */
export const COSTS = [0, 1, 4];
export const EACH = 0.1, MOST = 0.3; // of the tip, for every side with a dent, and for all together. A scratch costs nothing
export const FREE = 3; // rides that somebody new has before anything stays on the cab
const NEAR = 10, AFTER = 3; // metres to another player, and seconds after they were that near or have hit us, in which nothing counts
const SAME = 4; // seconds: a wall and the lamp post behind it are one crash
const TIMES = 3, LATER = 4; // how often a driver is told where it is put right, and seconds after the crash: what the passenger and the tip have to say comes first

/** Four sides as one number, for the card and for the city: 0 is a cab without a mark. */
export const packed = (all) => (all ? all.reduceRight((n, l) => n * 3 + l, 0) : 0);
// LAST in cars.js is all four of them dented
/** And back. */
export const unpacked = (n) => SIDES.map((_, i) => Math.floor(n / 3 ** i) % 3);
export const valid = (all) => Array.isArray(all) && all.length === SIDES.length && all.every((l) => l === 0 || l === 1 || l === 2);
/** What it costs to put right one side, or 'all' of them. */
export const cost = (all, side = 'all') => (side === 'all' ? all.reduce((n, l) => n + COSTS[l], 0) : COSTS[all[SIDES.indexOf(side)]]);
/** What part of the tip a passenger keeps for having been fetched in this. */
export const keeps = (all) => Math.min(MOST, EACH * all.filter((l) => l > 1).length);
/** Which side of a cab that points to h has run into something in this direction. */
export function sideOf([x, z], h) {
  const a = Math.atan2(z, x) - h, ahead = Math.cos(a);
  return ahead > 0.64 ? 'front' : ahead < -0.64 ? 'back' : Math.sin(a) > 0 ? 'right' : 'left'; // 50 degrees: the corners belong to the front and to the back
}

export class Dents {
  /** g: the game. cab(): the id of the one they are in. own: game/garage.js, which keeps what is on it. */
  constructor(g, cab, own) {
    Object.assign(this, { g, cab, own, safe: 0, wait: 0, tells: 0 });
  }
  get all() { return this.own.dents(this.cab()); }
  /** As the city is told, and what passengers who get in now will keep of the tip. */
  get told() { return packed(this.all); }
  get keeps() { return keeps(this.all); }
  /** hits: what the cab has just run into, see cab/drive.js. solid: the other players around it. */
  update(dt, hits, solid) {
    const { car } = this.g;
    (this.safe -= dt), (this.wait -= dt);
    this.g.cabin?.crumple(this.all[0] > 1);
    if (this.tells > 0 && (this.tells -= dt) <= 0) this.tell();
    if (hits.some((h) => h.by || !h.own) || solid.some((c) => Math.hypot(c.x - car.x, c.z - car.z) < NEAR)) this.safe = AFTER;
    if (!hits.length || this.safe > 0 || this.wait > 0 || this.g.fares.done < FREE) return;
    const h = hits.reduce((a, b) => (b.own > a.own ? b : a));
    if (h.own >= SCRATCH && h.way) (this.wait = SAME), this.mark(sideOf(h.way, car.h), h.own >= DENT ? 2 : 1);
  }
  mark(side, level) {
    if (!this.own.dent(this.cab(), side, level)) return; // there is one like it already
    this.g.record.note('dent', { side, level });
    const { tips } = this.g;
    if (level > 1 && !((tips?.seen.dents || 0) >= TIMES)) this.tells = LATER;
  }
  tell() {
    const { hud, tips, fares } = this.g;
    if (hud.busy || hud.full || fares.talk?.busy) return void (this.tells = 1);
    if (tips) (tips.seen.dents = (tips.seen.dents || 0) + 1), tips.save();
    hud.toast('Το ταξί βαθούλωσε και οι πελάτες δίνουν λιγότερο τιπ. Το ισιώνει ο φανοποιός, στα γκαράζ.', 7);
  }
}
