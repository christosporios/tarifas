// The monument of the Unknown Soldier below the Parliament: the wall with the fallen warrior and the words of Thucydides, the stairs behind the bronze
// shields, the marble floor on which the guards march, and their two boxes. In the frame of drill.js: u towards the Parliament, v along the wall.
import * as THREE from 'three';
import { SMALL } from '../../level.js';
import { TOMB } from '../../street/drill.js';
import { sentry } from './garden.js';

const WALL = 6.25, FRONT = 2.2, HALF = TOMB.floor.side, FAR = 42, TOP = TOMB.floor.top; // the wall in the middle, the one before the stairs, and how far each of them goes to either side
const MARBLE = 0xdfdbd2, STONE = 0xd2c7b1, GREY = 0xaeb0ac, SLATE = 0x6d7276, BRONZE = 0x2f322d, INK = 0x4a4236;
const some = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;

/** Capital letters as they are cut into the wall: lines on a field 4 wide and 6 high. */
const O = [1.2, 0, 0.2, 1.6, 0.2, 4.4, 1.2, 6, 2.8, 6, 3.8, 4.4, 3.8, 1.6, 2.8, 0, 1.2, 0];
const LETTERS = {
  Α: [[0, 0, 2, 6, 4, 0], [0.8, 2.2, 3.2, 2.2]], Β: [[0, 0, 0, 6, 2.6, 6, 3.4, 5, 2.6, 3.3, 0, 3.3], [2.6, 3.3, 3.8, 1.8, 2.8, 0, 0, 0]], Γ: [[0, 0, 0, 6, 3.6, 6]], Δ: [[0, 0, 2, 6, 4, 0, 0, 0]], Ε: [[3.6, 0, 0, 0, 0, 6, 3.6, 6], [0, 3.1, 3, 3.1]],
  Η: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3.1, 4, 3.1]], Ι: [[2, 0, 2, 6]], Κ: [[0, 0, 0, 6], [3.8, 6, 0, 2.6], [1.2, 3.6, 4, 0]], Λ: [[0, 0, 2, 6, 4, 0]], Μ: [[0, 0, 0.4, 6, 2, 2, 3.6, 6, 4, 0]], Ν: [[0, 0, 0, 6, 4, 0, 4, 6]],
  Ο: [O], Π: [[0, 0, 0, 6, 4, 6, 4, 0]], Ρ: [[0, 0, 0, 6, 2.6, 6, 3.7, 5.2, 3.7, 3.7, 2.6, 2.9, 0, 2.9]], Σ: [[3.8, 0, 0, 0, 2.2, 3.1, 0, 6, 3.8, 6]], Τ: [[0, 6, 4, 6], [2, 6, 2, 0]], Υ: [[0, 6, 2, 3], [4, 6, 2, 3, 2, 0]], Φ: [[2, 0, 2, 6], [1.2, 1.2, 0.1, 2.4, 0.1, 3.8, 1.2, 4.9, 2.8, 4.9, 3.9, 3.8, 3.9, 2.4, 2.8, 1.2, 1.2, 1.2]],
  Ω: [[0, 0, 1.3, 0, 0.3, 2.2, 0.5, 4.6, 1.4, 6, 2.6, 6, 3.5, 4.6, 3.7, 2.2, 2.7, 0, 4, 0]], '=': [[0.6, 2.2, 3.4, 2.2], [0.6, 3.8, 3.4, 3.8]],
};
/** [text, v of its first letter, height above the floor, size of the letters] */
const WORDS = [['ΜΙΑΚΛΙΝΗΚΕΝΗΦΕ', -4.55, 2.62, 0.165], ['ΡΕΤΑΙΕΣΤΡΩΜΕΝΗ', -4.55, 2.35, 0.165], ['ΤΩΝΑΦΑΝΩΝ', -4.55, 2.08, 0.165], ['ΑΝΔΡΩΝΕΠΙΦΑΝΩΝ', 2.6, 2.56, 0.165], ['ΠΑΣΑΓΗΤΑΦΟΣ', 2.6, 2.29, 0.165]];
const BATTLES = [['ΚΑΛΑΜΑΣ', -5.2, 1.62, 0.12], ['ΚΑΛΠΑΚΙ', -5.2, 1.42, 0.12], ['ΑΤΛΑΝΤΙΚΟΣ', -5.2, 1.22, 0.12], ['ΚΛΕΙΣΟΥΡΑ ΠΡΕΜΕΤΗ', 4.1, 1.72, 0.12], ['ΟΣΤΡΟΒΙΤΣΑ ΠΟΓΡΑΔΕΤΣ', 4.0, 1.52, 0.12], ['ΡΟΥΠΕΛ=ΠΕΡΙ=ΚΡΗΤΗ', 4.0, 1.32, 0.12], ['ΕΛ=ΑΛΑΜΕΙΝ ΡΙΜΙΝΙ', 4.1, 1.12, 0.12]];

