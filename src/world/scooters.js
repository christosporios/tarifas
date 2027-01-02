// The scooters of Athens, standing on every pavement and passing on both sides: read from bikes.js, which tools/scooters.py makes. One has large wheels
// and a box for the helmet, the other is Italian. Side on along +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { far, near, posed, rider as figure, riding } from '../actors/body.js';
import * as BIKES from './bikes.js';

/** What is painted in the colour of each scooter is whiter than white: 1 and how much sky it sees (`gloss` in materials.js). */
function read(text) {
  const b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), [n, m] = new Uint16Array(b.buffer, 0, 2), g = new THREE.BufferGeometry(), at = 4 + n * 6 + m * 2;
  const C = b.subarray(at + n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) { const o = i - (i % 3); c[i] = C[o] === 255 && C[o + 1] === 255 ? 1 + C[o + 2] / 255 : (C[i] / 255) ** 2.2; }
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(b.buffer, 4, n * 3), (v) => v / 16000), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(b.buffer, at, n * 3), (v) => v / 127), 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g.setIndex(Array.from(new Uint16Array(b.buffer, 4 + n * 6, m)));
}
const PAINT = [2, 2, 2];
function coloured(g, colour) {
  const c = Array.isArray(colour) ? colour : new THREE.Color(colour).toArray();
  g.deleteAttribute('uv');
  return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => c[i % 3]), 3));
}

/** A head with its hair, looking ahead, for whoever has no helmet over all of it. */
function head(lite) {
  const g = (lite ? far : near)(), { position: P, slot, fat } = g.attributes, c = new Float32Array(P.count * 3), col = new THREE.Color(), OF = { 0: 0xc08a66, 3: 0x2b1f17, 12: 0x17120f };
  const keep = (i) => slot.getX(i) in OF && P.getY(i) > 1.44, I = g.index.array, index = [];
  for (let i = 0; i < I.length; i += 3) if (keep(I[i]) && keep(I[i + 1]) && keep(I[i + 2])) index.push(I[i], I[i + 1], I[i + 2]);
  const old = [...new Set(index)], now = new Map(old.map((i, n) => [i, n])), out = new THREE.BufferGeometry(), of = (a) => new THREE.Float32BufferAttribute(old.flatMap((i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]), 3);
  for (const i of old) col.set(OF[slot.getX(i)]).multiplyScalar(fat.getW(i)).toArray(c, i * 3), (c[i * 3 + 2] += slot.getX(i) === 3 ? 4 : 0);
  return out.setAttribute('position', of(P.array)).setAttribute('normal', of(g.attributes.normal.array)).setAttribute('color', of(c)).setIndex(index.map((i) => now.get(i)));
}

/** Only one arm of a figure, or all but that one. side: of z. only: that arm. Before the limbs are forgotten. */
function armOf(g, side, only) {
  const { limb, position: P } = g.attributes, I = g.index.array, is = (i) => limb.getX(i) >= 3 && limb.getX(i) <= 4 && Math.sign(P.getZ(i)) === side, index = [];
  for (let i = 0; i < I.length; i += 3) if ((is(I[i]) && is(I[i + 1]) && is(I[i + 2])) === only) index.push(I[i], I[i + 1], I[i + 2]);
  return g.setIndex(index);
}

/** Somebody with both hands on the bars. uniform: their jacket has the colour of the scooter, as of those who bring food. */
function rides(lite, uniform, pose) {
  const g = pose ? riding(pose.arm ? armOf(figure(lite).clone(), ...pose.arm) : figure(lite), pose) : posed(figure(lite), [[0.76, 0.24, -0.22], [0.76, 0.24, -0.22]], 1.38), { slot, fat, position } = g.attributes, c = new Float32Array(position.count * 3), P = position.array;
  const SLOTS = { 0: [0xc08a66, 0x17181a][+uniform], 1: 0x2c3440, 2: 0x20252f, 4: 0x141414 }, col = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const s = slot.getX(i), sky = fat.getW(i);
    if (s === 1 && uniform) c.fill(1 + sky, i * 3, i * 3 + 3);
    else col.set(SLOTS[s] ?? 0).multiplyScalar(sky).toArray(c, i * 3);
    if (s) c[i * 3 + 2] += 4; // cloth, see `gloss` in materials.js
    if (!pose?.arm?.[1] && ((!s && P[i * 3 + 1] > 1.3) || s === 3 || s > 6)) P.fill(0, i * 3, i * 3 + 3); // no head: there is the helmet
  }
  for (const k of ['slot', 'limb', 'woman', 'fat']) g.deleteAttribute(k);
  if (pose?.arm?.[1]) return g.setAttribute('color', new THREE.BufferAttribute(c, 3)).translate(0.02, -0.81, 0);
  const neck = coloured(new THREE.CylinderGeometry(0.058, 0.062, 0.16, 6, 1, true).translate(0.0, 1.5, 0), pose?.top ? 0xa87555 : 0x17181a), helmet = pose?.top ? mergeGeometries([head(lite), ...pose.top(lite)]) : read(BIKES[lite ? 'HELMET_FAR' : 'HELMET']).translate(0.02, 1.63, 0);
  if (pose?.top) for (const h of [neck, helmet]) h.translate(0.6 * Math.sin(pose.lean), 0.6 * (Math.cos(pose.lean) - 1), 0);
  else if (pose) { // the head goes along with the back, and still looks ahead
    const { array } = helmet.attributes.color;
    for (let i = 0; i < array.length; i += 3) if (array[i] > 0.5) array.fill(array[i] * pose.helmet, i, i + 3);
    for (const h of [neck, helmet]) h.translate(0.6 * Math.sin(pose.lean), 0.6 * (Math.cos(pose.lean) - 1), 0);
  }
  return mergeGeometries([g.setAttribute('color', new THREE.BufferAttribute(c, 3)), neck, helmet]).translate(...(pose ? [0.02, -0.81, 0] : [-0.14, 0.01, 0]));
}
/** The rider alone, on a seat at 0, 0, for whatever bike there is under them. pose: see riding() in body.js. Their jacket has the instance's colour. pose.arm: [side, only], all but the arm on that side of z, or only that one. pose.top: what they have on their head instead of a motorcyclist's helmet, as parts round a head whose middle is at 0.03, 1.63. */
export const riderGeometry = (lite, pose) => rides(lite, true, pose);
/** The box of those who bring food, on a rack at 0, 0. */
export const foodBox = () => mergeGeometries([coloured(new THREE.BoxGeometry(0.44, 0.44, 0.46).translate(-0.06, 0.23, 0), PAINT), coloured(new THREE.BoxGeometry(0.45, 0.05, 0.47).translate(-0.06, 0.37, 0), 0x17181a)]);

/** rider: somebody on it. lite: a third of the triangles. box: with the big box of those who bring food. */
export function scooterGeometry({ kind = 'CITY', rider = false, lite = false, box = false } = {}) {
  const parts = [read(BIKES[lite ? kind + '_FAR' : kind])], block = (w, h, d, x, y, colour) => parts.push(coloured(new THREE.BoxGeometry(w, h, d).translate(x, y, 0), colour));
  if (box) block(0.46, 0.46, 0.5, -0.84, 1.16, PAINT), block(0.47, 0.05, 0.51, -0.84, 1.31, 0x17181a);
  if (rider) parts.push(rides(lite, box));
  return mergeGeometries(parts);
}
