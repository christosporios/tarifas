// Whoever works at a petrol station and comes to a cab that has stopped at the pumps, whoever comes with a can to one that has none left, and the red digits on the posts with the prices.
// What it costs and how long it lasts: game/petrol.js. The stations themselves: world/station.js.
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { bought } from '../game/bought.js';
import { HIS } from '../game/cast.js';
import { fill, full, LEAST, REFUSED, rescue, RIDER, SAY, worded } from '../game/petrol.js';
import { beside, BRAND } from '../game/stations.js';
import { euro } from '../ui/bits.js';
import { DIGIT, ROWS, STROKES, TOTEM } from '../world/totem.js';
import { Kit } from './kit.js';
import { Seller } from './seller.js';
import { brisk } from './souvlaki.js';

const PACE = 2.3, RUNS = 3.2, SOON = 4, AGAIN = 90; // m/s, how fast he comes and how fast at most, for he wants to be there within so many seconds; seconds until somebody who still stands there and has not answered is asked again
const ROLLS = 0.35, OFF = 4, SLIP = 1.5, STANDS = 0.4, LOOKS = 0.5; // m/s from which a cab moves, and from which it is not pulling up to the next pump any more but leaving; metres by which it may move while he asks; seconds that it has to stand until he sets out again, and until he looks for a way once more
const BUSY = 30, GONE = 120; // seconds that he waits until the driver has time, and until he goes back in when the game has been left alone, in the menu for instance
const DOOR = [0.75, 0.5, 0.33], INSIDE = 0.45; // metres before the wall of the shop to where he turns, the first where there is room, and behind it to where he begins
const PATIENCE = 30; // seconds that he waits for an answer
const LEFT = [[1.1, -1.45], [1.9, -1.5], [0.3, -1.5], [1.1, -1.35]], RIGHT = [[1.9, 1.55], [2.5, 1.65], [0.9, 1.55], [1.9, 1.35]]; // where he stands to be seen from the wheel: metres ahead of the middle of the cab and to its right
const ALONE = 5, LATE = 14; // seconds: after that he does without somebody for whom there is no way to the cab, at the pumps and on the road
const STOPS = 2, PLENTY = 0.9, WAITS = 6; // seconds that a cab stands by the pumps on the pavement before he comes; from this much in the tank on it was hardly for him that it stopped, so only after more of them
const SIGN = 20, BY = 22, LOST = 5, WANTS = 0.75, TIMES = 3; // metres to a sign of somebody else's station, and from our pumps, at which a driver may think that this is the place; seconds that they stand there until they are told; from so much in the tank on they want none; and how often each of the two is said
const LIT = 130, SEEN = 150; // metres from the cab within which a post has its digits

/** A can of petrol, carried in both hands: red plastic with a cross pressed into it, a handle and a black cap. Its middle is the origin. */
export function can() {
  const k = new Kit(), red = [0x7d120c, { rough: 0.5 }], dark = [0x5f0d08, { rough: 0.6 }];
  k.at(0, 0, 0, 0, Math.PI / 2).slab(0.27, 0.13, 0.29, 0, -0.065, 0, 0.035, ...red), (k.m = null);
  for (const e of [-1, 1]) for (const d of [-1, 1]) k.tube([e * 0.066, -0.085 * d, -0.095], [e * 0.066, 0.085 * d, 0.095], 0.008, 0.008, ...dark, 5);
  k.box(0.04, 0.05, 0.03, 0, 0.12, -0.1, ...red).box(0.04, 0.05, 0.03, 0, 0.12, 0.02, ...red).box(0.04, 0.026, 0.15, 0, 0.165, -0.04, ...red);
  return k.tube([0, 0.13, 0.095], [0, 0.175, 0.105], 0.027, 0.027, 0x15171a, { rough: 0.5 }, 9).done();
}
/** The digits from 0 to 9, each in one piece, upright and looking towards +x; and the point. */
export function digits() {
  const { w, h, thick: t } = DIGIT, red = [0xff2a12, { rough: 0.6, glow: 11.6 }], at = [[0, h / 2, 1], [0, 0, 1], [0, -h / 2, 1], [1, h / 4, 0], [-1, h / 4, 0], [1, -h / 4, 0], [-1, -h / 4, 0]];
  const one = (s) => { const k = new Kit(); at.forEach(([side, y, lies], i) => +s[i] && k.sheet(lies ? w - t * 0.6 : t, lies ? t : h / 2 - t * 0.6, 0, y - (lies ? t : h / 2 - t * 0.6) / 2, (side * w) / 2, ...red)); return k.done(); };
  return { ...Object.fromEntries(STROKES.map((s, d) => [`led${d}`, one(s)])), ledDot: new Kit().sheet(t * 1.1, t * 1.1, 0, -t * 0.55, 0, ...red).done() };
}
export const petrolModels = () => ({ can: can(), ...digits() });

