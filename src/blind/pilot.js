// Drives the cab for somebody who does not see the road: keeps the lane, minds the lights and whoever is in the way, and stops at the kerb. Where it goes is the driver's business: left, straight on or right at the next
// junction, go and stop. It works the same pedals and the same wheel as everybody else (cab/drive.js), so it is no faster, and it can be hit. What the driver hears of it is in guide.js.
// A prototype (1 January 2027): only for who opens the game with ?akouo.
import { apart } from '../game/decks.js';
import { lightState } from '../game/nav.js';
import { AHEAD, LEFT, RIGHT, exits, lanesOf } from '../game/turns.js';

const BASE = 2.7, NOSE = 2.3, WIDE = 0.92; // metres of our cab: between its axles, from its middle to its nose, and half its width
const BRAKES = 2.2, HARD = 7; // m/s²: how hard it plans to brake, and the most it does
const SIDE = 0.22; // metres that it keeps from whatever it passes
const FAR = 220; // metres of the way that are laid out ahead
const LATE = 5; // metres before the end of its lane: from there on, or from where it can no longer stop, nobody changes their mind
const SHIFT = 14; // metres that it takes to get into the next lane
const SOON = 2.6; // seconds: how far ahead it looks for who will cross its way
const PATIENT = 7, ROUND = 6, STUCK = 90; // seconds that it gives way to whoever might come, until it goes round one who stands there, and until it gives up
const OVER = 0.3; // metres to the side for every metre ahead, when it goes round somebody
const QUEUE = 30; // seconds after which it does not believe any more that the one ahead only waits like us
const SWINGS = [0, -0.4, 0.4, -0.8, 0.8, -1.2, 1.2, -1.6, 1.6], CLEAR = 0.3, CORNER = 13; // metres: how far aside it may go round a corner, what it wants to keep from walls, trees and whoever is parked, and how long before one it thinks of that
const BODY = [1.45, 0.45, -0.55, -1.4], ROUNDS = 0.88; // the circles that our cab is made of, where it runs into something: collide in drive.js
const KERB = 90, ENDS = 7; // metres within which it looks for a place to stop, and that it keeps from both ends of a street
export const PACES = [20, 30, 45]; // km/h at the most
export const SIDES = { left: LEFT, ahead: AHEAD, right: RIGHT };

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(Math.max(v, a), b), id = (e, dir) => e.i * 2 + (dir < 0 ? 1 : 0);
/** Does this one stand there for good, and not in a queue? With its hazard lights on, or it is no car of the traffic at all. */
const stays = (m) => !!m && (m.halt > 0 || m.blink === 2 || !!m.is);
/** As much as the front wheels turn at this speed: lockAt in drive.js. */
const lock = (v) => 0.6 / (1 + v * v * 0.011);

export class Pilot {
  /** flow: lays the lanes (game/flow.js). way: knows the turns that are forbidden (game/way.js). tell(what, more): what happens, for guide.js. */
  constructor({ car, nav, flow, way }, tell = () => {}) {
    Object.assign(this, { car, nav, flow, way, tell });
    this.going = false; // whether the driver wants it to drive
    this.order = null; // for the next junction: 'left', 'ahead' or 'right'
    this.auto = null; // finds the way by itself to what this gives, { e, s, x, z }, if it gives anything
    this.pace = 1;
    this.spot = null; // where it is about to stop: { leg, s, aside, what }
    this.legs = []; // the way ahead, pieces of lanes and of junctions in turn
    this.i = this.s = 0;
    this.next = null; // the junction that it comes to: { leg: the lane before it, options: { left, ahead, right }, taken }
    this.aside = this.wants = 0; // metres to the right of the lane
    this.still = this.held = 0; // seconds that it has stood though it would drive, and that it has given way
    this.thinks = 0; // seconds that the driver still needs to hear what there is at the junction and to choose: until then it goes slowly
    this.swing = null; // round which corner it goes how far aside: { leg, by }
    this.input = { gas: 0, brake: 1, steer: 0, hand: false, stay: true, by: 'thumb', soft: 0 };
    this.why = null; // it stands: 'light', 'choose', 'car', 'stop', 'people'
    this.p = [0, 0, 0, 0];
  }

