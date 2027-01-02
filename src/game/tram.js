// The tram from Syntagma to the sea. Where each one is follows from the time alone, as with the traffic lights, so that every page and the
// city server see the same without a word. Only one that has to brake for somebody is late, and then the city says how late (`drive`, `tell`).
// No picture in here, that is src/world/tram.js.
//   the whole trip: up from the edge of the map to Syntagma, a rest there, and back down on the other track
//   with the southern suburbs (sheets.js) it goes on from there: down to Pikrodafni, a rest, and up again until it is where the next one began. And a
//   second route runs along the sea, from Piraeus to Voula and back. What is in the centre stays as it is, to the second
import { atOnce } from '../breathe.js';

import { liftAt, ROOM } from './decks.js';

export const EVERY = 240; // seconds from one tram to the next
export const PARTS = [7.2, 5.6, 6.4, 5.6, 7.2]; // metres: five parts, joined so that they bend
export const LONG = PARTS.reduce((a, b) => a + b);
const TOP = 11.5, GAIN = 0.95, SLOW = 1.05, SWAY = 0.95; // m/s, m/s² getting faster, getting slower, and sideways in a bend
const DWELL = 19, REST = 75, LINGER = 6; // seconds at a stop, at the end of the line, and how much more or less at a stop so that a round trip comes out even
const OTHER = 1e8; // the trams of the second route are numbered from here
const SIDE = 1.24, CLEAR = 1.11, WIDE = 1.42, CELL = 24; // metres: half its width, from its side to the middle of a car that it just misses, and of a bus, and the size of the squares in which we look for tracks
const NEAR = 0.12; // metres beside it that it needs to get past somebody
const LEAD = 9, AMBER = 3; // seconds before a tram that the cars at a crossing get red, and amber first
// One that brakes: how hard as a rule and at most, in m/s², metres it leaves to whoever stands there, and how much faster than the timetable it is afterwards: on the way, at a stop and at the end of the line
const SOFT = 1.1, HARD = 3, SPACE = 2.5, HASTE = 1.12, BRIEF = 1.6, SHORT = 3;
const PATIENT = 6, OPEN = 15, ROUND = 30; // seconds that it waits before it lets the others go first, for how long it does, and until it does so again
export const ASKED = 0.3; // seconds after a tram has waited for a car that it knows of that
const FEDUP = 20, NUDGE = 12, CREEP = 1.2; // seconds before it pushes a cab out of its way, and for how long and how fast it does
const KNOT = 20; // seconds that trams which all wait for each other do so, and for which one of them then pays no heed to the one before it
const STALE = 5; // seconds: what we have heard about a late one is not true any more after that
const NARROW = 2.55; // metres between the two tracks: if there are fewer, two trams cannot pass each other there

/** A line on the ground by its length. */
export class Rail {
  constructor(pts) {
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.sqrt((pts[i][0] - pts[i - 1][0]) ** 2 + (pts[i][1] - pts[i - 1][1]) ** 2));
    this.len = this.cum[pts.length - 1];
  }
  find(s) {
    let a = 1, b = this.cum.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (this.cum[m] < s) a = m + 1; else b = m; }
    return a;
  }
  at(s, out = [0, 0, 0, 0]) {
    const k = this.find(s), a = this.pts[k - 1], b = this.pts[k], l = this.cum[k] - this.cum[k - 1] || 1e-6, t = (s - this.cum[k - 1]) / l;
    out[0] = a[0] + (b[0] - a[0]) * t, out[1] = a[1] + (b[1] - a[1]) * t, out[2] = (b[0] - a[0]) / l, out[3] = (b[1] - a[1]) / l;
    return out;
  }
  /** Metres of the bend's radius at s. */
  bend(s) {
    const D = 7, p = this.at(Math.max(0, s - D)), q = this.at(Math.max(0, Math.min(this.len, s))), r = this.at(Math.min(this.len, s + D)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), b = Math.atan2(r[1] - q[1], r[0] - q[0]);
    return D / Math.max(1e-4, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))));
  }
}

