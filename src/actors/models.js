// Real cars that one sees in Athens, as tools/cars.mjs has made them from the drawings in tools/cars. All of them wear the same material: what a part is made of travels with its corners.
import * as THREE from 'three';
import { CITY } from '#here';
import { PEEL } from '../world/grain.js';
import { U } from '../world/materials.js';
import { AMBER } from './coat.js';
import { KIND, MAKES_GLSL, PLAIN, SHIFT, file, painter } from './makes.js';
import { ABOVE, LAMPS, PLATE_GLSL, UNMOUNT } from './plates.js';
import { ROOF_GLSL } from './roofsign.js';
import { share } from './share.js';
import { FINER, RUBBER, TURNS, WHEEL, WHEEL_GLSL } from './sway.js';
import { file as address, load, whole } from '../files.js';

const BACK = [-0.25, 1.35], ray = new THREE.Raycaster(), both = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
/** Where a cat can sleep on a car of this shape: [how far to the front, how high], on the roof and on the bonnet. */
export const tops = (g) => BACK.map((x) => {
  ray.set(new THREE.Vector3(x, 3, 0.12), new THREE.Vector3(0, -1, 0));
  return [x, 3 - (ray.intersectObject(new THREE.Mesh(g, both))[0]?.distance ?? 1.6)];
});

const UNIT = 8192; // so many steps to a metre in the files
/** What comes before anything else in the shader: a share of the largest number there is, back to metres; the kind of a part is a number and no share. */
export const READ = `vec3 hub = hubs * ${32767 / UNIT}, surf = vec3(surfs.xy, floor(surfs.z * 255. + .5)); vec2 lines = rows * ${32767 / UNIT};`;
const GAP = 0.006, SIDE = 0.25; // metres: how wide the gaps between doors and lids are drawn, and how long an arrow is that says which way is across
/** Those gaps are strips that lie on the body, mostly thinner than a pixel, and would be seen as dashes. So each corner of them is told which way is across, for the shader to make them wider and fainter instead: where wheels have their hub. dark: whether a corner lies on black, where nobody sees the gap. */
function across(hubs, n, index, at, surf, color, dark) {
  const strip = Uint8Array.from({ length: n }, (_, i) => !surf[i * 3] && surf[i * 3 + 1] > 252 && !surf[i * 3 + 2] && color[i * 3] < 300 && !hubs[i * 4 + 2] && !dark(i)), far = (i, j) => Math.hypot(at[i * 3] - at[j * 3], at[i * 3 + 1] - at[j * 3 + 1], at[i * 3 + 2] - at[j * 3 + 2]);
  for (let k = 0; k < index.length; k += 3) {
    const t = [index[k], index[k + 1], index[k + 2]];
    if (!t.every((i) => strip[i])) continue;
    const [[l, i, j], [next]] = t.map((i, k) => [far(i, t[(k + 1) % 3]), i, t[(k + 1) % 3]]).sort((a, b) => a[0] - b[0]);
    if (l < GAP * 0.6 * UNIT || l > GAP * 1.4 * UNIT || next < l * 1.5) continue;
    for (const [a, b] of [[i, j], [j, i]]) for (let x = 0; x < 3; x++) hubs[a * 4 + x] = ((at[a * 3 + x] - at[b * 3 + x]) / l) * SIDE * UNIT;
  }
  return hubs;
}
/** Where the red lamps at the back are, for their glow (hazard.js): how far back, how high, and how far to the side, 0 for the one in the middle of a motorbike. The third one of a car is high up in its window and does not count. */
export function lampOf(n, places, kinds) {
  const middle = [0, 0, 0, 0], sides = [0, 0, 0, 0]; // the last: how many corners
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [0, 1, 2].map((k) => places[i * 3 + k] / UNIT), of = Math.abs(z) < 0.35 ? middle : sides;
    if (kinds[i * 3 + 2] === KIND.tail && x < 0) (of[0] = Math.min(of[0], x)), (of[1] += y), (of[2] += Math.abs(z)), of[3]++;
  }
  const [x, y, z, m] = sides[3] ? sides : middle;
  return m ? [x, y / m, sides[3] ? z / m : 0] : null;
}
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
  // nothing is written on glass: it is told how high the windows of this car go up and down, see SEATS_GLSL
  const rows = at(Int16Array, v.lines).slice(), kinds = at(Uint8Array, v.surf), places = at(Int16Array, v.position), ways = at(Int8Array, v.normal);
  let top = 0, low = 32767;
  const panes = (each) => { for (let i = 0; i < v.n; i++) if (kinds[i * 3 + 2] === KIND.glass) each(i); };
  panes((i) => { (top = Math.max(top, places[i * 3 + 1])), Math.abs(ways[i * 3 + 2]) > 90 && (low = Math.min(low, places[i * 3 + 1])); });
  panes((i) => { (rows[i * 2] = top), (rows[i * 2 + 1] = Math.min(low, top - 0.3 * UNIT)); });
  set('rows', rows, 2);
  set('hubs', across(four(at(Int16Array, v.hub)), v.n, g.index.array, places, kinds, at(Uint16Array, v.color), (i) => Math.abs(ways[i * 3 + 2]) > 76 && places[i * 3 + 1] > low), 4, 3); // black: the posts between the side windows
  set('normal', four(at(Int8Array, v.normal)), 4, 3);
  set('color', four(at(Uint16Array, v.color)), 4, 3);
  set('surfs', four(at(Uint8Array, v.surf)), 4, 3);
  // once the card has it nobody reads it again, but for how large it is
  g.computeBoundingBox(), g.computeBoundingSphere();
  for (const a of [g.index, ...Object.values(g.attributes)]) (a.data ?? a).onUpload(function () { this.array = null; });
  return { g, colours: v.colours, schemes: v.schemes, fit: v.fit, lamp: lampOf(v.n, places, kinds) };
}

