// The organ grinder in Plaka and round Ermou: a barrel organ in flowers and beads on two wheels, and whoever turns its handle. One hears it before one sees it.
// The tune is one turn of the barrel (tools/laterna.py). Where it is in it follows from the city's clock, so all who drive by hear the same.
import * as THREE from 'three';
import { load } from '../files.js';
import { look } from '../actors/people.js';
import { Kit } from './kit.js';
import { dice } from './paper.js';
import { unpack } from './rally.js';
import { Scene } from './seldom.js';

const HOURS = [10, 21], WET = 0.12;
export const LONG = 40.89, EDGE = 0.2; // seconds: one turn of the barrel, and what the file has of it at either end once more
const LOUD = 1, REACH = 14, HEARD = 130, UNDER = 0.55; // how loud, metres at which it is half of that, from where it is fetched and heard, and how much is left while somebody in the cab speaks
const TURN = 0.85; // turns of the handle in a second
const AXLE = [0.02, 1.16, 0.53]; // where the handle sits: metres ahead of the middle, up, and to the right

export function organ() {
  const k = new Kit(), red = 0x7c1c22, wood = 0x6b3a1c, gold = 0xc79a3a, cream = 0xefe3c4, W = 1, D = 0.42, B = 0.58, H = 0.92;
  k.slab(D, H, W, 0, B, 0, 0.03, red, { rough: 0.35 }).slab(D + 0.06, 0.045, W + 0.06, 0, B + H, 0, 0.03, wood, { rough: 0.4 }).slab(D + 0.05, 0.05, W + 0.05, 0, B - 0.03, 0, 0.03, wood, { rough: 0.4 });
  // what it stands on: two wheels, two legs, and shafts to pull it by
  for (const s of [-1, 1]) {
    k.at(-0.06, 0.27, s * 0.47).ring(0, 0, 0, 0.25, 0.018, 0x2a2320, { rough: 0.7 }, 22), k.parts.at(-1).applyMatrix4(new THREE.Matrix4().makeTranslation(0.06, -0.27, -s * 0.47)).rotateX(Math.PI / 2).translate(-0.06, 0.27, s * 0.47), (k.m = null);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a) * 0.245, q = Math.sin(a) * 0.245; k.tube([-0.06 - c, 0.27 - q, s * 0.47], [-0.06 + c, 0.27 + q, s * 0.47], 0.009, 0.009, gold, { rough: 0.5 }, 5); }
    k.tube([0.15, 0, s * 0.38], [0.15, B, s * 0.38], 0.018, 0.024, wood, {}, 7);
    k.tube([-0.15, B + 0.04, s * 0.4], [-0.72, B + 0.16, s * 0.34], 0.018, 0.015, wood, {}, 7);
  }
  k.tube([-0.06, 0.27, -0.47], [-0.06, 0.27, 0.47], 0.014, 0.014, 0x2a2320, {}, 6);
  // the front, which looks at the street: a frame with a vase of flowers, painted, and strings of beads
  const f = D / 2 + 0.004, flat = { rough: 0.55 };
  k.box(0.012, 0.6, 0.78, f, B + 0.2, 0, gold, { rough: 0.3 }).box(0.014, 0.54, 0.72, f + 0.002, B + 0.23, 0, cream, flat);
  k.ball(f + 0.009, B + 0.34, 0, 0.003, 0.075, 0.06, 0x2f5f93, flat, 10).box(0.004, 0.03, 0.07, f + 0.008, B + 0.4, 0, 0x2f5f93, flat);
  const blooms = [0xc92f3f, 0xe8a13a, 0xe9e2f0, 0xd96a8f, 0x7a4fa0];
  for (let i = 0; i < 13; i++) {
    const a = -1.25 + (i / 12) * 2.5, q = i % 2 ? 0.25 : 0.17, z = Math.sin(a) * q * 1.15, y = B + 0.44 + Math.cos(a) * q;
    k.tube([f + 0.008, B + 0.42, z * 0.12], [f + 0.008, y, z], 0.003, 0.003, 0x3f6b35, flat, 4).ball(f + 0.011, y, z, 0.006, 0.027, 0.027, blooms[i % 5], flat, 7).ball(f + 0.016, y, z, 0.003, 0.009, 0.009, 0xf0c94a, flat, 5);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.ball(f + 0.012, B + 0.2 + i * 0.075, s * 0.435, 0.012, 0.012, 0.012, i % 2 ? 0x3d8a8f : cream, { rough: 0.25 }, 6);
  // roses along the top, a scalloped cloth and tassels
  for (let i = 0; i < 11; i++) k.ball(0.12 + 0.03 * (i % 2), B + H + 0.07, -0.46 + i * 0.092, 0.042, 0.036, 0.042, blooms[(i * 3) % 5], { rough: 0.8 }, 7), k.ball(0.09, B + H + 0.05, -0.42 + i * 0.086, 0.035, 0.018, 0.05, 0x3f6b35, { rough: 0.8 }, 6);
  for (let i = 0; i < 12; i++) k.box(0.005, 0.085, 0.078, D / 2 + 0.034, B + H - 0.075, -0.484 + i * 0.088, i % 2 ? 0x2f5f93 : cream, { rough: 0.9, sway: (x, y) => (y < B + H - 0.05 ? 0.006 : 0) }), k.ball(D / 2 + 0.034, B + H - 0.088, -0.484 + i * 0.088, 0.009, 0.014, 0.009, gold, { rough: 0.6, sway: 0.006 }, 5);
  k.tube([AXLE[0], AXLE[1], 0.49], [AXLE[0], AXLE[1], AXLE[2]], 0.02, 0.02, 0x8d9296, { rough: -0.4 }, 8);
  return k.done();
}
/** The handle, round its axle. */
export function handle() {
  const k = new Kit(), iron = 0x8d9296, m = { rough: -0.4 };
  k.tube([0, 0, 0], [0, 0.14, 0], 0.012, 0.01, iron, m, 7).ball(0, 0, 0, 0.022, 0.022, 0.018, iron, m, 8).tube([0, 0.14, 0], [0, 0.14, 0.11], 0.017, 0.015, 0x4a2a14, { rough: 0.5 }, 8);
  return k.done();
}
export const laternaModels = () => ({ laterna: organ(), handle: handle() });

