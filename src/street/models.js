// The things themselves. Every model faces +x and stands on y = 0; sizes in metres.
import * as THREE from 'three';
import { carve, polygonise } from '../cab/kit.js';
import { Kit } from './kit.js';
import { BOARD } from './onward.js';

const STEEL = 0x9aa0a4, IRON = 0x2a2b2d, WOOD = 0x6b4526, DARK = 0x17181a, METAL = { rough: -0.35 };

// ---------------------------------------------------------------- animals, blended from bones like the driver's hands
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const bone = (x, y, z, a, b, ra, rb) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = Math.min(Math.max((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1), 0), 1);
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
};
/** bones: [a, b, ra, rb, blend]; pairs are mirrored across z when both ends say so. */
const flesh = (bones) => (x, y, z) => {
  let d = 1;
  for (const [a, b, ra, rb, k, twin] of bones) d = smin(d, bone(x, y, twin ? Math.abs(z) : z, a, b, ra, rb), k);
  return d;
};
const grain = (x, y, z) => 0.9 + 0.2 * (0.5 + 0.5 * Math.sin(x * 210 + Math.sin(z * 170) * 2 + y * 130) * Math.sin(z * 190 + y * 90));
/** Fur: tabby stripes across the back, a pale chest; `plain` keeps one colour. */
const fur = (plain, chest) => (x, y, z) => {
  const g = grain(x, y, z), s = plain ? 1 : 0.62 + 0.38 * Math.min(1, Math.max(0, 0.5 + 1.6 * Math.sin((x * 1.0 + y * 0.5) * 62 + Math.sin(z * 30) * 1.2)));
  const c = chest(x, y, z) ? 1.7 : 1;
  return [g * s * c * 0.58, g * s * c * 0.58, g * s * c * 0.58];
};

function* catBody(lie, plain) {
  const k = new Kit(), chest = (x, y, z) => !lie && x > 0.055 && Math.abs(z) < 0.035 && y > 0.1;
  const sdf = lie
    ? flesh([[[-0.12, 0.085, 0], [0.1, 0.09, 0], 0.088, 0.078, 0.05], [[-0.1, 0.06, 0.075], [-0.02, 0.05, 0.085], 0.05, 0.04, 0.05, 1], [[0.08, 0.03, 0.05], [0.17, 0.022, 0.04], 0.028, 0.02, 0.03, 1], [[-0.19, 0.03, 0.02], [-0.16, 0.025, 0.12], 0.022, 0.02, 0.03], [[-0.16, 0.025, 0.12], [0.0, 0.022, 0.15], 0.02, 0.014, 0.02], [[0.08, 0.12, 0], [0.135, 0.165, 0], 0.052, 0.04, 0.04]])
    : flesh([
      [[-0.055, 0.1, 0], [0.035, 0.25, 0], 0.092, 0.06, 0.05], [[-0.05, 0.075, 0.062], [0.0, 0.07, 0.07], 0.062, 0.045, 0.04, 1], [[0.05, 0.22, 0.03], [0.08, 0.02, 0.027], 0.026, 0.017, 0.03, 1], [[0.075, 0.015, 0.027], [0.1, 0.014, 0.027], 0.018, 0.016, 0.012, 1],
      [[0.0, 0.018, 0.075], [0.06, 0.015, 0.075], 0.022, 0.018, 0.025, 1], [[0.035, 0.26, 0], [0.055, 0.32, 0], 0.052, 0.04, 0.04], [[-0.13, 0.03, 0], [-0.15, 0.022, 0.09], 0.024, 0.02, 0.03], [[-0.15, 0.022, 0.09], [-0.03, 0.02, 0.15], 0.02, 0.019, 0.02], [[-0.03, 0.02, 0.15], [0.07, 0.018, 0.125], 0.019, 0.012, 0.02],
    ]);
  k.add(yield* carve(sdf, [-0.24, -0.012, -0.14], [0.21, 0.39, 0.2], 0.019, fur(plain, chest)), 0xffffff, { rough: 0.95, paint: 1 });
  return k.done();
}
/** The head on its own, so that it can follow you. Origin at the neck. */
function* catHead(plain) {
  const k = new Kit();
  const sdf = flesh([[[0.0, 0.032, 0], [0.012, 0.03, 0], 0.05, 0.047, 0.03], [[0.03, 0.02, 0.02], [0.035, 0.02, 0.016], 0.026, 0.024, 0.025, 1], [[0.045, 0.014, 0], [0.056, 0.014, 0], 0.02, 0.014, 0.02], [[-0.006, 0.065, 0.032], [-0.01, 0.098, 0.04], 0.021, 0.004, 0.014, 1]]);
  k.add(yield* carve(sdf, [-0.07, -0.04, -0.075], [0.085, 0.12, 0.075], 0.0125, fur(plain, (x, y, z) => x > 0.03 && y < 0.022)), 0xffffff, { rough: 0.95, paint: 1 });
  for (const s of [-1, 1]) {
    k.ball(0.044, 0.036, s * 0.0215, 0.009, 0.0105, 0.0105, 0x9db43a, { rough: 0.15, glow: -3 }, 8);
    k.ball(0.0515, 0.036, s * 0.022, 0.003, 0.0085, 0.0035, 0x050505, { rough: 0.1 }, 6);
    k.add(new THREE.ConeGeometry(0.011, 0.026, 6).translate(0.0, 0.082, s * 0.036), 0x9a6a62, {});
  }
  k.ball(0.069, 0.02, 0, 0.005, 0.004, 0.006, 0x8a4b48, { rough: 0.4 }, 6);
  return k.done();
}
function* dog(plain) {
  // on its belly, chin between the front paws: a dog from every side
  const k = new Kit();
  const sdf = flesh([
    [[-0.25, 0.135, 0], [0.14, 0.15, 0], 0.125, 0.125, 0.08], [[-0.25, 0.12, 0.09], [-0.1, 0.07, 0.135], 0.1, 0.055, 0.05, 1], [[-0.12, 0.034, 0.155], [0.05, 0.03, 0.165], 0.036, 0.027, 0.03, 1],
    [[0.13, 0.1, 0.085], [0.24, 0.045, 0.115], 0.068, 0.04, 0.05, 1], [[0.24, 0.036, 0.115], [0.5, 0.028, 0.1], 0.036, 0.029, 0.03, 1], [[0.14, 0.16, 0], [0.33, 0.14, 0], 0.1, 0.07, 0.06],
    [[0.37, 0.135, 0], [0.42, 0.125, 0], 0.08, 0.068, 0.04], [[0.46, 0.1, 0], [0.55, 0.087, 0], 0.05, 0.039, 0.03], [[0.345, 0.195, 0.056], [0.385, 0.1, 0.092], 0.026, 0.019, 0.012, 1],
    [[-0.36, 0.09, 0], [-0.47, 0.034, 0.07], 0.036, 0.024, 0.03], [[-0.47, 0.034, 0.07], [-0.42, 0.028, 0.25], 0.024, 0.015, 0.02],
  ]);
  const col = (x, y, z) => {
    const g = grain(x * 0.7, y, z), pale = y < 0.045 || (x > 0.47 && y < 0.11) ? 1.5 : 1, dark = !plain && ((y > 0.19 && x < 0.12) || (Math.abs(z) > 0.055 && x > 0.32 && x < 0.41 && y > 0.075)) ? 0.38 : 1;
    return [0.6 * g * pale * dark, 0.6 * g * pale * dark, 0.6 * g * pale * dark];
  };
  k.add(yield* carve(sdf, [-0.6, -0.015, -0.24], [0.66, 0.31, 0.3], 0.033, col), 0xffffff, { rough: 0.95, paint: 1 });
  k.ball(0.59, 0.097, 0, 0.014, 0.013, 0.018, 0x0c0c0c, { rough: 0.3 }, 8);
  for (const s of [-1, 1]) k.box(0.022, 0.006, 0.006, 0.462, 0.142, s * 0.044, 0x120d0a, {});
  k.at(0.265, 0.148, 0, 0, -1.35).ring(0, 0, 0, 0.09, 0.011, 0x2456a6, { rough: 0.5 }, 18); // the collar of the council's dogs
  return k.done();
}

