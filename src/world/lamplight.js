// Night light of the streets: every lamp, kiosk and shop window near the player is splatted into one small map
// that all materials read, so walls, trees, people and cars really stand in pools of light.
import * as THREE from 'three';
import { streetLight } from './lights.js';

const N = 256; // texels across, and metres
const CELL = 4, YIELD = 24; // metres to a texel in the second map, for the street further on; and so many lamps of it at a time
const REACH = 440, STEP = 48; // metres: as far as it is read, and what one drives before it is made anew. The three together have to fit into its half

/** Adds the lamp at k in L to a map whose corner is at (x0, z0), with so many metres to a texel. */
function splat(S, L, k, x0, z0, base, cell) {
  const h = L[k + 3] / cell, R = h * 3.4, u = (L[k] - x0) / cell - 0.5, v = (L[k + 2] - z0) / cell - 0.5;
  if (u < -R || v < -R || u > N + R || v > N + R) return false;
  const lum = L[k + 4] * 0.4 + L[k + 5] * 0.4 + L[k + 6] * 0.2, dy = L[k + 1] - base;
  for (let j = Math.max(0, Math.ceil(v - R)); j <= Math.min(N - 1, v + R); j++)
    for (let i = Math.max(0, Math.ceil(u - R)); i <= Math.min(N - 1, u + R); i++) {
      const d2 = ((i - u) * (i - u) + (j - v) * (j - v)) / (h * h), edge = 1 - d2 / 11.56;
      if (edge <= 0) continue;
      const w = Math.min(1, edge * 1.6) / ((1 + d2) * Math.sqrt(1 + d2)), q = (j * N + i) * 4;
      S[q] += L[k + 4] * w;
      S[q + 1] += L[k + 5] * w;
      S[q + 2] += L[k + 6] * w;
      S[q + 3] += lum * w * dy;
    }
  return true;
}
const halves = (from, to, at = 0) => { for (let q = 0; q < from.length; q++) to[at + q] = THREE.DataUtils.toHalfFloat(Math.max(-60000, Math.min(60000, from[q]))); };

/** Two maps in one picture: above, what is round the cab, a metre to a texel; below, the street lamps alone for some four hundred metres round it, more coarsely.
    Without the second the houses and trees of an avenue light up one after the other as one drives towards them. far: whether there is one. Some iPhones do without, see PLAIN in level.js. */
