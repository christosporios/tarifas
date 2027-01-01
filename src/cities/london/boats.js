// What moves on the Thames: river buses, boats for sightseers, tugs with barges, the police, and the tall ship for which Tower Bridge opens. Where each one is
// follows from the time alone (the clock of the traffic lights), so everybody in town sees the same ones. The ways, through arches that are wide enough, and the boats that lie at the banks: river-map.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rnd } from '../../../tools/grid.mjs';
import { passing, STEPS } from '../../game/bascule.js';
import { LEAN, SMALL } from '../../level.js';
import { box, hull, PAINT, pole, stay } from '../../world/boats.js';
import { LYING, SHIP, WATER, WAYS } from './river-map.js';

const { abs, cos, floor, hypot, max, min, PI, sin } = Math, WHITE = 0xe9e8e3, GLASS = 0x141b22, TEAK = 0x8d6b48, STEEL = 0x8e959a, RUST = 0x6d4a3a, TARP = 0x3d5a46, FUNNEL = 0xc9a23a;
const EACH = 240, V = 5.6, SEEN = SMALL ? 420 : 950; // metres from one boat to the next, m/s, and metres from which one sees them
const BUS = 0, TOURS = 1, TUG = 2, POLICE = 3, NARROW = 4, SAIL = 5;
const rail = (x0, x1, y, wide) => LEAN ? [] : [1, -1].flatMap((s) => [box(x0, x1, y + 0.95, y + 1, 0.05, STEEL).translate(0, 0, (s * wide) / 2), ...Array.from({ length: 1 + floor((x1 - x0) / 2.5) }, (_, k) => pole(x0 + k * 2.5, y, y + 1, 0.03, STEEL).translate(0, 0, (s * wide) / 2))]);
const barge = (x, load) => [...hull(26, 6.4, [[0, 0.92, 1.1], [0.1, 1, 1], [0.9, 1, 1], [1, 0.8, 1.3]], RUST).map((g) => g.translate(x, 0, 0)), ...load.map((c, k) => box(x - 11 + k * 7.4, x - 4.2 + k * 7.4, 0.6, 3.1, 5.4, c))];

