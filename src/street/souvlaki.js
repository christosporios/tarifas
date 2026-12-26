// The grills that have their spit out on the pavement (which ones: world/grills.js). It turns, smokes and sizzles from eleven until four in the morning, and beside it stands the one who cuts from it.
// Whoever stops the cab there has him come over with a pita in white paper. Before any other shop whose sign says souvlaki he comes out of the door, at any hour, and when the cab stands so close that there is
// no room for him he hands it out of the window. What happens to it is in cab/souvlaki.js and game/souvlaki.js.
import * as THREE from 'three';
import { TALK } from '#talk';
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { bought } from '../game/bought.js';
import { wording } from '../game/local.js';
import { may, NEAR, REFUSE, SAY, TAKE, turning, YES } from '../game/souvlaki.js';
import { Kit } from './kit.js';
import { Seller } from './seller.js';

const PACE = 1.8, AWAY = 22; // m/s; metres from the grill until a driver who has had his answer may be asked there again
const SEEN = [8, 34, 16]; // from how far ahead of the cab to how far a passenger points at one, and how far to the side, in metres
const REACH = 5.5, TURNS = 60, SMOKES = 75, WET = 0.55; // metres of pavement between the spit and the street, for one can stop only there; how near a cab has to be for it to turn and to smoke; and how much rain is too much
const SPIN = 0.55; // radians in a second
const SPIT = [0.05, -0.34], MAN = -1.03; // where on the counter the meat turns, ahead and along it, and where he stands, beyond its end
const HANDS = [0.47, 1.22, 0.19]; // metres before him, above the ground and to either side, as in folk.js
const WHITE = 0xf2f1ec, STEEL = 0xc3c7c9;

/** The counter: x is forward, and its back is to the wall of the shop. The meat stands on it by itself, because it turns. */
export function counter() {
  const k = new Kit(), steel = { rough: 0.24 }, dark = { rough: 0.7 }, [sx, sz] = SPIT;
  k.box(0.5, 0.08, 1.2, -0.02, 0, 0, 0x26282a, dark).box(0.56, 0.78, 1.28, 0, 0.08, 0, STEEL, steel).slab(0.62, 0.035, 1.34, 0.01, 0.86, 0, 0.02, 0xd3d6d7, { rough: 0.2 });
  for (const z of [-0.32, 0.32]) k.box(0.008, 0.64, 0.58, 0.281, 0.14, z, 0xb6babc, { rough: 0.3 }).box(0.022, 0.016, 0.3, 0.29, 0.7, z, 0x6d7275, steel);
  // what roasts it: a tall fire behind it, with a grating before it
  k.box(0.09, 0.8, 0.4, sx - 0.27, 0.895, sz, 0x9ea3a6, steel).box(0.3, 0.03, 0.12, sx - 0.12, 1.665, sz, 0x9ea3a6, steel);
  for (const s of [-1, 1]) k.sheet(0.155, 0.62, sx - 0.222, 0.97, sz + s * 0.085, 0xff5a1e, { glow: 11.3, rough: 1 }), k.box(0.13, 0.74, 0.012, sx - 0.2, 0.92, sz + s * 0.2, 0xaeb3b6, steel);
  for (let i = 0; i < 6; i++) k.tube([sx - 0.212, 1.0 + i * 0.11, sz - 0.165], [sx - 0.212, 1.0 + i * 0.11, sz + 0.165], 0.004, 0.004, 0x3a3634, dark, 4);
  k.tube([sx, 0.895, sz], [sx, 0.915, sz], 0.2, 0.21, 0x84898c, steel, 20);
  // the coals, and what lies across them
  k.box(0.46, 0.1, 0.5, 0, 0.895, 0.34, 0x33302e, { rough: -0.6 }).add(new THREE.PlaneGeometry(0.41, 0.45).rotateX(-Math.PI / 2).translate(0, 0.998, 0.34), 0xc23a14, { glow: 10.45, rough: 1 });
  for (let i = 0; i < 26; i++) k.at(-0.18 + 0.07 * (i % 6) + 0.02 * ((i * 7) % 3), 0.99, 0.13 + 0.1 * Math.floor(i / 6) + 0.017 * ((i * 5) % 4), i).box(0.05, 0.018, 0.04, 0, 0, 0, i % 3 ? 0x2a2523 : 0x7d7672, dark), (k.m = null); // some of them are out
  for (let i = 0; i < 6; i++) {
    const z = 0.155 + i * 0.074;
    k.tube([-0.2, 1.03, z], [0.29, 1.03, z], 0.003, 0.003, 0xd8bd8a, dark, 4);
    for (let j = 0; j < 5; j++) k.at(-0.15 + j * 0.068, 1.032, z, 0.3 * ((i * 5 + j * 3) % 4), 0, 0.4 * ((i + j) % 3)).box(0.044, 0.032, 0.034, 0, -0.016, 0, [0x7a4220, 0x94552b, 0x5c2f16][(i * 2 + j) % 3], { rough: 0.45 });
    k.m = null;
  }
  // pitas, and what goes into them
  for (let i = 0; i < 6; i++) k.tube([0.2, 0.896 + i * 0.013, 0.02], [0.2 + 0.004 * (i % 2), 0.907 + i * 0.013, 0.02], 0.088, 0.086, i % 2 ? 0xe2c48f : 0xd6b27a, dark, 14);
  for (const [z, c] of [[-0.6, 0xc62d22], [-0.535, 0xe3b01f]]) k.at(0.2, 0.895, z).lathe([[0, 0], [0.026, 0.002], [0.027, 0.12], [0.012, 0.145], [0.005, 0.18], [0, 0.18]], c, { rough: 0.35 }, 10), (k.m = null);
  return k.done();
}

