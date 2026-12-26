// Real cars that one sees in Athens, as tools/cars.mjs has made them from the drawings in tools/cars. All of them wear the same material: what a part is made of travels with its corners.
import * as THREE from 'three';
import { CITY } from '#here';
import { PEEL } from '../world/grain.js';
import { AMBER } from './coat.js';
import { KIND, MAKES_GLSL, PLAIN, file, painter } from './makes.js';
import { PLATE_GLSL, UNMOUNT } from './plates.js';
import { TURNS } from './sway.js';
import { file as address, load, whole } from '../files.js';

/** The same shape for one more mesh, with nothing in memory twice: only what is told about its instances is its own. */
export function share(g, to = new THREE.BufferGeometry()) {
  to.setIndex(g.index);
  for (const k in g.attributes) to.setAttribute(k, g.attributes[k]);
  (to.boundingBox = g.boundingBox), (to.boundingSphere = g.boundingSphere);
  return to;
}

const BACK = [-0.25, 1.35], ray = new THREE.Raycaster(), both = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
/** Where a cat can sleep on a car of this shape: [how far to the front, how high], on the roof and on the bonnet. */
export const tops = (g) => BACK.map((x) => {
  ray.set(new THREE.Vector3(x, 3, 0.12), new THREE.Vector3(0, -1, 0));
  return [x, 3 - (ray.intersectObject(new THREE.Mesh(g, both))[0]?.distance ?? 1.6)];
});

const UNIT = 8192; // so many steps to a metre in the files
/** What comes before anything else in the shader: a share of the largest number there is, back to metres; the kind of a part is a number and no share. */
const READ = `vec3 hub = hubs * ${32767 / UNIT}, surf = vec3(surfs.xy, floor(surfs.z * 255. + .5)); vec2 lines = rows * ${32767 / UNIT};`;
/** One of these files, read. */
function open(buf) {
  const n = new DataView(buf).getUint32(0, true), v = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), g = new THREE.BufferGeometry();
  const at = (T, [o, count]) => new T(buf, 4 + n + o, count);
  // The card gets the numbers as small as they are in the file, and the shader makes metres of them (READ). Only the places are made whole here: what draws the shadows reads them as well.
  // Four bytes, or eight, to a corner and no three or six: Apple's cards take nothing else, and then keep a second copy that fits.
  const four = (a) => { const out = new a.constructor((a.length / 3) * 4); for (let i = 0, k = 0; i < a.length; k++) (out[k++] = a[i++]), (out[k++] = a[i++]), (out[k++] = a[i++]); return out; };
  const set = (name, a, size, items = size) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, size), items, 0, true));
  g.setIndex(new THREE.BufferAttribute(at(v.n > 65535 ? Uint32Array : Uint16Array, v.index), 1));
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(at(Int16Array, v.position), (n) => n / UNIT), 3));
  set('hubs', four(at(Int16Array, v.hub)), 4, 3);
  set('rows', at(Int16Array, v.lines).slice(), 2);
  set('normal', four(at(Int8Array, v.normal)), 4, 3);
  set('color', four(at(Uint16Array, v.color)), 4, 3);
  set('surfs', four(at(Uint8Array, v.surf)), 4, 3);
  // once the card has it nobody reads it again, but for how large it is
  g.computeBoundingBox(), g.computeBoundingSphere();
  for (const a of [g.index, ...Object.values(g.attributes)]) (a.data ?? a).onUpload(function () { this.array = null; });
  return { g, colours: v.colours };
}

