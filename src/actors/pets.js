// Small animals that somebody carries in their arms: who gets one is in src/game/lap.js. This file is only fetched when there is one, and all that it has made goes again with the last of them.
// The cat sleeps in one body and sits in another: nothing that bends could be both. A third one, on its four feet, has the same bones and is moved by the same pose(), for a cat that walks.
import * as THREE from 'three';
import { sm } from '../cab/kit.js';
import { LEAN, SMALL } from '../level.js';
import { followParts } from '../picture/motion.js';
import { casts, CLOSE } from '../world/rings.js';
import { BODY, body, EAR, figure, furry, HEAD, JAW, LEG, NECK, pose, REST, TAIL, TIP, wears } from './fur.js';

const C = (c) => new THREE.Color(c), WHITE = C(0xf3ede2), CREAM = C(0xdcc9ab), BUTTON = C(0x0d0808), NOSE = C(0x0b0909), BOW = C(0xd81f4a), KNOT = C(0xa30f33);
const GINGER = C(0xc98243), STRIPE = C(0x85421a), BIB = C(0xf1e4cf), ROSE = C(0xc07a6c), LID = C(0x3a1d10), IRIS = C(0xb9b23c), SLIT = C(0x060504), WHISKER = C(0xe9e2d6);

// ---------------------------------------------------------------- the dog: all hair and a bow
const puppy = (x, y) => [
  [HEAD, [x - 0.006, y + 0.002, 0], [x + 0.012, y, 0], 0.047, 0.043, 0.02], [HEAD, [x + 0.03, y - 0.016, 0], [x + 0.062, y - 0.02, 0], 0.026, 0.02, 0.018], [HEAD, [x + 0.012, y - 0.022, 0.02], [x + 0.026, y - 0.024, 0.014], 0.027, 0.022, 0.018, true],
  [JAW, [x + 0.028, y - 0.036, 0], [x + 0.054, y - 0.038, 0], 0.014, 0.011, 0.006], [EAR, [x - 0.008, y + 0.026, 0.038], [x - 0.008, y - 0.045, 0.056], 0.016, 0.021, 0.01, true],
];
const DOG = {
  skull: [0.055, 0.24], pivot: [0, 0.06], box: [[-0.2, -0.02, -0.13], [0.19, 0.34, 0.13]],
  at: { [NECK]: [0.02, 0.165, 0], [HEAD]: [0.04, 0.215, 0], [JAW]: [0.075, 0.207, 0], [EAR]: [0.047, 0.268, 0.036], [TAIL]: [-0.1, 0.06, 0], [TIP]: [-0.115, 0.115, 0], [LEG]: [0.025, 0.13, 0.032], [LEG + 1]: [0.05, 0.06, 0.034], [LEG + 4]: [-0.04, 0.05, 0.04], [LEG + 5]: [0.02, 0.05, 0.055] },
  parts: [
    [BODY, [-0.05, 0.06, 0], [-0.03, 0.09, 0], 0.06, 0.062, 0.03], [BODY, [-0.03, 0.09, 0], [0.012, 0.15, 0], 0.06, 0.053, 0.03], [NECK, [0.018, 0.16, 0], [0.042, 0.21, 0], 0.045, 0.04, 0.03], ...puppy(0.055, 0.24),
    [LEG, [0.025, 0.13, 0.032], [0.05, 0.06, 0.034], 0.025, 0.018, 0.02, true], [LEG + 1, [0.05, 0.06, 0.034], [0.056, 0.02, 0.034], 0.018, 0.017, 0.012, true], [LEG + 1, [0.056, 0.017, 0.034], [0.074, 0.015, 0.035], 0.017, 0.015, 0.008, true],
    [LEG + 4, [-0.04, 0.05, 0.04], [0.018, 0.055, 0.052], 0.037, 0.027, 0.02, true], [LEG + 5, [0.0, 0.02, 0.056], [0.05, 0.016, 0.06], 0.018, 0.016, 0.012, true],
    [TAIL, [-0.1, 0.06, 0], [-0.115, 0.115, 0], 0.018, 0.018, 0.015], [TIP, [-0.115, 0.115, 0], [-0.085, 0.16, 0.012], 0.019, 0.014, 0.01],
  ],
};
const FLUFF = {
  tuft: 0.5,
  paint(c, b, x, y, z, { skull: [hx, hy] }) {
    c.copy(WHITE);
    if (b >= EAR && b < TAIL) c.lerp(CREAM, 0.75);
    else if (b === HEAD || b === JAW) c.lerp(CREAM, 0.55 * sm(0.03, 0.06, x - hx) + 0.5 * sm(0.02, 0.01, Math.hypot(x - hx - 0.04, y - hy + 0.006, Math.abs(z) - 0.02)));
    else if (b === BODY) c.lerp(CREAM, 0.25 * sm(0.14, 0.04, y));
  },
  hair: (b, x, y, { skull: [hx, hy] }) => (b === HEAD || b === JAW ? 0.004 + 0.015 * sm(hx + 0.034, hx + 0.004, x) + 0.006 * sm(hx + 0.03, hx + 0.05, x) * sm(hy - 0.01, hy - 0.03, y) : b >= EAR && b < TAIL ? 0.019 : b === TAIL || b === TIP ? 0.028 : b >= LEG ? 0.012 : 0.02),
  things({ lump }, { skull: [x, y] }) {
    lump([0.0095, 0.0085, 0.011], [x + 0.079, y - 0.012, 0], HEAD, NOSE, 0.25);
    for (const s of [-1, 1]) {
      lump([0.0085, 0.0095, 0.0095], [x + 0.049, y + 0.008, s * 0.0215], HEAD, BUTTON, 0.05);
      lump([0.008, 0.0145, 0.0185], [x + 0.008, y + 0.064, s * 0.021], HEAD, BOW, 0.45, new THREE.Matrix4().makeRotationX(-s * 0.3));
      lump([0.005, 0.006, 0.016], [x + 0.01, y + 0.053, s * 0.014], HEAD, BOW, 0.45, new THREE.Matrix4().makeRotationX(s * 0.7)); // its two ends
    }
    lump([0.0095, 0.0085, 0.0075], [x + 0.01, y + 0.062, 0], HEAD, KNOT, 0.45);
  },
};