/** Pigeon with parts the shader can move. part: 0 body, 1 head, 2/3 wings, 4 legs; red: the lamp nobody should see. */
export function pigeon(h) {
  const parts = [], put = (g, part, colour, glow = 0) => {
    const k = new Kit();
    k.add(g, colour, { rough: 0.6, glow });
    const q = k.done(), n = q.attributes.position.count;
    q.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(part), 1));
    q.deleteAttribute('uv');
    parts.push(q);
  };
  const body = flesh([[[-0.05, 0.105, 0], [0.045, 0.118, 0], 0.05, 0.05, 0.03], [[-0.07, 0.1, 0], [-0.165, 0.082, 0], 0.03, 0.02, 0.03], [[0.045, 0.125, 0], [0.078, 0.178, 0], 0.038, 0.021, 0.03]]);
  put(polygonise((x, y, z) => body(x, y, z * (x < -0.09 ? 0.75 : 1)), [-0.2, 0.03, -0.07], [0.12, 0.22, 0.07], h, (x, y, z) => {
    const neck = x > 0.04 && y > 0.125, bar = Math.abs(z) > 0.028 && y < 0.145 && (Math.abs(x + 0.045 + (y - 0.1) * 0.5) < 0.009 || Math.abs(x + 0.085 + (y - 0.1) * 0.5) < 0.009), tail = x < -0.145;
    return bar || tail ? [0.05, 0.055, 0.065] : neck ? (y > 0.155 ? [0.1, 0.2, 0.17] : [0.2, 0.12, 0.22]) : [0.32, 0.345, 0.38];
  }), 0, 0xffffff);
  put(polygonise(flesh([[[0.083, 0.2, 0], [0.09, 0.2, 0], 0.0215, 0.019, 0.02]]), [0.05, 0.17, -0.03], [0.12, 0.23, 0.03], h * 0.75, () => [0.2, 0.23, 0.27]), 1, 0xffffff);
  put(new THREE.ConeGeometry(0.006, 0.026, 6).rotateZ(-1.75).translate(0.12, 0.195, 0), 1, 0x2b2b2b);
  for (const s of [-1, 1]) {
    put(new THREE.SphereGeometry(0.0055, 6, 5).translate(0.096, 0.206, s * 0.0175), 1, 0xd8641c, 1);
    put(new THREE.CylinderGeometry(0.0035, 0.004, 0.07, 5).translate(0.005, 0.035, s * 0.02), 4, 0xb4545a);
    put(new THREE.BoxGeometry(0.045, 0.005, 0.02).translate(0.014, 0.004, s * 0.02), 4, 0xb4545a);
    const w = new THREE.BufferGeometry(), P = [0.055, 0, 0.02, -0.075, 0, 0.02, 0.06, 0, 0.13, -0.075, 0, 0.14, 0.0, 0, 0.3, -0.05, 0, 0.27];
    w.setAttribute('position', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 2 ? v * s : i % 3 === 1 ? 0.135 : v)), 3));
    w.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    w.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 0.9, 0.9, 0.9, 0.8, 0.8, 0.8, 0.45, 0.45, 0.45, 0.25, 0.25, 0.25, 0.2, 0.2, 0.2], 3));
    w.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
    put(w, s < 0 ? 2 : 3, 0x8d939c);
  }
  return parts;
}