/** Shown on the posts near the cab, on both sides of each, and changed when the price does. */
class Posts {
  constructor(street) {
    this.st = street;
    this.on = new Map(); // station: { shown, its digits }
    this.wait = 0;
  }
  update(dt) {
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.5;
    const { petrol, car, city } = this.st.g, now = [petrol.price(), petrol.price(true)].map((v) => v.toFixed(3)), shown = now.join();
    for (const s of petrol.all) {
      if (s.there) continue; // it has a board of its own
      const far = Math.hypot(s.x - car.x, s.z - car.z), has = this.on.get(s);
      if (far > SEEN && !has) continue;
      const y = city.H(...s.at(...s.post)); // the heights of the south may come after the cab
      if (has && (far > SEEN || has.shown !== shown || has.y !== y)) has.its.forEach((it) => this.st.things.drop(it)), this.on.delete(s);
      if (far < LIT && !this.on.has(s)) this.on.set(s, { shown, y, its: this.put(s, now, y) });
    }
  }
  put(s, prices, ground) {
    const { things } = this.st, [x, z] = s.at(...s.post), y = ground + 0.14 + TOTEM.y, its = [], { step, from, point, h } = DIGIT;
    for (const e of [-1, 1]) {
      const a = s.a + (e < 0 ? Math.PI : 0), out = TOTEM.thick + 0.03, c = Math.cos(a), n = Math.sin(a);
      // seen from before it, left is where -across is: whoever looks at it looks against `a`
      const put = (name, across, up) => its.push(things.put(name, x + c * out + n * across, y + up, z + n * out - c * across, a, { far: SEEN }));
      prices.forEach((p, row) => {
        [...p.replace('.', '')].forEach((d, k) => put(`led${d}`, from + k * step + (k ? point : 0), ROWS[row]));
        put('ledDot', from + (step + point) / 2, ROWS[row] - h / 2);
      });
    }
    return its;
  }
}

/** What the one at the pumps and the one with the can have in common. */
class Hand extends Seller {
  constructor(street, name) {
    super(street, { pace: PACE, says: SAY, who: name });
    this.voice = HIS[0];
  }
  /** Who it is: in the overalls of the station, everywhere another one. */
  make(col) {
    const { fares, sound } = this.g, l = look();
    l.top.set(col), l.legs.set(col), (l.size = 0.98 + 0.04 * Math.random());
    (l.kind[0] = 1.02 + 0.07 * Math.random()), (l.kind[1] = l.kind[2] = l.kind[3] = 0);
    this.voice = HIS.find((v) => v !== fares.ride?.p.voice) || HIS[0];
    sound.preload(this.lines, this.voice);
    return { h: 0, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, on: false };
  }
  /** What a passenger thinks of it, once in a ride. */
  rider(what, mood) {
    const { fares } = this.g, R = fares.ride;
    if (!R || R.host || R[`petrol_${what}`]) return;
    (R[`petrol_${what}`] = true), (R.mood -= mood);
    const [el, en] = RIDER[what][Math.floor(Math.random() * RIDER[what].length)];
    fares.tell([[el, en]]);
  }
  met() {}
  refused() {}
  sold() {}
  dress() {}
}

