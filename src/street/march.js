// The πορεία: a crowd that walks down an avenue behind its banners, one who knows the slogans, one with a drum, and police who are in no hurry.
// Which avenue, when and for what: src/game/shut.js. Where each of them is follows from the city's clock; for a cab they step aside, and so does the banner.
import * as THREE from 'three';
import { skull } from '../actors/body.js';
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { Kit } from './kit.js';
import { BACK, chance, dice, FIRST, MARCH, PIC, smooth } from './paper.js';
import { answers } from './rally.js';

const WIDE = 5.6; // metres, a banner
const ROWS = [0, 14, 31, 48, 65, 82]; // how far behind the first people the banners are
const HOLD = 5; // people at each of them
const THICK = 7.6; // people to each metre of the march, where the computer is fast enough
const BIG = { b: 7.6, wide: 2.5 }; // what four of them carry behind the first banner, and how much room it needs
const BURNS = 40_000, EVERY = 23_000; // milliseconds: red smoke, and how often somebody lights another
const RIOT = { top: 0x23302a, legs: 0x1e2824 }, TRAFFIC = { top: 0xa9bfd2, legs: 0x18202e };

// ---------------------------------------------------------------- models
function banner(n) {
  const k = new Kit(), sag = (g) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) - 0.07 * Math.cos((P.getZ(i) / WIDE) * Math.PI * 4) ** 2 * (0.4 + P.getY(i) * 0.4)); g.computeVertexNormals(); return g; };
  const sway = (x, y, z) => 0.08 * Math.sin(((z / WIDE) * 2 + 1) * Math.PI) ** 2;
  k.add(sag(new THREE.PlaneGeometry(WIDE, 1.02, 20, 2).rotateY(Math.PI / 2).translate(0, 1.04, 0)), 0xffffff, { pic: PIC.banner(n), rough: 0.95, sway });
  k.add(sag(new THREE.PlaneGeometry(WIDE, 1.02, 20, 2).rotateY(-Math.PI / 2).translate(-0.01, 1.04, 0)), n % 3 === 1 ? 0x8e1a1c : 0xdcd6c6, { rough: 0.95, sway });
  for (const z of [-WIDE / 2, 0, WIDE / 2]) k.tube([-0.03, 0.45, z], [-0.03, 1.68, z], 0.014, 0.014, 0xb58a55, {}, 5);
  return k.done();
}
const placard = (n) => new Kit().tube([-0.02, 0.9, 0], [-0.02, 2.25, 0], 0.012, 0.012, 0xb58a55, {}, 5).sheet(0.54, 0.66, 0.002, 1.88, 0, 0xffffff, { pic: PIC.placard(n) }).sheet(0.54, 0.66, -0.008, 1.88, 0, 0xb39b72).done();
function drum() {
  const k = new Kit().at(0.36, 0.98, 0, 0, 0.25);
  k.tube([0, -0.17, 0], [0, 0.17, 0], 0.25, 0.25, 0xb3261e, { rough: 0.35 }, 18);
  for (const y of [-0.17, 0.17]) k.ring(0, y, 0, 0.25, 0.014, 0xd9dcde, { rough: -0.3 }, 18);
  k.tube([0, 0.172, 0], [0, 0.178, 0], 0.24, 0.24, 0xefeadc, { rough: 0.6 }, 18).at();
  for (const z of [-0.16, 0.16]) k.tube([0.1, 1.2, z], [0.34, 1.19, z * 0.7], 0.009, 0.007, 0xc9a26a, {}, 5);
  return k.done();
}
const flag = (n) => new Kit().tube([-0.02, 0.85, 0], [-0.02, 3.35, 0], 0.014, 0.012, 0xb58a55, {}, 5).add(new THREE.PlaneGeometry(1.35, 0.95, 8, 2).rotateY(Math.PI / 2).translate(0, 2.84, -0.69), 0xffffff, { pic: PIC.placard(24 + n), rough: 0.9, sway: (x, y, z) => 0.16 * Math.min(1, -z) }).done();
/** Red smoke comes out of this. */
const torch = () => new Kit().tube([-0.13, 0.03, 0], [0.13, 0.03, 0], 0.022, 0.022, 0xb3161b, {}, 6).ball(0.15, 0.04, 0, 0.05, 0.04, 0.04, 0xff5a3a, { glow: 14 }, 6).done();