// ---------------------------------------------------------------- the café and the hawkers
function table(k = new Kit()) {
  k.lathe([[0, 0], [0.21, 0], [0.22, 0.012], [0.06, 0.035], [0.026, 0.06], [0.026, 0.7], [0.1, 0.715], [0.1, 0.72]], IRON, { rough: -0.5 });
  k.lathe([[0, 0.718], [0.325, 0.718], [0.332, 0.728], [0.332, 0.738], [0.325, 0.744], [0, 0.744]], 0xd9d5cb, { rough: 0.25 }, 32);
  return k;
}
/** Freddo: tall glass, two shades of brown, foam and a straw. */
function freddo(k, x, y, z) {
  k.lathe([[0, y], [0.026, y], [0.033, y + 0.095]], 0x4a2c18, { rough: 0.12 }, 12);
  k.parts.at(-1).translate(x, 0, z);
  k.lathe([[0.033, y + 0.095], [0.036, y + 0.128], [0, y + 0.133]], 0xc9a177, { rough: 0.5 }, 12);
  k.parts.at(-1).translate(x, 0, z);
  k.tube([x, y + 0.1, z], [x + 0.03, y + 0.2, z + 0.012], 0.0035, 0.0035, 0xd23a2e, {}, 5);
}
const water = (k, x, y, z) => k.tube([x, y, z], [x, y + 0.1, z], 0.024, 0.03, 0xb9c9cf, { rough: 0.06 }, 10);
export function tableOf(kind) {
  const k = table();
  if (kind === 'tavli') {
    k.box(0.46, 0.03, 0.46, 0, 0.744, 0, 0x5c371c, { rough: 0.5 });
    k.add(new THREE.PlaneGeometry(0.43, 0.43).rotateX(-Math.PI / 2).translate(0, 0.776, 0), 0xffffff, { pic: 'tavli', rough: 0.45 });
    for (const [x, z, c] of [[-0.17, -0.16, 1], [-0.14, -0.16, 1], [0.17, -0.1, 0], [0.14, -0.1, 0], [0.11, -0.1, 0], [-0.17, 0.12, 0], [-0.14, 0.12, 0], [0.17, 0.05, 1], [0.13, 0.16, 1], [0.17, 0.16, 1], [-0.05, 0.02, 1]]) k.tube([x, 0.777, z], [x, 0.785, z], 0.014, 0.014, c ? 0xe9dfc8 : 0x3a1d12, { rough: 0.3 }, 10);
    k.box(0.012, 0.012, 0.012, 0.03, 0.777, -0.03, 0xf4f1e8), k.box(0.012, 0.012, 0.012, 0.055, 0.777, 0.0, 0xf4f1e8);
    freddo(k, 0.02, 0.744, 0.275), water(k, -0.08, 0.744, -0.28);
  } else {
    freddo(k, 0.14, 0.744, 0.12), freddo(k, -0.16, 0.744, -0.06), water(k, 0.03, 0.744, 0.19), water(k, -0.06, 0.744, -0.17);
    k.lathe([[0, 0.746], [0.045, 0.746], [0.05, 0.765], [0.04, 0.765], [0.036, 0.752], [0, 0.752]], 0x2c2f33, { rough: 0.2 }, 14);
    k.box(0.055, 0.022, 0.085, 0.1, 0.745, -0.13, 0xb02a22), k.box(0.075, 0.009, 0.15, -0.13, 0.745, 0.13, 0x111214, { rough: 0.15 });
  }
  return k.done();
}
/** Bent-steel and slat chair of every second café. */
export function chair() {
  const k = new Kit(), t = { rough: 0.45, paint: 1 };
  for (const s of [-1, 1]) {
    k.rod([[0.2, 0, s * 0.2], [0.18, 0.43, s * 0.19]], 0.012, 0x55585a, METAL, 2);
    k.rod([[-0.25, 0, s * 0.2], [-0.2, 0.43, s * 0.19], [-0.27, 0.84, s * 0.18]], 0.012, 0x55585a, METAL, 6);
    k.rod([[0.18, 0.42, s * 0.19], [-0.2, 0.42, s * 0.19]], 0.011, 0x55585a, METAL, 2);
  }
  for (let i = 0; i < 6; i++) k.box(0.056, 0.014, 0.4, 0.16 - i * 0.066, 0.432, 0, 0xffffff, t);
  for (const [x, y] of [[-0.228, 0.6], [-0.246, 0.7], [-0.262, 0.8]]) k.at(x, y, 0, 0, 0.17).box(0.013, 0.062, 0.39, 0, -0.03, 0, 0xffffff, t);
  return k.done();
}
function parasol() {
  const k = new Kit(), R = 1.45, n = 8;
  k.slab(0.5, 0.07, 0.5, 0, 0, 0, 0.04, 0x8c8a84), k.tube([0, 0.05, 0], [0, 2.62, 0], 0.022, 0.022, 0xd8d6d0, METAL);
  const P = [], idx = [];
  const dome = (r, a) => [Math.cos(a) * r, 2.6 - 0.36 * (r / R) ** 1.15 - 0.05 * Math.abs(Math.sin((a * n) / 2)) * (r / R), Math.sin(a) * r];
  for (let i = 0; i < n * 4; i++) for (const [r0, r1] of [[0.02, R * 0.5], [R * 0.5, R]]) {
    const a = (i / (n * 4)) * 6.2832, b = ((i + 1) / (n * 4)) * 6.2832, q = P.length / 3;
    P.push(...dome(r0, a), ...dome(r0, b), ...dome(r1, a), ...dome(r1, b)), idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
  }
  for (let i = 0; i < n * 4; i++) {
    // the hanging hem
    const a = (i / (n * 4)) * 6.2832, b = ((i + 1) / (n * 4)) * 6.2832, q = P.length / 3, A = dome(R, a), B = dome(R, b);
    P.push(...A, ...B, A[0], A[1] - 0.17, A[2], B[0], B[1] - 0.17, B[2]), idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(idx), g.computeVertexNormals();
  k.add(g, 0xffffff, { rough: 0.9, paint: 1 });
  for (let i = 0; i < n; i++) k.tube([0, 2.35, 0], dome(R * 0.94, (i / n) * 6.2832 + 0.39).map((v, j) => (j === 1 ? v - 0.03 : v)), 0.006, 0.006, 0xb9b3a4, {}, 4);
  return k.done();
}
const RING = 0xb9772c;
function koulouri() {
  // a glass-sided trolley, rings threaded on sticks and heaped behind the pane
  const k = new Kit(), red = 0x9e1b1e;
  k.slab(0.62, 0.5, 1.05, 0, 0.32, 0, 0.03, red, { rough: 0.4 });
  k.sheet(0.92, 0.2, 0.313, 0.46, 0, 0xffffff, { pic: 'koulouri', rough: 0.4 });
  for (const s of [-1, 1]) k.at(-0.02, 0.3, s * 0.5, 0, 0, Math.PI / 2).ring(0, 0, 0, 0.27, 0.022, DARK, { rough: 0.8 }, 26), k.at().tube([-0.02, 0.3, s * 0.47], [-0.02, 0.3, s * 0.54], 0.035, 0.035, STEEL, METAL), k.tube([0.27, 0, s * 0.42], [0.25, 0.34, s * 0.42], 0.016, 0.016, STEEL, METAL);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.at(-0.02, 0.3, s * 0.5, 0, i * 0.785).tube([-0.26, 0, 0], [0.26, 0, 0], 0.004, 0.004, STEEL, METAL, 4);
  k.at();
  for (const x of [-0.29, 0.29]) for (const z of [-0.5, 0.5]) k.tube([x, 0.82, z], [x, 1.26, z], 0.012, 0.012, STEEL, METAL);
  k.slab(0.66, 0.035, 1.1, 0, 1.26, 0, 0.03, 0xe8e4da, { rough: 0.4 }), k.box(0.6, 0.012, 1.0, 0, 1.02, 0, 0xcfd4d4, { rough: 0.2 });
  let q = 1;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (const [y0, layers] of [[0.835, 3], [1.045, 3]]) for (let l = 0; l < layers; l++) for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
    k.at(-0.17 + i * 0.17 + (r() - 0.5) * 0.04, y0 + l * 0.036, -0.38 + j * 0.19 + (r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.25, (r() - 0.5) * 0.25).ring(0, 0, 0, 0.066, 0.0155, new THREE.Color(RING).multiplyScalar(0.8 + r() * 0.5), { rough: 0.7 }, 12);
  }
  k.at();
  for (const z of [-0.36, 0.36]) {
    k.tube([0, 1.28, z], [0, 1.72, z], 0.008, 0.008, WOOD);
    for (let i = 0; i < 9; i++) k.at(0.0, 1.33 + i * 0.037, z, r() * 3, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2).ring(0.055, 0, 0, 0.066, 0.0155, new THREE.Color(RING).multiplyScalar(0.8 + r() * 0.5), { rough: 0.7 }, 12);
    k.at();
  }
  k.tube([-0.33, 0.78, -0.4], [-0.33, 0.78, 0.4], 0.016, 0.016, STEEL, METAL);
  return k.done();
}
function brazier() {
  // chestnuts and corn over coals, paper cones, a stool for the slow hours
  const k = new Kit();
  k.lathe([[0.2, 0.42], [0.36, 0.46], [0.4, 0.62], [0.41, 0.66], [0.38, 0.66], [0.36, 0.6], [0, 0.58]], 0x3a3634, { rough: -0.6 }, 26);
  for (let i = 0; i < 3; i++) k.tube([Math.cos(i * 2.09) * 0.36, 0, Math.sin(i * 2.09) * 0.36], [Math.cos(i * 2.09) * 0.27, 0.46, Math.sin(i * 2.09) * 0.27], 0.014, 0.014, IRON, { rough: -0.6 });
  k.add(new THREE.CircleGeometry(0.36, 24).rotateX(-Math.PI / 2).translate(0, 0.61, 0), 0xff5a1c, { glow: 10.9, rough: 1 });
  let q = 7;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = -6; i < 7; i++) k.tube([i * 0.055, 0.655, -Math.sqrt(0.14 - (i * 0.055) ** 2)], [i * 0.055, 0.655, Math.sqrt(0.14 - (i * 0.055) ** 2)], 0.004, 0.004, 0x4a4643, { rough: -0.5 }, 4);
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 0.33, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (z > 0.06) continue;
    k.ball(x, 0.675 + r() * 0.012, z, 0.021, 0.015, 0.018, r() < 0.3 ? 0x1f0f08 : 0x4a2412, { rough: 0.35 }, 7);
  }
  for (let i = 0; i < 4; i++) k.tube([-0.12, 0.68, 0.1 + i * 0.062], [0.1, 0.68, 0.1 + i * 0.062], 0.024, 0.018, i % 2 ? 0xd9a02a : 0xb8761d, { rough: 0.6 }, 9);
  k.slab(0.4, 0.62, 0.7, 0.02, 0, -0.78, 0.02, 0x5a3018, { rough: 0.7 }), k.sheet(0.62, 0.145, 0.226, 0.4, -0.78, 0xffffff, { pic: 'chestnut' });
  for (let i = 0; i < 8; i++) k.at(-0.08 + (i % 2) * 0.13, 0.62, -1.02 + Math.floor(i / 2) * 0.13, 0, Math.PI).add(new THREE.ConeGeometry(0.04, 0.13, 9, 1, true).translate(0, -0.065, 0), 0xc9b183, {});
  k.at();
  return k.done();
}
function lottery() {
  // the tall pole of the lottery seller, fluttering with sheets of tickets
  const k = new Kit(), sw = (x, y) => 0.012 + (1.95 - y) * 0.02;
  k.tube([0, 0, 0], [0, 2.28, 0], 0.014, 0.013, 0x8a6236, { rough: 0.5 });
  k.tube([0, 2.2, -0.34], [0, 2.2, 0.34], 0.008, 0.008, 0x8a6236), k.tube([0, 1.86, -0.3], [0, 1.86, 0.3], 0.008, 0.008, 0x8a6236);
  for (const [z, y] of [[-0.24, 1.88], [0, 1.88], [0.24, 1.88], [-0.17, 1.55], [0.17, 1.55]]) for (const x of [-0.016, 0.018]) k.sheet(0.2, 0.3, x, y, z, 0xffffff, { pic: 'ticket', sway: sw }, 1, 4);
  return k.done();
}

