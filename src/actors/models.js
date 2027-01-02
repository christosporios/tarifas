// Real cars that one sees in Athens, as tools/cars.mjs has made them from the drawings in tools/cars. All of them wear the same material: what a part is made of travels with its corners.
import * as THREE from 'three';
import { CITY } from '#here';
import { LEAN } from '../level.js';
import { PEEL } from '../world/grain.js';
import { U } from '../world/materials.js';
import { AMBER } from './coat.js';
import { KIND, MAKES_GLSL, PLAIN, SHIFT, file, painter } from './makes.js';
import { NOTICE_GLSL, ON } from './notice.js';
import { ABOVE, LAMPS, PLATE_GLSL, REAR, UNMOUNT } from './plates.js';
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
/** One of these files, read. seats: how many metres behind the middle of the car the post beside the driver stands, where its windows do not tell (makes.js). */
const open = (seats) => (buf) => {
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
  const tones = at(Uint16Array, v.color).slice(), post = seats ?? postOf(g.index.array, places, (i) => kinds[i * 3 + 2] === KIND.glass && Math.abs(ways[i * 3 + 2]) > 70, low + (top - low) * 0.4);
  panes((i) => { tones[i * 3] = post * 65535; }); // glass has no colour of its own: it is told where the seats are
  set('color', four(tones), 4, 3);
  set('surfs', four(at(Uint8Array, v.surf)), 4, 3);
  // once the card has it nobody reads it again, but for how large it is
  g.computeBoundingBox(), g.computeBoundingSphere();
  for (const a of [g.index, ...Object.values(g.attributes)]) (a.data ?? a).onUpload(function () { this.array = null; });
  return { g, colours: v.colours, schemes: v.schemes, fit: v.fit, lamp: lampOf(v.n, places, kinds) };
};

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
    const { g, lamp } = await load(file(this.id, version), 'arrayBuffer', open(this.seats), { priority: 'low' });
    if (lamp) this.lamp = lamp; // the plainest shape of most motorbikes has none
    for (const w of this.worn) if (w.version <= version && version < w.has) share(g, w.g), (w.has = version);
  }
}
/** Each of these cars in its plainest version, a thirteenth of all that there is of them. Where one did not come there is nothing in its place. */
export const first = (all) => Promise.all(all.map((m) => load(file(m.id, PLAIN), 'arrayBuffer', open(m.seats)).then((v) => new Model(m, v), (e) => void console.warn(e))));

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

/** How far the post between the doors, in front of which the driver sits, stands behind the middle of the car, in metres, if its windows do not tell. */
export const POST = 0.19;
/** The same for one car: seen from the side, the gap between the two largest windows at half their height. index: three corners to a triangle; glass: which of them are side windows. */
export function postOf(index, places, glass, y) {
  const spans = [];
  for (let k = 0; k < index.length; k += 3) {
    const t = [index[k], index[k + 1], index[k + 2]], xs = [];
    if (!t.every(glass)) continue;
    for (let n = 0; n < 3; n++) {
      const a = t[n] * 3, b = t[(n + 1) % 3] * 3, u = (y - places[a + 1]) / (places[b + 1] - places[a + 1]);
      if (u >= 0 && u <= 1) xs.push((places[a] + (places[b] - places[a]) * u) / UNIT);
    }
    if (xs.length > 1) spans.push([Math.min(...xs), Math.max(...xs)]);
  }
  const panes = [];
  for (const [a, b] of spans.sort((p, q) => p[0] - q[0])) panes.length && a < panes.at(-1)[1] + 0.02 ? (panes.at(-1)[1] = Math.max(panes.at(-1)[1], b)) : panes.push([a, b]);
  const [p, q] = panes.sort((p, q) => q[1] - q[0] - p[1] + p[0]).slice(0, 2).sort((p, q) => p[0] - q[0]);
  const at = q ? -(p[1] + q[0]) / 2 : POST;
  return at > 0 && at < 0.8 ? at : POST;
}

/** What is behind the windows: seats, whoever sits there, the dashboard with its wheel, and through the windows on the other side the street. A colour without its light. None of it is there as a shape: the line of sight is followed
    from the glass to the first thing it meets, so whatever is in front hides what is behind it, and nothing is drawn for a car that shows no glass. All of it is made of rods with round ends, flattened or widened across the car.
    p: a place on the glass, to: from the eye to there, wide: how much its direction changes from pixel to pixel. top, low: the edges of its windows. post: where the one between the doors stands, which the seats go by (postOf).
    who: from 0 to 1, another number for each car, and less than 0 where nobody is in it. van: there is no back, but a wall behind the seats. */