// ---------------------------------------------------------------- the cat: ginger with stripes, a pale bib and socks
const puss = (x, y) => [
  [HEAD, [x - 0.008, y + 0.002, 0], [x + 0.008, y, 0], 0.041, 0.039, 0.016], [HEAD, [x + 0.01, y - 0.012, 0.017], [x + 0.022, y - 0.014, 0.01], 0.026, 0.021, 0.014, true], [HEAD, [x + 0.028, y - 0.013, 0.006], [x + 0.036, y - 0.015, 0.007], 0.016, 0.0125, 0.009, true],
  [JAW, [x + 0.02, y - 0.027, 0], [x + 0.033, y - 0.028, 0], 0.011, 0.008, 0.005], [EAR, [x - 0.004, y + 0.024, 0.024], [x - 0.006, y + 0.071, 0.037], 0.021, 0.003, 0.009, true],
];
const ears = (x, y) => ({ [HEAD]: [x - 0.015, y - 0.02, 0], [JAW]: [x + 0.012, y - 0.022, 0], [EAR]: [x - 0.004, y + 0.032, 0.026] });
const SIT = {
  skull: [0.052, 0.268], pivot: [0, 0.06], box: [[-0.17, -0.02, -0.13], [0.15, 0.37, 0.15]], along: (x, y) => y * 0.85 - x * 0.5,
  at: { [NECK]: [0.018, 0.185, 0], ...ears(0.052, 0.268), [TAIL]: [-0.08, 0.025, 0.01], [TIP]: [-0.05, 0.018, 0.09], [LEG]: [0.025, 0.155, 0.025], [LEG + 1]: [0.044, 0.08, 0.025], [LEG + 4]: [-0.035, 0.055, 0.035], [LEG + 5]: [0.02, 0.03, 0.05] },
  parts: [
    [BODY, [-0.045, 0.058, 0], [-0.025, 0.1, 0], 0.057, 0.055, 0.03], [BODY, [-0.025, 0.1, 0], [0.012, 0.175, 0], 0.054, 0.043, 0.03], [NECK, [0.016, 0.185, 0], [0.038, 0.235, 0], 0.036, 0.033, 0.025], ...puss(0.052, 0.268),
    [LEG, [0.025, 0.155, 0.024], [0.044, 0.08, 0.024], 0.023, 0.0145, 0.018, true], [LEG + 1, [0.044, 0.08, 0.024], [0.049, 0.018, 0.022], 0.0145, 0.0125, 0.01, true], [LEG + 1, [0.05, 0.0135, 0.022], [0.064, 0.0125, 0.023], 0.0145, 0.0125, 0.006, true],
    [LEG + 4, [-0.035, 0.052, 0.036], [0.01, 0.06, 0.044], 0.04, 0.027, 0.02, true], [LEG + 5, [-0.01, 0.014, 0.05], [0.045, 0.0125, 0.052], 0.015, 0.013, 0.01, true],
    [TAIL, [-0.085, 0.024, 0.005], [-0.05, 0.018, 0.085], 0.018, 0.0155, 0.014], [TIP, [-0.05, 0.018, 0.085], [0.045, 0.016, 0.088], 0.0155, 0.011, 0.01],
  ],
};
/** Its head lies on the tail, in front, and the back goes round behind. */
const CURL = {
  asleep: true, skull: [0.052, 0.072], pivot: [0, 0.05], box: [[-0.19, -0.02, -0.21], [0.16, 0.18, 0.1]], along: (x, y, z) => 0.095 * Math.atan2(z + 0.055, x + 0.02),
  at: { [NECK]: [0.0, 0.06, 0.01], ...ears(0.052, 0.072), [TAIL]: [0.035, 0.025, -0.135], [TIP]: [0.1, 0.02, -0.085], [LEG]: [-0.02, 0.04, 0.03], [LEG + 1]: [0.03, 0.02, 0.04], [LEG + 4]: [0, 0.045, -0.12], [LEG + 5]: [0.04, 0.02, -0.08] },
  parts: [
    [BODY, [-0.015, 0.06, 0.015], [-0.075, 0.066, 0.0], 0.047, 0.055, 0.03], [BODY, [-0.075, 0.066, 0], [-0.1, 0.068, -0.065], 0.055, 0.06, 0.03], [BODY, [-0.1, 0.068, -0.065], [-0.045, 0.062, -0.125], 0.06, 0.056, 0.03], [BODY, [-0.05, 0.05, -0.06], [-0.01, 0.045, -0.06], 0.045, 0.04, 0.03],
    [NECK, [-0.012, 0.062, 0.01], [0.035, 0.068, 0], 0.037, 0.033, 0.025], ...puss(0.052, 0.072),
    [LEG, [-0.02, 0.04, 0.035], [0.03, 0.022, 0.045], 0.022, 0.015, 0.015], [LEG + 1, [0.03, 0.02, 0.045], [0.088, 0.016, 0.03], 0.015, 0.0135, 0.01],
    [LEG + 4, [-0.02, 0.05, -0.125], [0.03, 0.045, -0.105], 0.045, 0.034, 0.025], [LEG + 5, [0.03, 0.02, -0.1], [0.07, 0.016, -0.05], 0.018, 0.014, 0.012],
    [TAIL, [0.03, 0.026, -0.14], [0.1, 0.02, -0.085], 0.019, 0.0165, 0.014], [TIP, [0.1, 0.02, -0.085], [0.108, 0.018, 0.02], 0.0165, 0.012, 0.012],
  ],
};
const STAND = {
  skull: [0.175, 0.262], pivot: [0.08, 0.19], box: [[-0.3, -0.02, -0.09], [0.28, 0.45, 0.09]], along: (x) => x,
  at: { [NECK]: [0.105, 0.21, 0], ...ears(0.175, 0.262), [TAIL]: [-0.145, 0.225, 0], [TIP]: [-0.19, 0.3, 0], [LEG]: [0.085, 0.175, 0.032], [LEG + 1]: [0.08, 0.095, 0.032], [LEG + 4]: [-0.115, 0.185, 0.032], [LEG + 5]: [-0.085, 0.11, 0.035] },
  parts: [
    [BODY, [0.08, 0.2, 0], [-0.02, 0.2, 0], 0.052, 0.05, 0.03], [BODY, [-0.02, 0.2, 0], [-0.115, 0.21, 0], 0.05, 0.046, 0.03], [NECK, [0.1, 0.212, 0], [0.155, 0.25, 0], 0.037, 0.032, 0.025], ...puss(0.175, 0.262),
    [LEG, [0.085, 0.175, 0.03], [0.08, 0.095, 0.032], 0.027, 0.015, 0.018, true], [LEG + 1, [0.08, 0.095, 0.032], [0.083, 0.02, 0.032], 0.0145, 0.0125, 0.01, true], [LEG + 1, [0.084, 0.0135, 0.032], [0.098, 0.0125, 0.032], 0.0145, 0.0125, 0.006, true],
    [LEG + 4, [-0.115, 0.185, 0.028], [-0.085, 0.115, 0.034], 0.037, 0.02, 0.02, true], [LEG + 5, [-0.085, 0.11, 0.034], [-0.128, 0.07, 0.034], 0.018, 0.0125, 0.01, true], [LEG + 5, [-0.128, 0.07, 0.034], [-0.118, 0.02, 0.034], 0.0125, 0.0125, 0.008, true], [LEG + 5, [-0.116, 0.0135, 0.034], [-0.1, 0.0125, 0.034], 0.0145, 0.0125, 0.006, true],
    [TAIL, [-0.145, 0.225, 0], [-0.19, 0.3, 0], 0.017, 0.015, 0.014], [TIP, [-0.19, 0.3, 0], [-0.185, 0.395, 0], 0.015, 0.011, 0.01],
  ],
};
const TABBY = {
  tuft: 0.12,
  paint(c, b, x, y, z, P) {
    const [hx, hy] = P.skull, side = Math.abs(z), u = x - hx, v = y - hy, wob = 0.004 * Math.sin(y * 90 + z * 70), bars = (at, wide, k = 0.85) => c.lerp(STRIPE, k * sm(0.25, 0.75, Math.sin((at + wob) * (Math.PI * 2 / wide))));
    c.copy(GINGER);
    if (b === HEAD || b === JAW) {
      if (v > 0.012) bars(side + 0.004, 0.0155, 0.9 * sm(0.012, 0.022, v)); // the M that they all have on the forehead
      else if (u < 0.018) bars(v, 0.017, 0.7 * sm(0.022, 0.032, side));
      c.lerp(BIB, Math.max(0.95 * sm(0.026, 0.036, u) * sm(-0.001, -0.008, v + side * 0.25), b === JAW ? 0.95 : 0, 0.5 * sm(0.016, 0.012, Math.hypot(v - 0.006, side - 0.0185)) * sm(0.01, 0.02, u)));
      if (P.asleep) c.lerp(LID, 0.95 * sm(0.0028, 0.0012, Math.abs(v - 0.004 - 55 * (side - 0.0185) ** 2)) * sm(0.012, 0.0095, Math.abs(side - 0.0185)) * sm(0.015, 0.022, u)); // closed eyes: two curves that hang down
    } else if (b >= EAR && b < TAIL) c.lerp(ROSE, 0.85 * sm(0.002, 0.007, u + 0.004) * sm(0.066, 0.05, v));
    else if (b === TAIL || b === TIP) bars(P === STAND ? y : P === SIT ? x + z : x - z, 0.03);
    else if (b >= LEG) b % 2 ? c.lerp(BIB, P === STAND ? sm(0.05, 0.035, y) : sm(0.04, 0.028, y)) : bars(y, 0.026, 0.7);
    else bars(P.along(x, y, z), 0.032), c.lerp(BIB, P === SIT ? sm(-0.005, 0.012, x - 0.018 - (y - 0.1) * 0.3) * sm(0.034, 0.022, side) : 0);
  },
  hair: (b, x, y, { skull: [hx] }) => (b === HEAD || b === JAW ? 0.002 + 0.007 * sm(hx + 0.012, hx - 0.01, x) : b >= EAR && b < TAIL ? 0.002 : b === TAIL || b === TIP ? 0.009 : b >= LEG ? (b % 2 ? 0.003 : 0.007) : 0.0095),
  things({ add, lump }, { skull: [x, y], asleep }) {
    lump([0.0045, 0.0035, 0.0055], [x + 0.0485, y - 0.007, 0], HEAD, ROSE, 0.35);
    for (const s of [-1, 1]) {
      if (!asleep) {
        const out = new THREE.Matrix4().makeRotationY(-s * 0.42);
        lump([0.006, 0.0095, 0.0105], [x + 0.0375, y + 0.006, s * 0.0185], HEAD, IRIS, 0.06, out), lump([0.0062, 0.0085, 0.0034], [x + 0.0383, y + 0.006, s * 0.0189], HEAD, SLIT, 0.05, out);
      }
      for (const up of [-0.12, 0.06, 0.24]) add(new THREE.CylinderGeometry(0.0001, 0.0005, 0.05, 3, 1).translate(0, 0.025, 0).rotateX(s * (Math.PI / 2 - up)).rotateY(s * 0.3).translate(x + 0.038, y - 0.014 + up * 0.012, s * 0.014), HEAD, WHISKER, 0.5);
    }
  },
};
/** Every body there is: what it is made of, and how fine, in metres. */
export const SHAPES = { dog: [DOG, FLUFF], cat: [SIT, TABBY], curled: [CURL, TABBY], stands: [STAND, TABBY] };
const KIND = { dog: { up: 'dog' }, cat: { up: 'cat', down: 'curled' } };