/** A real car or motorbike as far as it has come. Every mesh of it wears the plainest shape until the one that it is meant to have is here. */
export class Model {
  /** colours: those of a car. A motorbike has schemes of several, and where one sits on it (bikes.js). */
  constructor(what, { g, colours, schemes, fit, lamp }) {
    Object.assign(this, what, { plain: g, schemes, fit, lamp, worn: [], asked: new Set([PLAIN]) });
    if (colours) Object.assign(this, { tops: tops(g).map(([x, y]) => [x, y + 0.025]) /* close to it the finer shapes are a little higher */, paintOf: painter(colours) });
  }
  /** The shape for a mesh that is to show this version. */
  wear(version) {
    const g = share(this.plain);
    this.worn.push({ g, version, has: PLAIN, mesh: null });
    return g;
  }
  /** Which mesh has put one of these shapes on: only what is seen gets better. */
  on(mesh, g) {
    const w = this.worn.find((w) => w.g === g);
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
    const { g, lamp } = await load(file(this.id, version), 'arrayBuffer', open, { priority: 'low' });
    if (lamp) this.lamp = lamp; // the plainest shape of most motorbikes has none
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

/** What is behind the windows: seats, whoever sits there, and through the windows on the other side the street. A colour without its light. p: a place on the glass, d: which way one looks from there.
    top, low: the edges of its windows. who: from 0 to 1, another number for each car, and less than 0 where nobody is in it. taken: a passenger sits in the back of a cab. cab: 1 for a cab, which is lighter inside than it would be: the garage sells dark glass for it, and one has to see a difference. */
const SEATS_GLSL = /* glsl */ `
  float round_(vec3 p, vec3 d, vec3 c, vec3 size){ // how much of the line of sight a rounded thing stands in
    vec3 o = (c - p) / size, e = d / size; float t = dot(o, e) / dot(e, e);
    return step(0., t) * (1. - smoothstep(.9, 1.06, length(o - e * t)));
  }
  float seat(vec3 p, vec3 d, float x, float top, float t){
    float s = (x - p.x) / d.x; if (s < 0. || s > t) return 0.;
    vec3 q = p + d * s; vec2 a = vec2(abs(q.z) - .35, q.y - top);
    return 1. - smoothstep(-.006, .012, min(rr(a - vec2(0., -.3), vec2(.105, .085), .05), rr(a - vec2(0., -.6), vec2(.25, .25), .12)));
  }
  vec3 seats(vec3 p, vec3 d, float top, float low, float who, float taken, float cab){
    d += vec3(equal(d, vec3(0.))) * 1e-4;
    vec3 end = (mix(vec3(-1.6, low, -.68), vec3(.95, top + .04, .68), step(0., d)) - p) / d;
    float t = min(end.x, min(end.y, end.z)); vec3 q = p + d * max(t, 0.);
    float out_ = smoothstep(low, low + .03, q.y) * (1. - smoothstep(top - .05, top - .02, q.y));
    if (end.z < end.x) out_ *= smoothstep(.04, .06, abs(q.x + .32)) * step(-1.35, q.x) * step(q.x, .6); // the posts between the doors
    out_ *= (1. - seat(p, d, -.24, top, t)) * (1. - seat(p, d, -1.2, top - .06, t));
    vec3 c = mix(mix(vec3(.007), vec3(.085, .082, .077), cab), mix(vec3(.08, .084, .087), vec3(.42, .435, .44), cab), out_);
    if (who < 0.) return c;
    vec3 cloth = mix(vec3(.02, .024, .035), vec3(.09, .07, .055), fract(who * 7.3)), skin = vec3(.05, .034, .027), hair = vec3(.014, .012, .011);
    cloth *= 1. + cab; skin *= 1. + cab;
    for (int k = 0; k < 3; k++) {
      // the driver, now and then somebody next to them, and a passenger
      if (k == 1 && who < .7 || k == 2 && taken < .5) continue;
      vec3 at = vec3(k == 2 ? -1.02 : -.06, top - .2, k == 0 ? -.36 : .36);
      c = mix(c, cloth, round_(p, d, at - vec3(.02, .36, 0.), vec3(.14, .25, .22)));
      // the head: hair behind and on top, the face in front, by where one looks at it
      const vec3 HEAD = vec3(.092, .118, .076);
      vec3 e = d / HEAD, n = e * dot((at - p) / HEAD, e) / dot(e, e) - (at - p) / HEAD; n -= e * sqrt(max(1. - dot(n, n), 0.) / dot(e, e));
      c = mix(c, mix(skin, hair, smoothstep(.05, .15, .6 * n.y - .75 * n.x)) * (.8 + .4 * n.y), round_(p, d, at, HEAD));
    }
    return c;
  }`;

const f = (v) => v.toFixed(3);
/** SIGNS: rows and width of the picture with all that is written on cars. more: what is still done to the shader for those who have been to the garage (finery.js). */
export function coat(mats, sign, SIGNS, more) {
  return mats.lit(more ? 'carfinery' : 'carmodel', new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 0.85 }), (s) => {
    s.uniforms.tSign = { value: sign }; s.uniforms.uTall = U.tall;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTall;
        attribute vec3 surfs; attribute vec3 hubs; attribute vec2 rows; attribute vec3 iPaint; attribute vec4 iState;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vLin;`)
      .replace('#include <beginnormal_vertex>', READ + TURNS.normal)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        ${TURNS.wheels}
        if (abs(surf.z - ${KIND.sign}.) < .5) {
          vec3 foot = vec3(-.1, lines.x - .065, 0.);
          if (iState.w > ${LAMPS}) transformed = (transformed - foot) * vec3(1.2, 1., 2.7) + foot;
          else if (iState.w > 31.5) transformed = (transformed - foot) * vec3(1.3, 2., 1.7) + foot;
          transformed = mix(vec3(-.1, .9, 0.), transformed, step(.5, mod(iState.w, 2.)));
        }
        ${TURNS.body}
        vSurf = surf; vState = ${TURNS.state}; ${UNMOUNT} vLoc = position; vNor = normal; vLin = vec3(lines, plateNo);
        ${TURNS.told}
        // glass has no paint and no number: it gets where the eye is, as seen from here, and which car it is. In the street wheels have always turned by .001 at least, see wheels() in sway.js: by less than that a car stands empty
        if (abs(surf.z - ${KIND.glass}.) < .5) { mat4 car = modelMatrix * instanceMatrix; vPaint = (cameraPosition - car[3].xyz) * mat3(car) - position; vLin.z = mod(iState.z, 6.2831853) > .0005 ? fract(plateNo * .618 + .1) : -1.; }`)
      // the gaps between doors and lids, see across(): at least a good pixel wide, as much fainter, and a little nearer than they are, because in places they lie under the body
      .replace('#include <project_vertex>', `#include <project_vertex>
        if (!rolls && dot(hub, hub) > .01) {
          float wide = clamp(2.6 * gl_Position.w / (projectionMatrix[1].y * uTall), ${GAP}, .03);
          mvPosition.xyz += mat3(modelViewMatrix) * mat3(instanceMatrix) * hub * (wide - ${GAP}) * ${(0.5 / SIDE).toFixed(1)};
          vSurf.xy = mix(vec2(1., .36), vSurf.xy, ${GAP} / wide);
          gl_Position = projectionMatrix * mvPosition; gl_Position.z += projectionMatrix[3].z * (.02 + .002 * gl_Position.w) / max(gl_Position.w, .5);
        }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight, uWet; uniform sampler2D tNoise, tSign;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vLin;
        float fR, fCoat, fMetal; vec3 fE;
        const vec2 SIGNS = vec2(11., ${f(SIGNS.rows)});
        float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
        float fill(float d){ return 1. - smoothstep(-.5, .5, d / max(fwidth(d), 1e-4)); }
        ${WHEEL_GLSL}
        ${SEATS_GLSL}
        ${PLATE_GLSL}
        ${ROOF_GLSL} ${MAKES_GLSL(SIGNS.rows, SIGNS.width)}`)
      .replace('#include <color_fragment>', `
        vec3 p = vLoc, n = normalize(vNor);
        float says = floor(vState.w + .5), licence = floor(says / 32.);
        if (mod(floor(says / 8.), 2.) > .5 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) > .5) discard; // a cab one can drive through is half there
        int kind = int(vSurf.z + .5);
        fR = vSurf.y; fCoat = vSurf.x; fMetal = 0.; fE = vec3(0.);
        vec3 base = mix(vColor.rgb, vPaint, vSurf.x);
        base = mix(base, vec3(.17, .15, .125), vSurf.x * (1. - uWet * .8) * smoothstep(.72, .2, p.y) * .4 * texture2D(tNoise, p.xz * .35 + p.y * .2).g);
        // silver and grey are nearly always metallic: the same grey, but it takes its light from what is around
        fMetal = vSurf.x * .5 * smoothstep(.2, .04, max(vPaint.r, max(vPaint.g, vPaint.b)) - min(vPaint.r, min(vPaint.g, vPaint.b))) * smoothstep(.015, .07, vPaint.g) * smoothstep(.72, .5, vPaint.g);
        if (kind == ${WHEEL}) wheelOf(vLin.xy, vPaint.xy, vPaint.z, abs(n.z) > .9, texture2D(tNoise, vLin.xy * .9 + vState.w * .37).g, base, fR, fMetal);
        else if (kind == ${KIND.glass}) {
          base = seats(p, -normalize(vPaint), vLin.x, vLin.y, vLin.z, mod(floor(says / 16.), 2.), mod(says, 2.)) * (1. - .7 * uNight); // the lamps shine on the glass, and not on what is behind it
          fR = .04; fCoat = .6;
          fE = base * mod(says, 2.) * uNight * 1.2; // the lit street behind a cab: without it all glass is black by night, dark or not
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
          int word = int(vColor.g * 256. + .5); // as the files count them
          vec4 on = kind == ${KIND.badge} ? badgeOf(tSign, int(vColor.g * 64. + .5), vColor.r, b, bx, by) : nameOf(tSign, word < ${SHIFT.from} ? word : word + ${SHIFT.by}, vec2(vColor.r, vColor.r * .19), b, bx, by);
          // chrome cannot be seen on a light car, unless it mirrors something dark
          vec3 under = kind == ${KIND.badge} && p.x > 0. ? vec3(.02) : vPaint, metal = on.rgb * (dot(under, vec3(.3, .6, .1)) > .3 ? .1 : .62);
          if (on.a < .4) discard;
          base = metal; fCoat = 0.;
        } else if (kind == ${KIND.sign}) {
          vec2 u = vec2((n.x > 0. ? -p.z : p.z) / .36 + .5, (p.y - vLin.x) / .125 + .5);
          float t = abs(n.x) > .5 && licence < ${ABOVE} ? roofSign(tSign, SIGNS.y, licence, u) : 1.;
          if (licence > .5) t = smoothstep(.3, .7, t);
          float taken = mod(floor(says / 16.), 2.);
          base = (licence > .5 ? mix(vec3(.9, .9, .86), vec3(.34, .34, .32), taken) : vec3(.95, .68, .04)) * t;
          fE = base * (licence > .5 ? (1. - taken) * (.3 + .3 * uNight) + .05 * uNight : .12 + 1.5 * uNight);
        }
        if (${FINER} && vSurf.x > .5) { // the finer cab has the same line along its side as in vehicles.js
          float up = max(fwidth(p.y), .0012) * 1.2, gilt = max(1. - smoothstep(.013, .013 + up, abs(p.y - .7)), 1. - smoothstep(.0035, .0035 + up, abs(p.y - .668))) * step(.6, abs(n.z)) * step(abs(p.x), 1.95);
          base = mix(base, vec3(${CITY.cab.line.map(f)}), gilt); fR = mix(fR, .2, gilt);
        }
        diffuseColor.rgb = base; fLampK = 1. - .6 * fMetal;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = fMetal;')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nmaterial.clearcoat *= fCoat; if (vSurf.z > ${KIND.glass - 0.5} && vSurf.z < ${KIND.glass + 0.5}) material.clearcoatRoughness = .05; ${RUBBER}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fE;');
    s.grainLess = '1. - .9 * vSurf.x';
    more?.(s);
  }, { relief: [PEEL, 0.3, 0.05, 0.25], moves: true });
}