export class Attendant extends Hand {
  constructor(street) {
    super(street, 'Βενζινάς');
    this.pump = this.served = null; // the station where the cab stands, and the one where it has been served
    this.stands = 0;
    this.told = { sign: 0, near: 0 }, this.hinted = false;
  }
  get lines() { return ['ask', 'full', 'broke'].flatMap((k) => SAY[k]); }
  update(dt, playing) {
    const { car, petrol } = this.g;
    if (this.served && ((this.since += dt), !beside(this.served, car.x, car.z) || (this.since > AGAIN && (this.unheard || petrol.dry)))) this.served = null;
    this.stands = this.still > 0.7 ? this.stands + dt : 0;
    if (!this.stands) this.hinted = false;
    else if (this.stands > LOST && !this.hinted) this.hint();
    super.update(dt, playing);
  }
  /** They stand where nobody will come, and cannot know why: before the sign of a real station, which sells nothing here, or beside ours but not at its pumps. On 29 Dec 2026 drivers went from one such sign to the next. */
  hint() {
    if (this.g.petrol.idle) return;
    const { car, petrol, hud, fares } = this.g, { s, metres } = petrol.next;
    if (bought.fuel > WANTS || petrol.dry || beside(s, car.x, car.z) || fares.state === 'boarding' || fares.state === 'paying' || hud.busy || fares.hush > 0.6 || fares.talk.busy || fares.stuck()) return;
    const what = metres < BY ? 'near' : metres > 45 && this.doors('fuels', SIGN).length ? 'sign' : null;
    this.hinted = true;
    if (!what || ++this.told[what] > TIMES) return;
    hud.toast(what === 'near' ? 'Για βενζίνη σταματήστε δίπλα στις αντλίες και έρχεται ο βενζινάς.' : `Εδώ δεν έχει βενζίνη. Βενζίνη βάζουν μόνο τα «${BRAND.name}». Το πιο κοντινό: ${petrol.where}.`, 8);
  }
  /** Is the cab at pumps where nobody has come to it yet? Then no one else does either. With a full tank it stands on that pavement for another reason. */
  get due() {
    const { car, petrol } = this.g, { s } = petrol.next;
    return beside(s, car.x, car.z) && this.served !== s && !(s.front && this.plenty);
  }
  get plenty() { return bought.fuel > PLENTY && !this.g.petrol.dry; }
  /** The cab has come to him, so he comes out whatever the driver is doing: smoking, drinking a coffee, looking at the map. Somebody waited here for ten seconds with a cigarette and drove off without petrol (27 Dec 2026). */
  may() {
    const { car, fares, petrol } = this.g;
    this.wait = 0.3;
    const { s } = petrol.next;
    if (!beside(s, car.x, car.z) || this.served === s || this.held || /boarding|paying|leaving/.test(fares.state)) return false;
    if (s.front && this.stands < (this.plenty ? WAITS : STOPS)) return false;
    this.pump = s;
    return true;
  }
  /** Out of the shop, round the pumps and to a window. If there is no way, he calls out from there: nobody drives off without petrol because of a badly parked van. */
  come() {
    this.halt = this.put = false;
    const s = this.pump, [u0, u1, v0] = s.shop, d = (u0 + u1) / 2, from = s.at(d, v0 + INSIDE), outs = DOOR.map((o) => s.at(d, v0 - o)), out = outs.find((p) => this.free(...p) && !this.under(...p)), found = out && this.route(s, out);
    if (!found && this.stands < ALONE) return void (this.wait = 0.5);
    if (found) {
      const [x, z] = from, him = Object.assign(this.make(BRAND.paint), { x, z, h: s.a - Math.PI / 2, way: [out, ...found], home: [...found.slice(0, -1).reverse(), out, from] });
      (this.door = out), (this.pace = brisk(him, PACE, RUNS, SOON));
      this.who.push(him), this.g.people.actors.push(him);
      this.st.sounds.once(x, z, 0.16, (A, t, o) => { for (const [k, f] of [[0, 1318], [0.32, 1046]]) this.st.sounds.note(A, t + k, o, f, 0.9, 0.5), this.st.sounds.note(A, t + k, o, f * 2.76, 0.3, 0.12); }, 14); // the bell over the door of the shop: somebody is coming
    } else this.make(BRAND.paint);
    this.go('come');
  }
  /** The shortest way round the island and the cab: [places], the last of them at a window. */
  route(s, out) {
    const windows = [LEFT, RIGHT].flatMap((side) => side.map((p, i) => Object.assign(this.at(...p), { worse: i * 1.5 }))); // metres that he walks further for one where the driver sees all of him
    const round = (s.front ? [-2.7, 0, 2.7] : [-5.7, 5.7]).flatMap((u) => (s.front ? [-0.5, 0, s.back / 2] : [-1.5, 0, 1.5]).map((v) => s.at(u, v))), about = [[3.2, -1.7], [3.2, 1.7], [-3.2, -1.7], [-3.2, 1.7]].map((p) => this.at(...p));
    const all = [out, ...round, ...about, ...windows].filter((p, i) => !i || (this.free(...p) && !this.under(...p))), far = all.map((_, i) => (i ? Infinity : 0)), by = [], left = new Set(all.keys());
    const open = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.4); for (let k = 1; k <= n; k++) if (this.under(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n)) return false; return this.along(p, q); };
    while (left.size) {
      const i = [...left].reduce((a, b) => (far[b] < far[a] ? b : a));
      if (far[i] === Infinity) break;
      left.delete(i);
      for (const k of left) { const d = far[i] + Math.hypot(all[k][0] - all[i][0], all[k][1] - all[i][1]); if (d < far[k] && open(all[i], all[k])) (far[k] = d), (by[k] = i); }
    }
    const cost = (k) => far[k] + (all[k].worse ?? Infinity), way = [];
    let k = [...all.keys()].reduce((a, b) => (cost(b) < cost(a) ? b : a));
    if (cost(k) === Infinity) return null;
    for (; k; k = by[k]) way.unshift(all[k]);
    return way;
  }
  play(dt, v, playing) {
    const { car, fares, hud, map, petrol } = this.g, S = this.step, here = beside(this.pump, car.x, car.z);
    this.t += dt;
    if (S === 'go') return;
    if (!playing) return void (this.t > GONE && this.leave()); // the menu is open: he goes on to the window and waits there
    if (S === 'come' || S === 'ask') {
      if (!here || v > OFF) return this.note(this.put ? { left: true } : { missed: 'drove', secs: Math.round(this.t) }), this.leave();
      if (S === 'ask' ? Math.hypot(car.x - this.stood.x, car.z - this.stood.z) > SLIP : v > ROLLS) return this.waits();
    } else if (!here || v > 0.9) return this.leave();
    if (S === 'come' && this.halt) return this.goesOn(dt);
    if (S === 'come' && this.still > STANDS && (!this.who[0]?.way.length || this.t > 16)) {
      const talks = fares.hush > 0.6 || fares.asking || fares.talk.busy;
      if (!talks && !hud.full && !map.open) return this.serve(); // not into the words of the passenger, nor behind the map
      if (this.t > BUSY) this.note({ missed: talks ? 'talk' : 'reads' }), this.leave();
    } else if (S === 'ask') fares.hush = Math.max(fares.hush, 0.6);
    else if (S === 'fill' && petrol.shown >= bought.fuel - 0.004) this.say(this.last), this.rider('stop', 0), this.go('bye');
    else if (S === 'bye' && this.t > 3) this.leave();
  }
  /** The cab rolls on, closer to the pumps or up to the next one. He stops where he is and does not go back in: whoever had stood there for some seconds and then moved by two or three metres had to wait for him
   *  from the start, and one who did that three times drove off without petrol (28 Dec 2026). */
  waits() {
    const [him] = this.who;
    if (this.step === 'ask') this.g.fares.answers.drop(this.asked), this.go('come');
    if (!him) return (this.served = null), this.clear(), void (this.wait = STANDS);
    if (!this.halt) this.stops(him), (this.halt = true), (this.look = 0);
  }
  /** It stands again: from here to the window. */
  goesOn(dt) {
    if (this.still < STANDS || (this.look -= dt) > 0) return;
    this.look = LOOKS;
    const [him] = this.who, at = him.way[0] || [him.x, him.z], found = this.route(this.pump, at);
    if (!found && this.stands < ALONE) return;
    (this.halt = false), (this.t = 0);
    if (found) him.way.push(...found), (him.home = [...found.slice(0, -1).reverse(), at, ...him.home]), (this.pace = brisk(him, PACE, RUNS, SOON));
  }
  /** No further than here, or than the door if he is still inside: from there his way home begins. */
  stops(him) {
    him.home = him.home.slice(Math.max(0, him.way.length - 1));
    him.way = him.way[0] === this.door ? [this.door] : [];
  }
  serve() {
    const { fares, petrol } = this.g, no = full(bought.fuel) ? 'full' : fares.money < LEAST && 'broke';
    (this.served = this.pump), (this.since = 0), (this.unheard = false), (this.put = true);
    if (no) return this.say(no), this.note({ no }), this.go('bye');
    this.offers = [false, true].map((finer) => fill(bought.fuel, fares.money, petrol.price(finer)));
    this.g.sound.preload(['cheap', 'plain', 'dear', 'finer', 'short'].flatMap((k) => SAY[k]), this.voice);
    this.say('ask'), this.go('ask');
    this.asked = fares.answers.ask({ to: 'petrol', says: ['Απλή', 'Premium'].map((n, i) => `${n}${this.offers[i].short ? ' με όσα έχω' : ''}, ${euro(this.offers[i].euros)}`), silent: null, secs: PATIENCE, window: true, again: () => this.say('ask'), hears: worded, give: (i) => this.answer(i) });
  }
  /** 0: the plain one, 1: the finer one, anything else: neither. */
  answer(i) {
    if (i !== 0 && i !== 1) return (this.unheard = i !== REFUSED), this.note({ no: this.unheard ? 'silence' : 'no' }), this.leave();
    const { petrol } = this.g, sold = this.offers[i];
    this.clink();
    this.last = petrol.word(sold, !!i);
    petrol.take(sold, !!i, 'filled');
    const [him] = this.who, side = him && Math.sign(this.beside(him)) || 1, back = this.at(-1.7, side * 1.5);
    if (him && this.free(...back) && this.along([him.x, him.z], back)) him.way = [back], him.home.unshift(this.at(1.1, side * 1.5)); // to the filler cap: one sees him in the mirror
    this.go('fill');
  }
  /** How far to the right of the cab somebody stands. */
  beside({ x, z }) { const { car } = this.g; return (z - car.z) * Math.cos(car.h) - (x - car.x) * Math.sin(car.h); }
  clink() { if (this.who.length) super.clink(); }
  get shows() { return this.step === 'ask' && this.still > 0.3 ? this.who[0] : null; }
  note(what) { this.g.record.note('petrol', what); }
  leave() {
    this.g.fares.answers.drop(this.asked);
    const [him] = this.who;
    if (!him) return this.clear();
    if (this.step === 'come' && !this.halt) this.stops(him);
    (him.way = [...him.home]), (him.off = true), (this.pace = PACE);
    this.go('go');
  }
}

