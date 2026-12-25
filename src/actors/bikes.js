// The real motorbikes: which one drives or stands somewhere, what it wears, and who sits on it. Their shapes come in steps, as those of the cars do (models.js).
import * as THREE from 'three';
import { PEEL } from '../world/grain.js';
import { foodBox, riderGeometry } from '../world/scooters.js';
import { AMBER } from './coat.js';
import { KIND, MAKES_GLSL } from './makes.js';
import { ASTRIDE, PAPI, STEP, motoOf, schemeOf } from './motos.js';
import { BIKE_PLATE_GLSL, PLATE_GLSL } from './plates.js';

const WIDE = 12; // colours in a scheme
const POSES = {
  [STEP]: { lean: 0.05, grip: [0.43, 0.34], thigh: 1.38, knee: 1.38, wide: 0.01, hands: 0.29, helmet: 0.5 },
  [PAPI]: { lean: 0.12, grip: [0.43, 0.36], thigh: 1.05, knee: 1.6, wide: 0.08, hands: 0.28, helmet: 0.02 },
  [ASTRIDE]: { lean: 0.2, grip: [0.44, 0.28], thigh: 1.05, knee: 1.75, wide: 0.13, hands: 0.32, helmet: 0.025 },
};
const JACKETS = [0x17181a, 0x17181a, 0x22262b, 0x2c3440, 0x3a3f45, 0x1c2c4c, 0x6b7075, 0x59201f, 0x3c4636, 0x8a8f92].map((h) => new THREE.Color(h)), COURIER = [0x1b7fc4, 0xc8202a, 0xe8b400, 0xd8590f, 0x1d8a4a, 0x17181a].map((h) => new THREE.Color(h));