// ---------------------------------------------------------------- balconies
function wash(kind) {
  // a rope outside the rail; clothes hang from y = 0 downwards, one side pinned
  const k = new Kit(), w = (x, y) => Math.min(0.09, -y * 0.075);
  k.tube([0, 0, -0.95], [0, 0, 0.95], 0.004, 0.004, 0xcfcfca, {}, 4);
  const cloth = (shape, z, colour) => {
    const s = new THREE.Shape(shape.map(([a, b]) => new THREE.Vector2(a, b)));
    let g = new THREE.ShapeGeometry(s);
    // cut into bands so that it can ripple
    const lo = Math.min(...shape.map((p) => p[1])), rows = 5, P = [], idx = [];
    for (let r = 0; r <= rows; r++) {
      const y = ((lo + 2e-4) * r) / rows - 1e-4, xs = [];
      for (let i = 0; i < shape.length; i++) {
        const a = shape[i], b = shape[(i + 1) % shape.length];
        if (a[1] === b[1] || (y - a[1]) * (y - b[1]) > 0) continue;
        xs.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
      }
      P.push(0, y, z + Math.min(...xs), 0, y, z + Math.max(...xs));
      if (r) idx.push(r * 2 - 2, r * 2 - 1, r * 2, r * 2, r * 2 - 1, r * 2 + 1);
    }
    g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(idx), g.computeVertexNormals();
    k.add(g, colour, { sway: w, rough: 0.95 });
  };
  const shirt = [[-0.24, 0], [0.24, 0], [0.3, -0.24], [0.2, -0.26], [0.2, -0.62], [-0.2, -0.62], [-0.2, -0.26], [-0.3, -0.24]], legs = [[-0.19, 0], [0.19, 0], [0.2, -0.9], [-0.2, -0.9]], sheet = [[-0.5, 0], [0.5, 0], [0.5, -1.05], [-0.5, -1.05]], sock = [[-0.05, 0], [0.05, 0], [0.05, -0.26], [-0.05, -0.26]], towel = [[-0.22, 0], [0.22, 0], [0.22, -0.7], [-0.22, -0.7]];
  if (kind === 0) cloth(shirt, -0.6, 0xe9e7e0), cloth(legs, -0.05, 0x3b5076), cloth(shirt, 0.5, 0x9c3b32);
  if (kind === 1) cloth(sheet, -0.38, 0xf1efe8), cloth(towel, 0.42, 0x7fa7ae), cloth(sock, 0.74, 0x2a2c30), cloth(sock, 0.87, 0x2a2c30);
  if (kind === 2) cloth(towel, -0.68, 0xd9b56a), cloth(shirt, -0.05, 0x46689a), cloth(shirt, 0.6, 0x232427);
  return k.done();
}
/** The bowl of a satellite dish, turning about its own mount. */
function dish() {
  const k = new Kit();
  k.at(0.06, 0.06, 0, 0, 0.55 - Math.PI / 2).add(new THREE.SphereGeometry(0.52, 22, 6, 0, 6.2832, Math.PI - 0.72, 0.72).translate(0, 0.52, 0), 0xd4d3ce, { rough: 0.5 });
  k.at().rod([[0.02, -0.18, 0], [0.24, -0.06, 0], [0.42, 0.16, 0]], 0.01, STEEL, METAL, 6), k.at(0.42, 0.18, 0, 0, 0.55).box(0.09, 0.045, 0.045, -0.02, 0, 0, 0xe4e3df, {});
  k.at().tube([-0.03, -0.24, 0], [-0.03, 0.12, 0], 0.017, 0.017, STEEL, METAL);
  return k.done();
}
const post = () => new Kit().tube([0, 0, 0], [0, 0.66, 0], 0.018, 0.018, STEEL, METAL).box(0.05, 0.06, 0.09, 0.01, 0.08, 0, STEEL, METAL).box(0.05, 0.06, 0.09, 0.01, 0.3, 0, STEEL, METAL).done();