/** The meat on its spit: slice upon slice, wider towards the top, browner where the knife has not been for a while. It stands on the counter at the origin. */
export function gyros() {
  const k = new Kit(), rows = 15, n = 16, P = [], C = [], I = [], hue = new THREE.Color(), rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  const brown = [0x5a2c12, 0x7d431d, 0x9d5f2f, 0xb97b45].map((c) => new THREE.Color(c));
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= n; j++) {
    const t = i / rows, a = (j / n) * Math.PI * 2, r = i === 0 || i === rows ? 0.03 : (0.085 + 0.085 * t ** 0.8 - 0.03 * Math.max(0, t - 0.85) / 0.15) * (1 + (i % 2 ? 0.05 : -0.04)) * (0.93 + 0.1 * rnd(j % n, 3) + 0.05 * rnd(i, j % n)) * (Math.cos(a - 0.7) > 0.72 ? 0.86 : 1); // the last cut
    P.push(Math.cos(a) * r, 0.06 + t * 0.56, Math.sin(a) * r);
    hue.copy(brown[Math.floor(rnd(i * 3 + 1, j % n) * 3) + (Math.cos(a - 0.7) > 0.72 ? 1 : 0)]), C.push(hue.r, hue.g, hue.b);
    if (i < rows && j < n) { const p = i * (n + 1) + j; I.push(p, p + n + 1, p + 1, p + 1, p + n + 1, p + n + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)), g.setIndex(I), g.computeVertexNormals();
  k.add(g, 0xffffff, { rough: 0.38, glow: 10.06 });
  k.tube([0, 0, 0], [0, 0.77, 0], 0.007, 0.007, STEEL, { rough: -0.3 }, 6).ball(0, 0.655, 0, 0.062, 0.05, 0.062, 0xc23a22, { rough: 0.3 }, 10).ball(0, 0.71, 0, 0.034, 0.03, 0.034, 0xe9dfe6, { rough: 0.4 }, 8);
  return k.done();
}
/** What he comes with: a pita rolled in white paper, upright in his hand. */
export function pita() {
  const k = new Kit();
  k.lathe([[0.001, -0.075], [0.021, -0.073], [0.031, 0.035], [0.034, 0.047], [0.03, 0.03]], WHITE, { rough: 0.8 }, 12).tube([0, 0, 0], [0, 0.085, 0], 0.028, 0.034, 0xd6ad70, { rough: 0.8 }, 12);
  for (let i = 0; i < 8; i++) k.ball(Math.cos(i * 2.4) * 0.019, 0.088 + (i % 3) * 0.004, Math.sin(i * 2.4) * 0.019, 0.011, 0.008, 0.011, [0x7d431d, 0xe6c04a, 0xc6392a, 0x8f5227, 0xf3f0e4, 0xe6c04a, 0x9a4f8a, 0x7d431d][i], { rough: 0.5 }, 6);
  return k.done();
}
/** Paper cap and apron, for somebody of the walkers' size who stands at the origin and looks to +x. */
export function papercap() {
  return new Kit().at(-0.004, 1.66, 0, 0, 0.09, 0, [1.17, 1, 0.98]).lathe([[0.066, 0.014], [0.107, 0], [0.112, 0.1], [0.105, 0.1], [0.094, 0.094], [0, 0.1]], WHITE, { rough: 0.9 }, 16).done();
}
/** top and foot: how wide it is, to either side. */
export function apron(colour = 0xe9e8e2, top = 0.17, foot = 0.215) {
  const k = new Kit(), g = new THREE.CylinderGeometry(top, foot, 0.72, 14, 1, true, Math.PI / 2 - 1.15, 2.3).scale(1, 1, 1.05).translate(0.004, 0.93, 0);
  return k.add(g, colour, { rough: 0.95 }).done();
}
export const grillModels = () => ({ counter: counter(), gyros: gyros(), pita: pita(), papercap: papercap(), apron: apron() });