const KINDS = [
  // a catamaran: two slim hulls, a long cabin of glass, a bridge on top
  { paints: [0xf3f4f4, 0xf3f4f4, 0x1f3f78], often: 0.34, parts: () => [
    ...[1, -1].flatMap((s) => hull(36, 2.4, [[0, 0.95, 1.5], [0.6, 1, 1.5], [0.85, 0.7, 1.9], [1, 0.05, 2.1]], WHITE).map((g) => g.translate(0, 0, s * 3.1))),
    box(-17, 15, 1.1, 1.55, 8.4, WHITE), box(-14.5, 13, 1.5, 4, 8, WHITE, 2), box(-13.8, 11.9, 2.15, 3.45, 8.06, GLASS, 1.1), box(-15, 11.4, 4, 4.18, 8.3, WHITE), box(-1, 6.6, 4.1, 5.5, 4.6, WHITE, 1), box(-0.6, 6.3, 4.65, 5.3, 4.66, GLASS, 0.7), pole(0.6, 5.5, 7.1, 0.08, WHITE), ...rail(-16.8, -14.6, 1.5, 8)] },
  // two decks, the upper one open, with benches
  { paints: [0xf1efe6, 0x24476e, 0x8c2f2a, 0x2d5b47], often: 0.34, parts: () => [
    ...hull(30, 6.4, [[0, 0.82, 1.5], [0.2, 1, 1.4], [0.7, 0.96, 1.5], [0.9, 0.5, 1.9], [1, 0.04, 2.2]], TEAK),
    box(-12.4, 8.6, 1.35, 3.55, 5.2, WHITE, 0.8), box(-11.8, 8.1, 1.95, 3.1, 5.26, GLASS, 0.5), box(-13, 9, 3.55, 3.7, 5.6, WHITE), ...rail(-12.8, 4.4, 3.7, 5.4), box(4.8, 7.8, 3.7, 5.3, 3, WHITE, 0.7), box(5, 7.6, 4.3, 5.05, 3.06, GLASS, 0.5),
    ...(LEAN ? [] : Array.from({ length: 8 }, (_, k) => box(-11.6 + k * 1.9, -11.1 + k * 1.9, 3.7, 4.25, 4.2, k % 2 ? 0xb7502f : 0xc46a3c))), pole(-12.9, 3.6, 5.6, 0.05, WHITE), box(-14.1, -12.95, 4.9, 5.5, 0.03, 0xb02a33)] },
  // a tug, and what it pulls
  { paints: [0x2a3138, 0x7a2b22, 0x274a3b], often: 0.16, parts: () => [
    ...hull(17, 5.6, [[0, 0.8, 1.3], [0.35, 1, 1.3], [0.7, 0.95, 1.8], [1, 0.1, 2.6]], RUST).map((g) => g.translate(30, 0, 0)), box(28.6, 33.4, 1.4, 3.6, 3.6, 0xd9cfb4), box(29.4, 32.6, 3.6, 5.3, 2.9, WHITE, 0.3), box(29.6, 32.5, 4.2, 5, 2.96, GLASS, 0.2), box(26.9, 28.1, 1.4, 5.1, 1.1, FUNNEL), box(26.9, 28.1, 4.6, 5.1, 1.12, 0x1b1d1f), pole(31, 5.3, 8, 0.07, WHITE),
    stay(21.6, 1.3, 15, 1.1, 0.05, 0x2a2a28), ...barge(1.5, [0xc9a227, 0xc9a227, 0xc9a227]), ...barge(-27, [0xc9a227, TARP, 0xc9a227])] },
  // a launch with blue and yellow squares
  { paints: [0x20386b], often: 0.08, parts: () => [
    ...hull(13, 3.9, [[0, 0.9, 1.1], [0.4, 1, 1.2], [0.75, 0.75, 1.5], [1, 0.05, 1.8]], STEEL), box(-3.2, 2.6, 1.1, 2.9, 2.8, WHITE, 0.9), box(-2.9, 2.2, 1.85, 2.65, 2.86, GLASS, 0.6), box(-1, -0.4, 2.9, 3.1, 1.6, 0x2f62ff),
    ...Array.from({ length: 6 }, (_, k) => box(-5.6 + k * 1.25, -4.35 + k * 1.25, 0.45, 0.95, 3.72, k % 2 ? 0xf0dc2e : 0x2148a8))] },
  // a narrowboat, which is what lies at many a mooring
  { paints: [0x1f4a38, 0x6d2326, 0x22365e, 0x2b2d30, 0x3d6a7c], often: 0.08, parts: () => [
    ...hull(18, 2.1, [[0, 0.7, 0.8], [0.06, 1, 0.75], [0.9, 1, 0.75], [1, 0.1, 1.1]], 0x2a2c2e), box(-6.6, 6, 0.7, 1.75, 1.7, PAINT), box(-6.7, 6.1, 1.75, 1.82, 1.8, 0x3a3c3f), ...[-4.6, -2.2, 0.4, 3].map((x) => box(x, x + 0.8, 1.05, 1.5, 1.74, GLASS)), box(-3.4, -3.1, 1.8, 2.4, 0.3, 0x1b1d1f), box(1.6, 3.2, 1.82, 2.1, 0.7, TARP)] },
  // three masts and no engine to be seen: for her the bridge opens
  { paints: [0x1c2430], often: 0, parts: () => {
    const P = [hull(46, 8, [[0, 0.72, 3.4], [0.15, 0.95, 2.8], [0.5, 1, 2.4], [0.8, 0.8, 2.9], [0.94, 0.3, 3.5], [1, 0.03, 3.8]], TEAK), box(-18, -10, 2.7, 4.3, 4.6, 0xd8c9a2), box(-4, 2, 2.3, 3.5, 3.4, 0xd8c9a2), box(-22.4, 21, 2.1, 2.3, 7.4, 0xd9c48a), stay(20, 3.5, 32, 6.6, 0.22, TEAK)].flat();
    for (const [x, top] of [[-13, 29], [0.5, 34], [13, 31]]) {
      P.push(pole(x, 2.2, top, 0.34, 0xb58a55), stay(x, top - 1, x + 11, 3.6, 0.05, 0x3a3128), stay(x, top - 8, x - 8, 3.2, 0.05, 0x3a3128));
      for (const [k, w] of [[0.3, 13], [0.5, 11.4], [0.68, 9.4], [0.84, 7]]) P.push(box(x + 0.2, x + 0.5, top * k, top * k + 0.26, w, 0x6b4b2e), box(x + 0.15, x + 0.55, top * k - 0.55, top * k, w * 0.92, 0xe6ddc6)); // the sails are furled
      for (const s of [-1, 1]) P.push(stay(0, 2.6, 0, top * 0.66, 0.06, 0x3a3128).rotateX(s * -0.19).translate(x, 0, s * 3.9));
    }
    P.push(box(-24.6, -23, 5.2, 6.4, 0.04, 0xb02a33), pole(-23, 3.3, 6.5, 0.06, TEAK));
    return P;
  } },
];
/** A way on the water by its length. */
class Way {
  constructor(flat) {
    this.x = flat.filter((_, k) => !(k % 2)), this.z = flat.filter((_, k) => k % 2), this.cum = [0];
    for (let k = 1; k < this.x.length; k++) this.cum.push(this.cum[k - 1] + hypot(this.x[k] - this.x[k - 1], this.z[k] - this.z[k - 1]));
    this.len = this.cum.at(-1);
  }
  at(s) {
    const { cum, x, z } = this;
    let a = 0, b = cum.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; cum[m] <= s ? (a = m) : (b = m); }
    const t = min(1, max(0, (s - cum[a]) / (cum[b] - cum[a] || 1)));
    return [x[a] + (x[b] - x[a]) * t, z[a] + (z[b] - z[a]) * t];
  }
  /** Where along it one is nearest to this place, and how far away that is. */
  near(px, pz) { let best = 1e9, s = 0; for (let k = 0; k < this.x.length; k++) { const d = hypot(this.x[k] - px, this.z[k] - pz); if (d < best) (best = d), (s = this.cum[k]); } return [s, best]; }
}
const pick = (r) => { let k = 0; for (; k < SAIL - 1 && r >= KINDS[k].often; k++) r -= KINDS[k].often; return k; };