/** One way along a line with stops: which place at which moment. Places are those of the front. leaves, ends: does it stand still there at first, and in the end? */
class Run {
  constructor(rail) {
    this.rail = rail;
    this.t = [0], this.s = [LONG], this.v = [0];
  }
  /** In steps. */
  *plan(stops, leaves, ends) {
    const { rail } = this, from = LONG, to = rail.len, halts = [...stops.map((o) => Math.min(o.s + LONG / 2, rail.len)).filter((s) => s > from + 5 && s < to - 5), to];
    this.halts = halts;
    let at = from;
    for (const [i, h] of halts.entries()) {
      const n = Math.max(2, Math.ceil((h - at) / 2)), d = (h - at) / n, v = [];
      // what the bends allow under the whole length of it, then what the motors and the brakes can do
      for (let k = 0; k <= n; k++) { let lim = TOP; for (const back of [0, 8, 16, 24, 32]) lim = Math.min(lim, Math.max(2.4, Math.sqrt(SWAY * rail.bend(Math.max(0, at + d * k - back))))); v.push(lim); }
      if (i || leaves) v[0] = 0;
      if (i < halts.length - 1 || ends) v[n] = 0;
      for (let k = 1; k <= n; k++) v[k] = Math.min(v[k], Math.sqrt(v[k - 1] ** 2 + 2 * GAIN * d));
      for (let k = n - 1; k >= 0; k--) v[k] = Math.min(v[k], Math.sqrt(v[k + 1] ** 2 + 2 * SLOW * d));
      if (!i) this.v[0] = v[0];
      for (let k = 1; k <= n; k++) this.t.push(this.t.at(-1) + (2 * d) / (v[k - 1] + v[k])), this.s.push(k === n ? h : at + d * k), this.v.push(v[k]);
      if (i < halts.length - 1) this.t.push(this.t.at(-1) + DWELL), this.s.push(h), this.v.push(0);
      at = h;
      yield;
    }
    this.time = this.t.at(-1);
    return this;
  }
  /** So many seconds more at every stop on the way. */
  linger(more) {
    let sum = 0;
    for (let k = 1; k < this.t.length; k++) this.t[k] += sum += this.s[k] === this.s[k - 1] ? more : 0;
    this.time = this.t.at(-1);
  }
  find(list, x) {
    let a = 1, b = list.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (list[m] < x) a = m + 1; else b = m; }
    return a;
  }
  /** [place, speed] at a moment. */
  where(t) {
    const k = this.find(this.t, t), dt = this.t[k] - this.t[k - 1], u = Math.min(Math.max(t - this.t[k - 1], 0), dt), v0 = this.v[k - 1], a = dt ? (this.v[k] - v0) / dt : 0;
    return this.s[k] === this.s[k - 1] || t >= this.time ? [this.s[k], this.s[k] === this.s[k - 1] ? 0 : this.v[k]] : [this.s[k - 1] + v0 * u + (a * u * u) / 2, v0 + a * u];
  }
  /** When the front gets to a place. */
  when(s) {
    const k = this.find(this.s, s), v0 = this.v[k - 1], v1 = this.v[k], d = this.s[k] - this.s[k - 1];
    if (d <= 0) return this.t[k];
    const v = Math.sqrt(Math.max(0, v0 * v0 + ((v1 * v1 - v0 * v0) * Math.min(d, Math.max(0, s - this.s[k - 1]))) / d));
    return this.t[k - 1] + (2 * Math.max(0, s - this.s[k - 1])) / (v0 + v || 1e-6);
  }
}

const open = (flat) => { const pts = []; let x = 0, z = 0; for (let k = 0; k < flat.length; k += 2) (x += flat[k]), (z += flat[k + 1]), pts.push([x / 100, z / 100]); return pts; };