/** What is much too large, see `bigs` in MARCH. */
function big(n) {
  const k = new Kit();
  k.slab(2.1, 0.07, 1.7, 0, 1.33, 0, 0.03, 0x8a6a42, { rough: 0.9 });
  for (const z of [-0.78, 0.78]) k.tube([-1.75, 1.3, z], [1.75, 1.3, z], 0.035, 0.035, 0xb58a55, {}, 6);
  MARCH.bigs[n](k, (i) => PIC.placard(24 + i));
  return k.done();
}
const loudhailer = () => new Kit().tube([0, 0, 0], [0.24, 0, 0], 0.03, 0.12, 0xe8e4da, { rough: 0.4 }, 16).tube([-0.05, 0, 0], [0, 0, 0], 0.035, 0.03, 0xb02a22, {}, 10).tube([0.03, -0.12, 0], [0.03, 0, 0], 0.014, 0.014, 0x1a1a1a, {}, 6).done();
/** What a riot policeman has with him: a helmet on the head, a shield against the leg and a coffee in one hand. */
function gear() {
  const k = new Kit();
  k.add(new THREE.SphereGeometry(0.135, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(1.05, 1.02, 0.92).translate(-0.008, 1.655, 0), 0x2e3a34, { rough: 0.25 });
  k.add(new THREE.SphereGeometry(0.15, 12, 4, Math.PI * 0.75, Math.PI * 0.5, Math.PI * 0.17, Math.PI * 0.2).scale(1, 1.02, 0.95).translate(0.006, 1.672, 0), 0x9fb0b8, { rough: 0.08 }); // the visor is up
  k.at(0.2, 0.02, -0.42, 0.25, 0.12).slab(0.035, 1.02, 0.54, 0, 0, 0, 0.016, 0x8fa3ad, { rough: 0.12 }).box(0.012, 0.12, 0.42, 0.022, 0.62, 0, 0x1c2c4c).at();
  k.lathe([[0, 0], [0.027, 0], [0.034, 0.095]], 0x4a2c18, { rough: 0.12 }, 10), k.parts.at(-1).translate(0.43, 1.2, 0.17);
  k.lathe([[0.034, 0.095], [0.037, 0.13], [0, 0.135]], 0xc9a177, { rough: 0.5 }, 10), k.parts.at(-1).translate(0.43, 1.2, 0.17);
  k.tube([0.43, 1.3, 0.17], [0.4, 1.42, 0.18], 0.0035, 0.0035, 0xd23a2e, {}, 4);
  return k.done();
}
/** A cap with a peak: white for the traffic police. The middle of the head is at x = 0, see skull() in actors/body.js; its band is closed from below, up to the head. */
export const cap = (colour = 0xf2f2ee) => new Kit().at(0, 1.69, 0, 0, 0.05, 0, [1.07, 1, 0.97]).lathe([[0.056, 0.006], [0.1, -0.02], [0.105, -0.017], [0.106, 0.022]], 0x1a2338, {}, 20).lathe([[0.103, 0.02], [0.13, 0.068], [0.126, 0.08], [0, 0.09]], colour, { rough: 0.6 }, 20)
  .at(0.112, 1.681, 0, 0, -0.24).slab(0.09, 0.012, 0.155, 0, 0, 0, 0.042, 0x101216, { rough: 0.2 }).at().done();

export function* marchModels() {
  const all = { drum: drum(), hailer: loudhailer(), gear: gear(), cap: cap(), torch: torch() };
  for (const n of [...MARCH.banners.flat().keys(), ...BACK.map((_, i) => FIRST + i)]) (all['banner' + n] = banner(n)), yield;
  for (const n of MARCH.placards.flat().keys()) (all['placard' + n] = placard(n)), yield;
  for (let n = 0; n < MARCH.bigs.length; n++, yield) (all['flag' + n] = flag(n)), (all['big' + n] = big(n));
  return all;
}

/** Room for a banner beside what drives through: gaps [from, to] taken out of -half to half. Returns the middle and the width. */
export function squeeze(half, gaps, wide = WIDE) {
  let free = [[-half, half]];
  for (const [a, b] of gaps) free = free.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]].filter(([p, q]) => q - p > 0.01));
  if (!free.length) return [0, 0.5];
  const [p, q] = free.reduce((m, f) => (Math.min(f[1] - f[0], wide) > Math.min(m[1] - m[0], wide) + 0.01 ? f : m)), w = Math.min(wide, q - p);
  return [Math.min(Math.max(0, p + w / 2), q - w / 2), Math.max(0.5, w)];
}

