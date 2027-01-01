// The dog that one of the rare passengers brings along (`brings` in src/game/guests.js). It trots beside them on a leash, sits down where they stop, and sits on the back seat.
// One skeleton moves two bodies, on its four feet and sitting: a fold as deep as a sitting dog's hip would tear a single one. This file is only fetched when such a passenger is about.
import * as THREE from 'three';
import { sm } from '../cab/kit.js';
import { LEAN, SMALL } from '../level.js';
import { followParts } from '../picture/motion.js';
import { casts, CLOSE, MIDDLE } from '../world/rings.js';
import { BODY, body, EAR, figure, furry, HEAD, JAW, LEG, NECK, pose, REST as LEASH, TAIL, TIP, wears } from './fur.js';

const LINKS = 9, BONES = LEASH + LINKS;
const LONG = 1.05; // metres of leash
const SIZE = 1.1; // of the shape below: as high as its owner's hip when it sits, and in the cab high enough for the mirror
const STEP = 0.72; // metres that two steps of a trot take
const SITS = 0.45, DOWN = 0.3; // seconds it stands still before it sits down, and that it takes
export const SEAT = [-0.92, 0.528, -0.17]; // in the space of the cab: where the cushion carries it, and where the driver's own seat does not hide it
const LAP = [-0.84, 0.66, 0.14]; // and where the end of the leash lies then, beside whoever holds it

const C = (c) => new THREE.Color(c), HONEY = C(0xa07f58), SADDLE = C(0x4a4039), PALE = C(0xcfc0a4), DARK = C(0x3a2d25), LID = C(0x17110e), BLACK = C(0x0b0909), BROWN = C(0x1d0f08), PINK = C(0xc4606a), RED = C(0xa31d1d), STEEL = C(0xa9abad);