/** A real car as far as it has come. Every mesh of it wears the plainest shape until the one that it is meant to have is here. */
export class Model {
  constructor(what, { g, colours }) {
    Object.assign(this, what, { plain: g, tops: tops(g).map(([x, y]) => [x, y + 0.025]) /* close to it the finer shapes are a little higher */, paintOf: painter(colours), worn: [], asked: new Set([PLAIN]) });
  }
  /** The shape for a mesh that is to show this version. */
  wear(version) {
    const g = share(this.plain);
    this.worn.push({ g, version, has: PLAIN, mesh: null });
    return g;
  }
  /** Which mesh has put one of these shapes on: only what is seen gets better. */
  on(mesh) {
    const w = this.worn.find((w) => w.g === mesh.geometry);
    if (w) w.mesh = mesh;
  }
  /** The next better version of what is in the street now, or nothing. A version is asked for once: if it does not come, the one after it is next. */
  get next() {
    let best = -1;
    for (const w of this.worn) if (w.mesh?.visible) for (let v = w.has - 1; v >= w.version; v--) if (!this.asked.has(v)) { best = Math.max(best, v); break; }
    return best;
  }
  /** Fetches a version. Whoever waits for a finer one wears it meanwhile. */
  async finer(version) {
    this.asked.add(version);
    const { g } = await load(file(this.id, version), 'arrayBuffer', open, { priority: 'low' });
    for (const w of this.worn) if (w.version <= version && version < w.has) share(g, w.g), (w.has = version);
  }
}
/** Each of these cars in its plainest version, a thirteenth of all that there is of them. Where one did not come there is nothing in its place. */
export const first = (all) => Promise.all(all.map((m) => load(file(m.id, PLAIN), 'arrayBuffer', open).then((v) => new Model(m, v), (e) => void console.warn(e))));

const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), AT_ONCE = 6, DRIVING = 2;
/** As long as the page is open: whatever is in the street gets better, the plainest first. The others only take up memory, of which a phone has little.
    driving: whether somebody is. If not, nothing else needs the line, and all that may be wanted later comes as well, for the browser to keep. Not where the line is dear or slow. */
export function improve(all, driving, lean) {
  const line = navigator.connection || {}, dear = line.saveData || line.type === 'cellular' || /2g|3g/.test(line.effectiveType), models = all.filter(Boolean);
  const later = dear ? [] : (lean ? [2] : [2, 1, 0]).flatMap((v) => models.map((m) => [m, v]));
  const one = async (k) => {
    for (;;) {
      const busy = driving();
      let m = null, v = -1;
      if (!busy || k < DRIVING) for (const c of models) { const n = c.next; if (n > v) (m = c), (v = n); }
      if (m) await m.finer(v).catch((e) => console.warn(e));
      else if (!busy && later.length) {
        const [c, n] = later.shift();
        if (!c.asked.has(n)) await whole(address(file(c.id, n)), { priority: 'low' }).catch(() => {}); // if it is wanted it is asked for again
        continue;
      }
      await nap(m ? (busy ? 200 : 0) : 700);
    }
  };
  for (let k = 0; k < AT_ONCE; k++) void one(k);
}

const f = (v) => v.toFixed(3);
/** SIGNS: rows and width of the picture with all that is written on cars. */
export function coat(mats, sign, SIGNS) {
  return mats.lit('carmodel', new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.85 }), (s) => {
    s.uniforms.tSign = { value: sign };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 surfs; attribute vec3 hubs; attribute vec2 rows; attribute vec3 iPaint; attribute vec4 iState;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vLin;`)
      .replace('#include <beginnormal_vertex>', READ + TURNS.normal)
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
        if (vState.z > 50. && vSurf.x > .5) { // the finer cab has the same line along its side as in vehicles.js
          float up = max(fwidth(p.y), .0012) * 1.2, gilt = max(1. - smoothstep(.013, .013 + up, abs(p.y - .7)), 1. - smoothstep(.0035, .0035 + up, abs(p.y - .668))) * step(.6, abs(n.z)) * step(abs(p.x), 1.95);
          base = mix(base, vec3(${CITY.cab.line.map(f)}), gilt); fR = mix(fR, .2, gilt);
        }
        diffuseColor.rgb = base;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fR;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= fCoat;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fE;');
    s.grainLess = '1. - .9 * vSurf.x';
  }, { relief: [PEEL, 0.3, 0.05, 0.25], moves: true });
}