export class Trams {
  constructor(data) {
    this.lines = [];
    this.routes = []; // { lines: numbers of those it follows, begin, end: seconds of its trip, ring: so many numbers later the next one goes on from where it ended, or 0 }
    this.late = new Map(); // those that are: number -> { u: seconds of its trip at `clock`, rate: how fast they pass, held: since when it has stood for somebody, or 0, push: until when it pushes, by: the tram that it waits for, or null, past: [one that it pays no heed to, until when], see `knot` }
    this.clock = -1e9;
    this.gates = new Map(); // group of lights -> [from, how long, route, line]
    this.cells = new Map(); // squares -> pieces of track [line, number]
    this.tight = []; // see narrow
    this.bulges = [];
    atOnce(this.add(data));
  }
  /** In steps. data: `tram` in graph.json, and `south` in it, see tools/tram.mjs. lines: [to Syntagma, back], and in the south [on to Pikrodafni, back, Piraeus to Voula, back]; stops: [place, name,
      latin, side of the platform, its length and depth], in dm; gates: [group of lights, line, from, to] in dm; over: see lay; at: when the first tram of the second route leaves. */
  *add({ lines, gates, at = 0 }) {
    const n = this.lines.length, all = lines.map((l) => ({ no: l.no || 6, rail: new Rail(open(l.pts)), to: l.to, latin: l.latin, bare: l.bare || [], stops: l.stops.map(([s, name, latin, side, long, deep]) => ({ s: s / 10, name, latin, side, long: long / 10, deep: deep / 10 })) }));
    for (let i = 0; i < all.length; i += 2) {
      const [a, b] = [all[i], all[i + 1]], whole = i > 0, on = n > 0 && !whole; // whole: a route of its own from end to end. on: line 6 goes on
      a.run = yield* new Run(a.rail).plan(a.stops, whole, true);
      b.run = yield* new Run(b.rail).plan(b.stops, true, whole);
      const r = on ? this.routes[0] : { lines: [], begin: whole ? at : 0, ring: 0 }, long = (on ? r.end - r.begin : 0) + a.run.time + REST + b.run.time + (whole ? REST : 0), first = on ? r.end : r.begin;
      let more = 0;
      if (n) {
        // back where it began just when another one leaves from there, and best one of the same colour
        const halts = a.run.halts.length + b.run.halts.length - 2, even = (k) => Math.max(1, Math.round(long / EVERY / k)) * k, gap = (k) => (even(k) * EVERY - long) / halts, k = Math.abs(gap(3)) < LINGER ? 3 : 1;
        r.ring = even(k), (more = gap(k));
        a.run.linger(more), b.run.linger(more);
      }
      a.from = a.turn = first;
      b.from = a.from + a.run.time + REST, b.turn = b.from - REST / 2;
      yield;
      const at0 = n + i;
      for (const [k, l] of [a, b].entries()) yield* this.sow(l.rail, at0 + k);
      this.lines.push(a, b), this.bulges.push([], []);
      this.tight.push(...yield* this.narrow(at0, at0 + 1));
      r.lines = [...r.lines, at0, at0 + 1], (r.end = n ? r.begin + r.ring * EVERY : b.from + b.run.time);
      if (!on) this.routes.push(r);
    }
    for (const [cl, l, s0, s1] of gates) this.gate(cl, n + l, s0, s1);
  }
  /** Seconds that the trip of the first route takes. */
  get trip() {
    return this.routes[0].end;
  }
  route(id) {
    return this.routes[Math.floor(id / OTHER)];
  }
  /** A number that says what a tram looks like: the same one all the way, also when it goes on under another. */
  look({ id, line }) {
    return line === 3 ? id + this.routes[0].ring : id;
  }
  /** A group of lights is red from a little before the front of a tram gets to s0 until its tail has left s1, both in dm. */
  gate(cl, l, s0, s1) {
    const { run, from } = this.lines[l], t0 = from + run.when(Math.max(LONG, s0 / 10)), t1 = from + run.when(Math.min(run.rail.len, s1 / 10 + LONG));
    if (!this.gates.has(cl)) this.gates.set(cl, []);
    this.gates.get(cl).push([t0 - LEAD, t1 - t0 + LEAD, l >> 2, l]);
  }
  /** Are the cars at these lights to wait for a tram? 0 no, 1 amber, 2 red. Costs next to nothing where no tram ever passes. */
  closed(cl, t) {
    let out = 0;
    const list = this.gates.get(cl);
    if (list) for (const [from, long, r] of list) {
      const k = Math.floor((t - from) / EVERY), u = t - from - k * EVERY, off = this.off(t);
      if (u < long && !off?.has(k + r * OTHER)) out = Math.max(out, u < AMBER ? 1 : 2);
      if (off) for (const [id, o] of off) {
        if (Math.floor(id / OTHER) !== r) continue;
        const v = this.own(id, t) - from;
        if (v >= 0 && v < long) out = Math.max(out, o.held ? 2 - this.lets(o, t) : v < AMBER ? 1 : 2);
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- those that are late
  /** Those that are not where the timetable has them, or null. */
  off(t) {
    return this.late.size && Math.abs(t - this.clock) < STALE ? this.late : null;
  }
  /** How many seconds of its trip lie behind a tram. */
  own(id, t) {
    const o = this.off(t)?.get(id);
    return o ? o.u + (t - this.clock) * o.rate : t - (id % OTHER) * EVERY;
  }
  /** How many seconds it is late. */
  lateness(id, t) {
    return t - (id % OTHER) * EVERY - this.own(id, t);
  }
  /** One that has to wait does not keep everybody else waiting, or it might be waiting for them: now and then those who want to cross before it may, and before all of them at the same time. 2 they may, 1 not any more in a moment, 0 no. */
  lets(o, t) {
    const u = t % ROUND;
    return !o.held || t - o.held < PATIENT || u > OPEN + AMBER ? 0 : u > OPEN ? 1 : 2;
  }
  /** For the pages: [number, seconds of its trip, how fast they pass, how long it has stood for somebody] of all that are late, or nothing. */
  tell(t) {
    const off = this.off(t), fine = (v) => Math.round(v * 1000) / 1000;
    return off ? [...off].map(([id, o]) => [id, fine(this.own(id, t)), fine(o.rate), o.held ? fine(Math.max(0.001, t - o.held)) : 0]) : undefined;
  }
  /** What the city has said about them. */
  told(list, t) {
    this.late.clear();
    this.clock = t;
    for (const [id, u, rate, held] of list || []) this.late.set(id, { u, rate, held: held && t - held, push: 0 });
  }
  /** Which are late and how, for the city that goes on from here (server/handover.ts), and there. */
  save() {
    return { clock: this.clock, late: [...this.late] };
  }
  load(was) {
    this.clock = was?.clock ?? -1e9;
    this.late = new Map(was?.late);
  }
  /** Those in town at a moment. */
  ids(t) {
    const out = [], off = this.off(t);
    this.routes.forEach((r, q) => { for (let k = Math.floor((t - r.end) / EVERY) + 1; k <= Math.floor((t - r.begin) / EVERY); k++) if (!off?.has(k + q * OTHER)) out.push(k + q * OTHER); });
    if (off) for (const id of off.keys()) out.push(id);
    return out;
  }
  /** One step of all of them, by whoever drives the cars. They keep to the timetable unless somebody is in the way. flow: see src/game/flow.js. */
  drive(t, flow) {
    const dt = t - this.clock, { late } = this;
    if (dt === 0) return;
    if (dt < 0 || dt > 2) late.clear(); // another time altogether
    const all = this.at(t);
    if (late.size) for (const o of late.values()) o.u += dt * o.rate;
    this.clock = t;
    for (const a of all) {
      if (flow.part) {
        const [x, z] = (a.at ??= this.lines[a.line].rail.at(a.s)); // where several share the city, a tram is up to whoever looks after the place where its front is
        if (!flow.part.holds({ x, z })) { if (flow.part.close({ x, z })) this.ahead(a, all, flow, t, late.get(a.id)); continue; } // but our own cars that stand in its way have to know
      }
      const { run, from } = this.lines[a.line], o = late.get(a.id), w = Math.max(0, a.u - from), due = run.where(w)[1], { v } = a, clear = this.ahead(a, all, flow, t, o); // due: how fast it should be here
      if (!o && clear.v >= v && (v > 0.3 || clear.v > 0.5)) continue;
      const behind = o ? t - (a.id % OTHER) * EVERY - a.u : 0;
      const waits = o?.held && this.waits(a, o, t);
      let rate = 1, held = false;
      if (due > 0.3) {
        const most = waits ? 0 : Math.min(due * (1 + (HASTE - 1) * Math.min(1, 0.2 + behind / 2)), clear.v), now = v > most ? Math.max(most, v - Math.max(SOFT, clear.brake) * dt) : Math.min(most, v + GAIN * dt);
        (rate = now / due), (held = now < 0.05 && (clear.v < 0.5 || !!o?.held));
      } else if (a.rest ? a.left < 0.5 : run.where(w + 0.5)[1] > due) (held = clear.v < 0.5 || waits), (rate = held ? 0 : 1); // at a stop, and about to go
      else if (behind > 0.1) rate = a.rest ? SHORT : BRIEF;
      if (rate > 1) rate = Math.min(rate, 1 + Math.max(0, behind) / dt);
      if (!o && rate === 1) continue;
      if (behind < 0.02 && rate === 1) late.delete(a.id);
      else late.set(a.id, { u: a.u, rate, held: held ? o?.held || t : 0, push: o?.push || 0, by: held ? clear.by : null, past: o?.past?.[1] > t ? o.past : null });
      if (held && t - late.get(a.id).held > KNOT && this.knot(a.id)) late.get(a.id).past = [clear.by, t + KNOT];
      if (held && clear.cab && t - late.get(a.id).held > FEDUP) late.get(a.id).push = t + NUDGE;
    }
    if (late.size) for (const [id, o] of late) {
      const r = this.route(id), next = id + r?.ring;
      if (!r || o.u > r.end || (o.u < r.begin && !late.has(id - r.ring))) late.delete(id);
      // where it will go on under another number that one is late as well, and not there yet
      else if (r.ring && t - (next % OTHER) * EVERY >= r.begin) late.set(next, { u: o.u - r.ring * EVERY, rate: o.rate, held: 0, push: 0 });
    }
  }
  /** Does it wait for one that waits for it, maybe with others in between, and is it the one to go first? Where the two routes cross and come together neither could go, and on 1 January 2027 twenty trams stood there for half an hour.
      It has to be one that waits for a tram of the other route: whoever stands behind another on the same track stays behind it. */
  knot(id) {
    const { late } = this, across = (k) => Math.floor(k / OTHER) !== Math.floor(late.get(k).by / OTHER);
    let first = Infinity, k = id;
    for (let n = 0; n < 20; n++) {
      if (late.get(k)?.by == null) return false;
      if (across(k)) first = Math.min(first, k);
      k = late.get(k).by;
      if (k === id) return first === id;
    }
    return false;
  }
  /** Has it let the others go first at lights that it has turned red? Then it goes when they are red again. */
  waits(a, o, t) {
    if (!this.lets(o, t)) return false;
    for (const list of this.gates.values()) for (const [from, long, r] of list) if (r === Math.floor(a.id / OTHER) && a.u - from >= 0 && a.u - from < long) return true;
    return false;
  }
  /** What is in the way of a tram: how fast it may be now, how hard it has to brake for that, and whether it is a cab. */
  ahead(a, all, flow, t, o) {
    const { rail } = this.lines[a.line], out = { v: 99, brake: 0, cab: false, by: null }, reach = (a.v * a.v) / (2 * SOFT) + 14, [x, z, tx, tz] = rail.at(a.s), points = [];
    const stop = (gap, v, cab, space = SPACE, by = null) => { // whoever is so many metres ahead, and moves along at v. by: which tram that is
      const most = Math.sqrt(v * v + 2 * SOFT * Math.max(0, gap - space));
      if (most < out.v) (out.v = most), (out.cab = cab), (out.by = by);
      if (most < a.v) out.brake = Math.max(out.brake, Math.min(HARD, (a.v * a.v - v * v) / (2 * Math.max(0.3, gap - space + 1))));
    };
    const look = (c, len, hw, cab, by) => { // 1 if it is right before us, and 2 if it would also get past us if it went on
      const dx = c.x - x, dz = c.z - z, far = dx * dx + dz * dz;
      if (far > (reach + len / 2 + 2) ** 2 || dx * tx + dz * tz < -len / 2 - 4 - (far > 400 ? 0.5 * Math.sqrt(far) : 0)) return;
      if (!points.length) for (let u = 0; u <= reach && a.s + u <= rail.len; u += 1.4) points.push([...rail.at(a.s + u), this.bulge(a.line, a.s + u)]);
      const cs = Math.cos(c.h), sn = Math.sin(c.h);
      for (let k = 0; k < points.length; k++) {
        const [px, pz, qx, qz, [bx, bz]] = points[k], ux = c.x - px, uz = c.z - pz;
        if (ux * ux + uz * uz > (len / 2 + 3.2) ** 2) continue;
        // from the middle of the track, and of the tram, which in a bend is not the same, to the nearest bit of the car
        const near = (ex, ez) => Math.hypot(Math.max(0, Math.abs(ex * cs + ez * sn) - len / 2), Math.max(0, Math.abs(ez * cs - ex * sn) - hw));
        if (Math.min(near(ux, uz), near(ux - bx, uz - bz)) > SIDE + NEAR) continue;
        // the end of it that is nearest to us: of one that stands there at a slant the rest is still to come
        const gap = Math.min(k * 1.4 - 1.4, k * 1.4 + ux * qx + uz * qz - (len / 2) * Math.abs(cs * qx + sn * qz) - hw * Math.abs(sn * qx - cs * qz)), along = c.v * (cs * qx + sn * qz), over = c.v * (sn * qx - cs * qz); // over: to the right
        if (Math.abs(over) > 1.2 && Math.abs(over) > Math.abs(along) * 0.4) {
          // it is crossing: will it be gone, and if it is not, can we still stop?
          const y = (uz * qx - ux * qz) * Math.sign(over), wide = SIDE + 0.3 + (len / 2) * Math.abs(sn * qx - cs * qz) + hw * Math.abs(cs * qx + sn * qz);
          const left = (wide - y) / Math.abs(over);
          if (left + 0.8 < Math.max(0, gap) / Math.max(a.v, 1) && (left < 0.5 || gap > (a.v * a.v) / (2 * HARD - 1) + 3)) return;
        }
        stop(gap, Math.max(0, along), cab, SPACE, by);
        return gap < SPACE + 3 ? (cs * qx + sn * qz > -0.3 ? 2 : 1) : 0;
      }
    };
    for (const c of flow.around(x, z)) { const near = look(c, c.len, c.hw, false); if (near && a.v < 1) (c.asked = t), (c.past = near > 1); } // it had better go on
    if (o?.push > t) { if (flow.cabs.some((c) => Math.hypot(c.x - x, c.z - z) < 9)) out.v = Math.min(out.v, CREEP); }
    else for (const c of flow.cabs) look(c, 4.6, 0.9, true);
    // the one before it on the same track, also where that has another number from the next stretch on, those of the other route, and those that come the other way where the tracks are too close
    const past = o?.past?.[1] > t ? o.past[0] : null;
    for (const b of all) if (b !== a && b.id !== past) {
      if (b.line >> 2 !== a.line >> 2) {
        const [bx, bz] = (b.at ??= this.lines[b.line].rail.at(b.s));
        if (Math.abs(bx - x) < reach + 2 * LONG && Math.abs(bz - z) < reach + 2 * LONG) this.parts(b).forEach(([px, pz, h], k) => look({ x: px, z: pz, h, v: b.v }, PARTS[k], SIDE, false, b.id));
        continue;
      }
      const gap = b.line === a.line ? b.s - LONG - a.s : b.line === ON[a.line] ? rail.len + b.s - 2 * LONG - a.s : 1e9;
      if (gap > -LONG && gap < reach && (gap > 0 || a.id > b.id)) stop(gap, b.v, false, 6, b.id);
    }
    for (const n of this.tight) {
      if (!n[a.line]) continue;
      const [n0, n1] = n[a.line], gap = n0 - a.s;
      if (gap < 0 || gap > reach + 5) continue;
      const mine = this.till(a, n0);
      for (const b of all) if (b !== a && n[b.line]) {
        const [m0, m1] = n[b.line];
        if (b.s - LONG > m1 || (b.line === a.line && b.s < m0)) continue; // through, or behind me
        const first = this.till(b, m0);
        if (b.s > m0 || (first < mine && this.till(b, Math.min(m1 + LONG, this.lines[b.line].rail.len)) > mine)) { stop(gap, 0, false, 3, b.id); break; }
      }
    }
    return out;
  }
  /** Seconds of its timetable until its front is there. */
  till(a, s) {
    const { run, from } = this.lines[a.line];
    return s <= a.s ? 0 : from + run.when(s) - a.u;
  }
  /** In steps. Where the two tracks are so close that two trams cannot pass each other: { line: [from, to] } of both, for the front of one that comes there. */
  *narrow(la, lb) {
    const a = this.lines[la].rail, b = this.lines[lb].rail, out = [];
    let on = null;
    for (let s = 0; s <= b.len; s += 1) {
      if (s % 400 === 399) yield;
      const [x, z] = b.at(s);
      let near = NARROW, at = 0;
      for (const [l, k] of this.near(x, z)) if (l === la) { const [d, u] = this.apart(a, k, x, z); if (d < near) (near = d), (at = u); }
      if (near === NARROW) continue;
      if (on && s - on[lb][1] < LONG) (on[lb][1] = s), (on[la][0] = Math.min(on[la][0], at)), (on[la][1] = Math.max(on[la][1], at));
      else out.push((on = { [la]: [at, at], [lb]: [s, s] }));
    }
    return out;
  }
  /** How far from a place a piece of track is, and which point of the line is the nearest. */
  apart(rail, k, x, z) {
    const a = rail.pts[k - 1], b = rail.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], u = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return [Math.hypot(a[0] + dx * u - x, a[1] + dz * u - z), rail.cum[k - 1] + (rail.cum[k] - rail.cum[k - 1]) * u];
  }
  /** How far the longest part of a tram leaves the track in a bend, towards the inside. */
  bulge(l, s) {
    const { rail } = this.lines[l], all = this.bulges[l], k = Math.min(Math.round(s), Math.floor(rail.len));
    if (all[k]) return all[k];
    const half = PARTS[0] / 2, [ax, az] = rail.at(Math.max(0, k - half)), [bx, bz] = rail.at(Math.min(rail.len, k + half)), [x, z] = rail.at(k);
    return (all[k] = [(ax + bx) / 2 - x, (az + bz) / 2 - z]);
  }
  /** In steps: a new line is in the squares it goes through. */
  *sow({ pts }, l) {
    for (let k = 1; k < pts.length; k++) {
      if (k % 400 === 399) yield;
      const [a, b] = [pts[k - 1], pts[k]], [x0, x1, z0, z1] = [Math.min(a[0], b[0]) - 3.5, Math.max(a[0], b[0]) + 3.5, Math.min(a[1], b[1]) - 3.5, Math.max(a[1], b[1]) + 3.5].map((v) => Math.floor(v / CELL));
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const key = i * 100003 + j; this.cells.has(key) ? this.cells.get(key).push([l, k]) : this.cells.set(key, [[l, k]]); }
    }
  }
  /** Pieces [line, number] of track that may be near a place. */
  near(x, z) {
    return this.cells.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)) || [];
  }

  /** Where somebody's way runs over the rails: from, to in metres along it, and when a tram is there. pts and cum as in Rail. Two tracks close together count as one place: nobody waits in between. */
  across({ pts, cum, len }) {
    let i = 1;
    return this.spans(len, 0.5, CLEAR, (s, look) => {
      while (i < pts.length - 1 && cum[i] < s) i++;
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      look(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t);
    });
  }
  /** The same for a body that moves over so many metres. each(s, look) calls look(x, z) for every point of it that counts when it is at s, and clear is how near a tram may come to those. */
  spans(len, step, clear, each) {
    const spans = [];
    let s = 0;
    const look = (x, z) => {
      for (const [l, k] of this.near(x, z)) {
        const { rail } = this.lines[l], [far, at] = this.apart(rail, k, x, z);
        if (far > SIDE + clear + 1) continue;
        const [bx, bz] = this.bulge(l, at), [px, pz] = rail.at(at);
        if (Math.min(far, Math.hypot(px + bx - x, pz + bz - z)) > SIDE + clear) continue;
        const o = spans.find((o) => o.l === l && s - o.to < step + 0.6);
        if (o) (o.to = s), (o.s0 = Math.min(o.s0, at)), (o.s1 = Math.max(o.s1, at));
        else spans.push({ l, from: s, to: s, s0: at, s1: at });
      }
    };
    for (; s <= len; s += step) each(s, look);
    const out = [];
    for (const { l, from, to, s0, s1 } of spans.sort((a, b) => a.from - b.from)) {
      const { run, from: leaves, rail } = this.lines[l], t0 = leaves + run.when(Math.max(LONG, s0)), when = [t0, leaves + run.when(Math.min(rail.len, s1 + LONG)) - t0, l >> 2], last = out.at(-1);
      if (last && from - last.to < 6) (last.to = Math.max(last.to, to)), last.when.push(when);
      else out.push({ from, to, when: [when] });
    }
    return out.length ? out : null;
  }
  /** Where the rails run beside somebody's way: how far to the right a wide one had better keep there, so that the tram gets past it. null: there are none near. */
  beside({ pts, cum, len }) {
    let out = null;
    for (let s = 0, i = 1; s <= len; s += 2) {
      while (i < pts.length - 1 && cum[i] < s) i++;
      const [a, b] = [pts[i - 1], pts[i]], l = cum[i] - cum[i - 1] || 1, t = (s - cum[i - 1]) / l, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      for (const [n, k] of this.near(x, z)) {
        const { rail } = this.lines[n], [far, at] = this.apart(rail, k, x, z);
        if (far > 7) continue;
        out ??= 0;
        const [px, pz] = rail.at(at), [bx, bz] = this.bulge(n, at), side = (px - x) * -(b[1] - a[1]) + (pz - z) * (b[0] - a[0]) > 0 ? -1 : 1, room = Math.min(far, Math.hypot(px + bx - x, pz + bz - z)) - SIDE;
        if (room > CLEAR && room < WIDE && Math.abs(out) < WIDE - room) out = side * (WIDE - room);
      }
    }
    return out;
  }
  /** Does a tram get past the front of a car that stands before the tracks? */
  misses(c) {
    const cs = Math.cos(c.h), sn = Math.sin(c.h);
    for (const [u, v] of [[c.len / 2, -c.hw], [c.len / 2, 0], [c.len / 2, c.hw], [0, -c.hw], [0, c.hw]]) {
      const x = c.x + cs * u - sn * v, z = c.z + sn * u + cs * v;
      for (const [l, k] of this.near(x, z)) {
        const { rail } = this.lines[l], [far, at] = this.apart(rail, k, x, z), [bx, bz] = this.bulge(l, at), [px, pz] = rail.at(at);
        if (Math.min(far, Math.hypot(px + bx - x, pz + bz - z)) < SIDE + NEAR) return false;
      }
    }
    return true;
  }
  /** Is a tram there, or will be within so many seconds? c: who wants to know. If one is waiting for them it does not count, nor if it is there already and they get past it. */
  due({ when }, t, secs, c) {
    const off = this.off(t), asked = !!c && t - c.asked < ASKED;
    for (const [from, long, r] of when) {
      const k = Math.floor((t - from) / EVERY), u = t - from - k * EVERY, id = k + r * OTHER;
      if ((u < long && !off?.has(id)) || (u > EVERY - secs && !off?.has(id + 1))) return true;
      if (off) for (const [id, o] of off) if (Math.floor(id / OTHER) === r) { const v = this.own(id, t) - from; if (v < long && !(asked && o.held && (v < 0 || c.past)) && (v >= 0 || (v > -secs * Math.max(HASTE, o.rate) && this.lets(o, t) < 2))) return true; }
    }
    return false;
  }
  /** Every tram there is at a moment: { id, line, u: seconds of its trip, s (its front), v, stop: where it stands, since: for how long, left: until it goes, rest: at the end of the line }. */
  at(t) {
    const out = [], off = this.off(t);
    for (const id of this.ids(t)) {
      const u = this.own(id, t), r = this.route(id);
      if (!r || u < r.begin || u > r.end) continue;
      let i = r.lines.length - 1;
      while (i && u < this.lines[r.lines[i]].turn) i--;
      const line = this.lines[r.lines[i]], { run } = line, w = Math.max(0, u - line.from), [s, plan] = run.where(w), v = plan * (off?.get(id)?.rate ?? 1), o = { id, line: r.lines[i], u, s, v, stop: null, since: 0, left: 0, rest: false };
      if (!plan) {
        const k = run.find(run.t, w), last = u < line.from ? this.lines[r.lines[i - 1]] : line, over = last.from + last.run.time; // over: when it got to the end of the line
        o.stop = line.stops.find((p) => Math.abs(Math.min(p.s + LONG / 2, line.rail.len) - s) < 2) || null;
        o.rest = u > over;
        (o.since = o.rest ? u - over : w - run.t[k - 1]), (o.left = o.rest ? (this.lines[last === line ? r.lines[i + 1] : r.lines[i]]?.from ?? r.end) - u : run.t[k] - w);
      }
      out.push(o);
    }
    return out;
  }
  /** The five parts of a tram: [x, z, heading] of the middle of each, the first one leading. */
  parts({ line, s }) {
    const { rail } = this.lines[line], out = [];
    let p = rail.at(s);
    for (const long of PARTS) {
      s -= long;
      const q = rail.at(Math.max(0, s));
      out.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], p[0] - q[0])]);
      p = q;
    }
    return out;
  }
}

