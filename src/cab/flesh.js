// What the driver's hands are made of: one left hand with the anatomy of MakeHuman (CC0), moved onto the joints of hands.js, and pictures of its skin, which were painted over the outline of this very hand by an image model.
// Everything here is in the grip space of the left hand as fingers.js has it: x points towards the wheel's centre.
import * as THREE from 'three';
import { early, load, sure } from '../files.js';
import { ELDER, SMALL } from '../level.js';
import { empty, spent } from '../world/photo.js';
import { textured } from './kit.js';

const SHAPE = new URL('./hand/shape.bin', import.meta.url);
const PICTURES = SMALL // the colours; and its slopes, with how rough it is
  ? { man: [new URL('./hand/man-1024.avif', import.meta.url), new URL('./hand/man-relief-1024.avif', import.meta.url)], woman: [new URL('./hand/woman-1024.avif', import.meta.url), new URL('./hand/woman-relief-1024.avif', import.meta.url)] }
  : { man: [new URL('./hand/man.avif', import.meta.url), new URL('./hand/man-relief.avif', import.meta.url)], woman: [new URL('./hand/woman.avif', import.meta.url), new URL('./hand/woman-relief.avif', import.meta.url)] };
const BONES = 17;
const BARE = [199, 141, 116]; // until its pictures are here

/** As it is stored. faces: four places each, with a corner of the picture for each of them. weights: how much a place follows each bone. rest: how the bones are turned while it looks like that, from their parents, without the first two. */
export function unpack(buffer) {
  const size = new DataView(buffer).getUint32(0, true), { places: n, faces: m, scale, ...more } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)));
  let at = 4 + size;
  const next = (Kind, count) => { const a = new Kind(buffer, at, count); at += a.byteLength; return a; };
  const faces = next(Uint16Array, m * 4), uv = Float32Array.from(next(Uint16Array, m * 8), (v) => v / 65535), places = Float32Array.from(next(Int16Array, n * 3), (v) => (v / 32767) * scale), bones = next(Uint8Array, n * 4), much = next(Uint8Array, n * 4), weights = new Float32Array(n * BONES);
  for (let i = 0; i < n * 4; i++) weights[(i >> 2) * BONES + bones[i]] += much[i] / 255;
  return { faces, uv, places, weights, ...more };
}