/** Always the same type, wherever he stands. */
export function cook(who) {
  who.top.set(0xe8e6df), who.legs.set(0x2b2d33), who.hair.set(0x1d1916), who.skin.set(0xc9976f);
  who.size = 1.01, who.kind = [1.09, 0, 0, 0];
  return who;
}

/** All of them that are near enough to be there. */
export class Grills {
  constructor(street) {
    this.st = street;
    this.of = new Map(); // detail of a piece -> those in it
    this.puff = null; // the smoke is that of the nearest one
  }
  get all() { return [...this.of.values()].flat(); }
  /** One that whoever sits in the cab sees coming, with its man there. */
  get ahead() {
    const { car } = this.st.g, c = Math.cos(car.h), s = Math.sin(car.h);
    return this.all.find((q) => { const dx = q.x - car.x, dz = q.z - car.z, u = dx * c + dz * s; return q.man && !q.away && u > SEEN[0] && u < SEEN[1] && Math.abs(dz * c - dx * s) < SEEN[2]; });
  }
  update(dt, frame) {
    const { st } = this, { city, car, clock, weather } = st.g;
    if (city.version !== this.version) {
      this.version = city.version;
      const now = new Set();
      for (const c of city.chunks.values()) if (c.detail === 'on' && c.d.grills?.length) now.add(c.d), this.of.has(c.d) || this.of.set(c.d, this.places(c));
      for (const [d, list] of this.of) if (!now.has(d)) list.forEach((q) => this.shut(q)), this.of.delete(d);
    }
    const check = frame % 30 === 0, open = check && turning(clock.hour) && weather.rain < WET;
    let near = null, least = SMOKES;
    for (const q of this.all) {
      if (check && open !== !!q.man && !q.away) open ? this.set(q) : this.shut(q);
      if (!q.man) continue;
      const d = Math.hypot(q.x - car.x, q.z - car.z);
      if (d < least) (near = q), (least = d);
      if (d > TURNS || !q.meat) continue;
      (q.meat.h += dt * SPIN), st.things.set(q.meat);
    }
    if (near) st.sounds.keep('sizzle', near.x, near.z, 0.02, 5);
    if (near === this.puff?.of) return;
    if (this.puff) st.puffs.drop(this.puff.it);
    this.puff = near && { of: near, it: st.puffs.add(near.x, near.y + 1.25, near.z, 'smoke', 0.42) };
  }
  /** Where in this piece there is room, and a street from which one can stop. */
  places(c) {
    const { places, k } = this.st, { nav } = places, out = [], S = c.d.grills;
    for (let i = 0; i < S.length && out.length < (k < 0.7 ? 1 : 2); i += 4) {
      const [x, z, nx, nz] = S.slice(i, i + 4), h = Math.atan2(nz, nx), at = (u, v) => [x + nx * u - nz * v, z + nz * u + nx * v], [mx, mz] = at(0.04, MAN), road = nav.nearest(x, z, 24, (e) => e.main && e.cls < 6);
      if (!road || road.d - road.e.hw > REACH || !places.clear(x, z, 0.3, 0.2) || !places.clear(...at(0.1, 0.5), 0.2, 0.2) || !places.clear(mx, mz, 0.25, 0.22) || ![[x, z], at(0.4, 0), [mx, mz]].every((p) => nav.offRoad(...p) && places.paved(...p))) continue;
      out.push({ x, z, h, y: places.y(x, z), mx, mz, c, man: null, away: false });
      places.spot(c, x, z, 0.45, ...at(0, 0.45), 0.36);
    }
    return out;
  }
  set(q) {
    const { things, folk, places } = this.st, { x, y, z, h, mx, mz } = q, c = Math.cos(h), s = Math.sin(h), [u, v] = SPIT;
    q.counter = things.put('counter', x, y, z, h, { blob: [0.95, 1.6], far: 130 });
    q.meat = things.put('gyros', x + c * u - s * v, y + 0.915, z + s * u + c * v, h, { far: 130 });
    q.man = folk.add('hold', mx, places.y(mx, mz), mz, h + Math.PI / 2 - 0.12);
    cook(q.man.look), this.dress(q);
  }
  /** What he wears stays with him, unless he is on his way to a cab: then it goes along (Souvlaki.dress). */
  dress(q) {
    const { things } = this.st, { x, y, z, h, look } = q.man;
    q.wears = ['papercap', 'apron'].map((name) => things.put(name, x, y, z, h, { s: look.size, far: 70 }));
  }
  shut(q) {
    const { things, folk } = this.st;
    if (!q.man) return;
    things.drop(q.counter), things.drop(q.meat), q.wears?.forEach((it) => things.drop(it)), folk.drop(q.man);
    q.counter = q.meat = q.man = q.wears = null;
  }
}