// ---------------------------------------------------------------- its shape
/** bone, from, to, how thick at both ends, how softly it runs into the rest, and whether there is one on each side. */
const head = (x, y) => [
  [HEAD, [x, y, 0], [x + 0.045, y - 0.004, 0], 0.074, 0.066, 0.03], [HEAD, [x + 0.06, y - 0.028, 0], [x + 0.158, y - 0.044, 0], 0.043, 0.031, 0.035],
  [HEAD, [x + 0.01, y - 0.03, 0.035], [x + 0.05, y - 0.035, 0.03], 0.042, 0.034, 0.03, true], [JAW, [x + 0.05, y - 0.066, 0], [x + 0.14, y - 0.074, 0], 0.025, 0.018, 0.008],
  [EAR, [x - 0.012, y + 0.046, 0.05], [x - 0.006, y + 0.022, 0.088], 0.027, 0.024, 0.018, true], [EAR, [x - 0.006, y + 0.022, 0.088], [x + 0.008, y - 0.045, 0.097], 0.024, 0.015, 0.014, true],
];
const STAND = {
  pivot: [0.16, 0.4],
  at: { [NECK]: [0.19, 0.47, 0], [HEAD]: [0.33, 0.63, 0], [JAW]: [0.39, 0.6, 0], [EAR]: [0.355, 0.705, 0.05], [TAIL]: [-0.28, 0.47, 0], [TIP]: [-0.38, 0.54, 0], [LEG]: [0.16, 0.39, 0.075], [LEG + 1]: [0.16, 0.215, 0.08], [LEG + 4]: [-0.2, 0.43, 0.075], [LEG + 5]: [-0.165, 0.25, 0.085] },
  skull: [0.365, 0.66], collar: [[0.262, 0.545, 0], 0.72], box: [[-0.56, -0.02, -0.19], [0.58, 0.8, 0.19]],
  parts: [
    [BODY, [0.15, 0.425, 0], [0.0, 0.435, 0], 0.128, 0.118, 0.05], [BODY, [0.0, 0.435, 0], [-0.19, 0.458, 0], 0.116, 0.097, 0.05], [BODY, [-0.19, 0.455, 0], [-0.25, 0.445, 0], 0.1, 0.085, 0.05], [BODY, [0.2, 0.395, 0], [0.16, 0.37, 0], 0.085, 0.09, 0.05],
    [NECK, [0.2, 0.47, 0], [0.33, 0.615, 0], 0.092, 0.068, 0.06], ...head(0.365, 0.66),
    [LEG, [0.15, 0.39, 0.07], [0.158, 0.22, 0.08], 0.056, 0.034, 0.04, true], [LEG + 1, [0.158, 0.215, 0.08], [0.168, 0.055, 0.08], 0.032, 0.026, 0.02, true], [LEG + 1, [0.172, 0.03, 0.08], [0.205, 0.026, 0.08], 0.031, 0.027, 0.02, true],
    [LEG + 4, [-0.215, 0.41, 0.065], [-0.165, 0.26, 0.085], 0.085, 0.048, 0.04, true], [LEG + 5, [-0.165, 0.25, 0.085], [-0.262, 0.145, 0.085], 0.045, 0.028, 0.025, true], [LEG + 5, [-0.262, 0.145, 0.085], [-0.245, 0.045, 0.085], 0.027, 0.025, 0.02, true], [LEG + 5, [-0.24, 0.03, 0.085], [-0.205, 0.026, 0.085], 0.03, 0.027, 0.02, true],
    [TAIL, [-0.28, 0.465, 0], [-0.38, 0.535, 0], 0.034, 0.03, 0.03], [TIP, [-0.38, 0.535, 0], [-0.45, 0.64, 0], 0.033, 0.016, 0.02],
  ],
};
const SIT = {
  pivot: [0.16, 0.4],
  at: { [NECK]: [0.05, 0.42, 0], [HEAD]: [0.14, 0.58, 0], [JAW]: [0.2, 0.545, 0], [EAR]: [0.163, 0.65, 0.05], [TAIL]: [-0.2, 0.08, 0], [TIP]: [-0.25, 0.04, 0.12], [LEG]: [0.03, 0.34, 0.07], [LEG + 1]: [0.06, 0.19, 0.075], [LEG + 4]: [-0.1, 0.14, 0.09], [LEG + 5]: [0.03, 0.14, 0.12] },
  skull: [0.175, 0.605], collar: [[0.098, 0.497, 0], 0.98], box: [[-0.36, -0.02, -0.24], [0.38, 0.75, 0.26]],
  parts: [
    [BODY, [-0.14, 0.135, 0], [-0.08, 0.2, 0], 0.128, 0.132, 0.06], [BODY, [-0.08, 0.2, 0], [0.02, 0.35, 0], 0.13, 0.116, 0.06], [BODY, [0.045, 0.34, 0], [0.05, 0.38, 0], 0.096, 0.09, 0.05],
    [NECK, [0.045, 0.41, 0], [0.14, 0.565, 0], 0.092, 0.068, 0.06], ...head(0.175, 0.605),
    [LEG, [0.04, 0.34, 0.068], [0.062, 0.19, 0.075], 0.056, 0.035, 0.04, true], [LEG + 1, [0.062, 0.19, 0.075], [0.082, 0.05, 0.075], 0.033, 0.026, 0.02, true], [LEG + 1, [0.085, 0.03, 0.075], [0.12, 0.026, 0.077], 0.031, 0.027, 0.02, true],
    [LEG + 4, [-0.11, 0.12, 0.09], [0.015, 0.15, 0.12], 0.088, 0.055, 0.04, true], [LEG + 5, [0.015, 0.135, 0.122], [-0.05, 0.05, 0.125], 0.046, 0.032, 0.03, true], [LEG + 5, [-0.06, 0.032, 0.125], [0.075, 0.027, 0.13], 0.03, 0.028, 0.02, true],
    [TAIL, [-0.21, 0.07, 0.02], [-0.25, 0.04, 0.12], 0.035, 0.032, 0.03], [TIP, [-0.25, 0.04, 0.12], [-0.16, 0.034, 0.22], 0.032, 0.016, 0.02],
  ],
};
const COAT = {
  paint(c, b, x, y, z, P) {
    const spot = 0.02 * Math.sin(x * 31 + Math.sin(z * 23) * 2) + 0.014 * Math.sin(z * 47 + x * 19), [hx, hy] = P.skull;
    c.copy(HONEY);
    if (b === BODY || b === NECK || (b >= LEG && b % 2 === 0)) {
      const back = P === SIT ? y * 0.75 - x * 0.66 - 0.19 : y - 0.475, chest = P === SIT ? x * 0.9 + y * 0.1 - 0.125 : x * 0.55 - y * 0.83 + 0.28;
      c.lerp(SADDLE, sm(0, 0.035, back + spot) * sm(hx - 0.06, hx - 0.14, x)).lerp(PALE, sm(-0.01, 0.045, chest + spot) * sm(0.11, 0.05, Math.abs(z)));
    } else if (b >= LEG) c.lerp(PALE, sm(0.11, 0.06, y + spot));
    else if (b === HEAD || b === JAW) c.lerp(SADDLE, 0.75 * sm(0.03, 0.055, y - hy + spot) * sm(hx + 0.06, hx, x)).lerp(PALE, Math.max(0.85 * sm(hx + 0.095, hx + 0.135, x + spot * 0.5), 0.7 * sm(0.013, 0.005, Math.abs(z)) * sm(hx, hx + 0.03, x), 0.7 * sm(0.014, 0.009, Math.hypot(x - hx - 0.07, y - hy - 0.04, Math.abs(z) - 0.03)), b === JAW ? 0.8 : 0)).lerp(LID, sm(0.019, 0.013, Math.hypot(x - hx - 0.086, y - hy - 0.011, Math.abs(z) - 0.037)) + 0.8 * sm(0.006, 0.002, Math.abs(y - hy + 0.058 + (x - hx) * 0.04)) * sm(hx + 0.05, hx + 0.07, x));
    else if (b >= EAR && b < TAIL) c.copy(DARK);
    else c.lerp(SADDLE, 0.7).lerp(PALE, b === TIP ? sm(P === SIT ? -0.2 : 0.59, P === SIT ? -0.17 : 0.62, P === SIT ? x : y) : 0);
  },
  /** Long hair on the chest, the tail and the thighs, hardly any on the face and the feet: in metres. */
  hair: (b, x, y, { skull: [hx, hy] }) => (b === HEAD || b === JAW ? 0.004 + 0.012 * sm(hx + 0.05, hx - 0.03, x) : b >= EAR && b < TAIL ? 0.013 : b === TIP || b === TAIL ? 0.03 : b >= LEG ? 0.004 + 0.014 * sm(0.14, 0.34, y) : 0.018 + 0.01 * sm(hy - 0.35, hy - 0.15, y)),
  things({ add, lump }, { skull: [hx, hy], collar: [ring, tilt] }) {
    lump([0.013, 0.011, 0.016], [hx + 0.186, hy - 0.032, 0], HEAD, BLACK, 0.25);
    for (const s of [-1, 1]) lump([0.0115, 0.0125, 0.0125], [hx + 0.0865, hy + 0.012, s * 0.0375], HEAD, BROWN, 0.06);
    lump([0.05, 0.005, 0.015], [hx + 0.112, hy - 0.055, 0], JAW, PINK, 0.3);
    add(new THREE.TorusGeometry(0.087, 0.01, 6, 26).rotateY(Math.PI / 2).scale(1.5, 1, 1).rotateZ(tilt).translate(...ring), NECK, RED, 0.5);
    lump([0.005, 0.013, 0.013], [ring[0] + 0.07, ring[1] - 0.075, 0], NECK, STEEL, 0.25);
    const round = 5, links = new THREE.BufferGeometry(), p = [], m = [], tri = [];
    for (let l = 0; l < LINKS; l++) for (let j = 0; j < round; j++) { const a = (j / round) * Math.PI * 2; p.push(0, Math.cos(a) * 0.0055, Math.sin(a) * 0.0055), m.push(0, Math.cos(a), Math.sin(a)); if (l) { const q = l * round + j, o = l * round + ((j + 1) % round); tri.push(q - round, o - round, q, o - round, o, q); } }
    links.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), links.setAttribute('normal', new THREE.Float32BufferAttribute(m, 3)), links.setIndex(tri);
    add(links, (i) => LEASH + Math.floor(i / round), RED, 0.6);
  },
};

