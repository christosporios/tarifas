// The trams themselves: five parts that bend on the curves, silver ones of the first series and orange ones of the new. Where each of
// them is comes from the time and from the city (src/game/tram.js), so everybody in town sees the same. A whole tram is one mesh: a skeleton moves its parts and doors.
import * as THREE from 'three';
import { Hash } from '../../tools/grid.mjs';
import { atOnce, inSteps } from '../breathe.js';
import { LONG, PARTS, trams } from '../game/tram.js';
import { SMALL } from '../level.js';
import { Build, buildMaterial, Frame, IRON, PLAIN, ROOM, SHEET, STEEL } from '../world/build.js';
import { casts, CLOSE, MIDDLE } from '../world/rings.js';
import { followParts } from '../picture/motion.js';
import { Tracks } from '../world/tram.js';
import { Rolling } from './rolling.js';

const F = new Frame(0, 0, 0), HW = 1.2, SEEN = SMALL ? 260 : 620, SLIDE = 0.64;
const YS = [0.22, 0.42, 0.68, 0.95, 1.3, 1.7, 2.1, 2.42, 2.62, 2.92, 3.14]; // from the skirt to the roof
const DOORS = [[-0.95], [0], [], [0], [-0.95]]; // the middles of the double doors of each part
const KINDS = {
  sirio: { wide: [1.08, 1.16, 1.2, 1.2, 1.2, 1.2, 1.2, 1.19, 1.15, 1.02, 0.84], body: 0xb7bbbe, over: 0xc0c4c7, edge: 0x1d5f96, roof: 0xa4a9ac, nose: (y, t) => (y < 0.8 ? 0.35 * ((0.8 - y) / 0.6) ** 2 : 1.25 * ((y - 0.8) / 2.35) ** 2) + 0.85 * Math.abs(t) ** 2.4, led: [2.46, 2.66, 0.4], lamps: [[0.62, 0.86, 0.075], [0.75, 0.88, 0.06], [0.5, 0.84, 0.05]] },
  citadis: { wide: [1.14, 1.19, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.19, 1.12, 0.96], body: 0xe8701a, over: 0xe8701a, edge: 0xe8701a, roof: 0x7d8183, nose: (y, t) => (y < 0.9 ? 0.25 * ((0.9 - y) / 0.7) ** 2 : 0.95 * ((y - 0.9) / 2.25) ** 1.5) + 0.42 * Math.abs(t) ** 4, led: [2.44, 2.7, 0.62], lamps: [[0.66, 0.62, 0.1], [0.68, 0.44, 0.06]] },
};

/** Remembers which bone moves what is drawn. */
class Body extends Build {
  bone = 0;
  b = [];
  vert(...a) { super.vert(...a), this.b.push(this.bone); }
  geometry() {
    const g = super.geometry(), n = this.b.length, index = new Uint8Array(n * 4), weight = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) (index[i * 4] = this.b[i]), (weight[i * 4] = 255);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)), g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4, true));
    return g;
  }
}