export const SEATS_GLSL = /* glsl */ `
  vec3 inC, inN; float inT, inA; // what one sees so far, which way its surface looks, how far behind the glass it is, and how wide a pixel is there
  float meets(vec3 p, vec3 d, vec3 a, vec3 b, float r, float w){ // how much of a pixel is this rod, as far as nothing is in front of it. r: its radius, w: so many times as wide across the car
    vec3 k = vec3(1., 1., 1. / w), o = (p - a) * k, e = d * k, l = (b - a) * k;
    float ee = dot(e, e), el = dot(e, l), ll = dot(l, l), oe = dot(o, e), u = clamp((dot(o, l) * ee - oe * el) / max(ll * ee - el * el, 1e-6), 0., 1.), t = (u * el - oe) / ee;
    vec3 q = o + e * t - l * u; float m = dot(q, q), fuzz = r + inA * sqrt(ee);
    if (t < 0. || m > fuzz * fuzz) return 0.; // most of them one looks past
    float h = sqrt(max(r * r - m, 0.) / ee), s = max(t - h, 0.);
    if (s > inT) return 0.;
    inN = (q - e * h) / r;
    float much = clamp((r - sqrt(m)) / (inA * sqrt(ee)) + .5, 0., 1.);
    if (much > .5) inT = s;
    return much;
  }
  void rod(vec3 p, vec3 d, vec3 a, vec3 b, float r, float w, vec3 c){
    float much = meets(p, d, a, b, r, w);
    if (much > 0.) inC = mix(inC, c * (.66 + .34 * inN.y + .12 * abs(inN.z)), much);
  }
  vec3 seats(vec3 p, vec3 to, float wide, float top, float low, float post, float who, bool van){
    float far = length(to); vec3 d = to / far;
    inA = max(wide * .7 * (far + .6), 1e-4);
    d += vec3(equal(d, vec3(0.))) * 1e-4;
    // the room: roof, doors, floor, and the windows in it
    vec3 end = (mix(vec3(post - (van ? .3 : 1.4), low - .62, -.68), vec3(post + 1.14, top + .03, .68), step(0., d)) - p) / d;
    inT = max(min(end.x, min(end.y, end.z)), 0.); vec3 q = p + d * inT;
    float soft = max(inA, .012), glass = smoothstep(low - soft, low + soft, q.y) * (1. - smoothstep(top - .04 - soft, top - .04 + soft, q.y));
    if (end.z < end.x) glass *= smoothstep(.045, .045 + 2. * soft, abs(q.x - post)) * smoothstep(post - 1.02, post - 1. + soft, q.x) * (1. - smoothstep(post + .76, post + .78 + soft, q.x));
    vec3 lining = q.y > low ? vec3(.055, .053, .049) : vec3(.016, .016, .017) * (1. + .8 * smoothstep(low - .16, low - .1, q.y));
    inC = mix(lining, mix(vec3(.1, .1, .1), vec3(.27, .3, .33), smoothstep(-.06, .12, d.y)), glass);
    float s = (low - .05 - p.y) / d.y; // the top of the dashboard, and the shelf at the back
    if (s > 0. && s < inT) { float x = p.x + d.x * s - post; if (x > .78 || x < -1.16) inC = vec3(.022), inT = s; }
    bool near = far < ${LEAN ? '8.' : '14.'};
    vec3 cover = mix(vec3(.05, .052, .057), vec3(.12, .105, .088), step(.72, fract(who * 5.1)));
    if (!van) rod(p, d, vec3(post - 1.13, top - .5, 0.), vec3(post - .98, low - .5, 0.), .07, 9., cover);
    { // both front seats at once: each is left or right of the middle, by where one looks through them
      float x = (post + .03 - p.x) / d.x, z = p.z + d.z * clamp(x, 0., inT) < 0. ? -.36 : .36;
      rod(p, d, vec3(post - .02, top - .47, z), vec3(post + .12, low - .5, z), .058, 4., cover);
      rod(p, d, vec3(post - .025, top - .23, z), vec3(post - .015, top - .285, z), .04, 3., cover);
    }
    if (who < 0. || far > ${LEAN ? '40.' : '80.'}) return inC;
    float steer = max(low - .1, top - .66); // how high the middle of the wheel is
    if (near) { // the wheel: a ring that leans towards its driver
      const vec3 N = vec3(-.9, .436, 0.); vec3 c = vec3(post + .57, steer, -.36);
      float t = dot(c - p, N) / dot(d, N);
      if (t > 0. && t < inT) {
        vec3 v = p + d * t - c; float r = length(v), on = max(clamp((.016 - abs(r - .175)) / inA + .5, 0., 1.), step(r, .175) * clamp((.022 - abs(v.y + .02)) / inA + .5, 0., 1.));
        inC = mix(inC, vec3(.014), on); if (on > .5) inT = t;
      }
    }
    for (int k = 0; k < 2; k++) {
      // the driver, and now and then somebody next to them
      if (k == 1 && who < .7) continue;
      vec3 at = vec3(post + .15, top - .215, k == 0 ? -.36 : .36), mid = at - vec3(0., .25, 0.) - p;
      if (dot(mid, mid) - pow(dot(mid, d), 2.) > .3) continue; // nowhere near them
      float one = fract(who * 7.3 + float(k) * .37), two = fract(who * 23.7 + float(k) * .61);
      vec3 cloth = mix(vec3(.3), .5 + .5 * cos(6.283 * (one + vec3(0., .33, .67))), .45) * mix(.07, .32, two * two), skin = mix(vec3(.27, .165, .11), vec3(.17, .098, .062), one * one), hair = two > .8 ? vec3(.2, .195, .19) : mix(vec3(.018, .014, .012), vec3(.07, .04, .022), two);
      rod(p, d, at + vec3(-.03, -.34, 0.), at + vec3(-.01, -.62, 0.), .115, 1.55, cloth);
      rod(p, d, at + vec3(-.02, -.25, -.125), at + vec3(-.02, -.25, .125), .068, 1., cloth);
      rod(p, d, at + vec3(0., -.08, 0.), at + vec3(-.015, -.2, 0.), .047, 1., skin * .8);
      if (near && k == 0) for (int h = 0; h < 2; h++) { // the hands are on the wheel
        float z = h == 0 ? -1. : 1.;
        rod(p, d, at + vec3(.02, -.32, z * .2), at + vec3(.41, steer - at.y + .045, z * .165), .042, 1., cloth);
      }
      // the head: hair behind and on top, more or less of it, and a face in front
      float much = meets(p, d, at + vec3(.004, -.035, 0.), at + vec3(-.006, .03, 0.), .088, .86);
      if (much > 0.) {
        vec3 n = inN; float y = p.y + d.y * inT - at.y, bare = pow(fract(one * 5.7), 4.);
        vec3 c = mix(skin, hair, smoothstep(-.06, .06, max((y - .05 - .05 * bare) * 9., -.1 - 1.6 * n.x - bare * max(y, 0.) * 9.)));
        float z = abs(n.z), front = step(.3, n.x);
        if (far < 12.) {
          c = mix(c, hair * .7, front * (1. - smoothstep(.0, .05, abs(z - .36) - .13)) * (1. - smoothstep(.003, .007, abs(y - .032)))); // brows
          c = mix(c, vec3(.012), front * (1. - smoothstep(.007, .012, length(vec2((z - .36) * .06, y - .01))))); // eyes
          c = mix(c, two > .55 && two < .8 ? hair : skin * vec3(.75, .45, .45), front * (1. - smoothstep(.22, .3, z)) * (1. - smoothstep(.004, .009, abs(y + (two > .55 && two < .8 ? .047 : .06))))); // a mouth, or a moustache
        }
        inC = mix(inC, c * (.72 + .28 * n.y), much);
      }
      if (two < .35) rod(p, d, at + vec3(-.045, .01, 0.), at + vec3(-.06, -.17, 0.), .066, 1.25, hair); // worn long
      if (far < 12.) rod(p, d, at + vec3(.088, .004, 0.), at + vec3(.1, -.022, 0.), .013, 1., skin);
    }
    return inC;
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
        // glass has no paint and no number: it gets where the eye is, as seen from here, and which car it is: -1 is an empty one, and -2 a taxi, into which one does not see
        if (abs(surf.z - ${KIND.glass}.) < .5) { mat4 car = modelMatrix * instanceMatrix; vPaint = (cameraPosition - car[3].xyz) * mat3(car) - position; vLin.z = mod(iState.w, 2.) > .5 && iState.w < ${LAMPS} ? -2. : iState.z > 0. ? fract(plateNo * .618 + .1) : -1.; }`)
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
        ${ROOF_GLSL} ${MAKES_GLSL(SIGNS.rows, SIGNS.width)} ${ON ? NOTICE_GLSL(SIGNS.width, SIGNS.rows * 72) : ''}`)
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
          base = vec3(.008);
          if (vLin.z > -1.5) base = seats(p, -vPaint, length(fwidth(normalize(vPaint))), vLin.x, vLin.y, -vColor.r, vLin.z, false) * (1. - .7 * uNight); // the lamps shine on the glass, and not on what is behind it
          fR = .04; fCoat = .15; fMetal = 0.;
          ${ON ? `if (mod(says, 2.) > .5 && licence < ${ABOVE}) noticeOn(tSign, p, n, vLin.y, base, fR, fCoat);` : ''}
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
          base = plateOf(tSign, SIGNS.y, vLin.z${REAR}, q, qx, qy); fCoat = 0.;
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
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nmaterial.clearcoat *= fCoat; if (vSurf.z > ${KIND.glass - 0.5} && vSurf.z < ${KIND.glass + 0.5}) material.clearcoatRoughness = .05, material.specularColor *= .6, material.specularColorBlended *= .6${ON ? ' * min(1., fCoat / .15)' : ''}, material.specularF90 = .7; /* a pane mirrors less of the street than it would, or that hides who sits behind it */ ${RUBBER}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fE;');
    s.grainLess = `abs(vSurf.z - ${KIND.glass}.) < .5 ? 0. : 1. - .9 * vSurf.x`; // a pane is flat: bumps in it hid whoever sits behind
    more?.(s);
  }, { relief: [PEEL, 0.3, 0.05, 0.25], moves: true });
}