/** Every face in four, and all of it rounder (Catmull and Clark). */
export function rounder({ faces, uv, places, weights, ...more }) {
  const n = places.length / 3, m = faces.length / 4, edges = new Map(), sides = new Uint32Array(m * 4);
  for (let f = 0; f < m; f++) for (let k = 0; k < 4; k++) {
    const a = faces[f * 4 + k], b = faces[f * 4 + ((k + 1) & 3)], key = Math.min(a, b) * n + Math.max(a, b);
    let e = edges.get(key);
    if (!e) edges.set(key, (e = { i: edges.size, a, b, of: [] }));
    e.of.push(f), (sides[f * 4 + k] = e.i);
  }
  const E = edges.size, all = n + E + m, P = new Float32Array(all * 3), W = new Float32Array(all * BONES), mean = (from, wide, to, at, of) => { for (const i of of) for (let c = 0; c < wide; c++) to[at * wide + c] += from[i * wide + c] / of.length; };
  for (let f = 0; f < m; f++) for (const [from, wide, to] of [[places, 3, P], [weights, BONES, W]]) mean(from, wide, to, n + E + f, faces.subarray(f * 4, f * 4 + 4));
  const round = new Float32Array(n * 3), half = new Float32Array(n * 3), faced = new Uint8Array(n), met = new Uint8Array(n), rim = new Float32Array(n * 3), open = new Uint8Array(n); // round a place: the middles of its faces and of its edges
  for (const { i, a, b, of } of edges.values()) {
    mean(weights, BONES, W, n + i, [a, b]);
    for (let c = 0; c < 3; c++) {
      const mid = (places[a * 3 + c] + places[b * 3 + c]) / 2;
      P[(n + i) * 3 + c] = of.length < 2 ? mid : mid / 2 + (P[(n + E + of[0]) * 3 + c] + P[(n + E + of[1]) * 3 + c]) / 4;
      for (const v of [a, b]) (half[v * 3 + c] += mid), of.length < 2 && (rim[v * 3 + c] += mid);
    }
    for (const v of [a, b]) met[v]++, of.length < 2 && (open[v] = 1);
  }
  for (let i = 0; i < m * 4; i++) { const v = faces[i]; faced[v]++; for (let c = 0; c < 3; c++) round[v * 3 + c] += P[(n + E + (i >> 2)) * 3 + c]; }
  for (let v = 0; v < n; v++) for (let c = 0, i = v * 3; c < 3; c++, i++) P[i] = open[v] ? (places[i] * 2 + rim[i]) / 4 : (round[i] / faced[v] + (2 * half[i]) / met[v] + (faced[v] - 3) * places[i]) / faced[v];
  W.set(weights);
  const F = new Uint16Array(m * 16), T = new Float32Array(m * 32);
  for (let f = 0; f < m; f++) for (let k = 0; k < 4; k++) {
    const o = f * 4, q = (o + k) * 4, last = (k + 3) & 3;
    F.set([faces[o + k], n + sides[o + k], n + E + f, n + sides[o + last]], q);
    for (let c = 0; c < 2; c++) {
      const at = (j) => uv[(o + (j & 3)) * 2 + c];
      (T[q * 2 + c] = at(k)), (T[(q + 1) * 2 + c] = (at(k) + at(k + 1)) / 2), (T[(q + 2) * 2 + c] = (at(0) + at(1) + at(2) + at(3)) / 4), (T[(q + 3) * 2 + c] = (at(k) + at(last)) / 2);
    }
  }
  return { faces: F, uv: T, places: P, weights: W, ...more };
}

/** For the graphics card: a place that has two corners in the picture is there twice. */
export function skinned({ faces, uv, places, weights }) {
  const n = places.length / 3, N = new Float32Array(n * 3), ids = new Map(), from = [], at = [], index = [], a = new THREE.Vector3(), b = new THREE.Vector3(), side = (to, i, k) => to.fromArray(places, faces[i + k + 2] * 3).sub(b.fromArray(places, faces[i + k] * 3)), u = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < faces.length; i += 4) {
    side(u, i, 0), side(v, i, 1), a.crossVectors(u, v);
    const c = [0, 1, 2, 3].map((k) => {
      const p = faces[i + k], s = uv[(i + k) * 2], t = uv[(i + k) * 2 + 1], key = `${p}/${s.toFixed(5)}/${t.toFixed(5)}`;
      (N[p * 3] += a.x), (N[p * 3 + 1] += a.y), (N[p * 3 + 2] += a.z);
      if (!ids.has(key)) ids.set(key, from.length), from.push(p), at.push(s, t);
      return ids.get(key);
    });
    index.push(c[0], c[1], c[2], c[0], c[2], c[3]);
  }
  const g = new THREE.BufferGeometry(), of = (all, wide) => Float32Array.from({ length: from.length * wide }, (_, i) => all[from[Math.floor(i / wide)] * wide + (i % wide)]), I = [], W = [];
  for (const p of from) {
    const top = Array.from(weights.subarray(p * BONES, (p + 1) * BONES), (w, k) => [w, k]).sort((x, y) => y[0] - x[0]).slice(0, 4), sum = top.reduce((s, [w]) => s + w, 0);
    for (const [w, k] of top) I.push(k), W.push(w / sum);
  }
  g.setAttribute('position', new THREE.BufferAttribute(of(places, 3), 3)), g.setAttribute('normal', new THREE.BufferAttribute(of(N, 3), 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(at, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)), g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)), g.setIndex(index);
  g.normalizeNormals();
  return g;
}