export function build(kind, to, S) {
  const K = KINDS[kind], B = new Body(), wide = (y) => { let k = 1; while (k < YS.length - 1 && YS[k] < y) k++; return K.wide[k - 1] + ((K.wide[k] - K.wide[k - 1]) * (y - YS[k - 1])) / (YS[k] - YS[k - 1]); };
  PARTS.forEach((L, i) => {
    const end = i === 0 || i === 4, back = 0.2 - L / 2, U = (y, t) => (end ? L / 2 - K.nose(y, t) : L / 2 - 0.2);
    B.bone = i;
    for (const d of [-1, 1]) {
      const room = [end ? L / 2 - 1.9 : L / 2 - 0.25 - i / 50, back + 0.05], behind = [room, room, room, room]; // the fiftieths: other people in each part
      const on = (u, y, out = 0) => F.at(u, d * (wide(y) + out), y), pane = (u0, u1, y0, y1, out, light) => B.quad(on(d > 0 ? u0 : u1, y0, out), on(d > 0 ? u1 : u0, y0, out), on(d > 0 ? u1 : u0, y1, out), on(d > 0 ? u0 : u1, y1, out), F.dir(0, d), 0xffffff, ROOM, behind, light);
      for (let k = 1; k < YS.length; k++) {
        const y0 = YS[k - 1], y1 = YS[k], w = K.wide[k] - K.wide[k - 1], l = Math.hypot(w, y1 - y0), n = [0, -w / l, (d * (y1 - y0)) / l];
        B.quad(on(back, y0), on(U(y0, 1), y0), on(U(y1, 1), y1), on(back, y1), n, k < 4 ? K.body : k < 8 ? 0x0d1012 : k < 10 ? K.over : K.edge, IRON, null, 0);
      }
      // windows between the doors. Who is behind them is found out dot by dot (room.js), and through an open door as well
      const free = [];
      let u = back + 0.12;
      for (const c of DOORS[i]) free.push([u, c - 0.76]), (u = c + 0.76);
      free.push([u, end ? L / 2 - 2.3 : L / 2 - 0.32]);
      for (const [u0, u1] of free) {
        const n = Math.max(1, Math.round((u1 - u0) / 1.5)), w = (u1 - u0) / n;
        for (let k = 0; k < n; k++) { const a = u0 + k * w + 0.03, b = a + w - 0.06; pane(a, b, 1.02, 2.36, 0.004, 2); }
      }
      for (const c of DOORS[i]) {
        const [a, b] = d > 0 ? [c - 0.68, c + 0.68] : [c + 0.68, c - 0.68], v = d * (HW + 0.006);
        B.quad(F.at(a, v, 0.3), F.at(b, v, 0.3), F.at(b, v, 2.36), F.at(a, v, 2.36), F.dir(0, d), 0xffffff, ROOM, behind, 2);
        for (const e of [-1, 1]) {
          B.bone = 5 + i * 4 + (d > 0 ? 2 : 0) + (e > 0 ? 1 : 0);
          const a = Math.min(c, c + e * 0.68), b = a + 0.68;
          B.box(F, a + 0.005, b - 0.005, d > 0 ? HW + 0.008 : -HW - 0.04, d > 0 ? HW + 0.04 : -HW - 0.008, 0.29, 2.39, kind === 'sirio' ? 0x8b9093 : 0x15181a, IRON, { skip: d > 0 ? 'l' : 'r' });
          pane(a + 0.07, b - 0.07, 0.52, 2.28, 0.044, 2);
          B.bone = i;
        }
        B.box(F, c - 0.05, c + 0.05, d > 0 ? HW : -HW - 0.03, d > 0 ? HW + 0.03 : -HW, 2.46, 2.53, 0xffa020, PLAIN, { light: 1.5 });
      }
    }
    // the roof, and what stands on it
    const y = YS.at(-1), T = end ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [-1, 0, 1], up = (t) => y + 0.1 * (1 - t * t), W = K.wide.at(-1);
    for (let k = 1; k < T.length; k++) {
      const [a, b] = [T[k - 1], T[k]], front = end ? 0.5 : 0;
      B.quad(F.at(back, a * W, up(a)), F.at(U(y, a) - front, a * W, up(a)), F.at(U(y, b) - front, b * W, up(b)), F.at(back, b * W, up(b)), [0, 1, 0.12 * (a + b)], K.roof, IRON);
      if (end) B.quad(F.at(U(y, a) - front, a * W, up(a)), F.at(U(y, a), a * W, y), F.at(U(y, b), b * W, y), F.at(U(y, b) - front, b * W, up(b)), [0.25, 1, 0.12 * (a + b)], K.over, IRON);
    }
    if (i === 1 || i === 3) B.box(F, -2, 0.1, -0.72, 0.72, y, y + 0.36, 0x8f9496, IRON), B.box(F, 0.5, 1.9, -0.66, 0.66, y, y + 0.28, 0x7a7f81, IRON);
    if (end) B.box(F, -2.6, -0.6, -0.7, 0.7, y, y + 0.3, 0x8f9496, IRON);
    if (i === 2) {
      B.box(F, -2.7, -1.3, -0.68, 0.68, y, y + 0.3, 0x8f9496, IRON), B.box(F, -0.9, 1, -0.5, 0.5, y + 0.06, y + 0.16, 0x3a3d3f, IRON);
      B.pipe([[0.8, y + 0.2, 0], [-0.75, 4.3, 0], [0.45, 5.26, 0]], 0.035, 0x4a4d4f, STEEL, 5);
      for (const e of [0.3, 0.6]) B.pipe([[e, 5.18, -0.82], [e, 5.31, -0.6], [e, 5.31, 0.6], [e, 5.18, 0.82]], 0.022, 0x2a2c2d, STEEL, 4);
    }
    // the bellows to the next part, and the wheels in the dark
    for (const e of end ? [-1] : [-1, 1]) {
      const a = e * (L / 2 - 0.24), b = e * (L / 2 + 0.05), u = e * (L / 2 - 0.2);
      B.box(F, Math.min(a, b), Math.max(a, b), -1.13, 1.13, 0.34, 2.98, 0x26282a, PLAIN, { skip: 'fbd' });
      for (let k = 1; k < YS.length; k++) B.quad(F.at(u, -K.wide[k - 1], YS[k - 1]), F.at(u, K.wide[k - 1], YS[k - 1]), F.at(u, K.wide[k], YS[k]), F.at(u, -K.wide[k], YS[k]), [e, 0, 0], 0x17191a, PLAIN); // or one looks through the gap into the hollow of the next part
    }
    if (i % 2 === 0) B.box(F, -1.3 - (end ? 0.6 : 0), 1.3 - (end ? 0.6 : 0), -0.95, 0.95, 0.03, 0.4, 0x141516, PLAIN);
    if (!end) return;

    // the nose: a skin over a grid, with the face painted on it as seen from in front
    const N = SMALL ? 8 : 14, P = (r, t, out = 0) => { const y = YS[0] + (YS.at(-1) - YS[0]) * r; return [U(y, t) + out, y, t * wide(y)]; };
    const normal = (r, t) => { const e = 0.02, a = P(Math.max(0, r - e), t), b = P(Math.min(1, r + e), t), c = P(r, Math.max(-1, t - e)), f = P(r, Math.min(1, t + e)), p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [f[0] - c[0], f[1] - c[1], f[2] - c[2]], n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n); return n.map((v) => v / l); };
    const face = (p) => S.at(kind, 0.5 - p[2] / 2.4, (p[1] - YS[0]) / (YS.at(-1) - YS[0]));
    for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const q = [[j, k], [j, k + 1], [j + 1, k + 1], [j + 1, k]].map(([a, b]) => [a / N, (b / N) * 2 - 1]), p = q.map((c) => P(...c)), n = q.map((c) => normal(...c));
      for (const m of [0, 2, 1, 0, 3, 2]) B.vert(p[m], n[m], 0xffffff, ...face(p[m]), SHEET, 0);
    }
    const spot = (y, t, r, col, light) => {
      const at = (y - YS[0]) / (YS.at(-1) - YS[0]), c = P(at, t, 0.02), n = normal(at, t), side = [-n[2], 0, n[0]].map((v) => v / Math.hypot(n[0], n[2])), up = [-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]].map((v) => v / Math.hypot(n[0], n[2]));
      const q = (k) => { const a = (k / 10) * Math.PI * 2; return c.map((v, m) => v + (side[m] * Math.cos(a) + up[m] * Math.sin(a)) * r); };
      for (let k = 0; k < 10; k++) for (const p of [c, q(k + 1), q(k)]) B.vert(p, n, col, 0, 0, PLAIN, light);
    };
    K.lamps.forEach(([t, h, r], k) => { for (const d of [-1, 1]) spot(h, d * t, r, i ? (k ? 0x7a1010 : 0xe01b12) : k === 2 ? 0xffb347 : 0xfff6e0, i ? 1.6 : 4); });
    const [y0, y1, w] = K.led, r = (y) => (y - YS[0]) / (YS.at(-1) - YS[0]);
    for (let k = 0; k < 6; k++) { const a = w - (k / 6) * 2 * w, b = w - ((k + 1) / 6) * 2 * w; B.quad(P(r(y0), a, 0.02), P(r(y0), b, 0.02), P(r(y1), b, 0.02), P(r(y1), a, 0.02), normal(r(y0), a), 0xffffff, SHEET, S.cell(`to ${to}`, k / 6, (k + 1) / 6), 2.6); }
  });
  return B.geometry();
}