export function grinder(r) {
  let l;
  do l = look(r); while (l.kind[0] < 0.94);
  l.top.set(0x5a2026), l.legs.set(0x26262b), l.hair.set(0xa7a29a); // a waistcoat over a shirt
  l.kind = [1.06, 0, 0, 2], (l.size = 0.98);
  return l;
}

/** Heard from the nearest of them. Nothing is fetched until the cab is on its way there, and when it has gone nothing is kept: unpacked it is four megabytes. */
export class Tune {
  constructor(sounds) { Object.assign(this, { s: sounds, at: null, tape: null, asked: false, on: null }); }
  /** Some times a second. at: where it plays, { x, z }, or null. ms: the moment by the city's clock. */
  update(at, ms) {
    const { s } = this, { A } = s;
    if (!at) return this.stop();
    if (!A) return;
    if (!this.tape) return void (this.asked || this.fetch(A));
    const t = (ms / 1000) % LONG;
    if (this.on && Math.abs(((A.currentTime - this.from - t + LONG * 1.5) % LONG) - LONG / 2) > 0.5) this.end(); // the page has been asleep
    if (!this.on) this.start(A, t);
    const [v, pan] = s.where(at.x, at.z, LOUD * (s.s.speaking ? UNDER : 1), REACH), d = Math.hypot(at.x - s.car.x, at.z - s.car.z);
    this.g.gain.setTargetAtTime(v, A.currentTime, 0.25), this.p.pan.setTargetAtTime(pan, A.currentTime, 0.25), this.f.frequency.setTargetAtTime(9000 / (1 + d / 45), A.currentTime, 0.25); // houses and air take the high notes first
  }
  fetch(A) {
    this.asked = true;
    load('voices/street/laterna.mp3', 'arrayBuffer', (b) => unpack(A, b, 1)).then((b) => this.asked && (this.tape = b)).catch(() => setTimeout(() => (this.asked = !!this.tape), 2e4));
  }
  start(A, at) {
    const src = A.createBufferSource(), g = (this.g = A.createGain()), f = (this.f = A.createBiquadFilter()), p = (this.p = A.createStereoPanner()), t = A.currentTime + 0.05;
    Object.assign(src, { buffer: this.tape, loop: true, loopStart: EDGE, loopEnd: EDGE + LONG });
    g.gain.value = 0, f.type = 'lowpass';
    src.connect(f), f.connect(g).connect(p).connect(this.s.bus), src.start(t, EDGE + at);
    (this.on = src), (this.from = t - at);
  }
  end() {
    this.on?.stop(), this.p?.disconnect();
    this.on = this.g = this.f = this.p = null;
  }
  stop() {
    if (this.on) this.end();
    (this.tape = null), (this.asked = false);
  }
}

export class Laterna extends Scene {
  constructor(street, where) {
    super(street, 'laterna', where, { hours: HOURS, wet: WET });
    this.tune = new Tune(street.sounds);
  }
  build([x, z, h], k, c) {
    const { things, places } = this.st, cs = Math.cos(h), sn = Math.sin(h), y = places.y(x, z), at = (u, v) => [x + cs * u - sn * v, z + sn * u + cs * v], folk = [], [mx, mz] = at(-0.02, 1.06), [ax, az] = at(AXLE[0], AXLE[2]);
    const put = [things.put('laterna', x, y, z, h, { blob: [0.9, 1.3], far: 150 }), things.put('handle', ax, y + AXLE[1], az, h, { far: 60 })];
    const man = this.person(folk, grinder(dice(k * 211 + 3)), mx, places.y(mx, mz), mz, h - Math.PI / 2 + 0.12, 'hold');
    places.spot(c, x, z, 0.62, mx, mz, 0.3);
    return { folk, things: put, crank: put[1], man, x, z, h: man.h };
  }
  update(dt, playing) {
    super.update(dt, playing);
    if (this.st.frame % 8) return;
    const { car, clock } = this.g, far = (q) => Math.hypot(q.x - car.x, q.z - car.z), near = [...this.up.values()].filter((q) => far(q) < HEARD).sort((a, b) => far(a) - far(b))[0];
    this.tune.update(near ?? null, clock.now);
  }
  play({ crank, man, h }, dt) {
    const a = (this.g.clock.frame / 1000) * TURN * Math.PI * 2;
    crank.p = -a % (Math.PI * 2), this.st.things.set(crank);
    // the arms of whoever holds something do not bend anew (folk.js), so the shoulders go with the handle
    man.h = h + 0.07 * Math.sin(a), man.lean = 0.05 + 0.035 * Math.cos(a);
  }
}
