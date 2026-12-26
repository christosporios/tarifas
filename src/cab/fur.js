// The fur around the wrists of a woman's coat. Cab space, except for what fur() makes: that lies along its own y, which runs from the elbow to the hand.
import * as THREE from 'three';
import { SMALL } from '../level.js';
import { lerp } from './kit.js';

const LAYERS = SMALL ? 9 : 14; // so many thin shells, one over the other, and in each only those hairs that are long enough to reach it
const LONG = 0.075, DEEP = 0.017; // metres: how much of the arm it covers, and how far it stands off the sleeve
const LEAST = 0.12; // the shortest hair: the lowest shell has no holes
export const COAT = 0x862a48, SHIRT = 0x5e6670;

/** How long the hair is at each place, in alpha, and its colour. It goes on at every edge. */
function hairs(size = 256) {
  let seed = 7;
  const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const px = new Uint8Array(size * size * 4).map((_, i) => (i % 4 === 3 ? LEAST * 255 : 205));
  for (let i = 0; i < 4200; i++) {
    const x = Math.floor(dice() * size), y = Math.floor(dice() * size), high = lerp(0.45, 1, dice()), tint = lerp(0.88, 1, dice()), R = 3.2;
    for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) {
      const h = high * (1 - Math.hypot(dx, dy) / R) ** 0.6 * 255, at = (((y + dy + size) % size) * size + ((x + dx + size) % size)) * 4;
      if (h > px[at + 3]) px.set([255 * tint, 250 * tint, 240 * tint, h], at);
    }
  }
  const t = new THREE.DataTexture(px, size, size);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter, (t.magFilter = THREE.LinearFilter);
  t.generateMipmaps = t.needsUpdate = true;
  t.anisotropy = 8;
  return t;
}
const CUT = 0.1;
/** All shells in one shape. s: which arm. */
export function shells(s) {
  const round = SMALL ? 28 : 44, long = SMALL ? 9 : 11, p = [], n = [], uv = [], colour = [], index = [];
  for (let l = 0; l < LAYERS; l++) {
    const k = l / (LAYERS - 1), reach = lerp(LEAST * 0.8, 0.94, k), shade = lerp(0.42, 1, k ** 0.7), base = p.length / 3;
    for (let i = 0; i <= long; i++) for (let j = 0; j <= round; j++) {
      const t = i / long, a = (j / round) * Math.PI * 2, tuft = 1 + 0.13 * Math.sin(a * 3 + t * 5 + s) + 0.09 * Math.sin(a * 7 - t * 9 + s * 2);
      // a roll: it closes on the sleeve at both ends
      const lie = (t - 0.5) * Math.PI, out = Math.cos(lie) ** 0.7, side = Math.sin(lie), up = k * DEEP * tuft, r = 0.0325 + 0.0095 * out + up * lerp(0.45, 1, out);
      p.push(Math.cos(a) * r, -(t - 0.5) * LONG - side * up * 0.8 + k * k * 0.006, Math.sin(a) * r * 1.06); // and is combed towards the hand
      n.push(Math.cos(a) * out, -side, Math.sin(a) * out);
      uv.push((j / round) * 4, t * 1.35);
      // the card asks alpha > CUT for all of them at once: a shell's own share of alpha makes that `hair longer than reach`
      colour.push(shade, shade * lerp(0.9, 1, k), shade * lerp(0.8, 1, k), CUT / reach);
      if (i < long && j < round) { const q = base + i * (round + 1) + j, d = q + round + 1; index.push(q, q + 1, d, q + 1, d + 1, d); }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, size] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', colour, 4]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  return g.setIndex(index);
}

/** A pair of them, left and right. They are put in their place by Sleeve.pose. */
export function furs() {
  const m = new THREE.MeshStandardMaterial({ map: hairs(), color: new THREE.Color(1.5, 1.36, 1.2), roughness: 1, vertexColors: true, alphaTest: CUT });
  return [-1, 1].map((s) => {
    const o = new THREE.Mesh(shells(s), m);
    o.receiveShadow = true; // the sleeve inside throws one for it
    o.matrixAutoUpdate = o.frustumCulled = false;
    return o;
  });
}