  // ---- what the driver says
  go() {
    (this.going = true), (this.spot = null), (this.still = 0);
  }
  /** At once, wherever that is. */
  halt() {
    (this.going = false), (this.spot = null);
  }
  /** At the kerb, as soon as there is room. at: beside this place { x, z }, if it is still ahead. False if there is none. */
  pull(at, what = 'stop') {
    if (!this.anchored()) return this.halt(), false;
    const { v } = this.car, least = (v * v) / (2 * BRAKES) + 3;
    let run = -this.s, best = null, least2 = Infinity;
    for (let n = this.i; n < this.legs.length && run < KERB + least; run += this.legs[n].len, n++) {
      const L = this.legs[n];
      if (!L.lane) continue;
      const kerb = this.kerbOf(L), to = Math.min(L.sig ? L.sig.s : L.len, L.len) - (L.len > 3 * ENDS ? ENDS : 3); // not in a junction, nor right before the lights
      for (let s = Math.max(n === this.i ? this.s + least : 0, L.len > 3 * ENDS ? ENDS : 3, least - run); s <= to; s += 2) {
        const [x, z, dx, dz] = L.at(s, this.p), far = at ? Math.hypot(at.x - (x - dz * kerb), at.z - (z + dx * kerb)) : run + s;
        if (far < least2) (least2 = far), (best = { leg: L, s, aside: kerb, what });
        if (!at) break;
      }
      if (best && !at) break;
      if (this.next?.leg === L && !this.next.taken) break; // nobody has said where it goes from there
    }
    if (!best || (at && least2 > 24)) return false;
    return (this.spot = best), true;
  }
  /** Which way at the next junction. What becomes of it: 'yes', or why not: 'no' (there is no such street), 'late', 'none' (no junction in sight). */
  turn(side) {
    const { next } = this;
    if (!next) return 'none';
    if (next.taken && this.late()) return 'late';
    if (!next.options[side]) return 'no';
    this.order = side;
    this.choose(side);
    return 'yes';
  }
  late() {
    const { v } = this.car;
    return this.before() < Math.max(LATE, (v * v) / (2 * 3.5) + 2) && v > 0.5;
  }
  /** Metres from our nose to the next junction. */
  before() {
    const { next, legs } = this;
    if (!next) return Infinity;
    let d = -this.s - NOSE;
    for (let n = this.i; n < legs.length; n++) if ((d += legs[n].len) && legs[n] === next.leg) return d;
    return Infinity;
  }

