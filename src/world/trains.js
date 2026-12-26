// The trains of the old line, grey with a green band, in its stations in the open. src/game/train.js says when.
import * as THREE from 'three';
import { LOOK } from '#look';
import { CAR, CARS, train } from '../game/train.js';
import { SMALL } from '../level.js';
import { Build, Frame, IRON, PLAIN, SHEET } from './build.js';
import { Curve, level } from './open.js';
import { casts, CLOSE } from './rings.js';
import { follow } from '../picture/motion.js';

const F = new Frame(0, 0, 0), L = CAR / 2 - 0.25, W = 1.32, BODY = 0xb9bdbb, BAND = 0x1e6a48, SEEN = SMALL ? 150 : 320;
const SIDE = [[1.26, 0.35, BAND], [W, 0.8, BAND], [W, 1.15, BODY], [W, 1.75, 0x101314], [W, 2.72, BODY], [1.22, 3.1, 0x9aa09d], [0.8, 3.4, 0x8d9491], [0, 3.5]]; // half width, height, colour from there up

/** end: 1 a front, -1 a tail, 0 in between. */
function car(end, to, cell) {
  const B = new Build(), front = end !== 0, nose = (y) => (front ? 0.55 * Math.max(0, (y - 1) / 2.4) ** 1.6 : 0);
  for (const d of [-1, 1]) {
    for (let k = 1; k < SIDE.length; k++) {
      const [a, y0, col] = SIDE[k - 1], [b, y1] = SIDE[k], l = Math.hypot(b - a, y1 - y0);
      B.quad(F.at(-L, d * a, y0), F.at(L - nose(y0), d * a, y0), F.at(L - nose(y1), d * b, y1), F.at(-L, d * b, y1), [0, (a - b) / l, (d * (y1 - y0)) / l], col, IRON);
      for (const e of [-1, 1]) if (b < a + 0.2) B.quad(F.at(e > 0 ? L - nose(y0) : -L, 0, y0), F.at(e > 0 ? L - nose(y0) : -L, d * a, y0), F.at(e > 0 ? L - nose(y1) : -L, d * b, y1), F.at(e > 0 ? L - nose(y1) : -L, 0, y1), [e, 0, 0], front && e > 0 ? (y0 > 1.1 && y0 < 2.6 ? 0x0d1012 : k < 4 ? BAND : BODY) : 0x3a3f3e, front && e > 0 ? IRON : PLAIN);
    }
    const pane = (u0, u1, y0, y1, out, col, light) => B.quad(F.at(u0, d * (W + out), y0), F.at(u1, d * (W + out), y0), F.at(u1, d * (W + out), y1), F.at(u0, d * (W + out), y1), F.dir(0, d), col, IRON, null, light);
    for (const u of [-6, -2, 2, 6]) {
      pane(u - 0.68, u + 0.68, 0.95, 2.95, 0.01, BAND, 0);
      for (const e of [-1, 1]) pane(u + e * 0.34 - 0.24, u + e * 0.34 + 0.24, 1.6, 2.68, 0.02, 0x3c3a33, 5);
    }
    for (const u of [-4, 0, 4]) pane(u - 1.18, u + 1.18, 1.82, 2.66, 0.012, 0x3c3a33, 5);
  }
  B.box(F, -5.5, -3, -1.1, 1.1, 0.05, 0.4, 0x17191a, PLAIN), B.box(F, 3, 5.5, -1.1, 1.1, 0.05, 0.4, 0x17191a, PLAIN);
  for (const u of [-4.5, 0, 4.5]) B.box(F, u - 0.9, u + 0.9, -0.6, 0.6, 3.44, 3.62, 0x7c8280, IRON);
  if (front) {
    const u = L + 0.01;
    B.quad(F.at(u - nose(2.7), 0.62, 2.72), F.at(u - nose(2.7), -0.62, 2.72), F.at(u - nose(3.02), -0.62, 3.02), F.at(u - nose(3.02), 0.62, 3.02), [1, 0, 0], 0xffffff, SHEET, cell(to), 2.4);
    for (const d of [-1, 1]) B.box(F, L - 0.02, L + 0.03, d * 0.95 - 0.13, d * 0.95 + 0.13, 0.86, 1.02, end > 0 ? 0xfff4da : 0xe01b12, PLAIN, { light: end > 0 ? 4 : 1.6 });
  }
  return B.geometry();
}

export class Trains {
  constructor(scene, mat, cell, open, H) {
    // those up on a wall end where their wall ends, so nothing runs there
    this.stations = open.flatMap((o, at) => {
      if (o.up >= 0 || !o.runs.length) return [];
      const C = new Curve(o.mid), n = o.mid.length >> 1, s0 = C.cum[o.runs[0][0]], s1 = C.cum[o.runs.at(-1)[1]], [ax, az] = o.mid, [bx, bz] = o.mid.slice(-2);
      return { C, Y: level(o, C, H), s0, s1, at, sea: bz - az > bx - ax ? 1 : -1, // which way Piraeus is: south, and west where the line runs across town
        x: o.mid[n & ~1], z: o.mid[(n & ~1) + 1] };
    });
    const M = new THREE.Matrix4();
    const ends = LOOK.metro.ends; // none where all of it is under the ground
    this.kinds = (ends.length ? [['', 0], ...ends.flatMap((to) => [[to, 1], [to, -1]])] : []).map(([to, end]) => {
      const m = new THREE.InstancedMesh(car(end, to, cell), mat, 2 * CARS);
      (m.count = 0), (m.visible = false), (m.frustumCulled = false), casts(m, SMALL ? 0 : CLOSE).receiveShadow = true;
      for (let i = 0; i < 2 * CARS; i++) m.setMatrixAt(i, M);
      follow(m);
      scene.add(m);
      return m;
    });
    this.M = M;
  }
  /** t: the time all of town goes by. */
  update(x, z, t) {
    let o = null, d = SEEN;
    for (const s of this.stations) { const far = Math.hypot(s.x - x, s.z - z); if (far < d) (d = far), (o = s); }
    for (const m of this.kinds) m.count = 0;
    if (o) for (const way of [1, -1]) {
      const long = o.s1 - o.s0, a = train(o.at, way, long, t);
      if (a) for (let i = 0; i < CARS; i++) this.put(o, way, a.s - (i + 0.5) * CAR, i === 0 ? 1 : i === CARS - 1 ? -1 : 0, (o.cars ??= Array.from({ length: 2 * CARS }, () => ({})))[way > 0 ? i : CARS + i]);
    }
    for (const m of this.kinds) (m.visible = m.count > 0), (m.instanceMatrix.needsUpdate = m.visible);
  }
  /** end: 1 the first one, -1 the last one, which looks back. */
  put(o, way, s, end, one) {
    const along = way > 0 ? o.s0 + s : o.s1 - s, on = Math.min(o.C.len, Math.max(0, along)), G = o.C.frame(on), out = along - on, m = this.kinds[end && (way === o.sea ? 1 : 3) + (end < 0 ? 1 : 0)], turn = end < 0 ? -way : way;
    const [px, pz] = G.world(out, 2.1 * way), c = G.c * turn, q = G.s * turn;
    this.M.set(c, 0, -q, px, 0, 1, 0, o.Y(on) + 0.17 - Math.abs(out) * 0.03, q, 0, c, pz, 0, 0, 0, 1); // beyond the station it goes down a little, to stay under the streets
    m.setMatrixAt(m.count, this.M);
    m.before(m.count++, one);
  }
}
