// The fine relief of plain materials: small bumps and dull and shiny spots for everything that comes without a photograph.
// Painted once at the start, six kinds in one texture: slope xy, roughness, height.
import * as THREE from 'three';
import { GRAIN as N } from './dots.js';
import { sums } from './sums.js';

export const CAST = 0, WEAVE = 1, METAL = 2, BARK = 3, PEEL = 4, STONE = 5;

export async function grainTexture() {
  const [out] = await sums('grain');
  const t = new THREE.DataArrayTexture(out, N, N, out.length / (N * N * 4));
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
        if (away > 0.GRAIN_ANY) {
          vec3 w = pow(abs(vGN) + 1e-3, vec3(4.)), p = vGP * uGrain.y; w /= w.x + w.y + w.z;
          vec4 a = texture(tGrain, vec3(p.zy, uGrain.x)), b = texture(tGrain, vec3(p.xz, uGrain.x)), c = texture(tGrain, vec3(p.xy, uGrain.x));
          a.xy = a.xy * 2. - 1.; b.xy = b.xy * 2. - 1.; c.xy = c.xy * 2. - 1.;
          grainM = vec4((w.x * vec3(0., a.y, a.x) + w.y * vec3(b.x, 0., b.y) + w.z * vec3(c.xy, 0.)) * away, mix(.5, dot(w, vec3(a.z, b.z, c.z)), away));
          vec3 gx = dFdx(vViewPosition), gy = dFdy(vViewPosition), r1 = cross(gy, normal), r2 = cross(normal, gx); float det = dot(gx, r1);
          vec3 g = sign(det) * (dot(grainM.xyz, dFdx(vGP)) * r1 + dot(grainM.xyz, dFdy(vGP)) * r2) * uGrain.z GRAIN_LESS;
          g /= max(abs(det), 1e-14); g = normal + g / max(1., length(g));
          float l = dot(g, g); if (l > 1e-3 && l < 9.) normal = g / sqrt(l); // slivers seen edge-on give no number at all
        }
      }`.replace('GRAIN_ANY', s.grainLess ? ` && (${s.grainLess}) > 0.` : '').replace('GRAIN_LESS', s.grainLess ? `* (${s.grainLess})` : ''))
    .replace('#include <lights_physical_fragment>', `roughnessFactor = clamp(roughnessFactor + (grainM.w - .5) * uGrain.w ${s.grainLess ? `* (${s.grainLess})` : ''}, .03, 1.);\n#include <lights_physical_fragment>`);
}
