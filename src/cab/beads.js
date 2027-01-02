// Covers of wooden beads on the two front seats, as they hang in the cabs of those who have driven for forty years: rows of beads on a string, two kinds of wood in a pattern, and a few cords that hold all of it to the seat.
// Made by trim.js for whoever has bought them in the garage. Nothing but domes that lie on the seat, in one mesh, with a material of which the cabin has the shader already.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SMALL } from '../level.js';
import { cushions, FRONT } from './cabin.js';
import { mesh, stuff, tube } from './kit.js';

const BEAD = SMALL ? 0.0185 : 0.0145, WIDE = 0.8; // metres from one to the next, and how much of the seat they cover across
const SIDES = SMALL ? 5 : 7, RINGS = SMALL ? 1 : 2;
const WOODS = ['#c8935a', '#b87f47', '#d3a46c', '#7a4722', '#683a1a']; // three that are nearly the same, and two for the pattern
/** A strip with one field for each wood, lighter towards the top of a bead: between them it is dark. */
function woods() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), w = 32;
  c.width = w * WOODS.length, c.height = 64;
  WOODS.forEach((wood, i) => {
    g.fillStyle = wood, g.fillRect(i * w, 0, w, 64);
    for (let k = 0; k < 9; k++) (g.fillStyle = k % 2 ? 'rgba(60,28,8,.16)' : 'rgba(255,226,176,.13)'), g.fillRect(i * w + k * 3.6, 0, 1.4, 64); // its grain
    const deep = g.createLinearGradient(0, 64, 0, 14);
    deep.addColorStop(0, 'rgba(18,8,2,.85)'), deep.addColorStop(1, 'rgba(18,8,2,0)'), (g.fillStyle = deep), g.fillRect(i * w, 0, w, 64);
  });
  const t = new THREE.CanvasTexture(c);
  return Object.assign(t, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter });
}
/** Which wood: a diamond in the middle of the back and of the cushion, and a frame round both. a, b: from -1 to 1. */
const wood = (a, b, n) => { const d = Math.abs(a) + Math.abs(b) * 0.8; return Math.max(Math.abs(a), Math.abs(b)) > 0.9 || (d > 0.42 && d < 0.6) || d < 0.14 ? 3 + (n % 2) : n % 3; };

/** All beads of one seat as corners and triangles. Each is a dome whose corners look outwards as those of a ball do. */
function rows([x, z, w], out) {
  const p = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3(), o = new THREE.Vector3();
  for (const slab of cushions(x, z, w / 2)) {
    const across = Math.round((w * WIDE) / BEAD), along = Math.round((slab.len * 0.84) / BEAD), put = (t, u, to) => to.set(...slab.at(t, u, Math.max(0.05, (1 - Math.abs(u) ** (1 / 0.42 * 2)) ** 0.31)));
    for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) {
      const t = 0.08 + (0.84 * (i + 0.5)) / along, u = WIDE * (((j + (i % 2 ? 0.75 : 0.25)) / across) * 2 - 1), no = (i * 7 + j * 13 + ((i * j) % 5)) >>> 0;
      put(t, u, p), put(t + 0.01, u, a).sub(p).normalize(), put(t, u + 0.02, b).sub(p).normalize(), n.crossVectors(b, a).normalize();
      if (n.dot(q.set(...slab.at(t, u, 1)).sub(o.set(...slab.at(t, u, -1)))) < 0) n.negate(); // away from the seat
      const r = BEAD * 0.49, field = (wood(u / WIDE, ((i + 0.5) / along) * 2 - 1, no) + 0.5) / WOODS.length, first = out.at.length / 3, add = (up, turn) => {
        o.copy(n).multiplyScalar(Math.sin(up)).addScaledVector(a, Math.cos(up) * Math.cos(turn)).addScaledVector(b, Math.cos(up) * Math.sin(turn)), q.copy(p).addScaledVector(n, r * 0.35).addScaledVector(o, r);
        out.at.push(q.x, q.y, q.z), out.to.push(o.x, o.y, o.z), out.uv.push(field + Math.cos(turn) * Math.cos(up) * 0.06, 0.06 + 0.9 * Math.sin(up));
      };
      add(Math.PI / 2, 0);
      for (let ring = 1; ring <= RINGS; ring++) for (let s = 0; s < SIDES; s++) add((Math.PI / 2) * (1 - ring / RINGS), (s / SIDES) * Math.PI * 2);
      for (let s = 0; s < SIDES; s++) {
        const e = (s + 1) % SIDES;
        out.of.push(first, first + 1 + s, first + 1 + e);
        for (let ring = 1; ring < RINGS; ring++) { const k = first + 1 + (ring - 1) * SIDES, l = k + SIDES; out.of.push(k + s, l + s, l + e, k + s, l + e, k + e); }
      }
    }
  }
}
export function beads() {
  const all = new THREE.Group(), out = { at: [], to: [], uv: [], of: [] }, g = new THREE.BufferGeometry();
  for (const seat of FRONT) rows(seat, out);
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.at, 3)), g.setAttribute('normal', new THREE.Float32BufferAttribute(out.to, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2)), g.setIndex(out.of);
  mesh(g, stuff({ map: woods(), roughness: 0.38, specularIntensity: 0.6 }), all, false);
  // an elastic band round the back, and one round the cushion
  const bands = FRONT.flatMap(([x, z, w]) => cushions(x, z, w / 2).map((slab) => tube(Array.from({ length: 13 }, (_, i) => { const u = -0.99 + (1.98 * i) / 12; return slab.at(0.5, u, Math.max(0.1, (1 - Math.min(1, Math.abs(u)) ** 4.76) ** 0.31)); }), 0.003, 24, false, 5)));
  mesh(mergeGeometries(bands), stuff({ color: 0x1a1512, roughness: 0.9 }), all, false);
  return all;
}
