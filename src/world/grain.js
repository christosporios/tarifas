// The fine relief of plain materials: small bumps and dull and shiny spots for everything that comes without a photograph.
// Painted once at the start, six kinds in one texture: slope xy, roughness, height.
import * as THREE from 'three';
import { breathe } from '../breathe.js';

const N = 256;
export const CAST = 0, WEAVE = 1, METAL = 2, BARK = 3, PEEL = 4, STONE = 5;

/** Smooth noise that repeats after n cells. */
function noise(n, seed) {
  const v = new Float32Array(n * n);
  let s = seed * 7919 + 17;
  for (let i = 0; i < v.length; i++) (s = (s * 16807) % 2147483647), (v[i] = s / 2147483647);
  const f = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    x *= n, y *= n;
    const i = Math.floor(x), j = Math.floor(y), a = f(x - i), b = f(y - j), at = (p, q) => v[(((q % n) + n) % n) * n + (((p % n) + n) % n)];
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
}
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function kinds() {
  const n6 = noise(6, 1), n16 = noise(16, 2), n40 = noise(40, 3), n90 = noise(90, 4), n128 = noise(128, 5), T = Math.PI * 2;
  // each gives [height, roughness], both 0..1
  return [
    (x, y) => { const pit = step(0.72, 0.86, n40(x, y)), h = 0.45 * n16(x, y) + 0.25 * n90(x, y) + 0.3 * n128(y, x) - 0.5 * pit; return [h, 0.45 + 0.35 * n16(y, x) + 0.3 * pit]; },
    (x, y) => { const u = Math.sin(x * T * 32), v = Math.sin(y * T * 32), over = Math.sin((x + y) * T * 16) > 0; return [0.5 + 0.3 * (over ? Math.abs(u) : Math.abs(v)) + 0.2 * n128(x, y), 0.55 + 0.3 * n16(x, y)]; },
    (x, y) => { const hair = n128(x * 1, y * 0.06 * 16.67), spot = step(0.6, 0.8, n16(x, y)); return [0.4 * hair + 0.3 * n40(x, y) + 0.2 * spot, 0.3 + 0.35 * n6(x, y) + 0.3 * spot + 0.15 * hair]; },
    (x, y) => { const w = n6(x, y) * 0.16, r = Math.abs(((x * 9 + w * 9 + 0.35 * n16(x, y)) % 1) * 2 - 1), cut = step(0.78, 0.9, n16(x * 1, y * 1)); return [r * 0.75 + 0.2 * n90(x, y) - 0.4 * cut, 0.75 + 0.2 * n40(x, y)]; },
    (x, y) => [0.7 * n40(x, y) + 0.3 * n90(x, y), 0.4 + 0.45 * n6(x, y) * n16(y, x) + 0.1 * n128(x, y)],
    (x, y) => { const vein = Math.abs(n6(x, y) + 0.25 * n16(x, y) - 0.62); return [0.4 * n16(x, y) + 0.35 * n40(y, x) + 0.25 * n128(x, y) - 0.5 * step(0.03, 0, vein), 0.45 + 0.4 * n16(y, x) + 0.2 * n90(x, y)]; },
  ];
}

export async function grainTexture() {
  const list = kinds(), out = new Uint8Array(N * N * 4 * list.length), h = new Float32Array(N * N), clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (const [l, f] of list.entries()) {
    const o = l * N * N * 4;
    let sum = 0;
    for (let y = 0; y < N; y++, await breathe()) for (let x = 0; x < N; x++) {
      const [a, r] = f(x / N, y / N), k = y * N + x;
      h[k] = a;
      out[o + k * 4 + 2] = clamp(r * 255);
      out[o + k * 4 + 3] = clamp(a * 255);
    }
    const slope = (x, y) => [h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)], h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]];
    for (let y = 0; y < N; y++, await breathe()) for (let x = 0; x < N; x++) { const [a, b] = slope(x, y); sum += a * a + b * b; }
    const k = 0.33 / Math.sqrt(sum / (2 * N * N)); // all kinds equally steep, so that `bump` means the same for each
    for (let y = 0; y < N; y++, await breathe()) for (let x = 0; x < N; x++) slope(x, y).forEach((v, q) => (out[o + (y * N + x) * 4 + q] = clamp((v * k * 0.5 + 0.5) * 255)));
  }
  const t = new THREE.DataArrayTexture(out, N, N, list.length);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Lays one kind over a shader in the thing's own space, so that it goes along with cars and coats. size: metres to a repeat. bump: how
    steep. rough: how far shine varies. They are handed over as numbers and not written into the shader, so that two materials can wear the same one. Cars and buses send place and normal along already (vLoc, vNor). Once is enough: a browser need not take more than
    15 rows of four numbers from one half of a shader to the other, gl_FragCoord included, and the buses had 16. On 24 Dec 2026 a Firefox refused a shader for that. */
export function grain(s, texture, [kind, size, bump, rough]) {
  const sent = /varying vec3 vLoc; varying vec3 vNor;/.test(s.vertexShader);
  const sends = sent ? '#define vGP vLoc\n#define vGN vNor\n' : 'varying vec3 vGP, vGN;';
  s.uniforms.tGrain = { value: texture };
  s.uniforms.uGrain = { value: new THREE.Vector4(kind, 1 / size, bump, rough) };
  if (!sent) s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${sends}`).replace('#include <project_vertex>', 'vGP = position; vGN = normal;\n#include <project_vertex>');
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>\n${sends} precision highp sampler2DArray; uniform sampler2DArray tGrain; uniform vec4 uGrain; vec4 grainM = vec4(0., 0., 0., .5); // slope in its own space, roughness`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        float away = smoothstep(60., 14., length(vViewPosition) * sqrt(uGrain.y));
        if (away > 0.) {
          vec3 w = pow(abs(vGN) + 1e-3, vec3(4.)), p = vGP * uGrain.y; w /= w.x + w.y + w.z;
          vec4 a = texture(tGrain, vec3(p.zy, uGrain.x)), b = texture(tGrain, vec3(p.xz, uGrain.x)), c = texture(tGrain, vec3(p.xy, uGrain.x));
          a.xy = a.xy * 2. - 1.; b.xy = b.xy * 2. - 1.; c.xy = c.xy * 2. - 1.;
          grainM = vec4((w.x * vec3(0., a.y, a.x) + w.y * vec3(b.x, 0., b.y) + w.z * vec3(c.xy, 0.)) * away, mix(.5, dot(w, vec3(a.z, b.z, c.z)), away));
          vec3 gx = dFdx(vViewPosition), gy = dFdy(vViewPosition), r1 = cross(gy, normal), r2 = cross(normal, gx); float det = dot(gx, r1);
          vec3 g = sign(det) * (dot(grainM.xyz, dFdx(vGP)) * r1 + dot(grainM.xyz, dFdy(vGP)) * r2) * uGrain.z GRAIN_LESS;
          g /= max(abs(det), 1e-14); g = normal + g / max(1., length(g));
          float l = dot(g, g); if (l > 1e-3 && l < 9.) normal = g / sqrt(l); // slivers seen edge-on give no number at all
        }
      }`.replace('GRAIN_LESS', s.grainLess ? `* (${s.grainLess})` : ''))
    .replace('#include <lights_physical_fragment>', `roughnessFactor = clamp(roughnessFactor + (grainM.w - .5) * uGrain.w ${s.grainLess ? `* (${s.grainLess})` : ''}, .03, 1.);\n#include <lights_physical_fragment>`);
}