// ---------------------------------------------------------------- the march
export class March {
  constructor(closed) {
    Object.assign(this, { kind: 'march', cl: closed, folk: [], rows: [], guards: [], smoke: new Map() });
  }
  enter(o) {
    const { k } = this.cl, seed = o.id * 733, half = (this.half = Math.min(5.4, Math.min(...o.way.map((l) => l.e.hw)) - 0.7));
    let i = 0;
    const man = (b, v, more) => {
      const q = seed + i++;
      return { b, v, seed: q, look: look(dice(q)), phase: chance(q, 1) * 6, stride: 0, wave: 0, side: v + (chance(q, 2) - 0.5) * 3 > 0 ? 1 : -1, come: chance(q, 3), go: chance(q, 4), ...more };
    };
    this.o = o;
    const from = ROWS.filter((b) => b < o.tail - 12), others = [FIRST + 2 + (seed % (BACK.length - 2)), FIRST, FIRST + 1];
    this.rows = from.map((b, n) => ({ b, name: 'banner' + (n < 3 ? o.cause * 3 + n : others[n - 3]), v: 0, w: WIDE, wide: WIDE }));
    this.folk = this.rows.flatMap((r, n) => Array.from({ length: HOLD }, (_, j) => man(r.b + 0.36, 0, { hold: true, row: n, frac: (j / (HOLD - 1) - 0.5) * 0.94, come: 0.1 * chance(j, n), go: 0.3 + 0.2 * chance(j, n) })));
    this.folk.push((this.lead = man(-2.6, 1.1, { hold: true, back: true, thing: 'hailer', come: 0 })));
    for (const [b, v] of [[2.1, -1.5], [16.2, 1.3], [50, -1.2]]) if (b < o.tail - 4) this.folk.push(man(b, v, { hold: true, thing: 'drum', come: 0.1 }));
    // four of them carry something, all in step
    const all = { hold: true, row: this.rows.length, side: 1, come: 0.05, go: 0.2 };
    for (const [b, by] of [[-1.35, -0.93], [-1.35, 0.93], [1.35, -0.93], [1.35, 0.93]]) this.folk.push(man(BIG.b + b, by, { ...all, by, phase: 0 }));
    this.rows.push({ ...BIG, name: 'big' + o.cause, v: 0, w: BIG.wide, whole: this.folk.at(-1) });
    // everybody else, however many there are: close together behind each banner, and then fewer and fewer
    const full = [1.5, 1.25, 1.1, 1, 0.9, 0.7], blocks = from.map((b, n) => [b + 1.4, (from[n + 1] ?? o.tail + 0.8) - 0.9, full[n]]), sum = blocks.reduce((s, [a, b, f]) => s + (b - a) * f, 0), many = THICK * o.tail * k ** 1.35;
    let j = 0;
    for (const [a, z, f] of blocks) for (let n = Math.round((many * (z - a) * f) / sum); n > 0; n--) {
      const b = a + (z - a) * ((++j * 0.6180339) % 1) ** 1.2, q = chance(seed, j);
      let v = (((j * 0.7548777) % 1) * 2 - 1) * half;
      if (Math.abs(b - BIG.b) < 2.4 && Math.abs(v) < 1.7) v = Math.sign(v) * (1.7 + Math.abs(v) * ((half - 1.7) / 1.7)); // around what is carried
      this.folk.push(man(b + (chance(seed, j + 5000) - 0.5) * 0.4, v, q < 0.17 ? { hold: true, thing: 'placard' + (o.cause * 4 + (j % 4)) } : q < 0.25 ? { hold: true, thing: 'flag' + o.cause, tilt: chance(seed, j + 7000) * 1.6 - 0.8 } : { fist: chance(seed, j + 9000) < 0.55 }));
    }
    this.guards = [], (this.look = 0);
  }
  leave() {
    const { things } = this.cl;
    for (const p of [...this.folk, ...this.guards, ...(this.officers ?? [])]) things.drop(p.it), (p.it = null);
    for (const r of this.rows) things.drop(r.it), (r.it = null);
    for (const b of this.barriers ?? []) things.drop(b.it);
    for (const n of this.smoke.keys()) this.quench(n);
    (this.barriers = this.gaps = this.officers = null), (this.folk = []), (this.rows = []), (this.guards = []);
  }
  /** Dressed alike, no long coats and no bags. */
  uniform(seed, { top, legs }) {
    const l = look(dice(seed));
    return l.top.set(top), l.legs.set(legs), (l.kind = [Math.max(1, l.kind[0]), 0, 0, 0]), (l.size = Math.max(0.97, l.size)), l;
  }
  /** Room for the riot police on the pavement, where the march comes by: one place looked at in each picture. */
  post(o) {
    const { cl } = this, side = this.look % 2 ? 1 : -1, s = o.len * 0.62 + ((this.look >> 2) + 1) * ((this.look >> 1) % 2 ? 3 : -3), q = o.at(Math.min(o.len - 20, Math.max(20, s)));
    this.look++;
    if (!cl.g.people.path(q.e, side * q.dir)) return;
    const v = side * (q.e.hw + 1.25), x = q.x - q.dz * v, z = q.z + q.dx * v;
    if (!cl.st.places.clear(x, z, 1.5, 0.8) || !cl.nav.offRoad(x, z)) return;
    this.look = 99;
    this.guards = [[-1.35, 0.1, 0.5], [-0.62, 0.45, -0.1], [0.2, 0.5, 0.15], [0.95, 0.2, -0.5], [1.7, -0.25, -1], [-2.1, 0.4, 0.3], [2.4, 0.45, -0.2], [3.1, 0.1, 0.4], [-2.9, 0.15, -0.6]].slice(0, cl.k < 0.3 ? 3 : cl.k < 0.7 ? 5 : 9).map(([u, w, turn], i) => ({
      x: x + q.dx * u - q.dz * side * w, z: z + q.dz * u + q.dx * side * w, h: Math.atan2(-side * q.dx, side * q.dz) + turn * side, look: this.uniform(o.id * 91 + i, RIOT), phase: i, stride: 0, wave: 0, hold: true, up: 0.14, thing: 'gear',
    }));
  }