export class LampLight {
  constructor(far = true) {
    this.maps = far ? 2 : 1;
    this.glsl = glsl(far);
    this.sum = new Float32Array(N * N * 4);
    this.half = new Uint16Array(N * N * 4 * this.maps);
    this.tex = new THREE.DataTexture(this.half, N, N * this.maps, THREE.RGBAFormat, THREE.HalfFloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.tex.needsUpdate = true;
    this.at = { value: new THREE.Vector3(1e6, 0, 0) }; // centre x, z and reference height
    this.far = { value: new THREE.Vector3(1e6, 0, 0) }; // the same of the second map
    this.eye = { value: new THREE.Vector4(1e6, 0, 1, 2) }; // where the cab is, and from how many metres to how many the light of the second one dies away
    this.map = { value: this.tex };
    this.version = -1;
  }

  /** Lamps of a freshly mounted chunk: [x, y, z, reach, r, g, b] in world metres. */
  static ofChunk(lamps, glows, ox, oz) {
    const out = [];
    for (let k = 0; k < lamps.length; k += 16) {
      const m = lamps, x = m[k] * 1.8 + m[k + 4] * 7.1 + m[k + 12], z = m[k + 2] * 1.8 + m[k + 6] * 7.1 + m[k + 14];
      out.push(ox + x, m[k + 13], oz + z, ...streetLight(m[k + 12], m[k + 14], Math.hypot(m[k], m[k + 2]) > 1.1));
    }
    for (let k = 0; k < glows.length; k += 7) out.push(ox + glows[k], glows[k + 1], oz + glows[k + 2], ...glows.slice(k + 3, k + 7));
    return out;
  }

  update(x, z, chunks, version, H) {
    if (version === this.version && Math.abs(x - this.at.value.x) < 14 && Math.abs(z - this.at.value.y) < 14) return;
    this.version = version;
    const cx = Math.round(x), cz = Math.round(z), base = H(cx, cz), S = this.sum.fill(0);
    this.at.value.set(cx, cz, base);
    for (const c of chunks) {
      const L = c.d?.glows ?? c.lights; // before its details are there, the street lamps alone
      if (L) for (let k = 0; k < L.length; k += 7) splat(S, L, k, cx - N / 2, cz - N / 2, base, 1);
    }
    halves(S, this.half);
    this.tex.needsUpdate = true;
  }

  /** The second map, a little of it in each picture. lamps: the lists of all that is there, sight: how far that is, in metres. */
  further(x, z, lamps, version, H, sight, ms = 1) {
    if (this.maps < 2) return;
    const to = Math.min(REACH, sight);
    this.eye.value.set(x, z, to * 0.55, to);
    if (!this.work && (version !== this.known || Math.max(Math.abs(x - this.far.value.x), Math.abs(z - this.far.value.y)) > STEP)) (this.known = version), (this.work = this.draw(Math.round(x), Math.round(z), lamps(), H));
    if (!this.work) return;
    for (const end = performance.now() + ms; ; ) {
      if (this.work.next().done) return void (this.work = null);
      if (performance.now() > end) return;
    }
  }
  *draw(cx, cz, lamps, H) {
    const base = H(cx, cz), S = (this.wide ??= new Float32Array(N * N * 4)).fill(0), out = (this.next ??= new Uint16Array(N * N * 4)), half = (N * CELL) / 2;
    let n = 0;
    for (const L of lamps) for (let k = 0; k < L.length; k += 7) if (splat(S, L, k, cx - half, cz - half, base, CELL) && ++n % YIELD === 0) yield;
    for (let j = 0; j < N; j += 16, yield) halves(S.subarray(j * N * 4, (j + 16) * N * 4), out, j * N * 4);
    this.half.set(out, N * N * 4);
    this.far.value.set(cx, cz, base);
    this.tex.needsUpdate = true;
  }
}

const FAR = /* glsl */ `if (rim < 1.) {
    // further on it does not matter from which side a wall is lit
    vec2 o = (wp.xz - uLampFar.xy) / ${N * CELL}.; float seen = smoothstep(uLampEye.w, uLampEye.z, distance(wp.xz, uLampEye.xy)) * (1. - rim);
    if (seen > 0. && max(abs(o.x), abs(o.y)) < .495) {
      vec4 c = textureLod(tLamp, vec2(o.x + .5, o.y * .5 + .75), 0.);
      float h = wp.y - uLampFar.z - c.a / (dot(c.rgb, W) + 1e-3);
      sum += c.rgb * lampOn(.42, h, n.y) * lampUp(h) * seen;
    }
  }`;
const glsl = (far) => /* glsl */ `
uniform sampler2D tLamp; uniform vec3 uLampAt, uLampFar; uniform vec4 uLampEye; uniform float uLampOn;
float fLampK = 1.;
vec4 lampNear(vec2 q){ return texture2D(tLamp, ${far ? 'vec2(q.x, q.y * .5)' : 'q'}); }
// brighter towards the lantern, dying away quickly above it
float lampUp(float h){ return h < 6.5 ? 1. + .05 * max(h, 0.) : 1.32 * exp((6.5 - h) * .34); }
float lampOn(float side, float h, float up){ return up > 0. ? mix(side, 1. - .5 * smoothstep(5., 9., h), up) : mix(side, .1, -up); }
vec3 lampLight(vec3 wp, vec3 n){
  if (uLampOn < .01) return vec3(0.);
  const vec3 W = vec3(.4, .4, .2);
  vec2 q = (wp.xz - uLampAt.xy) / ${N}. + .5, e = abs(q - .5);
  float rim = smoothstep(.49, .42, max(e.x, e.y));
  vec3 sum = vec3(0.);
  if (rim > 0.) {
    vec4 c = lampNear(q + n.xz * (1.5 / ${N}.));
    float lum = dot(c.rgb, W) + 1e-3, t = 2. / ${N}.;
    vec2 g = vec2(dot(lampNear(q + vec2(t, 0.)).rgb - lampNear(q - vec2(t, 0.)).rgb, W), dot(lampNear(q + vec2(0., t)).rgb - lampNear(q - vec2(0., t)).rgb, W)) / lum;
    g /= length(g) + .3;
    float h = wp.y - uLampAt.z - c.a / lum;
    sum = c.rgb * lampOn(.16 + .62 * max(dot(n.xz, g), 0.), h, n.y) * lampUp(h) * rim;
  }
  ${far ? FAR : ''}
  return sum * uLampOn * .3183;
}
`;
