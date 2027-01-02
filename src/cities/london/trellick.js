// Trellick Tower, 1972, which one sees for minutes from the Westway: a long slab of flats, and beside it a narrow tower with the lifts, joined by a bridge at every third floor, with its boiler house hanging out at the top.
// The map has both as plain blocks; this stands a hand's breadth round them. Outlines of OpenStreetMap, measured heights (88 and 99 m), the rest after https://en.wikipedia.org/wiki/Trellick_Tower and photographs.
import * as THREE from 'three';
import { Build, Frame, IRON, PLAIN } from '../../world/build.js';

const { abs, atan2 } = Math, SEEN = 2600; // metres
export const A = [3198, -1517], TO = [3240, -1535]; // the south side of the slab, from its east end to the west
const LONG = 46, DEEP = 21.7, HIGH = 88, FLOORS = 31, EACH = HIGH / FLOORS, GREY = 0x9b978d, PALE = 0xaaa69b, DARK = 0x2b3036, CEDAR = 0x7a5a42;

export function trellick(ground) {
  const M = new Build(), F = new Frame(A[0], A[1], atan2(TO[1] - A[1], TO[0] - A[0]), A[0], A[1]), box = (u0, u1, v0, v1, y0, y1, col, kind = PLAIN, o) => M.box(F, u0, u1, v0, v1, ground + y0, ground + y1, col, kind, o);
  box(-0.4, LONG + 0.4, -0.4, DEEP + 0.4, 0, HIGH + 0.6, GREY);
  for (const [v, d] of [[-0.4, -1], [DEEP + 0.4, 1]]) {
    const out = (a, b) => (d > 0 ? [v + a, v + b] : [v - b, v - a]);
    for (let f = 1; f < FLOORS; f++) {
      const y = f * EACH, [g0, g1] = out(0, 0.05), [b0, b1] = out(0, 1.3), [w0, w1] = out(1.3, 1.38);
      // glass behind, a balcony before it: a floor, and a wall of concrete to the knee. On 23 and 24 are larger flats, and one sees it in the front.
      box(0.6, LONG - 0.6, g0, g1, y + 0.3, y + EACH - 0.35, DARK, IRON, { skip: 'd' });
      if (f !== 23) box(0.2, LONG - 0.2, b0, b1, y - 0.12, y + 0.08, PALE, PLAIN, { skip: '' }), box(0.2, LONG - 0.2, w0, w1, y - 0.12, y + 0.98, PALE, PLAIN, { skip: '' });
    }
    const [p0, p1] = out(0, 1.42), [c0, c1] = out(0.05, 1.25);
    for (let k = 0; k <= 7; k++) { const u = 0.2 + (k * (LONG - 0.4)) / 7; box(u - 0.16, u + 0.16, p0, p1, 0, HIGH + 0.6, PALE), k < 7 && box(u + 3.1, u + 3.2, c0, c1, EACH, HIGH, CEDAR); }
  }
  // the tower with the lifts: bare, with slits for windows
  const [t0, t1, s0, s1] = [52.2, 62.4, -1.2, 9], TOP = 99;
  box(t0, t1, s0, s1, 0, TOP, GREY);
  for (let y = 5; y < 84; y += EACH) for (const v of [s0 + 2.2, s1 - 2.2]) box(t0 - 0.05, t1 + 0.05, v - 0.22, v + 0.22, y, y + 1.9, DARK, IRON);
  for (let y = 5; y < 84; y += EACH) for (const u of [t0 + 3, t1 - 3]) box(u - 0.22, u + 0.22, s0 - 0.05, s1 + 0.05, y, y + 1.9, DARK, IRON);
  // a bridge at every third floor, with glass along it
  for (let f = 3; f < FLOORS; f += 3) { const y = f * EACH; box(LONG, t0 + 0.2, 1.6, 4.4, y - 0.3, y + 2.5, PALE, PLAIN, { skip: '' }), box(LONG + 0.5, t0 - 0.3, 1.55, 4.45, y + 1, y + 2, DARK, IRON, { skip: '' }); }
  // the boiler house: wider than the tower, with windows all round, and the flues on it
  box(t0 - 2.6, t1 + 1.6, s0 - 1.8, s1 + 1.8, 86.5, 97, PALE, PLAIN, { skip: '' }), box(t0 - 2.66, t1 + 1.66, s0 - 1.86, s1 + 1.86, 90, 92.6, DARK, IRON, { skip: '' });
  for (let k = 0; k <= 6; k++) { const u = t0 - 2.6 + (k * (t1 - t0 + 4.2)) / 6; box(u - 0.2, u + 0.2, s0 - 2, s1 + 2, 86.5, 97, PALE, PLAIN, { skip: '' }); }
  for (const u of [t0 + 2, t0 + 4.4]) M.lathe(F, u, 4, [[0.8, ground + 97], [0.8, ground + 106], [0, ground + 106.1]], GREY, IRON, 10);
  M.pipe([F.at(t1 - 2, 4, ground + 99), F.at(t1 - 2, 4, ground + 120)], 0.12, 0x6a6e70, IRON, 5);
  return M.geometry();
}
export class Trellick {
  constructor({ scene, city, mat }) { Object.assign(this, { scene, city, mat, made: null }); }
  update(car) {
    const near = abs(car.x - A[0]) < SEEN && abs(car.z - A[1]) < SEEN;
    if (!this.made && near) (this.made = new THREE.Mesh(trellick(this.city.H(...A)), this.mat)), (this.made.castShadow = this.made.receiveShadow = true), this.made.position.set(A[0], 0, A[1]), this.scene.add(this.made);
    if (this.made) this.made.visible = near;
  }
}