const pictures = (woman) => PICTURES[woman ? 'woman' : 'man'].slice(0, ELDER ? 1 : 2);
/** To be asked for as soon as the page is there. */
export const soon = (woman) => early([SHAPE, ...pictures(woman)]);
/** The hand, for fingers.js: with where its nails are and where rings go. plain: a quarter of its triangles, for whoever is further off. */
export const arrives = () => load(SHAPE, 'arrayBuffer', (b) => {
  const plain = unpack(b), { rest, nails, rings } = plain;
  const flesh = skinned(rounder(plain));
  if (ELDER) flesh.setAttribute('color', new THREE.BufferAttribute(new Float32Array(flesh.attributes.position.count * 3), 3)), tint(flesh, () => BARE);
  return { flesh, plain: skinned(plain), rest, nails, rings };
});

/** Colours for its corners. at(u, v): what the picture has there, as it is stored. */
export function tint(g, at) {
  const { color, uv } = g.attributes, c = new THREE.Color();
  for (let i = 0; i < uv.count; i++) c.setRGB(...at(uv.getX(i), uv.getY(i)).map((x) => x / 255), THREE.SRGBColorSpace).toArray(color.array, i * 3);
  color.needsUpdate = true;
}
const dot = (...rgb) => Object.assign(new THREE.DataTexture(new Uint8Array([...rgb, 255]), 1, 1), { needsUpdate: true });
const opened = (url) => load(url, 'blob', (b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }));
/** The picture for tint(): not finer than the corners are, or each of them would take the colour of a single pore. */
async function colours(url) {
  const b = await opened(url), c = Object.assign(document.createElement('canvas'), { width: 256, height: 128 }), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(b, 0, 0, 256, 128), b.close();
  const { data } = g.getImageData(0, 0, 256, 128);
  empty(c);
  return (u, v) => { const i = (Math.min(127, Math.floor(v * 128)) * 256 + Math.min(255, Math.floor(u * 256))) * 4; return [data[i], data[i + 1], data[i + 2]]; };
}
async function picture(url, colour) {
  const t = new THREE.Texture(await opened(url));
  t.flipY = false;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return spent(t);
}
/** The skin of all hands of one driver. */
export class Skin {
  /** flesh: the shape that all of them share. grain: of the cab's leather. */
  constructor(flesh, grain) {
    Object.assign(this, { flesh, grain });
    this.map = dot(...BARE), (this.map.colorSpace = THREE.SRGBColorSpace);
    this.relief = dot(128, 128, 142);
    this.all = [];
  }
  /** One for hands that keep still, and another for those with bones: it takes two shaders anyway. */
  material() {
    const soft = { sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.75, 0.25, 0.16) };
    // what the hands wore until 25 Dec 2026, on every phone and without a fault
    if (ELDER) return textured(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, ...soft }), { tex: this.grain, size: 0.016, amount: 0.13, smudge: 0.12 });
    const m = new THREE.MeshPhysicalMaterial({ map: this.map, normalMap: this.relief, ...soft });
    // the third colour of the relief says how rough it is: nails shine
    m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'vec3 hR = texture2D(normalMap, vNormalMapUv).xyz; float roughnessFactor = roughness * hR.z;')
      .replace('#include <normal_fragment_maps>', 'hR.xy = (hR.xy * 2. - 1.) * normalScale; normal = normalize(tbn * vec3(hR.xy, sqrt(max(0., 1. - dot(hR.xy, hR.xy)))));'));
    this.all.push(m);
    return m;
  }
  /** Whose it is. Until its pictures are here the last one stays, and without them the hand has one colour. */
  async wear(woman) {
    if (this.woman === woman) return;
    this.woman = woman;
    const [map, relief] = (await sure(() => Promise.all(pictures(woman).map((u, i) => (ELDER ? colours(u) : picture(u, !i)))), (e) => console.warn('[hand]', e))) ?? [];
    if (ELDER) return void (map && this.woman === woman && tint(this.flesh, map));
    if (!map || this.woman !== woman) return void (map?.dispose(), relief?.dispose());
    const was = [this.map, this.relief];
    Object.assign(this, { map, relief });
    for (const m of this.all) Object.assign(m, { map, normalMap: relief });
    for (const t of was) t.dispose();
  }
}