// ---------------------------------------------------------------- the scrap collector
function pickup() {
  const k = new Kit(), body = { rough: 0.4, paint: 1 };
  // chassis, bed and cab of a tired one-tonner
  k.box(4.5, 0.14, 1.1, -0.05, 0.42, 0, DARK), k.slab(2.5, 0.1, 1.66, -1.05, 0.62, 0, 0.03, 0xffffff, body);
  for (const s of [-1, 1]) k.box(2.46, 0.34, 0.045, -1.05, 0.7, s * 0.8, 0xffffff, body);
  k.box(0.045, 0.34, 1.6, -2.28, 0.7, 0, 0xffffff, body);
  for (const s of [-1, 1]) k.add(new THREE.PlaneGeometry(1.3, 0.3).rotateY(s < 0 ? Math.PI : 0).translate(-1.1, 0.87, s * 0.826), 0xffffff, { pic: 'scrap', rough: 0.6 });
  const side = [[0.28, 0.5], [2.14, 0.5], [2.2, 0.7], [2.16, 0.98], [1.42, 1.1], [1.02, 1.62], [0.34, 1.66], [0.26, 1.1]], s = new THREE.Shape(side.map((p) => new THREE.Vector2(...p)));
  k.add(new THREE.ExtrudeGeometry(s, { depth: 1.52, bevelThickness: 0.05, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 2 }).translate(0, 0, -0.76), 0xffffff, body);
  // glass, lights, bumper, plates
  k.at(1.235, 1.36, 0, 0, 0.655).box(0.012, 0.52, 1.36, 0.0, -0.27, 0, 0x121a20, { rough: 0.06 }).at();
  for (const z of [-1, 1]) {
    k.box(0.56, 0.36, 0.012, 0.66, 1.16, z * 0.815, 0x121a20, { rough: 0.06 }), k.box(0.012, 0.52, 0.03, 0.3, 0.6, z * 0.812, 0x222222), k.box(0.012, 0.52, 0.03, 1.12, 0.58, z * 0.812, 0x222222), k.box(0.12, 0.02, 0.02, 0.5, 1.0, z * 0.82, DARK);
    k.ball(2.17, 0.78, z * 0.58, 0.035, 0.09, 0.12, 0xf5f1e2, { rough: 0.1, glow: 4 }), k.box(0.03, 0.12, 0.09, 2.17, 0.6, z * 0.73, 0xd9781c, { rough: 0.3 }), k.box(0.03, 0.16, 0.1, -2.31, 0.72, z * 0.72, 0xa3161a, { rough: 0.3, glow: 2.5 });
    k.tube([1.0, 1.14, z * 0.84], [1.12, 1.2, z * 0.98], 0.012, 0.012, DARK), k.box(0.04, 0.2, 0.13, 1.12, 1.12, z * 1.02, DARK);
  }
  k.slab(0.1, 0.16, 1.66, 2.2, 0.42, 0, 0.03, 0x2b2c2e), k.box(0.02, 0.1, 0.46, 2.26, 0.46, 0, 0xe6e4da), k.box(0.02, 0.14, 0.8, 2.19, 0.66, 0, 0x1a1a1b), k.box(0.02, 0.1, 0.46, -2.32, 0.46, 0, 0xe6e4da);
  for (const [x, z] of [[1.5, 0.72], [1.5, -0.72], [-1.35, 0.72], [-1.35, -0.72]]) k.at(x, 0.31, z, 0, 0, Math.PI / 2).tube([0, -0.1, 0], [0, 0.1, 0], 0.31, 0.31, 0x141414, { rough: 0.9 }, 22).tube([0, -0.105, 0], [0, 0.105, 0], 0.18, 0.18, 0x8c8f91, METAL, 16);
  k.at();
  // the day's catch
  k.at(-0.42, 0.72, -0.3, 0.08).slab(0.6, 1.42, 0.62, 0, 0, 0, 0.04, 0xe9e6dc, { rough: 0.35 }).box(0.012, 0.012, 0.6, 0.3, 0.98, 0, 0x8c8a84).tube([0.32, 1.05, 0.24], [0.32, 1.3, 0.24], 0.012, 0.012, STEEL, METAL);
  k.at(-0.45, 0.72, 0.42, -0.1).slab(0.56, 0.84, 0.56, 0, 0, 0, 0.03, 0xdedbd1, { rough: 0.4 }).box(0.01, 0.42, 0.44, 0.283, 0.16, 0, 0x15171a, { rough: 0.1 });
  k.at(-1.75, 1.0, 0.1, 0.25, 0, 0.12); // a bath tub, right way up
  k.lathe([[0.3, 0], [0.36, 0.04], [0.42, 0.4], [0.46, 0.42], [0.44, 0.38], [0.36, 0.1], [0, 0.08]], 0xeeebe3, { rough: 0.2 }, 22), k.parts.at(-1).scale(1.35, 1, 0.8);
  for (let i = 0; i < 9; i++) k.at(-1.15 + i * 0.055, 0.72, -0.52, 0.1, 0.1).slab(0.045, 0.72, 0.13, 0, 0, 0, 0.02, 0xcfc8b6, { rough: 0.5 });
  k.at(-1.9, 0.72, -0.42, 0.6, 0, 0.0).ring(0, 0.3, 0, 0.24, 0.03, 0x33363a, {}, 18);
  k.at(-2.1, 0.78, 0.66, 0.02, -1.35).tube([0, 0, 0], [0, 1.15, 0], 0.045, 0.045, 0x7a4a2c, { rough: -0.7 });
  k.at();
  // two loudspeaker horns on the roof
  for (const [a, z] of [[0, 0.3], [Math.PI, -0.3]]) k.at(0.62, 1.86, z, a).tube([-0.16, 0, 0], [0.02, 0, 0], 0.035, 0.045, 0xb9b6ac, { rough: 0.5 }).tube([0.02, 0, 0], [0.24, 0, 0], 0.045, 0.16, 0xc9c5b9, { rough: 0.5 }, 18).tube([-0.05, -0.17, 0], [-0.05, 0, 0], 0.012, 0.012, IRON);
  return k.at().done();
}

// ---------------------------------------------------------------- the march for sleep
function banner(pic) {
  const k = new Kit();
  k.add(new THREE.PlaneGeometry(4.6, 0.94, 26, 4).rotateY(Math.PI / 2).translate(0, 1.0, 0), 0xffffff, { pic, rough: 0.95, sway: (x, y, z) => 0.07 * (1 - Math.abs(z) / 2.32) });
  // the back shows the cloth, not the letters in reverse
  k.add(new THREE.PlaneGeometry(4.6, 0.94, 26, 4).rotateY(-Math.PI / 2).translate(-0.008, 1.0, 0), pic === 'banner1' ? 0xe0dac9 : 0x8e1a1c, { rough: 0.95, sway: (x, y, z) => 0.07 * (1 - Math.abs(z) / 2.32) });
  for (const z of [-2.32, 0, 2.32]) k.tube([-0.025, 0.42, z], [-0.025, 1.54, z], 0.014, 0.014, 0xb58a55);
  return k.done();
}
const placard = (pic) => new Kit().tube([-0.02, 0.9, 0], [-0.02, 2.2, 0], 0.012, 0.012, 0xb58a55).sheet(0.5, 0.61, 0.002, 1.86, 0, 0xffffff, { pic }).sheet(0.5, 0.61, -0.006, 1.86, 0, 0xb39b72, {}).done();
const loudhailer = () => new Kit().tube([0, 0, 0], [0.2, 0, 0], 0.03, 0.1, 0xe8e4da, { rough: 0.4 }, 16).tube([-0.05, 0, 0], [0, 0, 0], 0.035, 0.03, 0xb02a22).tube([0.03, -0.12, 0], [0.03, 0, 0], 0.014, 0.014, DARK).done();

// ---------------------------------------------------------------- December
/** The caravel that Greek squares light up instead of a tree, drawn in bulbs. */
function boat() {
  const k = new Kit(), warm = { glow: 11.4, rough: 1 }, bulb = (x, y, z, c = 0xffc56a, r = 0.028) => k.add(new THREE.OctahedronGeometry(r).translate(x, y, z), c, warm);
  const line = (pts, step, c, closed) => {
    const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.3), n = Math.round(cv.getLength() / step);
    k.add(new THREE.TubeGeometry(cv, n, 0.012, 4, closed), 0x2c2620, {});
    for (let i = 0; i <= n; i++) bulb(...cv.getPoint(i / n).toArray(), c);
  };
  k.slab(5.2, 0.42, 2.6, 0, 0, 0, 0.12, 0x6d1f1c, { rough: 0.8 });
  for (const s of [-1, 1]) {
    line([[-2.5, 2.3, s * 0.62], [-1.4, 1.75, s * 0.85], [0.6, 1.62, s * 0.85], [2.0, 1.85, s * 0.5], [3.0, 2.5, 0]], 0.16);
    line([[-2.4, 1.5, s * 0.5], [-1.2, 1.05, s * 0.72], [0.8, 0.98, s * 0.7], [2.1, 1.3, s * 0.35], [2.8, 1.95, 0]], 0.18);
    line([[-2.0, 0.75, s * 0.25], [0, 0.56, s * 0.35], [1.8, 0.8, s * 0.1]], 0.18);
    for (const x of [-1.6, -0.5, 0.6, 1.6]) line([[x, 1.7, s * 0.82], [x, 1.02, s * 0.68], [x, 0.6, s * 0.26]], 0.17);
  }
  line([[-2.5, 2.3, -0.62], [-2.5, 2.3, 0.62]], 0.16), line([[-2.4, 1.5, -0.5], [-2.4, 1.5, 0.5]], 0.17);
  for (const [x, h] of [[-1.45, 4.6], [0.15, 5.8], [1.55, 4.5]]) {
    k.tube([x, 0.5, 0], [x, h, 0], 0.045, 0.03, 0x4a2f1a), line([[x, 1.7, 0], [x, h, 0]], 0.17);
    const w = (h - 1.6) * 0.36;
    for (const [y0, y1, u] of [[1.95, 1.95 + (h - 2.3) * 0.52, w], [2.1 + (h - 2.3) * 0.52, h - 0.35, w * 0.72]]) line([[x + 0.05, y0, -u], [x + 0.05, y1, -u * 0.8], [x + 0.05, y1, u * 0.8], [x + 0.05, y0, u]], 0.17, 0xfff0cf, true);
    for (const s of [-1, 1]) line([[x, h - 0.05, 0], [x - 0.35, 1.75, s * 0.82]], 0.26, 0xffb13d);
    k.at(x, h + 0.16, 0).add(new THREE.OctahedronGeometry(0.12), 0xfff0cf, warm).at();
  }
  line([[3.0, 2.5, 0], [4.1, 3.2, 0]], 0.17), line([[4.1, 3.2, 0], [1.55, 4.4, 0]], 0.26, 0xffb13d);
  return k.done();
}
/** One span of bulbs between two posts ten metres apart; stretch to fit. */
function garland() {
  const k = new Kit(), pts = [];
  for (let i = 0; i <= 16; i++) pts.push([0, -4 * 0.09 * (i / 16) * (1 - i / 16), i / 16 - 0.5]);
  k.rod(pts, 0.0009, 0x1a1a1a, {}, 16, 4);
  for (let i = 1; i < 34; i++) { const t = i / 34; k.add(new THREE.OctahedronGeometry(0.0034).translate(0, -4 * 0.09 * t * (1 - t) - 0.004, t - 0.5), 0xffc56a, { glow: 11.4, rough: 1 }); }
  return k.done();
}

