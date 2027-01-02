// An alcohol test as one sees it: a police car half on the pavement, cones, and for every lane one officer who closes it with a lit baton and one
// who comes to the driver's window. Where and when is in src/game/check.js, how the other cars queue there in flow.js. The machine always says zero,
// but some of those who blow are fined for something else, and whoever drives through always is. It is money of the game, and never more than half of what they have.
import * as THREE from 'three';
import { TALK } from '#talk';
import { skull } from '../actors/body.js';
import { sink, walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { U } from '../world/materials.js';
import { beware } from '../game/carols.js';
import { CASH, DEAR, FINE, fine, QUEUE, SAY, SEEN, SHARE, SPILL, VOICES } from '../game/check.js';
import { BUS, HALF, LENS, POLICE } from '../game/flow.js';
import { lucky } from '../game/pita.js';
import { lacks } from '../game/pos.js';
import { christmas } from '../game/season.js';
import { Kit } from './kit.js';
import { dice } from './paper.js';

const REACH = 170, BYE = 130; // metres: further away nobody is there; and nearer than that they are not taken away before the driver's eyes
const BUILD = [1.05, 0.99, 1.09, 1.03]; // how heavy they are. The shoes go by it as well: these four have dark ones
const VEST = 0xb9e02a, TROUSERS = 0x151c2e, WHITE = new THREE.Color(0xf0f0ec);
const ASIDE = 1.42, WINDOW = -1.5; // metres from the middle of a lane to who closes it and to who asks for the breath, to the right
const SHUT = 0.64, OPEN = 1; // how high an arm is: straight out to the side with the baton, or up and waving
const LATE = 2.5; // seconds that they wait until nobody else is talking. Then they speak all the same
const SHORT = 15, NEAR = 5; // metres before the line at which somebody who stops and has nobody ahead is still tested, at their own place: on 30 December some waited there for the police, who never came. And how near the window whoever asks them has to be
const SLOW = 9; // seconds after which they call from where they are
const REST = 12 * 60; // seconds: whoever comes by again within that is waved through
const SHOUT = 2.4; // seconds from the shout after somebody who does not stop until the fine: the shout is over then, and there was time to brake
const LINE = 1.3, BESIDE = 3; // metres past the line from which on somebody has not stopped at it, and from the edge of the street to where they still count: over the pavement is no way round
const CREEP = 4; // metres past the line at which somebody who rolls by at a walk has not stopped either
const FINES = ['fined', 'meter', 'pos', 'belt', 'smoke', 'gone', 'crash', 'ours']; // what is said when a fine has just been taken
const EYES = 45, HARD = 5, SLOWLY = 1.4, NEXT = 20, SHOVED = 2; // metres within which a patrol car sees a crash, how fast we have to have run into the other one (m/s: 18 km/h. Until 1 Jan 2027 it was 1.6, a touch: 33,088 such fines in one day, against 731 at an alcohol test and 972 for driving through one), seconds until they say so, after the passenger has cried out, and until they may write another fine, and for how long whoever another player has run into may be thrown into the cars around them without having to pay for it
const pick = (l, was) => { const left = l.filter((s) => !was.includes(s)), s = (left.length ? left : l)[Math.floor(Math.random() * (left.length || l.length))]; was.push(s); return s; };

// ---------------------------------------------------------------- models
/** Hangs down from the hand that holds it. */
const baton = () => new Kit().tube([0, 0.09, 0], [0, -0.05, 0], 0.017, 0.019, 0x16171a, { rough: 0.5 }, 8).tube([0, -0.05, 0], [0, -0.4, 0], 0.024, 0.019, 0xff2a12, { glow: 13 }, 10).ball(0, -0.4, 0, 0.019, 0.015, 0.019, 0xff2a12, { glow: 13 }, 8).done();
const cone = () => new Kit().slab(0.36, 0.035, 0.36, 0, 0, 0, 0.04, 0x1b1b1d, { rough: 0.9 }).tube([0, 0.03, 0], [0, 0.7, 0], 0.13, 0.026, 0xe8450f, { rough: 0.55 }, 14).tube([0, 0.3, 0], [0, 0.42, 0], 0.093, 0.075, 0xf4f4f0, { glow: -0.5 }, 14).tube([0, 0.5, 0], [0, 0.58, 0], 0.062, 0.05, 0xf4f4f0, { glow: -0.5 }, 14).done();
/** The round sign that says who it is, on its two legs; it looks towards +x. */
const plate = () => {
  const k = new Kit(), o = { rough: 0.5 };
  for (const z of [-0.26, 0.26]) k.tube([0.16, 0, z], [0, 0.95, z * 0.6], 0.013, 0.013, 0x8f9498, o, 5).tube([-0.3, 0, z], [0, 0.95, z * 0.6], 0.013, 0.013, 0x8f9498, o, 5);
  return k.add(new THREE.CircleGeometry(0.36, 28).rotateY(Math.PI / 2).translate(0.02, 0.98, 0), 0xffffff, { pic: 'police', glow: 0.5 }).add(new THREE.CircleGeometry(0.36, 28).rotateY(-Math.PI / 2).translate(0, 0.98, 0), 0x7d8286, o).done();
};
/** The little machine in both hands, its tube towards whoever has to blow. */
const meter = () => new Kit().slab(0.15, 0.05, 0.085, 0, 0, 0, 0.012, 0x1d2024, { rough: 0.5 }).tube([0.07, 0.03, 0], [0.17, 0.045, 0], 0.009, 0.009, 0xf0f0ea, {}, 8).box(0.045, 0.004, 0.05, -0.02, 0.05, 0, 0x4dff6a, { glow: 12 }).done();
export function* checkModels() {
  const all = {};
  for (const [name, make] of Object.entries({ baton, cone, plate, meter })) (all[name] = make()), yield;
  return all;
}

// ---------------------------------------------------------------- the police
export class Police {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, posts: [], solid: [], done: new Set(), said: [], last: -1e9, near: null, still: 0, since: 0, ticket: null, wrote: Infinity, shoved: Infinity });
  }
  /** Does our own cab stand in the queue, or at the window? */
  get holds() { return !!this.near; }

  update(dt, playing) {
    const { nav, car } = this.g, { on, now } = nav.checks, far = (o) => Math.hypot(o.x - car.x, o.z - car.z);
    this.solid.length = 0;
    for (const o of on) if (far(o) < REACH && now < o.to && !this.posts.some((p) => p.o === o)) this.come(o);
    this.posts = this.posts.filter((p) => {
      p.over = now >= p.o.to;
      const d = far(p.o);
      if (d < REACH + 40 && !(p.over && !this.st.closed.seen(p.o.x, p.o.z, BYE))) return true;
      return this.leave(p), false;
    });
    this.near = null;
    for (const p of this.posts) this.play(p, dt, playing);
    if (playing) this.write(dt);
    if (this.g.patrol) this.serve(dt);
  }

  serve(dt) {
    const { car, traffic, people } = this.g;
    if (this.g.patrol?.phase !== 'ticket') {
      if (this.constable) {
        this.st.things.drop(this.constable.cap);
        people.actors = people.actors.filter(w => w !== this.constable);
        this.constable = null;
      }
      return;
    }
    const c = Math.cos(car.h), s = Math.sin(car.h);
    if (!this.constable) {
      const p = traffic.patrol;
      const back = p ? Math.min(6, Math.hypot(p.x - car.x, p.z - car.z) - 1) : 4;
      this.constable = this.uniform(137, car.x - back*c + 1.55*s, car.z - back*s - 1.55*c, car.h, 1, null);
    }
    const w = this.constable, dx = car.x + .7*c + 1.55*s - w.x, dz = car.z + .7*s - 1.55*c - w.z;
    const d = Math.hypot(dx, dz), step = Math.min(d, dt * 2);
    if (d > .01) w.x += dx * step/d, w.z += dz * step/d;
    const turn = (d > .4 ? Math.atan2(dz, dx) : car.h + Math.PI/2) - w.h;
    w.h += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 7);
    this.stand(w, dt);
  }

  // ---- whoever crashes before their eyes
  /** The nearest police car that can see our cab: one that drives by, or one at an alcohol test. */
  patrol() {
    const { car, traffic } = this.g, far = (c) => Math.hypot(c.x - car.x, c.z - car.z);
    return [...traffic.cars, ...(traffic.posts ?? [])].filter((c) => c.look === POLICE && far(c) < EYES).sort((a, b) => far(a) - far(b))[0];
  }
  /** Our cab has run into another car. hits: see drive.js. Whoever was run into pays nothing, nor whoever only rolled while the other one came at them faster, and between two players the city says who that is: then `blamed` in fares.js calls `caught`. Whoever another player has just thrown into that car pays nothing either. */
  witness(hits) {
    if (hits.some((h) => h.shoved)) this.shoved = 0;
    if (this.shoved < SHOVED) return;
    const came = ({ them, way }) => (way && them?.v ? -them.v * (Math.cos(them.h) * way[0] + Math.sin(them.h) * way[1]) : 0); // m/s at which the other one drove towards us
    const h = hits.find((h) => !h.by && h.own > HARD && h.own >= came(h) && (h.kind === 'car' || this.solid.includes(h.them)));
    if (h) this.caught(h.them);
  }
  /** The crash was our fault. them: the other car, if it is one of the city's. v: how hard it was, in m/s. */
  caught(them, v = Infinity) {
    const by = v > HARD && !this.ticket && this.wrote > NEXT && this.patrol();
    if (by) this.ticket = { by, own: them?.look === POLICE || this.solid.includes(them), t: 0 };
  }
  /** The fine for it, a moment later. */
  write(dt) {
    const T = this.ticket;
    this.wrote += dt, (this.shoved += dt);
    if (!T || (T.t += dt) < SLOWLY) return;
    (this.ticket = null), (this.wrote = 0);
    this.st.sounds.whoop(T.by.x, T.by.z);
    const { fares } = this.g, told = fares.t - fares.toldAt < SLOWLY + 1 ? fares.told + ' ' : ''; // whose fault it was, and what comes of it, stays there
    const more = this.charge(told + (T.own ? 'Πρόστιμο, τρακάρατε περιπολικό' : 'Πρόστιμο, τρακάρατε μπροστά σε περιπολικό'), FINE, told ? 9 : 4);
    fares.hush = Math.max(fares.hush, 2.5); // the passenger lets them speak
    this.say({ voice: VOICES[0] }, !more.fine ? 'spared' : T.own ? 'ours' : 'crash', 0.9);
    this.g.record.note('check', { crash: true, ...(T.own && { own: true }), ...more });
  }

  // ---- where they are
  /** A place so many metres past the line and to the right of the middle of the street, for whoever drives there. */
  at({ e, s, dir }, u, v) {
    const [x, z, dx, dz] = this.g.nav.at(e, s + u, dir);
    return [x - dz * v, z + dx * v, Math.atan2(dz, dx)];
  }
  /** The same the other way round. */
  from(o, x, z) { const a = x - o.x, b = z - o.z; return [a * o.dx + b * o.dz, b * o.dx - a * o.dz]; }
  come(o) {
    const { st, g } = this, { e, dir } = o, few = st.k < 0.45, side = dir > 0 ? e.free : [-e.free[1], -e.free[0]], lanes = dir > 0 ? e.fwd : e.bwd;
    if (!g.city.around(o.x, o.z, 0).length) return; // the street is not there yet
    const old = this.posts.find((p) => p.o.n === o.n);
    if (old) this.leave(old), (this.posts = this.posts.filter((p) => p !== old));
    const p = { o, voice: VOICES[o.id % 2], cones: [], things: [], staff: [], over: false }, back = Math.atan2(-o.dz, -o.dx);
    p.lanes = lanes.map((v, k) => ({ v, open: 0, stop: this.officer(p, k * 2, 0.95, v + ASIDE, back, 'baton'), test: this.officer(p, k * 2 + 1, -2, v + WINDOW, back + Math.PI / 2, 'meter') }));
    // cones along both edges of what is left to drive on
    const right = side[1] + 1, left = e.one ? side[0] - 1 : -0.35;
    for (const [v, room] of [[right - 0.28, right - 1.18 - lanes.at(-1)], [left + 0.28, lanes[0] - 1.18 - left]]) if (room > 0.3) for (let u = few ? -9 : -19; u < 9; u += 4.5) {
      if (p.lanes.some((l) => [l.stop, l.test].some((w) => Math.hypot(w.u - u, w.v - v) < 0.8))) continue;
      const [x, z] = this.at(o, u, v);
      p.cones.push({ it: st.things.put('cone', x, g.city.H(x, z), z, u, { far: 130, blob: [0.7, 0.7] }), vx: 0, vz: 0, down: 0 });
    }
    // on the pavement: their car, somebody next to it, and the sign before the queue
    const spot = this.park(o);
    if (spot) {
      const { x, z, h, s, u, v } = spot;
      p.car = { x, z, h, v: 0, kind: 0, look: POLICE, len: LENS[0], hw: HALF[0], paint: WHITE, lights: 1, brake: 0, blink: 2, post: -0.09 * s };
      g.traffic.posts.push(p.car);
      if (!few) this.officer(p, 8, u - 3.1, v + 0.3 * s, back + 0.5 * s, null);
    }
    for (const u of [-27, -24, -30, -21]) {
      const [x, z] = this.at(o, u, right + 0.45);
      if (!st.places.clear(x, z, 0.35, 0.4) || !g.nav.offRoad(x, z)) continue;
      p.things.push(st.things.put('plate', x, g.city.H(x, z) + 0.14, z, back, { far: 130, blob: [0.9, 0.9] }));
      break;
    }
    this.posts.push(p);
  }
  /** Room for their car, with two wheels on the pavement: after the line, where everybody in the queue sees its lights, or else next to the queue. */
  park(o) {
    const { nav } = this.g, { e, dir } = o;
    for (const s of e.one ? [1, -1] : [1]) {
      const P = e.sides[s * dir > 0 ? 0 : 1], v = s * (e.hw + 0.32), kerb = s * dir > 0 ? e.kerbside : e.kerbleft;
      if (!P || P[3] < 1.3 || kerb) continue;
      for (let k = 0; k < 44; k++) {
        const u = k < 22 ? 7 + k / 2 : 13 - k;
        const free = [-2, -1, 0, 1, 2].every((a) => { const [x, z] = this.at(o, u + a, v + s * 0.35); return this.st.places.clear(x, z, 0.6, 0.7) && nav.offRoad(x, z); });
        if (free) { const [x, z, h] = this.at(o, u, v); return { x, z, h: h + 0.04 * s, s, u, v }; }
      }
    }
    return null;
  }
  officer(p, n, u, v, h, tool) {
    const [x, z] = this.at(p.o, u, v);
    const w = this.uniform(p.o.n, x, z, h, n, tool);
    Object.assign(w, { u, v });
    p.staff.push(w);
    return w;
  }
  uniform(seed, x, z, h, n, tool) {
    const { st, g } = this, l = look(dice(seed * 97 + n * 13 + 5));
    l.top.set(VEST), l.legs.set(TROUSERS), (l.kind = [BUILD[n % 4], 0, 0, 8]); // 8: a jacket with bright bands, see people.js
    const w = { x, z, h, home: h, look: l, phase: n, stride: 0, wave: tool === 'baton' ? SHUT : 0, umbrella: false, tool };
    w.cap = st.things.put('copcap', x, -50, z, 0, { s: l.size, far: 110 });
    if (tool) w.it = st.things.put(tool, x, -50, z, 0, { s: l.size, far: tool === 'baton' ? REACH + 20 : 50 });
    if (tool === 'meter') st.folk.hold.who.add(w);
    else g.people.actors.push(w);
    return w;
  }
  leave(p) {
    const { st, g } = this;
    for (const w of p.staff) st.folk.hold.who.delete(w), [w.cap, w.it].forEach((t) => st.things.drop(t));
    g.people.actors = g.people.actors.filter((q) => !p.staff.includes(q));
    p.things.forEach((t) => st.things.drop(t)), p.cones.forEach((c) => st.things.drop(c.it));
    g.traffic.posts = g.traffic.posts.filter((c) => c !== p.car);
    if (this.visit?.p === p) this.visit = null;
  }

  // ---- what they do
  play(p, dt, playing) {
    const { car, traffic } = this.g, { o } = p, active = !p.over && this.g.nav.checks.now >= o.from;
    const all = [];
    for (const m of [car, ...(traffic.cabs ?? []), ...traffic.others ?? [], ...traffic.cars]) {
      if (Math.abs(m.x - o.x) > 34 || Math.abs(m.z - o.z) > 34 || all.some((a) => a.m === m) || Math.cos(m.h) * o.dx + Math.sin(m.h) * o.dz < 0.6) continue;
      const [u, v] = this.from(o, m.x, m.z), half = (m.len || 4.6) / 2;
      all.push({ m, v, front: u + half, tail: u - half, half });
    }
    const own = all.find((a) => a.m === car), mine = own && p.lanes.reduce((a, b) => (Math.abs(b.v - own.v) < Math.abs(a.v - own.v) ? b : a));
    if (playing) this.follow(p, own, mine, all, active, dt);
    for (const l of p.lanes) {
      let at = null, go = p.over;
      for (const a of all) {
        const own = a.m === car, late = own && !this.done.has(o.id); // our own cab may have stopped a little too late
        if (Math.abs(a.v - l.v) > 1.7 || (a.tail > 3.5 && !late)) continue;
        const moves = own ? this.done.has(o.id) && a.front > -SHORT - 1 : a.front > -0.7 && Math.abs(a.m.v) > 0.6;
        if (moves || (a.m.kind >= BUS && a.front > -16)) go = true;
        else if (a.front > (own && this.visit?.p === p ? -SHORT - 1 : -5) && a.front < (late ? SPILL + 1 : 2) && Math.abs(a.m.v) < 0.5 && !(at?.front > a.front)) at = a;
      }
      l.open = go ? 0.7 : Math.max(0, l.open - dt);
      l.stop.wave += ((l.open > 0 ? OPEN : SHUT) - l.stop.wave) * Math.min(1, dt * 5);
      this.window(p, l, at, dt);
    }
    for (const w of p.staff) this.stand(w, dt);
    for (const c of p.cones) this.knock(c, dt);
    if (p.car && Math.hypot(p.car.x - car.x, p.car.z - car.z) < 14) this.solid.push({ x: p.car.x, z: p.car.z, h: p.car.h, v: 0, len: p.car.len, hw: p.car.hw, is: 'parked' });
  }
  /** Whoever holds the machine goes to the window of the first car, and back to their place. */
  window(p, l, at, dt) {
    const w = l.test, { o } = p;
    let [tx, tz] = this.at(o, w.u, w.v), h = w.home;
    if (at) {
      const { m } = at, c = Math.cos(m.h), s = Math.sin(m.h), own = m === this.g.car, a = own ? 1.15 : 0.35, b = -((m.hw || 0.9) + (own && this.visit?.step === 'blow' ? 0.4 : 0.55));
      (tx = m.x + c * a - s * b), (tz = m.z + s * a + c * b), (h = Math.atan2(m.z + s * 0.2 - tz, m.x + c * 0.2 - tx));
    }
    const dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz), go = Math.min(d, (d > NEAR ? 3 : 1.7) * dt);
    if (d > 0.02) (w.x += (dx / d) * go), (w.z += (dz / d) * go);
    const to = d > 0.7 ? Math.atan2(dz, dx) : h;
    w.h += Math.atan2(Math.sin(to - w.h), Math.cos(to - w.h)) * Math.min(1, dt * 6);
  }
  /** On their feet: out of the way of our cab, and with everything they wear and hold. */
  stand(w, dt) {
    const { car, city, nav } = this.g, { things } = this.st, c = Math.cos(car.h), s = Math.sin(car.h), dx = w.x - car.x, dz = w.z - car.z;
    if (Math.abs(dx) + Math.abs(dz) < 30) {
      const { push } = beware(dx * c + dz * s, dz * c - dx * s, car.v, dt);
      (w.x -= s * push), (w.z += c * push), (w.off = w.off || !!push);
    }
    if (w.tool !== 'meter' && w.off) { // back to where they stood
      const l = Math.hypot(w.x0 - w.x, w.z0 - w.z), go = Math.min(l, 1.6 * dt);
      if (l > 0.03) (w.x += ((w.x0 - w.x) / l) * go), (w.z += ((w.z0 - w.z) / l) * go);
      else w.off = false;
    } else if (w.x0 === undefined) (w.x0 = w.x), (w.z0 = w.z);
    walk(w, dt);
    w.y = city.H(w.x, w.z) + (w === this.constable ? car.deck || 0 : nav.offRoad(w.x, w.z) ? 0.14 : 0);
    const k = w.look.size, y = w.y + sink(w) * k, hc = Math.cos(w.h), hs = Math.sin(w.h), put = (it, a, up, b, more) => { Object.assign(it, { x: w.x + (hc * a - hs * b) * k, y: y + up * k, z: w.z + (hs * a + hc * b) * k, h: w.h, ...more }), things.set(it); };
    put(w.cap, skull(w.look.kind[0]), 0, 0);
    if (!w.it) return;
    if (w.tool === 'meter') return put(w.it, 0.45, 1.23, 0);
    // the hand is where the shader of people.js swings it
    const a = w.wave * (2.45 + 0.28 * Math.sin(U.time.value * 7));
    put(w.it, 0.06 * w.wave, 1.42 - Math.cos(a) * 0.6, 0.2 + Math.sin(a) * 0.6, { r: -a });
  }
  /** A cone that somebody drives into falls over and rolls away. */
  knock(c, dt) {
    const { it } = c, { car, city, nav } = this.g;
    if (!it) return;
    if (!c.down) {
      const dx = it.x - car.x, dz = it.z - car.z, cs = Math.cos(car.h), sn = Math.sin(car.h);
      if (Math.abs(dx * cs + dz * sn) > 2.45 || Math.abs(dz * cs - dx * sn) > 1.02 || Math.abs(car.v) < 0.4) return;
      Object.assign(c, { vx: cs * car.v * 0.9, vz: sn * car.v * 0.9, down: 0.01 }), (it.h = car.h), (it.blob = null);
      this.st.sounds.pop(it.x, it.z);
    }
    const v = Math.hypot(c.vx, c.vz);
    if (c.down === 1 && v < 0.1) return;
    (c.down = Math.min(1, c.down + dt * 4)), (it.x += c.vx * dt), (it.z += c.vz * dt), (c.vx *= Math.exp(-dt * 2.4)), (c.vz *= Math.exp(-dt * 2.4));
    Object.assign(it, { p: (-Math.PI / 2 + 0.17) * c.down, r: (it.r + v * dt * 3) % 6.2832, y: city.H(it.x, it.z) + 0.13 * c.down + (nav.offRoad(it.x, it.z) ? 0.14 : 0) }), this.st.things.set(it);
  }

  // ---- our own cab
  follow(p, own, lane, all, active, dt) {
    const { car, fares } = this.g, { o } = p, v = Math.abs(car.v), done = this.done.has(o.id);
    if (this.visit?.p === p && this.talk(p, own, lane, dt)) return;
    if (p.fled && !done && (p.fled += dt) > SHOUT && (!own || own.front > SPILL)) return this.flee(p, { ran: true });
    if (!own) p.came = false; // they have turned back, which is allowed
    if (!own || (!active && !p.fled)) return;
    const within = Math.abs(own.v - lane.v) < 2.6, front = own.front;
    if (done) {
      if (within && front > -SHORT - 1 && front < 3 && v < 0.4 && !p.told && (p.idle = (p.idle ?? 0) + dt) > 7) (p.told = true), this.say(p, 'go', 0.8);
      return;
    }
    if (front < LINE) p.came ||= Math.abs(own.v) < o.e.hw + BESIDE;
    else if (!p.came) return; // out of a side street behind the line, or there before the police were
    // a shout first, and the passenger is quiet: whoever stops at that is tested like anybody else
    else if ((v > 1.2 || front > CREEP) && !p.fled) (p.fled = dt), (fares.hush = Math.max(fares.hush, SHOUT + 0.5)), this.st.sounds.whistle(lane.stop.x, lane.stop.z), this.say(p, 'ran', 0.9);
    if (!p.fled && !within) return;
    if (v < 1.5 || p.waits) (this.near = o), (p.waits = (p.waits ?? 0) + dt);
    if (p.waits > 2 && !p.seen && fares.ride && fares.hush < -0.7 && !fares.turning && !fares.talk.busy && !fares.queue.length) (p.seen = true), this.passenger();
    const first = !all.some((a) => a !== own && Math.abs(a.v - own.v) < 1.6 && a.front > front && a.tail < 1.5);
    this.still = v < 0.35 && first && front > -SHORT ? this.still + dt : 0;
    if (this.still > (front > -5 ? 0.7 : 2)) (this.still = 0), (this.visit = { p, step: 'come', t: 0, waits: p.waits ?? 0, far: Math.max(front, LINE) + 1.1 });
  }
  /** They have not stopped, or have not waited for the machine: somebody has written down their number. */
  flee(p, how) {
    const more = this.charge('Πρόστιμο, δεν σταματήσατε');
    this.done.add(p.o.id), this.st.sounds.whistle(p.o.x, p.o.z);
    if (more.fine) this.say(p, 'gone', 0.9);
    this.g.record.note('check', { ...how, ...more });
  }
  /** Takes the fine, if there is anything to take. Returns it for the notes. */
  charge(why, most = FINE, secs = 4) {
    const { fares, hud } = this.g, euros = fine(fares.money, most);
    if (!euros) return {};
    (fares.money -= euros), fares.save(), hud.stats(fares), hud.toast(`${why}: −${euros} €`, secs);
    return { fine: euros };
  }
  /** The passenger sees it too. Where they can be answered it is part of the conversation: see `saw` in talk.js. */
  passenger() {
    const { fares } = this.g, [el, en] = pick(QUEUE, this.said), time = performance.now();
    if (fares.ride.p.guest || fares.ride.host) return; // they have their own things to say
    if (fares.talk.on) this.st.sights.push({ el, en, theme: 'check', time });
    else fares.tell([[el, en]]);
  }
  /** The test itself. False once it is off: they have gone on, or back, before anybody had said a word to them. That costs nothing by itself, and whoever goes on over the line is shouted at first, as anybody is (`follow`). */
  talk(p, own, lane, dt) {
    const V = this.visit;
    V.t += dt;
    this.near = p.o;
    if (!own || own.front > V.far) {
      this.visit = null;
      if (V.step === 'come') return false;
      return this.flee(p, { secs: Math.round(V.waits), left: true }), true;
    }
    this.goes(V, own, lane, dt);
    return true;
  }
  goes(V, own, lane, dt) {
    const { p } = V, { car, fares, sound, clock } = this.g, R = fares.ride, T = fares.talk;
    const others = T.busy || !!fares.asking || sound.left > 0.1 || fares.hush > 0.3;
    if (V.step === 'come') {
      const { x, z } = lane.test, far = V.t < SLOW && Math.hypot(x - car.x, z - car.z) > NEAR;
      if (far) V.late = V.t + LATE;
      if (far || Math.abs(car.v) > 0.5 || (others && V.t < (V.late ?? LATE))) return; // moving up to the line is all right
      const again = clock.now - this.last < REST * 1000;
      V.quiet = T.busy; // a story is not interrupted: it goes on while they blow, and the police speak all the same
      const secs = this.say(p, again ? 'again' : R && Math.random() < 0.4 ? 'both' : 'blow');
      if (again) return this.finish(V, { again: true });
      return (V.step = 'greet'), (V.t = -secs);
    }
    if (!V.quiet) fares.hush = Math.max(fares.hush, 0.6); // the passenger listens as well
    if (V.step === 'greet' && V.t > 0.2) return (V.step = 'blow'), (V.t = 0), this.blow(car);
    if (V.step === 'blow' && V.t > 2.6) {
      const luck = lucky(clock.now) ? 0.5 : 1; // after the coin of a vasilopita. Whoever drives through pays all the same
      V.meter ??= R?.rig > 1 && Math.random() < SEEN * luck; // only while it runs, for a passenger (`rig` in fares.js): in an empty cab there is nothing to see. That comes first, and then nothing else is written down
      V.cash ??= !V.meter && lacks() && Math.random() < CASH * luck; // no POS. Apart from the rest, so that buying one is worth something here as well
      V.caught ??= V.meter || V.cash || Math.random() < SHARE * luck;
      if (V.caught && V.quiet && others && V.t < 2.6 + LATE) return; // that they have to hear
      const more = V.meter ? this.charge('Πρόστιμο για το ταξίμετρο', DEAR) : V.cash ? this.charge('Πρόστιμο, δεν έχετε POS') : V.caught ? this.charge('Πρόστιμο') : {}, dear = !V.caught ? '' : !more.fine ? 'broke' : V.meter ? 'meter' : V.cash ? 'pos' : this.reason(R);
      if (V.meter && more.fine) more.meter = true;
      if (V.cash && more.fine) more.pos = true;
      this.say(p, dear || ((R?.hits ?? 0) > 2 ? 'dents' : christmas(clock.now) && Math.random() < 0.35 ? 'feast' : 'zero'));
      this.finish(V, more);
    }
  }
  /** What they are fined for, since it is not for drinking: what is true at the moment, if anything is. */
  reason(R) {
    const { smoker } = this.g.cabin;
    if (smoker?.on && !smoker.cigar) return 'smoke';
    return R && !R.p.guest && !R.host && Math.random() < 0.35 ? 'belt' : 'fined';
  }
  finish(V, more) {
    this.done.add(V.p.o.id), (this.last = this.g.clock.now), (this.visit = null);
    this.g.record.note('check', { secs: Math.round(V.waits), ...more });
  }
  /** One of their lines, from the window or (far) called from the street. While the passenger is talking their words stand below, and this goes to the side, unless a fine stands there. Returns how many seconds it takes. */
  say(p, what, far) {
    const { hud, sound, fares } = this.g, other = fares.ride?.p.voice, voice = p.voice === other ? VOICES.find((v) => v !== other) : p.voice, line = pick([...SAY[what], ...(TALK.police?.[what] || [])], this.said);
    if (fares.talk.busy && !FINES.includes(what)) hud.toast(`Τροχαία: ${line}`, 4.5);
    else hud.subtitle(line, 'Τροχαία');
    return (!sound.listening && sound.say(line, voice, far ?? 'soft')) || 0.8 + line.length * 0.055;
  }
  /** A long breath into the tube, and what the machine makes of it. */
  blow({ x, z }) {
    const { sounds } = this.st;
    sounds.once(x, z, 0.32, (A, t, o) => {
      sounds.puff(A, t, o, 1500, 0.5, 1.8, 0.7, 'bandpass', 800), sounds.puff(A, t, o, 4200, 0.8, 1.7, 0.18, 'bandpass', 3000);
      sounds.note(A, t + 0.15, o, 1870, 1.6, 0.05, 'square', 1870, 0.02);
      for (const k of [2, 2.18]) sounds.note(A, t + k, o, 2490, 0.12, 0.16, 'square');
    });
  }
}