export class Boats {
  constructor({ scene, mats }) {
    const MOST = SMALL ? 12 : 26;
    this.ways = WAYS.map((w) => new Way(w)), this.ship = SHIP && new Way(SHIP.way), this.M = new THREE.Matrix4(), this.turn = new THREE.Quaternion(), this.at = new THREE.Vector3(), this.one = new THREE.Vector3(1, 1, 1), this.tint = new THREE.Color(), this.E = new THREE.Euler(0, 0, 0, 'YXZ');
    this.meshes = KINDS.map(({ parts }, k) => {
      const m = new THREE.InstancedMesh(mergeGeometries(parts()), mats.gloss, k === SAIL ? 1 : MOST);
      return m.setColorAt(0, this.tint.set(0xffffff)), (m.frustumCulled = false), (m.castShadow = !SMALL), (m.receiveShadow = true), (m.count = 0), scene.add(m), m;
    });
  }
  put(kind, n, x, z, h, t, r) {
    const m = this.meshes[kind], { paints } = KINDS[kind];
    if (m.count >= m.instanceMatrix.count) return;
    this.E.set(sin(t * 0.7 + r * 40) * 0.012, -h, sin(t * 0.5 + r * 70) * 0.008);
    m.setMatrixAt(m.count, this.M.compose(this.at.set(x, WATER + 0.05 * sin(t * 0.9 + r * 50), z), this.turn.setFromEuler(this.E), this.one));
    m.setColorAt(m.count++, this.tint.set(paints[floor(r * 97) % paints.length]));
  }
  update(car, t) {
    for (const m of this.meshes) m.count = 0;
    const near = this.ways.map((w) => w.near(car.x, car.z));
    if (near.every(([, d]) => d > SEEN)) return void this.show();
    this.ways.forEach((w, line) => {
      const [s, d] = near[line];
      if (d > SEEN) return;
      // number k is at V·t − k·EACH, give or take
      for (let k = Math.ceil((V * t - s - SEEN * 1.5) / EACH) - 1; k <= (V * t - s + SEEN * 1.5) / EACH + 1; k++) {
        const r = rnd(k, line, 951), at = V * t - (k + (r - 0.5) * 0.45) * EACH;
        if (rnd(k, line, 952) < 0.18 || at < 4 || at > w.len - 4) continue;
        const kind = pick(rnd(k, line, 953)), long = kind === TUG ? 34 : 14, [x, z] = w.at(at);
        if (hypot(x - car.x, z - car.z) > SEEN) continue;
        const [ax, az] = w.at(at - long), [bx, bz] = w.at(at + long);
        this.put(kind, k, x, z, Math.atan2(bz - az, bx - ax), t, r);
      }
    });
    for (const [x, z, h, kind] of LYING) if (abs(x - car.x) < SEEN && abs(z - car.z) < SEEN) this.put(kind, 0, x, z, h, t, rnd(floor(x), floor(z), 954));
    this.sail(car, t);
    this.show();
  }
  /** The tall ship. She lies above the bridge, goes down the river through the middle of it while it is open, and the next time it opens comes back. */
  sail(car, t) {
    if (!this.ship) return;
    const [s, out] = passing(t), mid = STEPS.amber + STEPS.clear + STEPS.up + STEPS.open / 2, at = max(40, SHIP.bridge + (s === -Infinity ? -1e9 : (s - mid) * 4.6 * (out ? 1 : -1)));
    if (at > this.ship.len - 30) return;
    const [x, z] = this.ship.at(at), [ax, az] = this.ship.at(at - 20), [bx, bz] = this.ship.at(at + 20);
    if (hypot(x - car.x, z - car.z) < 1600) this.put(SAIL, 0, x, z, Math.atan2(bz - az, bx - ax) + (out ? 0 : PI), t, 0.3);
  }
  show() { for (const m of this.meshes) (m.visible = m.count > 0), m.visible && ((m.instanceMatrix.needsUpdate = true), (m.instanceColor.needsUpdate = true)); }
}