// ---------------------------------------------------------------- proof
const shades = () => new Kit().slab(0.012, 0.034, 0.05, 0.0, -0.017, 0.033, 0.005, 0x050506, { rough: 0.05 }).slab(0.012, 0.034, 0.05, 0.0, -0.017, -0.033, 0.005, 0x050506, { rough: 0.05 }).box(0.008, 0.006, 0.03, 0, 0.004, 0, 0x050506).tube([0, 0.004, 0.058], [-0.1, 0.008, 0.082], 0.003, 0.003, 0x050506, {}, 4).tube([0, 0.004, -0.058], [-0.1, 0.008, -0.082], 0.003, 0.003, 0x050506, {}, 4).rod([[-0.09, -0.02, 0.09], [-0.12, -0.08, 0.08], [-0.1, -0.16, 0.07]], 0.003, 0xe9e2cf, {}, 8, 4).done();
/** What shows between the lapels of a black suit: shirt and tie. */
function shirt() {
  const k = new Kit(), v = new THREE.Shape([[-0.042, 0.17], [0, 0], [0.042, 0.17]].map((p) => new THREE.Vector2(...p))), t = new THREE.Shape([[-0.011, 0.165], [0.011, 0.165], [0.008, 0.14], [0.017, 0.04], [0, 0.012], [-0.017, 0.04], [-0.008, 0.14]].map((p) => new THREE.Vector2(...p)));
  k.at(0, 0, 0, 0, 0.11).add(new THREE.ShapeGeometry(v).rotateY(Math.PI / 2), 0xd9d6cf, {}).add(new THREE.ShapeGeometry(t).rotateY(Math.PI / 2).translate(0.004, 0, 0), 0x08080a, {});
  return k.at().done();
}
const hat = () => new Kit().lathe([[0, 0.12], [0.06, 0.125], [0.085, 0.1], [0.094, 0.01], [0.165, 0.004], [0.17, 0.012], [0.16, 0.0], [0.09, -0.004]], 0x24211f, { rough: 0.9 }, 22).lathe([[0.0965, 0.012], [0.095, 0.042]], 0x0b0b0b, {}, 22).done();
function moustache() {
  const k = new Kit();
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([[0.012, 0.004, 0], [0.018, 0, s * 0.03], [0.012, -0.012, s * 0.07], [0.0, 0.004, s * 0.115], [-0.006, 0.035, s * 0.13], [-0.004, 0.048, s * 0.112]].map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, 20, 1, 8), P = g.attributes.position;
    for (let i = 0; i <= 20; i++) { const o = c.getPointAt(i / 20), r = 0.0165 * Math.sin(Math.PI * Math.min(1, 0.32 + (i / 20) * 0.68)) + 0.002; for (let j = 0; j <= 8; j++) { const q = i * 9 + j; P.setXYZ(q, o.x + (P.getX(q) - o.x) * r, o.y + (P.getY(q) - o.y) * r, o.z + (P.getZ(q) - o.z) * r); } }
    g.computeVertexNormals();
    k.add(g, 0x15100c, { rough: 0.8 });
  }
  return k.done();
}
function newspaper() {
  // held open at arm's length, with two neat holes; eyes at 1.645 on somebody of average height
  const k = new Kit(), w = 0.44, h = 0.57;
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((p) => new THREE.Vector2(...p)));
  for (const z of [-0.062, 0.062]) s.holes.push(new THREE.Path().absarc(z, 0.395, 0.04, 0, Math.PI * 2, true));
  const g = new THREE.ShapeGeometry(s, 10), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h);
  k.add(g.clone().rotateY(Math.PI / 2), 0xffffff, { pic: 'paper' }), k.add(g.rotateY(Math.PI / 2).translate(-0.004, 0, 0), 0xb9b3a4, {});
  return k.done();
}
const eyes = () => { const k = new Kit(); for (const s of [-1, 1]) k.ball(0, 0, s * 0.062, 0.022, 0.035, 0.042, 0xf3efe6, { rough: 0.2 }, 12), k.ball(0.014, 0, s * 0.062, 0.012, 0.014, 0.014, 0x2a1a0e, { rough: 0.1 }, 8); return k.done(); };
const card = (c) => new Kit().box(0.006, 0.13, 0.09, 0, 0, 0, c, { rough: 0.5, glow: 0.5 }).done();
const whistle = () => new Kit().tube([0, 0, -0.008], [0, 0, 0.008], 0.014, 0.014, 0xd8d8d8, METAL).box(0.03, 0.01, 0.014, 0.018, 0.002, 0, 0xd8d8d8, METAL).done();
function replay() {
  // the video booth, brought to the pavement
  const k = new Kit();
  k.tube([0, 0.04, 0], [0, 1.0, 0], 0.03, 0.03, IRON, METAL), k.slab(0.5, 0.04, 0.6, 0, 0, 0, 0.03, IRON), k.slab(0.09, 0.62, 1.0, 0, 0.98, 0, 0.02, DARK);
  k.sheet(0.92, 0.52, 0.048, 1.03, 0, 0xffffff, { pic: 'screen', glow: 10.7, rough: 0.2 }), k.box(0.4, 0.02, 1.0, 0.16, 1.6, 0, DARK), k.box(0.4, 0.5, 0.015, 0.16, 1.1, 0.5, DARK), k.box(0.4, 0.5, 0.015, 0.16, 1.1, -0.5, DARK);
  return k.done();
}
const lid = () => {
  const k = new Kit();
  k.lathe([[0, 0], [0.3, 0], [0.305, 0.012], [0.3, 0.028], [0.27, 0.03], [0.265, 0.024], [0, 0.024]], 0x3b3936, { rough: -0.65 }, 30);
  for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) if (i * i + j * j < 11) k.box(0.045, 0.006, 0.02, i * 0.072, 0.024, j * 0.072, 0x4a4744, { rough: -0.6 });
  return k.at().done();
};
const hole = () => new Kit().lathe([[0.29, 0.012], [0.37, 0.016], [0.385, 0.004], [0.385, 0]], 0x5a5650, { rough: -0.7 }, 30).add(new THREE.CircleGeometry(0.295, 26).rotateX(-Math.PI / 2).translate(0, 0.006, 0), 0xffb765, { glow: 13, rough: 1, paint: 0 }).done();
function periscope() {
  const k = new Kit();
  k.tube([0, -1.2, 0], [0, 0.62, 0], 0.045, 0.045, 0x7b7446, { rough: 0.4 }, 16), k.slab(0.17, 0.13, 0.13, 0.03, 0.58, 0, 0.03, 0x7b7446, { rough: 0.4 });
  k.at(0.117, 0.645, 0, 0, -Math.PI / 2).tube([0, 0, 0], [0, 0.03, 0], 0.052, 0.056, 0x22231f, {}, 18).tube([0, 0.024, 0], [0, 0.026, 0], 0.046, 0.046, 0x9fd0ff, { rough: 0.04, glow: 11.2 }, 18);
  return k.at().done();
}
function order() {
  // an arm comes up with an empty glass: same again, please
  const k = new Kit();
  k.tube([0, -0.7, 0], [0, 0.2, 0], 0.05, 0.042, 0x46505c, { rough: 0.9 }, 12), k.tube([0, 0.18, 0], [0, 0.23, 0], 0.046, 0.046, 0xe8e4da), k.ball(0, 0.3, 0, 0.034, 0.06, 0.044, 0xc9966f, { rough: 0.6 });
  k.tube([0.05, 0.26, 0], [0.05, 0.4, 0], 0.03, 0.036, 0xc9d6da, { rough: 0.06 }, 14), k.tube([0.05, 0.27, 0], [0.08, 0.47, 0.01], 0.0035, 0.0035, 0xd23a2e, {}, 5);
  for (let i = 0; i < 4; i++) k.at(0.02, 0.29 + i * 0.025, 0, 0).rod([[0, 0, 0.04], [0.05, 0, 0.045], [0.075, 0, 0.012]], 0.0095, 0xc9966f, { rough: 0.6 }, 6);
  return k.at().done();
}
const board = () => new Kit().tube([-0.03, 0, -0.42], [-0.03, 2.1, -0.42], 0.03, 0.03, IRON, METAL).tube([-0.03, 0, 0.42], [-0.03, 2.1, 0.42], 0.03, 0.03, IRON, METAL).slab(0.06, 1.1, 0.95, 0, 0.92, 0, 0.02, 0x4d5a5e, { rough: 0.5 })
  .sheet(0.42, 0.42, 0.034, 1.54, -0.2, 0xffffff, { pic: 'knob', glow: 0.8 }).box(0.05, 0.1, 0.05, 0.05, 1.1, 0.12, 0xb9763a, METAL).box(0.05, 0.1, 0.05, 0.05, 1.1, 0.3, 0xb9763a, METAL).box(0.05, 0.1, 0.05, 0.05, 1.62, 0.12, 0xb9763a, METAL).box(0.05, 0.1, 0.05, 0.05, 1.62, 0.3, 0xb9763a, METAL).done();
