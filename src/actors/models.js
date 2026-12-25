// Real cars that one sees in Athens, as tools/cars.mjs has made them from the drawings in tools/cars. All of them wear the same material: what a part is made of travels with its corners.
import * as THREE from 'three';
import { PEEL } from '../world/grain.js';
import { AMBER } from './coat.js';
import { KIND, MAKES_GLSL, painter } from './makes.js';
import { PLATE_GLSL, UNMOUNT } from './plates.js';
import { TURNS } from './sway.js';

/** From public/cars/models.bin: for each model its versions, the finest one first. */
export async function load() {
  const r = await fetch('cars/models.bin');
  if (!r.ok) throw Error(`cars: ${r.status}`);
  const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const at = (T, [o, count]) => new T(buf, 4 + n + o, count), real = (a, scale) => Float32Array.from(a, (v) => v / scale);
  return head.map(({ id, len, colours, versions }) => ({ id, len, paintOf: painter(colours), versions: versions.map((v) => {
    const g = new THREE.BufferGeometry();
    g.setIndex(new THREE.BufferAttribute(at(v.n > 65535 ? Uint32Array : Uint16Array, v.index), 1));
    // the shader reads metres
    for (const k of ['position', 'hub']) g.setAttribute(k, new THREE.BufferAttribute(real(at(Int16Array, v[k]), 8192), 3));
    g.setAttribute('lines', new THREE.BufferAttribute(real(at(Int16Array, v.lines), 8192), 2));
    g.setAttribute('normal', new THREE.BufferAttribute(at(Int8Array, v.normal), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(at(Uint16Array, v.color), 3, true));
    g.setAttribute('surf', new THREE.BufferAttribute(Float32Array.from(at(Uint8Array, v.surf), (x, i) => (i % 3 === 2 ? x : x / 255)), 3));
    return g;
  }) }));
}

const f = (v) => v.toFixed(3);
/** SIGNS: rows and width of the picture with all that is written on cars. */
export function coat(mats, sign, SIGNS) {
  return mats.lit('carmodel', new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.85 }), (s) => {
    s.uniforms.tSign = { value: sign };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 surf; attribute vec3 hub; attribute vec2 lines; attribute vec3 iPaint; attribute vec4 iState;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vLin;`)
      .replace('#include <beginnormal_vertex>', TURNS.normal)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        ${TURNS.wheels}
        if (abs(surf.z - ${KIND.sign}.) < .5) {
          vec3 foot = vec3(-.1, lines.x - .065, 0.);
          if (iState.w > 4000.) transformed = (transformed - foot) * vec3(1.2, 1., 2.7) + foot;
          else if (iState.w > 31.5) transformed = (transformed - foot) * vec3(1.3, 2., 1.7) + foot;
          transformed = mix(vec3(-.1, .9, 0.), transformed, step(.5, mod(iState.w, 2.)));
        }
        ${TURNS.body}
        vSurf = surf; vState = ${TURNS.state}; ${UNMOUNT} vLoc = position; vNor = normal; vLin = vec3(lines, plateNo);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight, uWet; uniform sampler2D tNoise, tSign;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vLin;
        float fR, fCoat; vec3 fE;
        const vec2 SIGNS = vec2(11., ${f(SIGNS.rows)});
        float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
        float fill(float d){ return 1. - smoothstep(-.5, .5, d / max(fwidth(d), 1e-4)); }
        ${PLATE_GLSL}
        ${MAKES_GLSL(0, SIGNS.rows, SIGNS.width)}`)
      .replace('#include <color_fragment>', `
        vec3 p = vLoc, n = normalize(vNor);
        float says = floor(vState.w + .5), licence = floor(says / 32.);
        if (mod(floor(says / 8.), 2.) > .5 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) > .5) discard; // a cab one can drive through is half there
        int kind = int(vSurf.z + .5);
        fR = vSurf.y; fCoat = vSurf.x; fE = vec3(0.);
        vec3 base = mix(vColor.rgb, vPaint, vSurf.x);
        base = mix(base, vec3(.17, .15, .125), vSurf.x * (1. - uWet * .8) * smoothstep(.72, .2, p.y) * .4 * texture2D(tNoise, p.xz * .35 + p.y * .2).g);
        if (kind == ${KIND.glass}) {
          base = mix(vec3(.018, .019, .02), vec3(.05, .055, .058), smoothstep(.8, 1.3, p.y));
          fR = .04; fCoat = .6;
        } else if (kind >= ${KIND.tail} && kind <= ${KIND.bowl}) {
          fCoat = 1.;
          if (kind == ${KIND.tail}) fE = vec3(1., .025, .012) * (vState.x * .5 + vState.y * 2.8);
          else if (kind == ${KIND.head}) fE = vec3(1., .95, .84) * vState.x * 5.;
          else if (kind == ${KIND.day}) fE = vec3(1., .97, .92) * (.5 + vState.x);
          // the outer end of the lamps, wherever the real one has its indicators
          else fE = vec3(1., .95, .84) * vState.x * .9;
          float ind = (p.z < 0. ? step(1.5, mod(says, 4.)) : step(3.5, mod(says, 8.))) * smoothstep(.56, .6, abs(p.z)) * step(.5, p.y);
          base = mix(base, vec3(.4, .06, 0.), ind); fE = mix(fE, ${AMBER}, ind);
          #if NUM_SPOT_LIGHTS > 0
            if (kind == ${KIND.tail}) fThrown = 6.; // the headlights of the cab come back from them
          #endif
        } else if (kind == ${KIND.plate}) {
          vec2 q = vLin.xy, qx = dFdx(q), qy = dFdy(q);
          if (rr(q, vec2(.26, .056), .008) > 0.) discard;
          base = plateOf(tSign, SIGNS.y, vLin.z, q, qx, qy); fCoat = 0.;
          #if NUM_SPOT_LIGHTS > 0
            fThrown = 2.4;
          #endif
        } else if (kind == ${KIND.badge} || kind == ${KIND.name}) {
          vec2 b = vLin.xy, bx = dFdx(b), by = dFdy(b);
          vec4 on = kind == ${KIND.badge} ? badgeOf(tSign, int(vColor.g * 64. + .5), vColor.r, b, bx, by) : nameOf(tSign, int(vColor.g * 256. + .5), vec2(vColor.r, vColor.r * .19), b, bx, by);
          // chrome cannot be seen on a light car, unless it mirrors something dark
          vec3 under = kind == ${KIND.badge} && p.x > 0. ? vec3(.02) : vPaint, metal = on.rgb * (dot(under, vec3(.3, .6, .1)) > .3 ? .1 : .62);
          if (on.a < .4) discard;
          base = metal; fCoat = 0.;
        } else if (kind == ${KIND.sign}) {
          vec2 u = vec2((n.x > 0. ? -p.z : p.z) / .36 + .5, (p.y - vLin.x) / .125 + .5);
          vec2 cell = vec2(mod(licence, 11.), ${f(SIGNS.rows - 1)} - floor(licence / 11.));
          float t = abs(n.x) > .5 && licence < 126.5 ? texture2D(tSign, (cell + clamp(u, .02, .98)) / SIGNS).r : 1.;
          if (licence > .5) t = smoothstep(.3, .7, t);
          float taken = mod(floor(says / 16.), 2.);
          base = (licence > .5 ? mix(vec3(.9, .9, .86), vec3(.34, .34, .32), taken) : vec3(.95, .68, .04)) * t;
          fE = base * (licence > .5 ? (1. - taken) * (.3 + .3 * uNight) + .05 * uNight : .12 + 1.5 * uNight);
        }
        diffuseColor.rgb = base;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fR;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= fCoat;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fE;');
    s.grainLess = '1. - .9 * vSurf.x';
  }, { relief: [PEEL, 0.3, 0.05, 0.25], moves: true });
}