// ---------------------------------------------------------------- where it is
/** In the arms of somebody who stands, as tall as the average (people.js bends the arms to fit): in front, up, to their right; and how far it is turned away from straight ahead. */
const ARMS = { dog: [0.19, 1.15, -0.045, -0.35, 0], cat: [0.19, 1.15, -0.045, -0.35, 0] };
/** On the arm of the passenger, from between their eyes: how far before the chest, up, to their right, turned, and with the head up. The one that sits is held by the arm in front of it, and the sleeping one lies on it, high enough for the mirror. */
const HELD = { dog: [0.1, -0.385, -0.11, -0.1, 0], cat: [0.11, -0.365, -0.1, 0, 0], curled: [0.125, -0.227, -0.03, 0.1, 0.22] };
/** The plain figure on the back seat, where the model of the passenger never came: its chest. */
const PLAIN = [-1.05, 1.24, 0.3];
const SEEN = 45, WAKES = 0.28; // metres from which nobody tells it from a bag, and seconds it takes to get up
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), _q = new THREE.Quaternion();

/** What it does of its own accord: where it looks when nothing calls, how it breathes, and the mouth when it says something. */
class Mind {
  t = Math.random() * 9; until = 0; to = [0, 0]; turn = 0; nod = 0; jaw = 0; ears = 0; rise = 1;
  /** pet: see lap.js. asleep: as it is to be. */
  update(dt, { kind, said = 99, stares, looks, trembles = 0 }, asleep) {
    const go = (k, to, fast) => (this[k] += (to - this[k]) * Math.min(1, dt * fast)), talks = Math.sin(Math.min(1, said / (kind === 'dog' ? 0.16 : 0.75)) * Math.PI);
    if ((this.t += dt) > this.until) (this.until = this.t + 0.8 + Math.random() * 3), (this.to = looks && Math.random() < 0.75 ? looks : [(Math.random() - 0.5) * 1.5, (Math.random() - 0.4) * 0.4]);
    const at = asleep ? [0, 0] : stares || this.to;
    go('turn', at[0], stares ? 9 : kind === 'dog' ? 7 : 4), go('nod', at[1] + (kind === 'dog' ? 0.3 * talks : 0.1 * talks), 12), go('jaw', talks, 40);
    go('ears', stares ? -0.5 : said < 0.5 ? 0.5 : asleep && this.t % 7 < 0.2 ? 0.5 : 0, 14);
    this.rise = Math.min(1, this.rise + dt / WAKES);
    return { turn: this.turn, nod: this.nod, jaw: this.jaw, ears: this.ears, wag: kind === 'dog' ? Math.sin(this.t * 11) * 0.5 : 0, breath: Math.sin(this.t * (asleep ? 1.9 : 3)), shakes: trembles * 0.0016 * Math.sin(this.t * 71), tilt: 0 };
  }
}