// ---------------------------------------------------------------- how it moves
const X = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion(), _a = new THREE.Vector3();
/** The leash hangs from one end to the other. floor: nothing of it is lower. */
export function hangs(M, from, to, floor, long = LONG) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]), sag = Math.sqrt(Math.max(0, long * long - d * d)) * 0.5, at = (i) => { const t = i / (LINKS - 1); return [0, 1, 2].map((k) => from[k] + (to[k] - from[k]) * t - (k === 1 ? 4 * t * (1 - t) * sag : 0)); };
  const P = Array.from({ length: LINKS }, (_, i) => at(i)).map(([x, y, z]) => [x, Math.max(y, floor + 0.008), z]);
  for (let i = 0; i < LINKS; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(LINKS - 1, i + 1)];
    _a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    M[LEASH + i].makeRotationFromQuaternion(_q.setFromUnitVectors(X, _a.lengthSq() > 1e-9 ? _a.normalize() : X)).setPosition(...P[i]);
  }
}

/** What goes on in its head: where it looks, whether it pants, and a bark. Times in seconds. */
class Mood {
  t = 0; until = 0; to = [0, 0]; now = { turn: 0, nod: 0, jaw: 0, ears: 0, wag: 0, tilt: 0 }; pants = 0; cocks = 0;
  /** glad: how much it wags. barks: seconds since it last did. twice: and how many after that it did again. calls: somebody talks, and it listens. look: what it would rather look at than about, [turn, nod]. */
  update(dt, { glad = 0.3, barks = 99, twice = 0, calls = false, look = null }) {
    const n = this.now, go = (k, to, fast) => (n[k] += (to - n[k]) * Math.min(1, dt * fast));
    if ((this.t += dt) > this.until) {
      this.until = this.t + 1.2 + Math.random() * 3.5;
      this.to = look && Math.random() < 0.6 ? look : [(Math.random() - 0.5) * 1.9, (Math.random() - 0.35) * 0.35];
      this.pants = Math.random() < 0.55 ? 1 : 0;
      this.cocks = calls && Math.random() < 0.5 ? (Math.random() < 0.5 ? -0.3 : 0.3) : 0;
    }
    const since = twice && barks >= twice ? barks - twice : barks, bark = Math.sin(Math.min(1, since / 0.22) * Math.PI);
    go('turn', this.to[0], 5), go('nod', this.to[1] + bark * 0.3, bark ? 25 : 5), go('tilt', this.cocks, 5);
    go('jaw', bark || (this.pants ? 0.55 + 0.2 * Math.sin(this.t * 21) : 0), bark || n.jaw > 0.6 ? 30 : 14);
    go('ears', calls || barks < 0.6 ? 0.55 : 0, 8);
    n.wag = Math.sin(this.t * (6 + glad * 7)) * (0.15 + glad * 0.6);
    n.breath = Math.sin(this.t * (this.pants ? 21 : 2.6)) * (this.pants ? 0.5 : 1);
    return n;
  }
}