/** The knife switch itself; hinge at the origin, up is on. */
const lever = () => new Kit().box(0.025, 0.56, 0.03, 0, 0, -0.09, 0xb9763a, METAL).box(0.025, 0.56, 0.03, 0, 0, 0.09, 0xb9763a, METAL).box(0.035, 0.05, 0.24, 0, 0.55, 0, 0x1a1a1a).tube([0, 0.58, 0], [0, 0.8, 0], 0.024, 0.03, 0xa3161a, { rough: 0.4 }).done();
function suitcase() {
  const k = new Kit();
  k.slab(0.54, 0.4, 0.17, 0, 0.02, 0, 0.03, 0x4a2c1a, { rough: 0.55 }), k.rod([[-0.08, 0.42, 0], [-0.07, 0.47, 0], [0.07, 0.47, 0], [0.08, 0.42, 0]], 0.012, 0x2a1810, {}, 10);
  for (const x of [-0.16, 0.16]) k.box(0.035, 0.405, 0.18, x, 0.02, 0, 0x2a1810), k.box(0.03, 0.03, 0.19, x, 0.33, 0, 0xc9a24a, METAL);
  for (let i = 0; i < 6; i++) k.at(-0.2 + i * 0.08, 0.36, 0.085, 0.2 * (i % 3), 0.4 - i * 0.12, 0.7).add(new THREE.PlaneGeometry(0.15, 0.075), 0xffffff, { pic: 'note' });
  return k.at().done();
}
function machine() {
  // a cash machine that has had enough
  const k = new Kit();
  k.slab(0.62, 1.62, 0.8, 0, 0, 0, 0.05, 0x35566e, { rough: 0.4 }), k.box(0.03, 0.4, 0.56, 0.3, 1.02, 0, DARK), k.sheet(0.44, 0.25, 0.318, 1.1, 0, 0x6fb7ff, { glow: 10.9, rough: 0.2 });
  k.at(0.33, 0.96, 0, 0, -0.5).box(0.02, 0.2, 0.3, 0, -0.1, 0.06, STEEL, METAL).at(), k.box(0.03, 0.035, 0.36, 0.31, 0.72, 0, 0x0a0a0a);
  for (let i = 0; i < 4; i++) k.at(0.36 + i * 0.012, 0.73 + i * 0.006, -0.05 + i * 0.03, 0.2 * i, -0.1).add(new THREE.PlaneGeometry(0.075, 0.15).rotateX(-Math.PI / 2).rotateY(0), 0xffffff, { pic: 'note' });
  return k.at().done();
}
const note = () => new Kit().add(new THREE.PlaneGeometry(0.17, 0.085, 3, 1).rotateX(-Math.PI / 2), 0xffffff, { pic: 'note' }).done();
function ghost() {
  // a bed sheet, folds and all, and under it a pair of sensible shoes
  const k = new Kit(), rows = 22, seg = 56, P = [], idx = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
    const t = j / rows, a = (i / seg) * Math.PI * 2;
    const y = t < 0.3 ? 1.74 - 0.2 * (1 - Math.cos((t / 0.3) * Math.PI / 2)) : 1.54 - ((t - 0.3) / 0.7) * 1.42;
    const r0 = t < 0.3 ? 0.125 * Math.sin((t / 0.3) * Math.PI / 2) : 0.125 + 0.17 * Math.min(1, (t - 0.3) * 3.2) + 0.1 * Math.max(0, t - 0.6), fold = Math.max(0, t - 0.34) * 0.12;
    const r = r0 + fold * (Math.sin(a * 7 + 1) * 0.6 + Math.sin(a * 11 + 2.2) * 0.4), wide = 1 + 0.25 * Math.min(1, Math.max(0, t - 0.3) * 4);
    P.push(Math.cos(a) * r * 0.86, y + (t > 0.97 ? 0.03 * Math.sin(a * 7) : 0), Math.sin(a) * r * wide);
    if (j && i) { const q = j * (seg + 1) + i; idx.push(q - seg - 2, q - seg - 1, q - 1, q - 1, q - seg - 1, q); }
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(idx), g.computeVertexNormals();
  k.add(g, 0xbdb9af, { rough: 0.95, glow: 0.25, sway: (x, y) => 0.02 * Math.max(0, 1.4 - y) });
  for (const s of [-1, 1]) {
    k.ball(0.107, 1.6, s * 0.042, 0.014, 0.034, 0.022, 0x08080a, { rough: 1 }, 10);
    k.slab(0.27, 0.075, 0.095, 0.06, 0, s * 0.1, 0.03, 0x3a2416, { rough: 0.35 }), k.tube([0.0, 0.05, s * 0.1], [0.0, 0.2, s * 0.1], 0.035, 0.04, 0x1d2638);
  }
  k.ball(0.115, 1.53, 0, 0.012, 0.016, 0.013, 0x08080a, { rough: 1 }, 8);
  return k.done();
}
function shopping() {
  // string bag with leeks and a loaf
  const k = new Kit();
  k.lathe([[0, 0], [0.11, 0.02], [0.14, 0.12], [0.12, 0.26], [0.07, 0.31]], 0x2f6db0, { rough: 0.6 }, 14), k.rod([[0, 0.3, -0.06], [0, 0.42, -0.03], [0, 0.42, 0.03], [0, 0.3, 0.06]], 0.006, 0x2f6db0, {}, 8);
  k.tube([0.02, 0.15, 0.03], [0.07, 0.5, 0.06], 0.016, 0.02, 0xe6ead2), k.tube([0.07, 0.5, 0.06], [0.1, 0.68, 0.1], 0.02, 0.035, 0x3f7a35), k.tube([-0.03, 0.12, -0.02], [-0.08, 0.5, -0.07], 0.03, 0.028, 0xb9772c, { rough: 0.8 });
  return k.done();
}
function saucer() {
  const k = new Kit(), hull = { rough: -0.22 };
  k.lathe([[0, -0.75], [1.6, -0.7], [3.6, -0.28], [4.6, 0.02], [4.65, 0.1], [4.4, 0.2], [3.0, 0.55], [1.75, 0.86], [1.6, 0.9]], 0xb8bdc2, hull, 56), k.lathe([[1.6, 0.88], [1.42, 1.45], [0.9, 1.95], [0, 2.12]], 0x9fd4c4, { rough: 0.08, glow: 1.6 }, 36);
  k.lathe([[0, -0.76], [1.0, -0.755]], 0xfff0c0, { glow: 11.5, rough: 1 }, 24);
  for (let i = 0; i < 14; i++) k.ball(Math.cos(i * 0.4488) * 4.05, -0.2, Math.sin(i * 0.4488) * 4.05, 0.17, 0.12, 0.17, 0xffe1a0, { glow: 12, rough: 1 }, 8);
  return k.done();
}
/** Hazard lights: even they leave them on when they double-park. */
const hazard = () => new Kit().ball(0, 0, 0, 0.3, 0.22, 0.3, 0xff8a1c, { glow: 16, rough: 1 }, 12).done();
/** A light in the sky; size it by its distance. */
const star = () => new Kit().ball(0, 0, 0, 1, 1, 1, 0xdfeaff, { glow: 17, rough: 1 }, 10).done();
function booth() {
  // card phone under its hood
  const k = new Kit();
  k.tube([0, 0, 0], [0, 1.2, 0], 0.045, 0.045, 0x5c6468, METAL), k.slab(0.3, 0.03, 0.3, 0, 0, 0, 0.03, 0x5c6468);
  k.box(0.05, 0.86, 0.66, -0.1, 1.14, 0, 0x2c63a8, { rough: 0.4 }), k.box(0.5, 0.05, 0.7, 0.12, 2.0, 0, 0x2c63a8, { rough: 0.4 });
  for (const s of [-1, 1]) k.box(0.42, 0.62, 0.02, 0.1, 1.38, s * 0.33, 0x9fb9cc, { rough: 0.08 });
  k.slab(0.13, 0.46, 0.34, 0.0, 1.3, 0.02, 0.03, 0xb9c0c4, { rough: 0.35 }), k.box(0.012, 0.07, 0.17, 0.066, 1.66, 0.02, 0x5fd08a, { glow: 11, rough: 0.3 });
  for (let i = 0; i < 12; i++) k.box(0.012, 0.028, 0.034, 0.066, 1.4 + Math.floor(i / 3) * 0.044, 0.0 + (i % 3) * 0.046, 0x33383b);
  return k.done();
}
const handset = () => new Kit().at(0, 0, 0, 0, 0, 0).rod([[0, -0.1, 0], [0.03, -0.05, 0], [0.03, 0.05, 0], [0, 0.1, 0]], 0.017, 0x15171a, { rough: 0.4 }, 10, 8).ball(0.0, -0.1, 0, 0.03, 0.025, 0.028, 0x15171a, {}, 8).ball(0.0, 0.1, 0, 0.03, 0.025, 0.028, 0x15171a, {}, 8).done();
const mobile = () => new Kit().box(0.009, 0.15, 0.074, 0, 0, 0, 0x0c0d0f, { rough: 0.2 }).sheet(0.066, 0.138, -0.006, 0.006, 0, 0xbfd8ff, { glow: 11.3 }).ball(0.005, 0.128, 0.02, 0.004, 0.009, 0.009, 0xffffff, { glow: 14 }, 6).done();
/** Slips over a lantern of the street lamps and puts it out. */
const snuffer = (head) => { const g = head.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const P = g.attributes.position, c = new THREE.Box3().setFromBufferAttribute(P).getCenter(new THREE.Vector3()); for (let i = 0; i < P.count; i++) P.setXYZ(i, c.x + (P.getX(i) - c.x) * 1.05, c.y + (P.getY(i) - c.y) * 2.4, c.z + (P.getZ(i) - c.z) * 1.15); return g; };