/** Flat faces with a colour each, and what sentry() of grounds.js builds with. */
class Faces {
  constructor() { (this.p = []), (this.n = []), (this.c = []), (this.dye = new Map()); }
  tone(col) { return this.dye.get(col) ?? (this.dye.set(col, new THREE.Color(col).toArray()), this.dye.get(col)); }
  quad(a, b, c, d, n, _, col, k = 1) {
    const [r, g, bl] = this.tone(col), l = Math.hypot(...n) || 1;
    const s = [0, 1, 2].map((i) => b[i] - a[i]), t = [0, 1, 2].map((i) => c[i] - a[i]);
    if ((s[1] * t[2] - s[2] * t[1]) * n[0] + (s[2] * t[0] - s[0] * t[2]) * n[1] + (s[0] * t[1] - s[1] * t[0]) * n[2] < 0) [b, d] = [d, b]; // the side that is lit is the one that n points to
    for (const q of [a, b, c, a, c, d]) this.p.push(...q), this.n.push(n[0] / l, n[1] / l, n[2] / l), this.c.push(r * k, g * k, bl * k);
    return this;
  }
  box(o, r, n, hr, hn, h, _, col, open) {
    const at = (a, b, y) => [o[0] + r[0] * hr * a + n[0] * hn * b, o[1] + y, o[2] + r[1] * hr * a + n[1] * hn * b];
    for (const [a, b, c, d, nx, nz] of [[-1, 1, 1, 1, n[0], n[1]], [1, -1, -1, -1, -n[0], -n[1]], [1, 1, 1, -1, r[0], r[1]], [-1, -1, -1, 1, -r[0], -r[1]]]) if (!open || a !== 1 || c !== -1) this.quad(at(a, b, 0), at(c, d, 0), at(c, d, h), at(a, b, h), [nx, 0, nz], 0, col);
    this.quad(at(-1, 1, h), at(1, 1, h), at(1, -1, h), at(-1, -1, h), [0, 1, 0], 0, col);
  }
  /** From (u0, v0, y0) to (u1, v1, y1), without the underside and the back: from there nobody looks. */
  block(u0, u1, v0, v1, y0, y1, col) { this.box([(u0 + u1) / 2, y0, (v0 + v1) / 2], [0, 1], [-1, 0], (v1 - v0) / 2, (u1 - u0) / 2, y1 - y0, 0, col, true); }
  /** A wall of dressed stone that looks at the square: blocks of a slightly different colour each, with their joints, darker where the rain runs over the edge. */
  ashlar(u, v0, v1, y0, y1, long = SMALL ? 2 : 1.35, high = SMALL ? 0.78 : 0.5) {
    const rows = Math.round((y1 - y0) / high), h = (y1 - y0) / rows, e = 0.012;
    this.quad([u, y0, v0], [u, y0, v1], [u, y1, v1], [u, y1, v0], [-1, 0, 0], 0, SMALL ? 0xb7ab94 : 0x94886f);
    for (let j = 0; j < rows; j++) for (let v = v0 - (j % 2) * long * 0.5, i = 0; v < v1; v += long, i++) {
      const a = Math.max(v0, v) + e, b = Math.min(v1, v + long) - e, y = y0 + j * h, t = some(i + v0, j), wet = Math.max(0, (j + 1.6 - rows) * 0.16 * (0.4 + some(j, i)));
      if (b > a) this.quad([u - 0.01, y + e, a], [u - 0.01, y + e, b], [u - 0.01, y + h - e, b], [u - 0.01, y + h - e, a], [-1, 0, 0], 0, t > 0.86 ? 0xc6bba2 : t < 0.25 ? 0xd9d1bf : STONE, 0.95 + 0.09 * some(j, i + 3) - wet);
    }
  }
  words(u, list) {
    for (const [text, v0, y0, size] of list) [...text].forEach((ch, i) => {
      for (const line of LETTERS[ch] || []) for (let q = 0; q + 3 < line.length; q += 2) {
        const k = size / 6, at = (n) => [v0 + i * size * 0.83 + line[n] * k, y0 + TOP + line[n + 1] * k], a = at(q), b = at(q + 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * size * 0.08, y = ((b[0] - a[0]) / l) * size * 0.08;
        this.quad([u, a[1] - y, a[0] - x], [u, b[1] - y, b[0] - x], [u, b[1] + y, b[0] + x], [u, a[1] + y, a[0] + x], [-1, 0, 0], 0, INK);
      }
    });
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
    return g;
  }
}

/** W: the kit of syntagma.js, at(u, v, y): its frame, base: how high the ground is. In steps. Returns the lamps [u, v, how far they reach]. */
export function* monument(W, at) {
  const F = new Faces(), { front, step } = TOMB.floor, here = at(0, 0);
  // ---- the floor: three steps to the front, pale slabs, and dark ones the size of a hand among them
  for (let i = 0; i < 3; i++) F.block(front - i * step, WALL + 0.2, -HALF - i * 0.35, HALF + i * 0.35, -1.4, (TOP * (3 - i)) / 3, i % 2 ? 0xd8d2c5 : MARBLE);
  const dark = (u, v, r) => F.quad([u - r, TOP + 0.004, v], [u, TOP + 0.004, v + r], [u + r, TOP + 0.004, v], [u, TOP + 0.004, v - r], [0, 1, 0], 0, SLATE);
  if (!SMALL) for (let u = front + 0.7, i = 0; u < 3.9; u += 0.85, i++) for (let v = -HALF + 0.8 + (i % 2) * 0.7; v < HALF - 0.4; v += 1.4) dark(u, v, 0.15);
  // ---- half a round step before the cenotaph, its rim and its rings light and dark in turn
  const rings = SMALL ? [1, 0.88] : [1, 0.9, 0.72, 0.54, 0.36, 0.18], n = SMALL ? 20 : 34, U = 2.15, V = 3.6, up = TOP + 0.17, edge = (a, k) => [WALL - Math.sin(a) * U * k, up, -Math.cos(a) * V * k];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, p = edge(a, 1), q = edge(b, 1), low = ([x, , z]) => [x, TOP - 0.05, z];
    F.quad(low(p), low(q), q, p, [-Math.sin((a + b) / 2), 0, -Math.cos((a + b) / 2)], 0, i % 2 ? 0x868b90 : MARBLE);
    rings.forEach((k, r) => { const m = rings[r + 1] ?? 0; F.quad(edge(a, k), edge(b, k), edge(b, m), edge(a, m), [0, 1, 0], 0, r === rings.length - 1 && SMALL ? 0xcfcbc1 : (i + r) % 2 ? 0x9b9fa1 : MARBLE); });
  }
  F.block(4.85, 5.85, -0.88, 0.88, up, up + 0.44, GREY), F.block(5.45, 5.95, -0.88, 0.88, up + 0.44, up + 0.62, 0xa4a6a2), F.block(4.72, 4.85, -0.42, 0.42, up, up + 0.05, 0xeceae2);
  F.block(WALL - 0.06, WALL, -0.2, 0.2, up + 0.82, up + 1.08, 0x24272a);
  yield;
  // ---- the wall in the middle, and the relief in its frame
  F.ashlar(WALL, -HALF, HALF, TOP - 0.02, 5.2), F.block(WALL - 0.1, WALL + 1.2, -HALF, HALF, 5.2, 5.5, 0xb7ab92);
  const y0 = TOP + 1.3, y1 = y0 + 1.72, w = 1.9;
  F.quad([WALL - 0.02, y0, -w], [WALL - 0.02, y0, w], [WALL - 0.02, y1, w], [WALL - 0.02, y1, -w], [-1, 0, 0], 0, 0xc1b091);
  for (const [a, b, c, d] of [[-w - 0.1, w + 0.1, y0 - 0.1, y0], [-w - 0.1, w + 0.1, y1, y1 + 0.1], [-w - 0.1, -w, y0, y1], [w, w + 0.1, y0, y1]]) F.block(WALL - 0.09, WALL, a, b, c, d, 0xd6c9ae);
  F.words(WALL - 0.03, SMALL ? WORDS : [...WORDS, ...BATTLES]);
  // he lies on his back, the head with its helmet to the left, the shield behind him, one arm down to the ground
  const limb = (v0, h0, v1, h1, r0, r1, deep = 0.55) => {
    const l = Math.hypot(v1 - v0, h1 - h0), g = new THREE.CylinderGeometry(r1, r0, l, SMALL ? 6 : 10, 1, true).translate(0, l / 2, 0);
    g.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.atan2(v1 - v0, h1 - h0)));
    W.add(g.scale(deep, 1, 1).translate(WALL - 0.03, y0 + h0, v0), 0xcdbd9e, here);
  }, lump = (v, h, sv, sh, turn = 0, deep = 0.09, col = 0xcdbd9e) => W.add(new THREE.SphereGeometry(1, SMALL ? 8 : 14, SMALL ? 5 : 8).scale(deep, sh, sv).applyMatrix4(new THREE.Matrix4().makeRotationX(turn)).translate(WALL - 0.03, y0 + h, v), col, here);
  W.add(new THREE.CylinderGeometry(0.62, 0.62, 0.05, SMALL ? 16 : 36).rotateZ(Math.PI / 2).translate(WALL - 0.03, y0 + 0.9, 0.1), 0xc6b697, here), W.add(new THREE.TorusGeometry(0.6, 0.025, 4, SMALL ? 16 : 36).rotateY(Math.PI / 2).translate(WALL - 0.06, y0 + 0.9, 0.1), 0xd0c1a3, here);
  lump(-1.2, 0.83, 0.15, 0.13, 0.3), lump(-1.33, 0.72, 0.2, 0.09, 0.9, 0.07), lump(-1.45, 0.62, 0.26, 0.05, 1.0, 0.05); // the helmet and its crest hang back
  limb(-1.08, 0.86, -0.85, 0.95, 0.06, 0.08), lump(-0.6, 0.93, 0.36, 0.19, 0.1, 0.11), lump(-0.18, 0.84, 0.32, 0.15, 0.22, 0.09), lump(0.14, 0.74, 0.22, 0.15, 0.3, 0.1);
  limb(0.14, 0.76, 0.82, 0.6, 0.13, 0.085), limb(0.82, 0.6, 1.45, 0.4, 0.08, 0.045), limb(0.14, 0.68, 0.78, 0.47, 0.12, 0.08), limb(0.78, 0.47, 1.42, 0.3, 0.075, 0.045), lump(1.52, 0.4, 0.12, 0.05, -0.5, 0.05), lump(1.5, 0.29, 0.12, 0.05, -0.3, 0.05);
  limb(-0.78, 0.9, -0.62, 0.52, 0.075, 0.055), limb(-0.62, 0.52, -0.22, 0.33, 0.055, 0.035), lump(-0.14, 0.3, 0.09, 0.04, 0.2, 0.05), limb(-0.7, 0.84, 0.05, 0.62, 0.06, 0.04, 0.4);
  yield;
  // ---- to either side: stairs that climb outwards behind a parapet in steps, a shield of bronze on each, and then the wall
  const lights = [[-2, 7.3, 4.2], [-2, -7.3, 4.2], [3.6, 4.2, 4.6], [3.6, -4.2, 4.6]];
  for (const s of [-1, 1]) {
    const side = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    for (let k = 0; k < 5; k++) {
      const v = HALF + k * 1.66, high = TOP + 0.98 + k * 0.7;
      F.block(FRONT - 0.12, FRONT + 0.9, ...side(v, v + 1.66), -0.6, high, k % 2 ? 0xcfc1a5 : 0xd6cab0), F.block(FRONT - 0.18, FRONT + 0.96, ...side(v, v + 1.7), high, high + 0.09, 0xb3a78f);
      W.add(new THREE.CylinderGeometry(0.4, 0.44, 0.09, SMALL ? 12 : 24).rotateZ(Math.PI / 2).translate(FRONT - 0.16, high - 0.55, s * (v + 0.83)), BRONZE, here), W.add(new THREE.CylinderGeometry(0.09, 0.2, 0.07, SMALL ? 8 : 14).rotateZ(Math.PI / 2).translate(FRONT - 0.23, high - 0.55, s * (v + 0.83)), 0x40443c, here);
    }
    const steps = SMALL ? 12 : 22;
    for (let k = 0; k < steps; k++) F.block(FRONT + 0.9, WALL, ...side(HALF + 0.4 + (k * 10) / steps, HALF + 0.4 + ((k + 1) * 10) / steps), -0.3, TOP + ((k + 1) * 3.9) / steps, k % 2 ? 0xd9d1c0 : 0xe0d9ca);
    F.block(FRONT + 0.05, WALL, ...side(HALF + 10.4, FAR), 0, 4.38, 0xcfc4ad), F.ashlar(WALL - 0.02, ...side(HALF, HALF + 10.4), TOP, 5.2);
    F.ashlar(FRONT, ...side(HALF + 8.3, FAR), -0.9, 4.3), F.block(FRONT - 0.1, FRONT + 0.5, ...side(HALF + 8.3, FAR), 4.3, 4.52, 0xb3a78f);
    const end = s * FAR; F.quad([FRONT, -1, end], [WALL + 9, -1, end], [WALL + 9, 4.4, end], [FRONT, 4.4, end], [0, 0, s], 0, STONE);
    // the boxes of the guards, turned to one another
    sentry(F, TOMB.post[0] + 0.05, TOP, s * (TOMB.post[1] + 1.25), (-s * Math.PI) / 2, !SMALL);
    W.tube([WALL + 1.2, 5, s * 13.5], [WALL + 1.2, 10.2, s * 13.5], 0.06, 0.045, 0xd9dcdc, here);
  }
  yield;
  // ---- before the steps the square is laid in panels, with bands of white marble along them and across
  if (!SMALL) for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) panel(F, front - 3 * step - 6.6 * (i + 1), front - 3 * step - 6.6 * i, -18 + k * 6, -12 + k * 6);
  W.parts.push(F.geometry().applyMatrix4(here));
  return lights;
}
/** One field of the forecourt: dark, in a white frame, with a white cross from corner to corner. They lie on the ground, which falls away a little to the south. */
const RISE = [0.02, -0.0245]; // metres in a metre: along u, and along v
function panel(F, u0, u1, v0, v1) {
  const y = (u, v, up) => (u + 2) * RISE[0] + v * RISE[1] + up, p = (u, v, up) => [u, y(u, v, up), v], line = (a, b, r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * r, z = ((b[0] - a[0]) / l) * r; F.quad(p(a[0] - x, a[1] - z, 0.035), p(a[0] + x, a[1] + z, 0.035), p(b[0] + x, b[1] + z, 0.035), p(b[0] - x, b[1] - z, 0.035), [0, 1, 0], 0, MARBLE); };
  F.quad(p(u0, v0, 0.025), p(u0, v1, 0.025), p(u1, v1, 0.025), p(u1, v0, 0.025), [0, 1, 0], 0, 0x857a6e);
  line([u0 + 0.4, v0 + 0.4], [u1 - 0.4, v1 - 0.4], 0.3), line([u0 + 0.4, v1 - 0.4], [u1 - 0.4, v0 + 0.4], 0.3), line([u0 + 0.3, v0], [u0 + 0.3, v1], 0.3), line([u1 - 0.3, v0], [u1 - 0.3, v1], 0.3), line([u0, v0 + 0.3], [u1, v0 + 0.3], 0.3), line([u0, v1 - 0.3], [u1, v1 - 0.3], 0.3);
}