export class Souvlaki extends Seller {
  constructor(street) {
    super(street, { pace: PACE, says: wording(SAY, TALK.snack.say), who: 'Ψήστης', take: TAKE });
    this.ware = 'souvlaki';
    this.voice = 'stavros';
    this.grill = null; // whose man comes, if there is one
    this.place = this.served = null; // where he comes from, and where the driver has been answered
  }
  far({ x, z }) { return Math.hypot(x - this.g.car.x, z - this.g.car.z); }
  get offer() { return bought.since('souvlaki', this.g.clock.now) < Infinity ? 'again' : 'souvlaki'; }
  update(dt, playing) {
    if (this.served && this.far(this.served) > AWAY) this.served = null;
    super.update(dt, playing);
  }
  may() {
    const { fares, clock } = this.g;
    this.wait = 0.4; // that is soon enough
    if (this.served || fares.state !== 'free') return false;
    this.grill = this.st.grills.all.filter((q) => q.man && this.far(q) < NEAR).sort((a, b) => this.far(a) - this.far(b))[0] || null;
    this.shops = this.doors('hatches', NEAR);
    return !!(this.grill || this.shops.length) && !may({ ...this.facts, money: fares.money, since: bought.since('grill', clock.now) });
  }
  come() {
    const found = this.fromSpit() || this.fromShop(), { things } = this.st;
    if (!found) return void (this.wait = 1.2);
    const him = { phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, on: false, ...found };
    him.pita = things.put('pita', him.x, -50, him.z, 0, { far: 50, s: 1.3 });
    this.g.sound.preload([...this.says[this.offer], ...this.says.souvlaki_sold], this.voice);
    this.who.push(him), this.g.people.actors.push(him);
    this.hold(him, true);
    this.go('come');
  }
  /** The one at the spit. */
  fromSpit() {
    const { grill } = this, man = grill?.man, path = man && this.across(man);
    if (!path) return null;
    this.place = grill;
    grill.away = man.off = true; // it is he who walks now
    const { x, z, h, look } = man, { wears } = grill;
    grill.wears = null;
    return { x, z, h, look, wears, way: path, home: [...path.slice(0, -1).reverse(), [x, z]] };
  }
  /** Out of the nearest shop from which there is a way. */
  fromShop() {
    const found = this.through(this.shops);
    if (!found) return null;
    const { shop, from: [x, z], way, home } = found, h = Math.atan2(shop.nz, shop.nx), who = cook(look());
    (this.grill = null), (this.place = shop);
    return { x, z, h, look: who, way, home, wears: ['papercap', 'apron'].map((name) => this.st.things.put(name, x, -50, z, h, { s: who.size, far: 70 })) };
  }
  asks(to, [yes], ask) { super.asks(to, [yes, REFUSE], ask, YES); }
  answer(i, late) {
    this.late = late;
    super.answer(i, late);
    this.served = this.place;
    if (!bought.bites) bought.call('grill', this.g.clock.now);
  }
  /** door: out of a shop, and not from a spit. */
  note(what) { super.note({ ...what, ...(!this.grill && { door: true }) }); }
  say(what) { super.say(what === 'no' && this.late ? 'late' : what); }
  /** Nobody counts when he was last there: that depends on where the driver stops. */
  met() {}
  /** Nor does a no to him keep the street seller away for longer. */
  refused() {}
  /** It is in the cab now. */
  sold() {
    const [him] = this.who;
    this.st.things.drop(him.pita), (him.pita = null);
    bought.call('souvlaki', this.g.clock.now);
  }
  /** Back to his fire. */
  leave() {
    if (this.step === 'ask') this.g.fares.answers.drop(this.asked), (this.served = this.place);
    const [him] = this.who;
    (him.way = [...him.home]), (him.off = true);
    this.go('go');
  }
  dress(k) {
    const { things } = this.st, c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size, [u, y, w] = HANDS, low = sink(k);
    for (const it of k.wears || []) if (it) things.set(Object.assign(it, { x: k.x, y: k.y + low * z, z: k.z, h: k.h }));
    if (k.pita) things.set(Object.assign(k.pita, { x: k.x + (c * u - s * w) * z, y: k.y + (y + low) * z, z: k.z + (s * u + c * w) * z, h: k.h }));
  }
  clear() {
    const { grill } = this, { things } = this.st;
    for (const k of this.who) things.drop(k.pita), k.wears?.forEach((it) => things.drop(it));
    if (grill) (grill.away = false), grill.man && ((grill.man.off = false), this.st.grills.dress(grill));
    super.clear();
  }
}