/** All dogs there are to draw: on the pavement one at a time, and one in the cab. */
export class Dog {
  /** make: see breathe.js, how the work is spread. ready(mesh, inside): hands it to the graphics card. */
  static async come({ scene, mats, cabin, make, ready }) {
    const o = new Dog(), fine = LEAN ? 0.019 : SMALL ? 0.016 : 0.0125, stand = await make(body(STAND, fine, COAT)), sit = await make(body(SIT, fine, COAT));
    const street = mats.lit('dog', new THREE.MeshStandardMaterial({ vertexColors: true }), wears(false), { moves: true });
    o.outside = [stand, sit].map((g) => figure(g, street, BONES, SIZE, 1.9));
    const hairy = !LEAN && !SMALL, inner = new THREE.MeshStandardMaterial({ vertexColors: true });
    inner.onBeforeCompile = wears(hairy), (inner.customProgramCacheKey = () => `dog ${hairy}`);
    o.inside = figure(hairy ? furry(sit) : sit, inner, BONES, SIZE, 1.9);
    o.inside.mesh.position.set(...SEAT);
    for (const f of o.outside) {
      casts(f.mesh, SMALL ? CLOSE : CLOSE | MIDDLE), scene.add(f.mesh);
      const at = new THREE.Matrix4();
      followParts(BONES, (A) => (at.compose(f.mesh.position, f.mesh.quaternion, f.mesh.scale), A.forEach((m, i) => m.multiplyMatrices(at, f.M[i])), f.mesh.visible && f.mesh.geometry));
    }
    cabin.add(o.inside.mesh);
    await Promise.all([...o.outside.map((f) => ready?.(f.mesh, false)), ready?.(o.inside.mesh, true)]);
    return o;
  }
  out = new Mood();
  in = new Mood();
  /** On the pavement. d: where it is, as brought.js moves it, or nothing. y: how high the ground is there. hand: of whoever holds the leash, in the same space. */
  walks(dt, d, y, hand) {
    const [stand, sit] = this.outside;
    stand.mesh.visible = sit.mesh.visible = false;
    if (!d) return void (this.was = null);
    if (this.was !== d) (this.was = d), (this.gait = { phase: 0, stride: 0, still: 1, down: 1, x: d.x, z: d.z });
    const G = this.gait, went = Math.hypot(d.x - G.x, d.z - G.z), v = dt > 0 ? Math.min(went, 5 * dt) / dt : 0;
    (G.x = d.x), (G.z = d.z);
    if (v > 0.12) (G.phase += (v * dt / STEP) * Math.PI * 2), (G.still = 0);
    else G.still += dt;
    G.stride += ((v > 0.12 ? Math.min(1, 0.45 + v * 0.3) : 0) - G.stride) * Math.min(1, dt * 9);
    G.down = Math.min(1, Math.max(0, G.down + (G.still > SITS ? dt : -dt * 1.6) / DOWN));
    const sits = G.down >= 1, P = sits ? SIT : STAND, f = sits ? sit : stand, wraps = Math.atan2(Math.sin(d.looks - d.h), Math.cos(d.looks - d.h));
    const mood = this.out.update(dt, { glad: d.glad, barks: d.barks, twice: d.twice, look: Number.isFinite(wraps) ? [Math.max(-1, Math.min(1, wraps)), 0.2] : null });
    pose(P, { ...mood, turn: mood.turn * (v > 0.12 ? 0.35 : 1), phase: G.phase, stride: G.stride, down: sits ? 0 : G.down }, f.M);
    f.mesh.position.set(d.x, y, d.z), f.mesh.rotation.set(0, -d.h, 0), (f.mesh.visible = true);
    const c = Math.cos(d.h), s = Math.sin(d.h), dx = hand[0] - d.x, dz = hand[2] - d.z;
    hangs(f.M, _a.set(P.collar[0][0], P.collar[0][1], 0.095).applyMatrix4(f.M[NECK]).toArray(), [dx * c + dz * s, hand[1] - y, dz * c - dx * s].map((v) => v / SIZE), 0);
  }
  /** On the back seat. how: as for the passenger (people.js), besides barks, and speaks: whoever brought it. */
  sits(there) { this.inside.mesh.visible = there; }
  rides(dt, { accel = 0, lateral = 0, seat = 0, barks, twice, speaks }) {
    const f = this.inside, S = (this.sway ??= { a: 0, l: 0 }), to = (k, v, most) => (S[k] += (Math.max(-most, Math.min(most, v)) - S[k]) * Math.min(1, dt * 5));
    if (!f.mesh.visible) return;
    to('a', accel * 0.022, 0.13), to('l', lateral * 0.028, 0.17);
    const mood = this.in.update(dt, { glad: 0.25, barks, twice, calls: speaks, look: speaks ? [0.95, 0.15] : [-0.9, 0.1] }); // at her, or out of its window
    pose(SIT, { ...mood, lean: -S.l, pitch: S.a }, f.M);
    f.mesh.position.set(SEAT[0], SEAT[1] + (seat || 0) * 0.6, SEAT[2]);
    hangs(f.M, _a.set(SIT.collar[0][0], SIT.collar[0][1] - 0.07, 0.07).applyMatrix4(f.M[NECK]).toArray(), LAP.map((v, k) => (v - SEAT[k]) / SIZE), 0.02, 0.95);
  }
}