/** All there is of them, in steps. */
export function* models(lampHead) {
  const all = {
    catSit: yield* catBody(false, false), catSitPlain: yield* catBody(false, true), catLie: yield* catBody(true, false), catLiePlain: yield* catBody(true, true), catHead: yield* catHead(false), catHeadPlain: yield* catHead(true), dog: yield* dog(false), dogPlain: yield* dog(true),
  };
  yield;
  Object.assign(all, { table: tableOf('coffee'), tavli: tableOf('tavli'), chair: chair(), parasol: parasol() });
  yield;
  Object.assign(all, { koulouri: koulouri(), brazier: brazier(), lottery: lottery() });
  yield;
  Object.assign(all, { wash0: wash(0), wash1: wash(1), wash2: wash(2), dish: dish() });
  yield;
  Object.assign(all, { post: post(), pickup: pickup() });
  yield;
  Object.assign(all, { banner1: banner('banner1'), banner2: banner('banner2'), placard1: placard('placard1'), placard2: placard('placard2') });
  yield;
  Object.assign(all, { placard3: placard('placard3'), loudhailer: loudhailer() });
  yield;
  Object.assign(all, { boat: boat(), garland: garland() });
  yield;
  Object.assign(all, { shades: shades(), shirt: shirt(), hat: hat(), moustache: moustache() });
  yield;
  Object.assign(all, { newspaper: newspaper(), eyes: eyes(), yellow: card(0xf0c419), red: card(0xd3221c) });
  yield;
  Object.assign(all, { whistle: whistle(), replay: replay() });
  yield;
  Object.assign(all, { lid: lid(), hole: hole(), periscope: periscope(), order: order() });
  yield;
  Object.assign(all, { board: board(), lever: lever(), suitcase: suitcase(), machine: machine() });
  yield;
  Object.assign(all, { note: note(), ghost: ghost(), shopping: shopping(), saucer: saucer() });
  yield;
  Object.assign(all, { hazard: hazard(), star: star(), booth: booth(), handset: handset() });
  yield;
  Object.assign(all, { mobile: mobile() });
  yield;
  Object.assign(all, { dark: new Kit().add(snuffer(lampHead), 0x24221f, { rough: 0.6 }).done(), lit: new Kit().add(snuffer(lampHead), 0xffd6a0, { glow: 18, rough: 1 }).done() });
  return all;
}

/** The signs to other cities where a shift begins (onward.js), one metre high and long where they are stretched. to: those cities, see onwards() in cities/signs.js. */
export function onwardModels(to) {
  if (!to.length) return {};
  const { w, h } = BOARD, zinc = { rough: 0.55 }, post = new Kit().box(0.26, 1.04, 0.26, 0, -0.04, 0, 0x9a9fa1, zinc).done(), arm = new Kit().box(0.11, 0.12, 1, 0, -0.06, 0.5, 0x9a9fa1, zinc).done();
  const board = (_, k) => [`onward${k}`, new Kit().box(0.04, h, w, -0.022, 0, 0, 0x8d9193, zinc).sheet(w, h, 0, 0, 0, 0xffffff, { pic: `away${k}`, rough: 0.5, glow: 0.35 }).done()];
  return { onwardPost: post, onwardArm: arm, ...Object.fromEntries(to.map(board)) };
}