export class Trams {
  constructor(scene, city, mats, nav) {
    this.solid = []; // what the cab bumps into
    this.T = trams();
    if (!this.T) return; // a map without one
    Object.assign(this, { scene, city, mats, nav, pool: new Map(), kinds: new Map(), touch: 0, ghost: false, lag: 0, tracks: new Tracks(scene, city, mats, nav, [0, 1], { rocks: city.rocks, glows: city.dressing.glows }), south: null, more: null, rang: 0, rolling: new Rolling() });
    atOnce(this.tracks.plan());
    city.lods.push(this.tracks);
    this.mat = buildMaterial(mats, this.tracks.map, true);
    const first = this.take('first', 'sirio', 0); // for src/warm.js: it knows the shader before one comes along
    first.mesh.position.y = -900, first.mesh.visible = false;
  }
  /** The southern suburbs are here (../south.js): the tracks there. */
  async join() {
    if (!this.T) return;
    const { scene, city, mats, nav } = this;
    if (this.more) this.more.letter();
    else await inSteps((this.more = new Tracks(scene, city, mats, nav, [2, 3, 4, 5], { rocks: new Hash(12), glows: [] })).plan());
    this.south = this.more;
    Object.assign(city.south, { rocks: this.south.rocks, glows: this.south.glows }), city.version++;
    city.lods.push(this.south);
  }
  /** And they are gone. */
  part() {
    if (!this.south) return;
    this.city.lods.splice(this.city.lods.indexOf(this.south), 1);
    this.south.clear();
    this.south = null;
  }
  take(id, kind, line) {
    let o = this.pool.get(id);
    const { to } = this.T.lines[line], key = kind + to;
    if (o?.key === key) return o;
    if (!this.kinds.has(key)) this.kinds.set(key, build(kind, to, this.tracks.sheet));
    if (!o) {
      const bones = Array.from({ length: 25 }, () => new THREE.Bone()), mesh = new THREE.SkinnedMesh(this.kinds.get(key), this.mat);
      mesh.bindMode = 'detached';
      mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.8, 0), LONG / 2 + 2);
      casts(mesh, SMALL ? CLOSE : CLOSE | MIDDLE).receiveShadow = true;
      this.scene.add(mesh);
      this.pool.set(id, (o = { mesh, bones, parts: PARTS.map((len) => ({ x: 0, z: 0, h: 0, len, hw: 1.24 })) }));
      const at = new THREE.Matrix4();
      o.stop = followParts(PARTS.length, (A) => (at.makeTranslation(mesh.position), A.forEach((m, i) => m.multiplyMatrices(at, bones[i].matrixWorld)), mesh.visible && mesh.geometry));
    }
    (o.key = key), (o.mesh.geometry = this.kinds.get(key));
    return o;
  }
  /** t: the time all of town goes by. lag: how many seconds behind it the other cars are drawn. The trams are as well, or one that just misses a car would run into it here. */
  update(dt, car, t, sound, lag = 0) {
    if (!this.T) return;
    t -= this.lag += (lag - this.lag) * Math.min(1, dt * 2);
    const { T } = this, near = [];
    let hit = false, heard = null, close = Infinity;
    for (const o of this.pool.values()) o.seen = false;
    for (const a of T.at(t)) {
      if (a.line > 1 && !this.south) continue; // its tracks are not there yet
      const { rail } = T.lines[a.line], [mx, mz] = rail.at(Math.max(0, a.s - LONG / 2)), far = Math.hypot(mx - car.x, mz - car.z);
      if (far > SEEN) continue;
      const o = this.take(a.id, T.look(a) % 3 ? 'citadis' : 'sirio', a.line);
      o.seen = true;
      this.pose(o, a, mx, mz);
      if (far < 60) {
        const struck = a.v > 0.3 && o.parts.some((p) => p.struck > 0);
        for (const p of o.parts) p.struck = 0;
        if (struck) {
          // a blow, and it is shoved off the tracks, to the side where more of it already is
          const [x, z, tx, tz] = rail.at(Math.min(rail.len, a.s + 1)), v = (car.z - z) * tx - (car.x - x) * tz, side = Math.abs(v) > 0.15 ? Math.sign(v) : (T.lines[a.line].stops[0]?.side ?? 1), w = 2.6 * dt * side;
          if (!this.touch) car.blow = { force: Math.min(a.v, 7), own: 0, kind: 'car' };
          if (Math.abs(v) < 2.6) (car.x -= tz * w), (car.z += tx * w);
          hit = true;
        }
        if (!this.ghost) near.push(...o.parts);
      }
      this.ring(a, car, far, t, sound, rail);
      if (far < close) (close = far), (heard = { x: mx, z: mz, v: a.v });
    }
    this.rolling.update(dt, car, heard, sound);
    // it is heavy, and once it pushes it does not stop: a cab with a wall behind it is let go after a moment
    this.touch = hit ? this.touch + dt : Math.max(0, this.touch - dt);
    if (this.touch > 2.2) (this.ghost = true), (this.touch = 0);
    if (this.ghost && [...this.pool.values()].every((o) => !o.seen || o.parts.every((p) => Math.hypot(p.x - car.x, p.z - car.z) > p.len / 2 + 3.4))) this.ghost = false;
    this.solid = near;
    for (const [id, o] of this.pool) if (id !== 'first') {
      o.mesh.visible = o.seen;
      if (!o.seen && this.pool.size > 5) this.scene.remove(o.mesh), o.mesh.skeleton.dispose(), o.stop(), this.pool.delete(id);
    }
  }
  pose(o, a, mx, mz) {
    const tracks = a.line > 1 ? this.south : this.tracks, { rail } = this.T.lines[a.line], my = tracks.level(a.line, Math.max(0, a.s - LONG / 2)), M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    o.mesh.position.set(mx, my, mz);
    const ajar = a.stop ? Math.min(1, Math.max(0, (a.since - 0.8) / 1.3)) * Math.min(1, Math.max(0, (a.left - 2.4) / 1.3)) : 0;
    let s = a.s, p = [...rail.at(s)], py = tracks.level(a.line, s);
    PARTS.forEach((len, i) => {
      s = Math.max(0, s - len);
      const q = [...rail.at(s)], qy = tracks.level(a.line, s), turn = i === 4 ? -1 : 1; // the last part looks back
      X.set(p[0] - q[0], py - qy, p[1] - q[1]).normalize();
      Object.assign(o.parts[i], { x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, h: Math.atan2(X.z, X.x) });
      X.multiplyScalar(turn), Z.set(-X.z, 0, X.x).normalize(), Y.crossVectors(Z, X);
      M.makeBasis(X, Y, Z).setPosition((p[0] + q[0]) / 2 - mx, (py + qy) / 2 - my, (p[1] + q[1]) / 2 - mz);
      o.bones[i].matrixWorld.copy(M);
      for (let k = 0; k < 4; k++) {
        const side = k > 1 ? 1 : -1, open = a.stop && side * turn === a.stop.side ? ajar : 0;
        o.bones[5 + i * 4 + k].matrixWorld.copy(M).multiply(new THREE.Matrix4().makeTranslation((k % 2 ? 1 : -1) * SLIDE * open, 0, side * 0.05 * Math.min(1, open * 5)));
      }
      (p = q), (py = qy);
    });
  }
  /** The bell: twice when it leaves a stop, and at whoever stands on the tracks. */
  ring(a, car, far, t, sound, rail) {
    if (far > 90 || (t < this.rang && t > this.rang - 9) || !sound?.ctx) return;
    let why = a.stop && a.left > 0 && a.left < 0.6;
    const waits = !a.v && !a.stop; // for whoever it is that stands there
    if (!why && (a.v > 1.5 || waits)) for (let u = 4; u < 42 && !why; u += 4) { const [x, z] = rail.at(Math.min(rail.len, a.s + u)); why = Math.hypot(x - car.x, z - car.z) < 2.6; }
    if (!why) return;
    this.rang = t + (waits ? 5 : 1.6);
    const A = sound.ctx, vol = 0.13 / (1 + Math.max(0, far - 12) / 18);
    for (const when of [0.02, 0.3]) for (const [f, k, long] of [[1244, 1, 0.9], [2489, 0.4, 0.5], [3350, 0.25, 0.3]]) {
      const w = A.createOscillator(), g = A.createGain(), at = A.currentTime + when;
      (w.frequency.value = f), g.gain.setValueAtTime(vol * k, at), g.gain.exponentialRampToValueAtTime(0.0004, at + long), w.connect(g).connect(sound.exterior ?? sound.out), w.start(at), w.stop(at + long + 0.05);
    }
  }
}