/** All pets there are to draw. */
export class Pets {
  constructor({ scene, cabin, mats, make, ready }) {
    Object.assign(this, { scene, cabin, mats, make, ready, hairy: !LEAN && !SMALL, bodies: new Map(), drawn: new Map() });
    this.street = mats.lit('pet', new THREE.MeshStandardMaterial({ vertexColors: true }), wears(false), { moves: true });
    this.inner = new THREE.MeshStandardMaterial({ vertexColors: true });
    this.inner.onBeforeCompile = wears(this.hairy, 430), (this.inner.customProgramCacheKey = () => `pet ${this.hairy}`);
  }
  /** One body, made when it is first asked for: [outside, inside], or nothing until it is there. */
  body(name) {
    const had = this.bodies.get(name);
    if (had) return had.done;
    const B = {}, fine = name === 'dog' ? 0.0085 : 0.007;
    this.bodies.set(name, B);
    B.work = this.make(body(SHAPES[name][0], LEAN ? fine * 1.5 : SMALL ? fine * 1.25 : fine, SHAPES[name][1])).then((g) => (this.gone ? g.dispose() : (B.done = [g, this.hairy ? furry(g) : g]))).catch((e) => console.warn('[pet]', e.message));
  }
  /** The figures of one pet, inside or out. */
  figures(pet, inside) {
    const key = inside ? 'in' : 'out', had = this.drawn.get(pet) || {}, all = (had[key] ??= { mind: new Mind(), by: {} });
    this.drawn.set(pet, had);
    for (const name of Object.values(KIND[pet.kind])) {
      const B = !all.by[name] && this.body(name);
      if (!B) continue;
      const f = (all.by[name] = figure(B[inside ? 1 : 0], inside ? this.inner : this.street, REST, 1, 0.42));
      f.P = SHAPES[name][0], f.mesh.matrixAutoUpdate = false;
      if (inside) { this.cabin.add(f.mesh), this.ready?.(f.mesh, true); continue; }
      casts(f.mesh, CLOSE), this.scene.add(f.mesh), this.ready?.(f.mesh, false);
      f.stop = followParts(REST, (A) => (A.forEach((m, i) => m.multiplyMatrices(f.mesh.matrix, f.M[i])), f.mesh.visible && f.mesh.geometry));
    }
    return all;
  }
  /** Puts it at a place: M is that of whoever holds it, [x, y, z, turned, tipped] where it is from there. */
  put(dt, all, pet, M, spot) {
    const down = pet.asleep && KIND[pet.kind].down, { mind } = all;
    if (mind.was !== !!down) (mind.rise = mind.was === undefined ? 1 : 0), (mind.was = !!down);
    const how = mind.update(dt, pet, !!down), name = down || KIND[pet.kind].up, f = all.by[name];
    for (const o of Object.values(all.by)) o.mesh.visible = false;
    if (!f) return;
    const [x, y, z, turned, tipped] = spot[name] || spot[pet.kind], rise = mind.rise * mind.rise * (3 - 2 * mind.rise), high = down ? 1.35 - 0.35 * rise + 0.014 * how.breath : 0.62 + 0.38 * rise;
    pose(f.P, { ...how, breath: how.breath * 0.6 }, f.M);
    f.mesh.matrix.multiplyMatrices(M, _n.compose(_v.set(x + how.shakes, y, z + how.shakes * 0.7), _q.setFromEuler(_e.set(0, -turned, tipped)), _v2.set(1, high, 1)));
    f.mesh.matrixWorldNeedsUpdate = f.mesh.visible = true;
  }
  /** Those on the pavement. holders: whoever has one there. high: how high the ground is under somebody. */
  walks(dt, holders, high, eye) {
    for (const p of holders) {
      const all = this.figures(p.pet, false), s = p.look.size;
      if (Math.hypot(p.x - eye.x, p.z - eye.z) > SEEN) { for (const o of Object.values(all.by)) o.mesh.visible = false; continue; }
      const spot = Object.fromEntries(Object.entries(ARMS).map(([k, [x, y, z, ...more]]) => [k, [x * s, y * s, z * s, ...more]]));
      _m.compose(_v.set(p.x, high(p), p.z), _q.setFromAxisAngle(_v2.set(0, 1, 0), -p.h), one);
      this.put(dt, all, { ...p.pet, asleep: false, stares: null, looks: null }, _m, spot);
    }
  }
  /** The one in the cab. passenger: what draws whoever holds it (src/cab/passenger.js). */
  rides(dt, pet, passenger, seat) {
    const all = this.figures(pet, true), there = passenger.mesh.visible, front = there ? passenger.arm?.front ?? 0.1 : 0;
    if (there) passenger.mesh.updateMatrix(), _m.copy(passenger.mesh.matrix);
    else _m.makeTranslation(PLAIN[0], PLAIN[1] - seat, PLAIN[2]);
    const hide = passenger.work; // they are not to be seen yet themselves
    this.put(dt, all, pet, _m, Object.fromEntries(Object.entries(HELD).map(([k, [x, ...more]]) => [k, [x + front, ...more]])));
    if (hide) for (const o of Object.values(all.by)) o.mesh.visible = false;
  }
  /** Takes away what belongs to pets that nobody has any more: keeps are those who are left. inside: the one in the cab. */
  keeps(pets, inside) {
    for (const [pet, had] of this.drawn) {
      if (had.in && pet !== inside) this.drop(had, 'in');
      if (had.out && !pets.has(pet)) this.drop(had, 'out');
      if (!had.in && !had.out) this.drawn.delete(pet);
    }
  }
  drop(had, key) {
    for (const f of Object.values(had[key].by)) f.mesh.removeFromParent(), f.mesh.skeleton.dispose(), f.stop?.();
    delete had[key];
  }
  free() {
    this.keeps(new Set(), null);
    this.gone = true;
    for (const { done } of this.bodies.values()) done?.forEach((g) => g.dispose());
    this.bodies.clear();
    this.mats.csm?.shaders.delete(this.street); // or it would be kept for the next change of the shadows
    this.street.dispose(), this.inner.dispose();
  }
}