  update(dt, ms) {
    const { cl, o } = this, { things, city } = cl, { car } = cl.g;
    cl.bars(this, o, ms > o.set - 8000 && ms < o.open - 4000);
    this.tick = (this.tick || 0) + 1;
    const span = o.span(ms);
    if (!span) return this.fade();
    if (this.look < 48) this.post(o);
    const head = span[1], going = ms > o.go && ms < o.done;
    // out of the side streets and the arcades, and at the end back into them: how far, 0 to 1
    const here = (p) => { const from = o.set + p.come * (o.go - o.set - 7500), to = o.done + p.go * 8000; return smooth(from, from + 6500, ms) * (1 - smooth(to, to + 6500, ms)); };
    for (const r of this.rows) this.carry(r, o.at(head - r.b, (r.q ??= {})), r.whole && here(r.whole), dt, ms);
    const says = going ? answers(ms, 2) : -1, beat = says < 0 ? 0 : Math.abs(Math.sin(says * Math.PI * 4));
    for (const p of this.folk) {
      p.wait = (p.wait || 0) + dt;
      if (p.nth !== undefined && (this.tick + p.seed) % 3 && !p.off) continue; // far away: a third of them in each picture
      const step = p.wait, a = here(p);
      p.wait = 0;
      if (a <= 0) { if (p.it) things.drop(p.it), (p.it = null); p.cx = undefined; continue; }
      const q = o.at(head - p.b, (p.q ??= {})), row = this.rows[p.row], v = row ? row.v + (p.by ?? p.frac * row.w) : p.v, out = p.side * (q.e.hw + 2.7), w = out + (v - out) * a;
      const x = q.x - q.dz * w, z = q.z + q.dx * w, moves = a < 1, along = Math.atan2(q.dz, q.dx), aside = Math.atan2(p.side * q.dx, -p.side * q.dz);
      const want = moves ? (ms < o.go ? aside + Math.PI : aside) : along + (p.back ? Math.PI : 0) + (row ? 0 : 0.12 * Math.sin(ms / 1700 + p.seed));
      p.turn = (p.turn ?? want) + Math.atan2(Math.sin(want - (p.turn ?? want)), Math.cos(want - (p.turn ?? want))) * Math.min(1, step * 4);
      // fists in the air while the crowd answers, see rally.js. Not all of them can be bothered each time
      const fist = p.fist && !moves && says >= 0 && (Math.floor(ms / 28_000) + p.seed) % 3 < 2;
      p.lift = Math.max(0, Math.min(1, (p.lift || 0) + (fist ? step : -step) * 2));
      p.wave = smooth(0, 1, p.lift) * (1 + 0.17 * beat); // well above the head: any lower and the arm would stick out sideways
      p.up = Math.abs(w) > q.e.hw ? 0.14 : 0;
      cl.person(p, x, z, p.turn, step, o, this.half + 1.5, !!row);
      cl.draw(p);
      if (!p.thing) continue;
      const c = Math.cos(p.h), s = Math.sin(p.h), f = p.thing === 'hailer' ? 0.36 : p.thing === 'drum' ? 0 : 0.42, up = p.thing === 'hailer' ? 1.5 : 0, g = f > 0.4 ? 0.18 : 0; // a placard is in the right hand
      this.hold(p, p.x + c * f - s * g, p.z + s * f + c * g, p.h + (p.tilt || 0), up, 170, p.tilt === undefined ? 0 : 0.17 * Math.sin(ms / 800 + p.seed));
    }
    this.burn(head, ms);
    for (const p of this.guards) {
      cl.person(p, p.x0 ??= p.x, p.z0 ??= p.z, (p.h0 ??= p.h) + 0.14 * Math.sin(ms / 2300 + p.phase * 2), dt, o, 0);
      cl.draw(p), this.hold(p, p.x, p.z, p.h, 0, 110);
    }
    this.police(dt, ms);
    this.noise(dt, ms, head, going);
  }
  /** What somebody carries. */
  hold(p, x, z, h, up, far, r = 0) {
    const { things, city } = this.cl, y = city.H(x, z) + up + (p.up || 0) + sink(p) * p.look.size;
    if (p.thing === 'cap') { const head = skull(p.look.kind[0]) * p.look.size; (x += Math.cos(h) * head), (z += Math.sin(h) * head); }
    if (!p.it) p.it = things.put(p.thing, x, y, z, h, { far, s: p.look.size });
    else Object.assign(p.it, { x, y, z, h, r, p: 0.04 * p.stride * Math.sin(p.phase) }), things.set(p.it);
  }
  fade() {
    for (const p of [...this.folk, ...this.rows, ...this.guards]) if (p.it) this.cl.things.drop(p.it), (p.it = null);
    for (const n of this.smoke.keys()) this.quench(n);
    if (this.officers) this.police(0, this.cl.nav.shut.now);
  }
  /** A banner goes to the side and folds as far as it must when somebody drives through. What four of them carry does not fold. come: how far they are out of their side street. */
  carry(r, q, come, dt, ms) {
    const { cl, o } = this, gaps = [];
    for (const m of cl.near) {
      const dx = m.x - q.x, dz = m.z - q.z, c = Math.abs(Math.cos(m.h) * q.dx + Math.sin(m.h) * q.dz), s = Math.sqrt(Math.max(0, 1 - c * c)), L = (m.len || 4.6) / 2, a = Math.abs(dx * q.dx + dz * q.dz), b = -dx * q.dz + dz * q.dx, wide = s * L + c * (m.hw || 0.9) + 0.45;
      if (a < c * L + s * 0.9 + (r.whole ? 5 : 1.4) + Math.abs(m.v || 0) * 0.9) gaps.push([b - wide, b + wide]);
    }
    const open = smooth(o.go - 5000, o.go - 1500, ms) * (1 - smooth(o.done, o.done + 2500, ms)), [v, w] = squeeze(this.half + 1.1, gaps, r.wide), step = dt * (r.whole ? 1.1 : gaps.length ? 5 : 1.6); // four people with a load do not jump
    r.v += Math.min(step, Math.max(-step, v - r.v)), (r.w += Math.min(step * 2, Math.max(-step * 2, w - r.w)));
    if (r.whole ? come <= 0 : open < 0.03) { if (r.it) cl.things.drop(r.it), (r.it = null); return; }
    const out = q.e.hw + 2.7, v1 = r.whole ? out + (r.v - out) * come : r.v, x = q.x - q.dz * v1, z = q.z + q.dx * v1, at = { x, z, y: cl.city.H(x, z), h: Math.atan2(q.dz, q.dx), s: r.whole ? 1 : [1, 1, Math.max(0.05, (r.w / WIDE) * open)] };
    if (r.whole) (at.y += 0.025 * Math.abs(Math.sin(r.whole.phase)) * r.whole.stride), (at.r = 0.02 * Math.sin(ms / 900));
    if (!r.it) r.it = cl.things.put(r.name, x, at.y, z, at.h, { far: 170, ...at });
    else Object.assign(r.it, at), cl.things.set(r.it);
  }
  /** At both ends one of the traffic police waves the cars on, beside the barriers. */
  police(dt, ms) {
    const { cl, o } = this;
    this.officers ??= this.gaps?.map((g, i) => ({ g, seed: i, look: this.uniform(o.id * 17 + i, TRAFFIC), phase: 0, stride: 0, wave: 0, thing: 'cap', h: g.h }));
    const on = ms > o.set - 8000 && ms < o.open - 3000;
    for (const p of this.officers ?? []) {
      if (on !== !!p.on && !cl.seen(p.g.x, p.g.z, 60)) p.on = on;
      if (ms > o.set && ms < o.done) p.on = true;
      if (!p.on || ms > o.clean) { if (p.it) cl.things.drop(p.it), (p.it = null); continue; }
      const f = (ms / 1000 + p.seed * 3) % 9;
      (p.wave = on ? smooth(0, 0.4, f) * (1 - smooth(4.6, 5, f)) : 0), (p.up = 0);
      cl.person(p, p.g.x, p.g.z, p.g.h + (f > 5 ? 0.5 * Math.sin((f - 5) * 1.57) : 0), dt, o, 0);
      cl.draw(p), this.hold(p, p.x, p.z, p.h, 0, 80);
      const turn = Math.floor((ms / 1000 + p.seed * 3) / 9);
      if (on && f < 0.5 && p.blown !== turn && (p.blown = turn) % 2) cl.st.sounds.whistle(p.x, p.z);
    }
  }
  /** Somebody lights red smoke and leaves it on the ground: the march walks away from it. */
  burn(head, ms) {
    const { cl, o } = this, now = Math.floor((ms - o.go) / EVERY), on = new Set();
    for (const n of cl.k > 0.7 ? [now, now - 1] : [now]) {
      const t = ms - o.go - n * EVERY, at = o.go + n * EVERY;
      if (n < 0 || t > BURNS || at > o.done) continue;
      on.add(n);
      let f = this.smoke.get(n);
      if (!f) {
        const q = o.at(o.span(at)[1] - 5 - chance(o.id, n) * (o.tail - 30)), v = (n % 2 ? 1 : -1) * (this.half - 0.4), x = q.x - q.dz * v, z = q.z + q.dx * v, y = cl.city.H(x, z);
        this.smoke.set(n, (f = { it: cl.things.put('torch', x, y, z, n, { far: 90 }), puff: cl.st.puffs.add(x, y + 0.1, z, 'flare', 0.05), k: 0 }));
      }
      const k = Math.round(20 * smooth(0, 5000, t) * (1 - smooth(BURNS - 7000, BURNS, t))) / 20;
      if (k !== f.k) (f.k = k), (f.puff.k = Math.max(0.05, k)), cl.st.puffs.lay();
    }
    for (const n of this.smoke.keys()) if (!on.has(n)) this.quench(n);
  }
  quench(n) {
    const { it, puff } = this.smoke.get(n);
    this.cl.things.drop(it), this.cl.st.puffs.drop(puff), this.smoke.delete(n);
  }
  noise(dt, ms, head, going) {
    const { cl, o, lead } = this, { car } = cl.g;
    if (ms < o.go - 6000 || ms > o.done + 4000) return;
    // the crowd is loudest where one is nearest to it
    let d = 1e9;
    const near = (this.near ??= {}), rear = o.at(head - o.tail * 0.8, (this.rear ??= {}));
    for (let b = 2; b < o.tail; b += 9) { const { x, z } = o.at(head - b, (this.q ??= {})), e = Math.hypot(x - car.x, z - car.z); if (e < d) (d = e), (near.x = x), (near.z = z); }
    cl.st.sounds.rally.hear({ cause: o.cause, ms, horn: lead.x === undefined ? near : lead, near, rear, loud: going ? 1 : 0.35 });
  }
}
