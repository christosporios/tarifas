// A GPS for whoever has bought one from a passenger (dealer.js). With a passenger in the cab it leads to where they want to go, and with an empty one to where the driver has put a pin
// on the paper map. It goes by the same streets as the passengers' own directions (way.js), and by the same signs. The device is
// cab/gps.js, fetched by own.js for those who have one. Whoever has none and asks the way gets only the next turn of it, on a sign, for one ride: see Lead.
import { called } from './way.js';
import { right } from '../side.js';

const EVERY = 0.4, SLOW = 1.2, SURE = 4; // seconds from one look at the street to the next, and from one way to the next for a cab that has to turn back; after how many looks somebody has really gone another way
const SKY = 6, WARM = 3, CALC = 1.2; // seconds until it has found its satellites, until it finds them again, and for a way
const THERE = 24, NEAR = 60; // metres to the pin where one has arrived, and to the end of a ride where it says so
const REACH = 160, MOST = 500; // metres from where somebody taps to the street that is meant, and on a map of the whole city
const BACK = { kind: 'back', side: -1 };
const PACE = 6.5; // metres a second, lights included

const cap = (t) => t[0].toUpperCase() + t.slice(1);

export class Gps {
  /** bans: the turns that a sign forbids, src/cities/<id>/bans.js, if they are there yet. The passengers go by the same ones: two ways for one ride would only be a quarrel. */
  constructor(game, bans) {
    Object.assign(this, { g: game, ways: game.fares.ways, goal: null, plan: null, to: null, next: 0, travel: 0, strays: 0, routes: 0, lost: 0, asked: null, again: false, there: 0 });
    this.busy = SKY; // seconds
    this.sky = this.on = true;
    if (bans) this.ways.heed(bans);
  }
  /** Where it leads to, or null. */
  get dest() {
    return this.g.fares.ride?.dest ?? this.goal;
  }
  /** Whether the driver may choose. */
  get free() {
    return !this.g.fares.ride;
  }
  /** What it shows: 'sky', 'calc', 'way', 'there' or 'idle'. */
  get shows() {
    if (this.busy > 0) return this.sky ? 'sky' : 'calc';
    return this.there > 0 ? 'there' : this.plan ? 'way' : this.dest ? 'calc' : 'idle'; // its streets may still be on their way
  }
  /** The next turn, and how far it is by now. Null: straight on to the end. Without `at`: back, wherever one can. */
  get turn() {
    const t = this.plan?.turns[0];
    if (this.plan?.back) return BACK;
    return t ? { ...t, at: Math.max(0, t.at - this.since) } : null;
  }
  /** Metres and seconds to the end. */
  get left() {
    return Math.max(0, (this.plan?.dist ?? 0) - this.since);
  }
  get time() {
    return this.left / PACE + 20;
  }
  /** Metres since it last looked where it is. */
  get since() {
    return Math.abs(this.g.car.travel - this.travel);
  }
  update(dt) {
    const { fares } = this.g;
    if (fares.ride && this.goal) this.clear(); // whoever gets in decides
    if (this.busy > 0 && (this.busy -= dt) <= 0) (this.sky = this.again = false), (this.next = 0);
    if (this.there > 0) this.there -= dt;
    const { dest } = this;
    if (dest !== this.to) {
      Object.assign(this, { to: dest, plan: null, strays: 0, lost: 0 }), this.routes++;
      if (dest) (this.there = 0), this.sky || (this.busy = CALC);
    }
    if ((this.next -= dt) < 0) (this.next = this.plan?.back ? SLOW : EVERY), this.look();
  }
  /** Switched off: it forgets where it was going. */
  sleep() {
    this.clear();
    Object.assign(this, { on: false, to: null, plan: null, there: 0, again: false });
  }
  wake() {
    Object.assign(this, { on: true, sky: true, busy: WARM, next: 0 });
  }
  look() {
    const { dest, plan: old, g: { car, fares } } = this;
    if (!dest || this.sky) return;
    // in the middle of a junction the cab may seem to be in the street that crosses, for a moment
    const from = old && !old.back && this.ways.here(car);
    if (from && !this.ways.keeps(old, from, car, dest) && ++this.lost < SURE) return;
    this.lost = 0;
    const w = this.ways.plan(car, dest, old);
    if (!w) return;
    this.plan = w;
    if (!w.kept) this.routes++;
    this.travel = car.travel;
    if (old && !w.kept && !old.back && this.busy <= 0) this.strays++, (this.again = true), (this.busy = CALC);
    if (fares.ride) this.there = !w.turns.length && !w.back && w.dist < NEAR ? 1 : 0;
    else if (Math.hypot(dest.x - car.x, dest.z - car.z) < THERE) this.clear(), (this.there = 8);
  }
  /** The driver taps a place on the map: a promise of whether there is a street to go to. */
  async set(x, z, reach = 0) {
    const { nav, pieces, fares, car, record } = this.g, mine = (this.asked = {}), at = () => nav.nearest(x, z, Math.min(Math.max(reach, REACH), MOST), (e) => e.main && e.cls < 6 && !nav.shut.has(e));
    await pieces?.hold('gps', pieces.along({ x, z })).catch(() => {}); // the streets there have to come first
    if (mine !== this.asked) return true;
    const hit = !fares.ride && at();
    if (!hit) return this.clear(), false;
    const name = nav.names[hit.e.name], goal = { x: hit.x, z: hit.z, px: x, pz: z, e: hit.e, s: hit.s, en: '', street: name?.[0] ? called(name)[0] : '' };
    void pieces?.hold('gps', pieces.along(goal, this.ways.plan(car, goal)?.legs)).catch(() => {});
    this.goal = goal;
    record.note('gps', { pin: Math.round(Math.hypot(hit.x - car.x, hit.z - car.z)) });
    return true;
  }
  /** The street to turn into, or what to do where it has no name. */
  name(turn) {
    const { on } = this.plan, name = turn ? turn.street || turn.stay : on && called(on);
    return name?.[0] || cap(turn ? this.ways.act({ ...turn, street: null, stay: null })[0] : 'ευθεία');
  }
  /** The turn that comes at once after the next one, if there is one. */
  get second() {
    const [t, u] = this.plan?.turns ?? [];
    return t && u?.gap < 90 && !this.plan.back ? u : null;
  }
  /** What the street is called that the cab is in. */
  here() {
    const { nav, car } = this.g, e = this.ways.here(car)?.e, name = e && nav.names[e.name];
    return name?.[0] ? called(name)[0] : '';
  }
  clear() {
    this.goal = this.asked = null;
    this.g.pieces?.hold('gps', null);
  }
  /** The way from the cab on, as [x, z, ...], no further than so many metres. */
  line(far = Infinity) {
    const { plan } = this, out = [];
    if (!plan) return out;
    const { legs, from, dest } = plan, end = legs.length - 1;
    let gone = 0;
    for (const [k, { e, dir }] of legs.entries()) {
      const a = k ? (dir > 0 ? 0 : e.len) : from.s, b = k === end ? dest.s : dir > 0 ? e.len : 0, to = this.g.nav.at(e, a);
      out.push(to[0], to[1]);
      const mid = e.pts.map((p, i) => [p, e.cum[i]]).filter(([, s]) => (s - a) * dir > 0.01 && (b - s) * dir > 0.01);
      for (const [p] of dir > 0 ? mid : mid.reverse()) out.push(p[0], p[1]);
      gone += Math.abs(b - a);
      if (k === end) { const p = this.g.nav.at(e, b); out.push(p[0], p[1]); }
      if (gone > far) break;
    }
    return out;
  }
}

/** The way for one ride, for whoever has pressed «Πού στρίβω;»: the same as a GPS, without the device, its satellites and its voice. Until 29 Dec 2026 there was an arrow that pointed at the destination through the houses, and it confused people. */
export class Lead extends Gps {
  constructor(game) {
    super(game);
    (this.sky = false), (this.busy = 0);
  }
  /** The turns that a sign forbids have arrived, and the way may lead through one of them. */
  heed(bans) {
    this.ways.heed(bans);
    if (this.plan) (this.plan = null), (this.next = 0);
  }
  /** What is on the sign: { turn: null for straight on, then, metres, says }. */
  get sign() {
    const { shows, plan } = this;
    if (shows === 'calc') return { wait: true, says: this.again ? 'Νέα διαδρομή…' : 'Βρίσκω τον δρόμο…' };
    if (shows === 'there') return { turn: null, metres: this.left, says: right(plan.side) ? 'Στα δεξιά σας' : 'Στα αριστερά σας' };
    if (shows !== 'way') return null;
    const { turn } = this;
    return { turn, then: this.second, metres: turn ? turn.at : this.left, says: this.name(turn) };
  }
}