const ON = [, 2, , 0]; // where the front of a tram leaves one stretch it is on this one
let all = null;
const LONE = 5000; // the crossings that have no traffic lights of their own are numbered from here
/** The street network has been read: here are its tracks, if it has any, and what they change for the cars. */
export function lay(data, nav) {
  nav.trams = all = data ? new Trams(data) : null;
  if (!all) return null;
  const done = cross(data, nav, 0, LONE);
  if (!data.south) return done;
  atOnce(all.add(data.south));
  return { ...done, south: cross(data.south, nav, 2, LONE * 2) };
}
/** Returns the same tracks with all their lights, for a page that does not have the streets (tools/pieces.mjs). first: the number of the first of these lines, own: and of the first lights that they bring along. */
function cross(data, nav, first, own) {
  const { nodes, edges } = nav, gates = [...data.gates], wait = (e, dir, s, cl) => nav.stops.push(((e.stop ??= {})[dir] = { e, dir, s, node: dir > 0 ? e.b : e.a, m: 0, zebra: false, way: [[e, dir]], cl, ph: 0 }));
  // [street, line, from, to, and the same for the street]: every spot where the track runs over a street, all in dm
  data.over.forEach(([i, l, s0, s1, e0, e1], k) => {
    if (Math.abs(liftAt(edges[i], (e0 + e1) / 20)) > ROOM) return; // the street goes under the tracks, or over them
    const e = edges[i], lights = new Set(); // those that wait for a tram at this spot
    for (const dir of e.one ? [1] : [1, -1]) {
      const here = dir > 0 ? e0 / 10 : e.len - e1 / 10, n = dir > 0 ? e.a : e.b, from = nodes[n], to = nodes[dir > 0 ? e.b : e.a], s = Math.min(here - 2.6, to.deg > 2 ? e.len - to.hw - 2.9 : 1e9), room = s > (from.deg > 2 ? Math.min(from.hw + 1.4, e.len * 0.36) : 0) + 1, stop = e.stop?.[dir];
      if (stop && stop.s > here - 1.5 && room && here > stop.s - 45) (e.stop[dir] = nav.stops[nav.stops.indexOf(stop)] = { ...stop, s }); // nobody waits for the lights on the tracks
      else if (from.cl && here < 30) lights.add(from.cl); // nor between the lights of a junction and the tracks: those are red until its tail is off this street as well
      else if (!stop && room) wait(e, dir, s, own + k);
      else if (!stop) // the tracks lie right behind the corner: those who may turn in there wait before it
        for (const f of from.all) for (const d of f.one ? [1] : [1, -1]) {
          if (f === e || f.cls > 5 || (d > 0 ? f.b : f.a) !== n) continue;
          if (!f.stop?.[d] && f.len > from.hw + 6) wait(f, d, f.len - from.hw - 2.5, own + k);
          if (alone(f.stop?.[d]?.cl)) lights.add(f.stop[d].cl);
        }
      if (e.stop?.[dir]?.s < here && alone(e.stop[dir].cl)) lights.add(e.stop[dir].cl);
    }
    for (const cl of lights) all.gate(cl, first + l, s0, s1), gates.push([cl, l, s0, s1]);
  });
  return { ...data, gates, over: [] };
}
export const trams = () => all;
export const closed = (cl, t) => (all ? all.closed(cl, t) : 0);
export const alone = (cl) => cl >= LONE;