  // ---- the way
  /** Is the cab where it thinks it is? If not it looks for the lane that it is in. */
  anchored() {
    const { legs, nav, car } = this, L = legs[this.i];
    if (L && legs.slice(this.i).every((p) => (p.lane ? nav.edges[p.e.i] === p.e : true))) {
      const d = this.follow();
      if (d < 7) return true;
    }
    const at = this.way.here(car), { h } = car;
    this.legs = [], this.next = null, this.spot = null;
    if (!at) return false;
    const [cx, cz, dx, dz] = nav.at(at.e, at.s, 1), dir = at.e.one || dx * Math.cos(h) + dz * Math.sin(h) >= 0 ? 1 : -1, off = ((car.z - cz) * dx - (car.x - cx) * dz) * dir, all = dir > 0 ? at.e.fwd : at.e.bwd, { lo, hi } = this.flow.lanes(at.e, dir);
    let k = lo;
    for (let q = lo; q <= hi; q++) if (Math.abs(all[q] - off) < Math.abs(all[k] - off)) k = q;
    this.legs = [this.flow.lane(at.e, dir, k)];
    (this.i = 0), (this.s = 0), (this.aside = 0);
    return this.follow() < 30;
  }
  /** Goes along with the cab, and says how far from the line it is. */
  follow() {
    const { legs, car } = this, near = (L, from, to) => {
      let d = Infinity, at = from;
      for (let s = from; s <= to + 0.01; s += 0.5) { const [x, z] = L.at(s, this.p), far = Math.hypot(x - car.x, z - car.z); if (far < d) (d = far), (at = s); }
      return [d, at];
    };
    const L = legs[this.i], first = this.s === 0 && this.i === 0;
    let [d, s] = near(L, first ? 0 : Math.max(0, this.s - 3), first ? L.len : Math.min(L.len, this.s + 6));
    for (let n = this.i + 1; n < legs.length && n < this.i + 4; n++) {
      const [far, at] = near(legs[n], 0, Math.min(legs[n].len, 6));
      if (far < d - 0.05) (d = far), (s = at), this.enters(n);
      else if (s < legs[this.i].len - 1) break;
    }
    this.s = s;
    if (this.i > 6) legs.splice(0, this.i - 4), (this.i = 4);
    return Math.max(0, d - Math.abs(this.aside));
  }
  enters(n) {
    const { next, legs } = this;
    this.i = n;
    if (next && n > legs.indexOf(next.leg)) {
      const e = legs.slice(n).find((p) => p.lane)?.e;
      (this.next = null), (this.order = null);
      this.tell('turned', { side: next.taken, e });
    }
  }
  /** Which streets one may take at the end of this one: { left, ahead, right }, each { on: [{ e, dir }], a: the angle, e }. */
  options(L) {
    const { nav, way, flow } = this, all = [], course = way.heading(L.e, L.dir)[1];
    let ways = [];
    try { ways = exits(nav, L.e, L.dir); } catch { return null; } // the streets behind it are not here yet
    for (const { way: side, on } of ways) {
      const to = on.at(-1), a = wrap(way.heading(to.e, to.dir)[0] - course);
      if (!side || on.some(({ e }) => !e.main || e.cls > 4 || nav.shut.has(e)) || !flow.lanes(to.e, to.dir).n || !flow.leads(to.e, to.dir) || this.banned(L, on)) continue;
      const same = to.e.name && to.e.name === L.e.name;
      const twin = all.find((o) => o.e === to.e && o.dir === to.dir);
      if (!twin) all.push({ on, a, e: to.e, dir: to.dir, side, same });
      else if (on.length < twin.on.length) twin.on = on;
    }
    const best = (list, to) => list.sort((p, q) => Math.abs(p.a - to) - (p.same ? 0.5 : 0) - (Math.abs(q.a - to) - (q.same ? 0.5 : 0)) || p.e.cls - q.e.cls)[0], of = (side) => all.filter((o) => o.side === side);
    const ahead = best(of(AHEAD), 0), out = { left: best(of(LEFT), -Math.PI / 2), ahead, right: best(of(RIGHT), Math.PI / 2) };
    // where a street parts in two, neither of them is «straight on» to somebody who cannot see which is meant
    for (const o of of(AHEAD)) if (o !== ahead) { const side = o.a < ahead.a ? 'left' : 'right'; if (!out[side] && Math.abs(o.a - ahead.a) > 0.15) out[side] = o; }
    for (const k in out) if (!out[k]) delete out[k];
    return out;
  }
  banned(L, on) {
    const { bans } = this.way;
    if (!bans) return false;
    const was = [...this.legs.filter((p) => p.lane), L].map((p) => id(p.e, p.dir)).filter((v, n, l) => v !== l[n - 1]), all = [...was, ...on.map((o) => id(o.e, o.dir))];
    return on.some((o, n) => bans.get(id(o.e, o.dir))?.some((b) => { const end = was.length + n + 1; return b.length <= end && b.every((v, k) => all[end - b.length + k] === v); }));
  }
  /** Lays out the way, up to the next junction where one can choose and, if that is settled, some way beyond it. */
  extend() {
    const { legs, flow } = this;
    let run = -this.s;
    for (let n = this.i; n < legs.length; n++) run += legs[n].len;
    for (let guard = 0; run < FAR && guard < 30; guard++) {
      const L = legs.at(-1), after = this.next && legs.indexOf(this.next.leg) < legs.length - 1;
      if (this.next && (!this.next.taken || L === this.next.leg)) break;
      const options = this.options(L), sides = options && Object.keys(options);
      if (!sides?.length) { this.dead = !!options; break; }
      this.dead = false;
      if (sides.length > 1 || (sides[0] !== 'ahead' && flow.nav.nodes[L.node].deg > 2)) {
        if (after) break; // one junction at a time
        this.next = { leg: L, options, taken: null, e: options[sides[0]].e };
        const only = sides.length === 1 ? sides[0] : null, led = this.led(options);
        this.choose(led ?? only ?? (options.ahead ? 'ahead' : null), !led && !only);
        this.tell('junction', this.next);
      } else this.append(options[sides[0]], sides[0]);
      run = -this.s;
      for (let n = this.i; n < legs.length; n++) run += legs[n].len;
    }
  }
  /** Which of them leads to where `auto` wants to go. */
  led(options) {
    const to = this.auto?.();
    if (!to) return null;
    let best = null, least = Infinity;
    for (const [side, o] of Object.entries(options)) {
      const [x, z, dx, dz] = this.nav.at(o.e, 0.5, o.dir), at = { e: o.e, s: o.dir > 0 ? 0.5 : o.e.len - 0.5, x, z }, legs = this.way.route(at, Math.atan2(dz, dx), to);
      if (!legs) continue;
      const far = legs.reduce((n, l, k) => n + (k === legs.length - 1 ? (l.dir > 0 ? to.s : l.e.len - to.s) : l.e.len), 0) + (legs[0].dir !== o.dir ? 1500 : 0) + o.on.length + Math.abs(o.a) * 20;
      if (far < least) (least = far), (best = side);
    }
    return best;
  }
  /** loose: nobody has asked for it, it is only what happens if nobody does. */
  choose(side, loose) {
    const { next, legs } = this;
    legs.length = legs.indexOf(next.leg) + 1;
    (next.taken = side), (next.loose = !!loose);
    if (side) this.append(next.options[side], side);
  }
  append({ on }, side) {
    const { legs, flow } = this;
    for (const { e, dir } of on) {
      const A = legs.at(-1), { lo, hi } = flow.lanes(e, dir), k = side === 'right' ? hi : side === 'left' ? lo : flow.beside(A, { e, dir }, clamp(A.k, lo, hi), lo, hi), B = flow.lane(e, dir, k);
      legs.push(flow.turn(A, B), B);
    }
  }
  /** The lane from which one turns off that way. */
  laneFor(L, side) {
    const { lo, hi } = this.flow.lanes(L.e, L.dir), { ways } = lanesOf(L.e, L.dir) || {}, bit = SIDES[side];
    if (ways) { const fit = ways.map((w, k) => (w & bit && k >= lo && k <= hi ? k : -1)).filter((k) => k >= 0); if (fit.length) return fit.reduce((b, k) => (Math.abs(k - L.k) < Math.abs(b - L.k) ? k : b)); }
    return side === 'left' ? lo : side === 'right' ? hi : L.k;
  }
  /** Changes lanes where the way asks for it, one at a time and only if nobody is beside us. */
  lanes(movers) {
    const { legs, next, car } = this, n = this.i, L = legs[n];
    if (!L?.lane) return;
    let want = L.k;
    if (this.spot?.leg === L) want = this.spot.aside < 0 ? this.flow.lanes(L.e, L.dir).lo : this.flow.lanes(L.e, L.dir).hi;
    else if (next?.leg === L && next.taken && !next.loose) want = this.laneFor(L, next.taken);
    if (want === L.k || (this.slides && Math.abs(this.aside) > 0.4)) return; // one after the other
    this.slides = false;
    const k = L.k + Math.sign(want - L.k), M = this.flow.lane(L.e, L.dir, k), [x, z, dx, dz] = L.at(this.s, this.p), by = (k - L.k) * 3;
    if (L.len - this.s - NOSE < SHIFT * 0.6 && car.v > 1) return;
    const free = !movers.some((m) => { const ox = m.x - x, oz = m.z - z, u = ox * dx + oz * dz, w = oz * dx - ox * dz, half = (m.len || 4.6) / 2, rel = (m.v || 0) - car.v; return Math.abs(w - by) < 1.9 && u > -NOSE - half - 1 - Math.max(0, rel) * 2.5 && u < NOSE + half + 1 + Math.max(0, -rel) * 1.5; });
    if (!free) return void (this.waits = true);
    this.waits = false;
    const spot = this.spot?.leg === L ? { ...this.spot, leg: M, aside: this.spot.aside - by } : this.spot, was = M.at(Math.min(this.s, M.len), [0, 0, 0, 0]);
    this.slides = true;
    this.aside += (z - was[1]) * dx - (x - was[0]) * dz; // it is still where it was, and goes over from there
    legs[n] = M;
    if (next?.leg === L) (next.leg = M), this.choose(next.taken, next.loose);
    else if (legs[n + 2]) legs[n + 1] = this.flow.turn(M, legs[n + 2]);
    if (spot) (this.spot = spot), spot.leg === M && (spot.aside = this.kerbOf(M));
    this.tell('lane', { side: Math.sign(k - L.k) });
  }
  /** Is there nobody on that side of us, and nobody who comes from behind there? */
  alone(movers, side) {
    const { car } = this, c = Math.cos(car.h), s = Math.sin(car.h);
    return !movers.some((m) => { const dx = m.x - car.x, dz = m.z - car.z, u = dx * c + dz * s, w = (dz * c - dx * s) * side; return w > 1 && w < 13 && u > -14 - (m.v || 0) * 1.5 && u < 9; });
  }
  /** Walls, trees and parked cars around here: what collide in drive.js asks for, as lines [x, z, x, z] and circles [x, z, radius]. */
  things(x, z, far) {
    const { car } = this, { city } = car, lines = [], rounds = [];
    for (const ch of city?.around?.(x, z, 170) || []) for (const W of [ch.walls, ch.rails]) for (const w of W?.query(x - far, z - far, x + far, z + far) || []) if (!(car.y + 1.5 < w[5] || car.y > w[4])) lines.push(w);
    for (const ch of city?.around?.(x, z, far) || []) {
      for (const S of [ch.solid, ch.d?.spots]) for (let q = 0; q < (S?.length || 0); q += 3) if (Math.hypot(S[q] - x, S[q + 1] - z) < far) rounds.push([S[q], S[q + 1], S[q + 2] * (S === ch.solid ? 1 : 0.6)]);
      const P = ch.d?.solid || [];
      for (let q = 0; q < P.length; q += 3) if (Math.hypot(P[q] - x, P[q + 1] - z) < far) { const c = Math.cos(P[q + 2]) * 1.26, n = Math.sin(P[q + 2]) * 1.26; lines.push([P[q] - c, P[q + 1] - n, P[q] + c, P[q + 1] + n, , , 0.86]); }
    }
    return { lines, rounds };
  }
  /** How close we would come to those if we went round the next corner so far aside. It drives there in its thoughts. */
  closest({ lines, rounds }, leg, by) {
    const kept = [this.i, this.s, this.aside], { car } = this, p = [0, 0, 0, 0], v = 3.4, step = v * 0.1;
    let { x, z, h } = car, least = Infinity, after = 0;
    for (let n = 0; n < 130 && after < 7; n++) {
      const L = this.legs[this.i];
      L.at(Math.min(this.s, L.len), p);
      this.s += clamp((x - p[0]) * p[2] + (z - p[1]) * p[3], -step, 2 * step);
      if (this.s > L.len && this.i < this.legs.length - 1) (this.s -= L.len), this.i++;
      if (this.i > this.legs.indexOf(leg)) after += step;
      this.aside += clamp((after > 3 ? 0 : by) - this.aside, -step * 0.2, step * 0.2);
      this.ahead(2.4 + v * 0.55, this.aside, p);
      const turn = Math.atan((2 * BASE * Math.sin(wrap(Math.atan2(p[1] - z, p[0] - x) - h))) / Math.max(Math.hypot(p[0] - x, p[1] - z), 1));
      h += (step * Math.tan(clamp(turn, -lock(v), lock(v)))) / BASE;
      (x += Math.cos(h) * step), (z += Math.sin(h) * step);
      if (n < 4) continue; // what we already touch says nothing of the corner
      for (const o of BODY) {
        const bx = x + Math.cos(h) * o, bz = z + Math.sin(h) * o;
        for (const w of lines) { const dx = w[2] - w[0], dz = w[3] - w[1], t = clamp(((bx - w[0]) * dx + (bz - w[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); least = Math.min(least, Math.hypot(bx - w[0] - dx * t, bz - w[1] - dz * t) - ROUNDS - (w[6] || 0)); }
        for (const [cx, cz, R] of rounds) least = Math.min(least, Math.hypot(bx - cx, bz - cz) - ROUNDS - R);
      }
    }
    [this.i, this.s, this.aside] = kept;
    return least;
  }
  /** Is there room between walls, trees and parked cars, so far to the right, for the next metres? */
  fits(to) {
    const { lines, rounds } = this.things(this.car.x, this.car.z, 24), p = [0, 0, 0, 0];
    for (let d = 1; d < 19; d += 0.8) {
      this.ahead(d, this.aside + clamp(to - this.aside, -OVER * d, OVER * d), p);
      for (const w of lines) { const dx = w[2] - w[0], dz = w[3] - w[1], t = clamp(((p[0] - w[0]) * dx + (p[1] - w[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(p[0] - w[0] - dx * t, p[1] - w[1] - dz * t) < ROUNDS + (w[6] || 0) + 0.15) return false; }
      if (rounds.some(([x, z, R]) => Math.hypot(p[0] - x, p[1] - z) < ROUNDS + R + 0.15)) return false;
    }
    return true;
  }
  /** Before a corner: how far aside it has to go for nothing to be in its way. */
  corner() {
    const { legs, i, swing } = this, L = legs[i], T = L.lane ? legs[i + 1] : L;
    if (swing && (swing.leg === T || (swing.leg === legs[i - 1] && this.s < 3))) return;
    this.swing = null;
    if (!L.lane || !T || T.lane || L.len - this.s > CORNER || (this.next?.leg === L && !this.next.taken)) return;
    const [x, z] = L.at(L.len, this.p), all = this.things(x, z, 26), { e, dir, k } = L, off = (dir > 0 ? e.fwd : e.bwd)[k] ?? 0, [lo, hi] = dir > 0 ? e.free : [-e.free[1], -e.free[0]];
    let best = null;
    for (const by of SWINGS) {
      if (by && (off + by < lo - 0.8 || off + by > hi + 0.8)) continue;
      const room = this.closest(all, T, by);
      if (!best || room > best.room + 0.05) best = { leg: T, by, room };
      if (room > CLEAR) break;
    }
    this.swing = best;
  }
  /** How far to the right of this lane the cab stands when it is at the kerb, beside whoever is parked there. */
  kerbOf(L) {
    const { free } = L.e, off = (L.dir > 0 ? L.e.fwd : L.e.bwd)[L.k] ?? 0, { hi } = this.flow.lanes(L.e, L.dir);
    return L.k === hi ? clamp((L.dir > 0 ? free[1] : -free[0]) - off, 0, 2.4) : 0;
  }

  // ---- the pedals and the wheel
  /** Where the way is so many metres ahead of us, with what it is going aside: [x, z, dx, dz]. */
  ahead(d, aside = this.aside, out = this.p) {
    let n = this.i, s = this.s + d;
    while (n < this.legs.length - 1 && s > this.legs[n].len) s -= this.legs[n++].len;
    const L = this.legs[n], over = Math.max(0, s - L.len);
    L.at(Math.min(s, L.len), out);
    (out[0] += out[2] * over - out[3] * aside), (out[1] += out[3] * over + out[2] * aside);
    return out;
  }
  /** The first who is in our way, or will be: { gap, v: how fast they go along it, them, soon }. aside: as if we drove so far to the right. */
  blocked(movers, reach, aside, soon, from = NOSE - 0.6) {
    const { car } = this, p = [0, 0, 0, 0], v = Math.max(car.v, 2.5), over = aside ? OVER : 0.18, slides = from > 0 && this.legs[this.i].lane && Math.abs(aside - this.aside) > 0.3; // it goes back to its lane more slowly
    let best = null;
    for (const m of movers) {
      const half = (m.len || 0.6) / 2, hw = m.hw ?? 0.9, mv = m.v || 0;
      if (Math.hypot(m.x - car.x, m.z - car.z) > reach + half + 8 + Math.abs(mv) * SOON || apart(car, m)) continue;
      const c = Math.cos(m.h), s = Math.sin(m.h), hits = (d, t) => {
        const ox = p[0] - m.x - c * mv * t, oz = p[1] - m.z - s * mv * t, turned = Math.abs(p[2] * s - p[3] * c), along = Math.abs(p[2] * c + p[3] * s);
        const u = Math.abs(ox * c + oz * s), w = Math.abs(oz * c - ox * s); // how far from its middle, along it and beside it
        return u < half + WIDE * turned + (d < 0 ? 0 : 0.2) && w < hw + WIDE * along + NOSE * 0.35 * turned + SIDE;
      };
      for (let d = from; d < reach + NOSE && (!best || d - NOSE < best.gap); d += 0.7) {
        this.ahead(d, d < 0 ? this.aside : this.aside + clamp(aside - this.aside, -over * d, over * d), p); // it does not get to the side at once
        if (slides && d > 1 && d < 7) (p[0] = car.x + Math.cos(car.h) * d), (p[1] = car.z + Math.sin(car.h) * d); // while it goes over, its nose is where it points
        const on = p[2] * c + p[3] * s, t = (d - NOSE) / v;
        if (hits(d, 0) && !(mv > 1 && on > 0.3 && d < NOSE)) { best = { gap: (d - NOSE) * (on < -0.5 && mv > 0.5 ? v / (v + mv) : 1), v: Math.max(0, mv * on), them: m }; break; } // whoever comes towards us takes their part of the room
        if (soon && mv > 1 && on < 0.75 && t < SOON && hits(d, t)) { best = { gap: d - NOSE, v: 0, them: m, soon: true }; break; }
      }
    }
    return best;
  }
  /** time: of the lights. movers: everybody in the street, people: whoever walks on it. Gives what the pedals and the wheel do. */
  drive(dt, time, movers, people = []) {
    const { car, input } = this, { v } = car;
    Object.assign(input, { gas: 0, brake: 1, steer: 0, hand: false });
    this.why = null;
    this.thinks = Math.max(0, this.thinks - dt);
    if (!this.anchored()) return (this.why = 'lost'), input;
    this.extend();
    this.lanes(movers);
    const { legs, next } = this, reach = (v * v) / (2 * BRAKES) + 14, to = (d, end = 0) => Math.sqrt(end * end + 2 * BRAKES * Math.max(0, d));
    let want = this.going ? PACES[this.pace] / 3.6 : 0, why = this.going ? null : 'stop';
    const stop = (d, reason) => { const w = d < 0.9 ? 0 : to(d - 0.8); if (w < want) (want = w), (why = reason); };
    if (this.wants || Math.abs(this.aside) > 2.5) want = Math.min(want, Math.abs(this.aside - this.wants) > 0.4 ? 1.6 : 3.5); // slowly round whoever stands there
    if (this.swing?.room < 0.1) want = Math.min(want, 1.7); // it touches something there, whatever it does: then gently
    if (movers.some((m) => m.bar)) { // a barrier is nobody to go round: it stands at the one before it, until the bar goes up
      const own = movers.find((m) => m.bar > 0);
      if (own) stop(own.bar - NOSE, 'bar');
      movers = movers.filter((m) => !m.bar);
    }
    let run = -this.s;
    for (let n = this.i; n < legs.length && run < reach + 30; run += legs[n].len, n++) {
      const L = legs[n];
      want = Math.min(want, to(run, Math.min(L.v || 99, 14)));
      for (const [s, slow] of L.slow) if (run + s > -2) want = Math.min(want, to(run + s, slow));
      if (L.sig) {
        const d = run + L.sig.s - NOSE, now = lightState(L.sig.cl, L.sig.ph, time);
        if (d > -1.2 && (now === 2 || (now === 1 && d > (v * v) / (2 * 4)))) stop(d, 'light');
      }
      if (this.nav.checks?.lines.size && L.lane) { const o = this.nav.checks.lines.get(L.dir > 0 ? L.e.i : -1 - L.e.i); if (o && this.checked !== o.id) { const d = run + o.s - NOSE; if (d > -2) stop(d, 'police'); if (d < 2 && v < 0.2 && (this.test = (this.test || 0) + dt) > 9) (this.checked = o.id), (this.test = 0); } }
      if (this.spot?.leg === L) {
        const d = run + this.spot.s;
        if (d < 1 && v < 1) { const { what } = this.spot; (this.spot = null), (this.going = false), (want = 0), (why = 'stop'), this.tell('stopped', { what }); } else if (d < -6) this.spot = null;
        else stop(d + 0.8, 'stop');
      }
      if (next?.leg === L) {
        const d = run + L.len - NOSE;
        const wrong = next.taken && !next.loose && !next.across && d < SHIFT && this.laneFor(L, next.taken) !== L.k;
        if (this.thinks > 0 && next.loose) want = Math.min(want, to(d - LATE - 3, 2.2));
        if (!next.taken) stop(d, 'choose');
        else if (wrong && d < Math.max(LATE, (v * v) / 7)) { // nobody let us over
          if (this.alone(movers, next.taken === 'left' ? -1 : 1)) next.across = true; // nobody is beside us or behind: then from here
          else if (next.options.ahead && next.taken !== 'ahead') this.tell('missed', { side: next.taken }), (this.order = null), this.choose('ahead', true);
          else next.loose = true; // and where it cannot go straight on it turns from here
          break;
        }
      } else if (n === legs.length - 1) stop(run + L.len - NOSE, 'dead');
    }
    // whoever is in the way
    const all = people.length ? [...movers, ...people.map((w) => ({ x: w.x, z: w.z, h: w.h, v: w.v || 0, len: 0.7, hw: 0.45, deck: w.deck, foot: true }))] : movers;
    const met = this.blocked(all, reach, this.wants || this.swing?.by || 0, this.held < PATIENT);
    this.met = met;
    if (met) {
      const room = met.gap - (stays(met.them) && !this.wants ? 3.4 : 1.4) - (met.v > 0.5 ? v * 0.6 : 0), // it has to get round that one later; and whoever moves may brake
        w = room <= 0 ? Math.max(0, met.v + room * 0.8) * (met.v < 0.6 ? 0 : 1) : to(room, met.v);
      if (w < want) (want = w), (why = met.them.foot ? 'people' : met.soon ? 'yield' : 'car');
    }
    const standing = this.going && v < 0.3 && want < 0.5;
    this.held = why === 'yield' || why === 'people' ? this.held + (standing ? dt : 0) : Math.max(0, this.held - dt * 3);
    this.still = standing && why === 'car' ? this.still + dt : standing && why === null ? this.still + dt : v > 1 ? 0 : this.still;
    this.round(met, all, why);
    if (this.still > STUCK) (this.still = 0), this.tell('stuck');
    // to the side a little at a time
    if (this.going && !this.wants) this.corner();
    const aim = this.spot && this.toSpot() < 22 ? this.spot.aside : why === 'stop' && v < 0.5 ? this.aside : this.wants || this.swing?.by || 0, most = Math.max(0.15, v * (this.wants ? 0.4 : 0.2)) * dt;
    this.aside += clamp(aim - this.aside, -most, most);
    // the wheel: towards a place a little ahead
    const look = clamp(2.4 + v * 0.55, 3, 9), [x, z] = this.ahead(look), dx = x - car.x, dz = z - car.z, turn = Math.atan((2 * BASE * Math.sin(wrap(Math.atan2(dz, dx) - car.h))) / Math.max(Math.hypot(dx, dz), 2));
    input.steer = clamp(turn / lock(v), -1, 1);
    const diff = want - v;
    // it leans on something: a little back, if nobody stands there
    this.leans = this.going && want > 0.5 && Math.abs(v) < 0.15 ? (this.leans || 0) + dt : 0;
    if (this.leans > 3) (this.backs = 2.6), (this.leans = 0);
    if (this.backs > 0) {
      this.backs -= dt;
      if (this.blocked(all, -NOSE + 0.6, this.aside, false, -NOSE - 2.5)) this.backs = 0;
      else return Object.assign(input, { brake: 1, stay: false, steer: -input.steer }), input;
    }
    input.stay = true;
    input.gas = diff > 0.15 ? clamp(diff * 0.45, 0.12, 0.75) : 0;
    input.brake = want < 0.05 ? (v > 0.5 ? clamp(v / 4, 0.25, 1) : 0.5) : diff < -0.25 ? clamp((-diff * 2.2) / HARD, 0, 1) : 0;
    this.why = v < 0.5 ? why : null;
    this.want = want;
    return input;
  }
  toSpot() {
    let d = -this.s;
    for (let n = this.i; n < this.legs.length; d += this.legs[n].len, n++) if (this.legs[n] === this.spot?.leg) return d + this.spot.s;
    return Infinity;
  }
  /** Somebody has stood in our way for a while, and it is no queue: round them, where the street has room and nobody comes. */
  round(met, all, why) {
    const L = this.legs[this.i];
    if (this.wants && this.still === 0 && !this.blocked(all, 12, 0, false, -NOSE - 1.5)) return void (this.wants = 0);
    if (this.wants || why !== 'car' || this.still < (stays(met?.them) ? ROUND : QUEUE) || !L.lane || met.them.v > 0.3) return;
    const off = (L.dir > 0 ? L.e.fwd : L.e.bwd)[L.k] ?? 0, [lo, hi] = L.dir > 0 ? L.e.free : [-L.e.free[1], -L.e.free[0]];
    for (const to of [-1.2, 1.2, -1.8, 1.8, -2.4, 2.4, -3.1, 3.1]) {
      if (off + to < lo - 0.2 || off + to > hi + 0.2) continue;
      const taken = this.blocked(all, 22, to, true) || !this.fits(to), [x, z, dx, dz] = L.at(this.s, this.p);
      const comes = all.some((m) => { const u = (m.x - x) * dx + (m.z - z) * dz, w = (m.z - z) * dx - (m.x - x) * dz; return (m.v || 0) > 1 && Math.abs(w - to) < 2 && ((u > 0 && u < 45 && Math.cos(m.h) * dx + Math.sin(m.h) * dz < -0.3) || (u < 0 && u > -18 && Math.cos(m.h) * dx + Math.sin(m.h) * dz > 0.5)); });
      if (!taken && !comes && met.gap < 3.6) { if (!this.blocked(all, -NOSE + 0.6, this.aside, false, -NOSE - 3)) (this.backs = 2.8), (this.still = ROUND + QUEUE); return; } // from so close it would only run into its corner
      if (!taken && !comes) return (this.wants = to), this.tell('round'), undefined;
    }
  }
}