/** Whoever has run dry waits for him, and for nothing else. */
export class Rescue extends Hand {
  from = [-9, -12, -7];
  constructor(street) { super(street, 'Ο άνθρωπος με το μπιτόνι'); }
  get lines() { return [...SAY.can, ...SAY.empty]; }
  update(dt, playing) {
    const { petrol } = this.g;
    this.dry = petrol.dry && playing ? (this.dry || 0) + dt : 0;
    if (petrol.dry && playing) this.rider('dry', 1);
    super.update(dt, playing);
  }
  may() {
    this.wait = 0.3;
    const { petrol, car, fares } = this.g;
    return petrol.dry && !/boarding|paying/.test(fares.state) && !(beside(petrol.next.s, car.x, car.z) && fares.money >= LEAST); // who has rolled up to the pumps with the last drop gets it there
  }
  come() {
    const found = this.way();
    if (!found && this.dry < LATE) return void (this.wait = 0.4);
    const him = this.make(0x34404a);
    if (found) {
      const { way, to: [slot] } = found, [x, z] = way[0];
      Object.assign(him, { x, z, way: [...way.slice(1), slot], home: [...way].reverse(), can: this.st.things.put('can', x, -50, z, 0, { far: 70 }) });
      this.who.push(him), this.g.people.actors.push(him);
      this.hold(him, true);
    }
    this.go('come');
  }
  play(dt) {
    const { fares, petrol } = this.g, S = this.step;
    this.t += dt;
    if (S === 'come' && (!this.who[0]?.way.length || this.t > LATE)) {
      if ((fares.hush > 0.6 || fares.talk.busy) && this.t < LATE + 8) return;
      const sold = rescue(fares.money, petrol.price());
      this.say(sold.short ? 'empty' : 'can'), petrol.take(sold, false, 'dry'), this.go('bye');
    } else if (S === 'bye' && this.t > 3.5) this.who.length ? this.leave() : this.clear();
  }
  get shows() { return this.step === 'bye' && this.t < 3 && this.still > 0.3 ? this.who[0] : null; }
  dress(k) {
    const c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size;
    if (k.can) this.st.things.set(Object.assign(k.can, { x: k.x + c * 0.4 * z, y: k.y + (1.08 + sink(k)) * z, z: k.z + s * 0.4 * z, h: k.h }));
  }
  clear() {
    for (const k of this.who) this.st.things.drop(k.can);
    super.clear();
  }
}

export class Pumps {
  constructor(street) {
    this.posts = new Posts(street);
    this.attendant = new Attendant(street);
    this.rescue = new Rescue(street);
  }
  get shows() { return this.attendant.shows || this.rescue.shows; }
  update(dt, playing) {
    this.posts.update(dt), this.attendant.update(dt, playing), this.rescue.update(dt, playing);
  }
}