export class Bikes {
  /** all: as in MOTOS, with a gap for each one that did not come. */
  constructor(all) {
    this.all = all;
    let rows = 0;
    for (const m of all) if (m) (m.row = rows), (rows += m.schemes.length);
    const data = new Uint8Array(rows * WIDE * 4);
    for (const m of all) m?.schemes.forEach((s, k) => s.forEach((c, i) => data.set(c, ((m.row + k) * WIDE + i) * 4)));
    // a scheme may paint five panels, each its own colour: too many for the attributes of an instance. So it only says which row is its own
    this.palette = Object.assign(new THREE.DataTexture(data, WIDE, rows), { colorSpace: THREE.SRGBColorSpace, needsUpdate: true });
  }
  /** The place in the list of the one with this number, or -1. */
  of(no, box) { const i = motoOf(no, box); return this.all[i] ? i : -1; }
  /** What its instance is told in place of a paint: the row of its colours, and its number for the plate. */
  dress(i, no) { const m = this.all[i]; return new THREE.Color().setRGB(m.row + schemeOf(no, m.schemes.length), no, 0); }
  /** The colour that most of it has, for the few pixels it is from afar. */
  tint(i, no) { const m = this.all[i], [r, g, b] = m.schemes[schemeOf(no, m.schemes.length)][0]; return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); }

  coat(mats, sign, SIGNS) {
    return mats.lit('bikemodel', new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.85 }), (s) => {
      (s.uniforms.tSign = { value: sign }), (s.uniforms.tPalette = { value: this.palette });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 surf; attribute vec3 hub; attribute vec2 lines; attribute vec3 iPaint; attribute vec4 iState;
          uniform sampler2D tPalette;
          varying vec3 vSurf; varying vec3 vTone; varying vec4 vLamp; varying vec3 vLin;`)
        .replace('#include <beginnormal_vertex>', `vec3 objectNormal = normal;
          bool rolls = hub.y > .01; float cs = cos(iState.z), sn = sin(iState.z);
          if (rolls) objectNormal.xy = mat2(cs, -sn, sn, cs) * objectNormal.xy;`)
        .replace('#include <begin_vertex>', `vec3 transformed = position;
          if (rolls) transformed.xy = mat2(cs, -sn, sn, cs) * (transformed.xy - hub.xy) + hub.xy;
          vSurf = surf; vTone = color; vLin = vec3(lines, iPaint.y);
          bool wrote = surf.z > ${KIND.badge}. - .5 && surf.z < ${KIND.name}.5;
          int slot = wrote ? int(color.b * 16. + .5) : surf.z < .5 ? int(lines.x * 8. + .5) : 0;
          if (slot > 0) {
            vec4 of = texelFetch(tPalette, ivec2(slot - 1, int(iPaint.x + .5)), 0);
            if (wrote) vLin.z = of.r, vLamp.zw = of.gb;
            else { vTone = of.rgb; if (of.a > 0.) vSurf.y = of.a, vSurf.x = 1. - step(.5, of.a) * .75; }
          }
          if (!wrote) {
            float says = floor(iState.w + .5);
            vLamp = vec4(mod(iState.x, 2.), mod(iState.y, 2.), position.z < 0. ? step(1.5, mod(says, 4.)) : step(3.5, mod(says, 8.)), 0.);
          }`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tSign;
          varying vec3 vSurf; varying vec3 vTone; varying vec4 vLamp; varying vec3 vLin;
          float fR, fCoat; vec3 fE;
          ${PLATE_GLSL}
          ${BIKE_PLATE_GLSL}
          ${MAKES_GLSL(0, SIGNS.rows, SIGNS.width)}`)
        .replace('#include <color_fragment>', `
          int kind = int(vSurf.z + .5);
          vec3 base = vTone; fR = vSurf.y; fCoat = vSurf.x; fE = vec3(0.);
          if (kind == ${KIND.screen}) {
            if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) > .5) discard; // clear glass, without sorting anything
            base = vec3(.2, .23, .25); fR = .05; fCoat = 1.;
          } else if (kind == ${KIND.glass}) { base = vec3(.02, .022, .025); fR = .05; fCoat = 1.; }
          else if (kind >= ${KIND.tail} && kind <= ${KIND.bowl}) {
            fCoat = 1.;
            if (kind == ${KIND.tail}) fE = vec3(1., .025, .012) * (.12 + vLamp.x * .5 + vLamp.y * 2.8);
            else if (kind == ${KIND.head}) fE = vec3(1., .95, .84) * (.35 + vLamp.x * 5.);
            else if (kind == ${KIND.day}) fE = vec3(1., .97, .92) * (.5 + vLamp.x);
            #if NUM_SPOT_LIGHTS > 0
              if (kind == ${KIND.tail}) fThrown = 6.;
            #endif
          } else if (kind == ${KIND.amber}) { fCoat = 1.; fE = ${AMBER} * vLamp.z; }
          else if (kind == ${KIND.plate}) {
            vec2 q = vLin.xy;
            base = bikePlateOf(tSign, SIGNS_ROWS, vLin.z, q, dFdx(q), dFdy(q)); fCoat = 0.;
            #if NUM_SPOT_LIGHTS > 0
              fThrown = 2.4;
            #endif
          } else if (kind == ${KIND.badge} || kind == ${KIND.name}) {
            vec2 b = vLin.xy, bx = dFdx(b), by = dFdy(b);
            vec4 on = kind == ${KIND.badge} ? badgeOf(tSign, int(vTone.g * 64. + .5), vTone.r, b, bx, by) : nameOf(tSign, int(vTone.g * 256. + .5), vec2(vTone.r, vTone.r * .19), b, bx, by);
            if (on.a < .4) discard;
            base = vec3(vLin.z, vLamp.zw); fCoat = 0.;
          }
          diffuseColor.rgb = base;`.replaceAll('SIGNS_ROWS', SIGNS.rows.toFixed(1)))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fR;')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= fCoat;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fE;');
      s.grainLess = '1. - .9 * vSurf.x';
    }, { relief: [PEEL, 0.3, 0.05, 0.25], moves: true });
  }

  /** Who sits on them, and the box behind some of them: a few shapes for all. add: puts a mesh of `gloss` into the street; near, far: which shadows it throws. */
  crew(add, near, far) {
    this.riders = [STEP, PAPI, ASTRIDE].map((p) => [add(riderGeometry(false, POSES[p]), near), add(riderGeometry(true, POSES[p]), far)]);
    this.box = add(foodBox(), near);
    return [...this.riders.flat(), this.box];
  }
  /** Puts them on the bike i that stands at m. */
  seat(i, c, m, far) {
    const { fit, sits, box } = this.all[i], courier = box && c.look % 2, { seat: [x, y], rack: [u, v] } = fit, all = courier ? COURIER : JACKETS, tone = all[Math.floor(((c.look * 7919) % 1000) / 1000 * all.length)];
    const put = (p, x, y) => {
      if (p.n === p.most) return;
      const n = p.n++;
      p.mesh.setMatrixAt(n, _seat.makeTranslation(x, y, 0).premultiply(m)), tone.toArray(p.paint.array, n * 3), p.mesh.before(n, p === this.box ? (c.crate ??= {}) : (c.crew ??= {}));
    };
    put(this.riders[sits][far ? 1 : 0], x, y);
    if (courier) put(this.box, u, Math.min(v, y + 0.16));
  }
}
const _seat = new THREE.Matrix4();
