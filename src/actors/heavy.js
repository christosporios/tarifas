// The big ones: city buses and trolleys, coaches, lorries and the refuse lorry. Made like the cars of vehicles.js: smooth skins, with the
// windows, doors, lamps and lettering drawn per pixel. One material for all of them, so that there is only one more program to build.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LOOK } from '#look';
import { FROM, LINES } from '../game/lines.js';
import { PEEL } from '../world/grain.js';
import { spent } from '../world/photo.js';
import { curve, puff, rbox, skin, sm, soften } from '../cab/kit.js';
import { AMBER, dress, rail } from './coat.js';
import { PLATE_GLSL, REAR, UNMOUNT, letters } from './plates.js';
import { BLURRED, TURNS } from './sway.js';
import { PLATES } from '../level.js';

// The lowest row of the texts is that of the number plates. A machine that goes without them (level.js) has none, and grey ones
const MORE = PLATES ? 1 : 0, NO = MORE ? { type: 'vec3', take: `${UNMOUNT} vHub.z = plateNo;` } : { type: 'vec2', take: 'vPaint = iPaint;' };
const numbers = (y, grey) => (MORE ? `if (plate > .01) base = mix(base, plateOf(tText, uRows + 1., vHub.z${REAR}, face - vec2(0., ${y}), fx, fy), plate);` : `base = mix(base, ${grey}, plate);`);
const DARK = [0.012, 0.013, 0.015], GREY = [0.1, 0.104, 0.11];
// what a surface is: 0 plain, 1 the poles of a trolley, 2 what a trolley has on its roof, 3 a wheel with holes in it, 4 a lamp on the roof,
// 10 the body of a bus, 20 the cab of a lorry, 21 its box, 22 the board with the tail lamps, 30 what the refuse lorry carries
const POLE = 1, GEAR = 2, RIM = 3, BEACON = 4, BUS = 10, CAB = 20, BOX = 21, TAIL = 22, HOPPER = 30;
export const POLES = { x: -1.3, y: 3.3, long: 6 }; // where they start, and how far back they reach

/** A body lofted from front to back. half, top: rails. arches: the middles of the wheels, cut out of it. level: 2 close by, 1 down the street, 0 a few pixels wide. */
function loft({ half, top, low, from, to, arches, R, WY, tuck = 0.93, corner = 0.2 }, level, o) {
  const xs = new Set([from, to]), step = [6, 1.4, 0.5][level], parts = [];
  for (let x = from - step; x > to; x -= step) xs.add(+x.toFixed(3));
  for (const e of [[0.3], [0.06, 0.3], [0.02, 0.07, 0.15, 0.3, 0.5]][level]) xs.add(+(from - e).toFixed(3)), xs.add(+(to + e).toFixed(3));
  const q = [1, 3, 8][level];
  for (const w of arches) for (let k = -q; k <= q; k++) xs.add(+(w + Math.sin((k / q) * (Math.PI / 2)) * R).toFixed(3));
  const rows = [...xs].filter((x) => x <= from && x >= to).sort((a, b) => b - a).map((x) => {
    let b = low;
    for (const c of arches) if (Math.abs(x - c) < R) b = Math.max(b, WY + Math.sqrt(R * R - (x - c) ** 2));
    const w = half(x), t = top(x), y = (v) => Math.max(v, b), r = corner, P = [[w * 0.98, b], [w, y(low + 0.05)], [w, y(1.05)], [w * 0.994, 1.3], [w * tuck, t - r]];
    const n = [1, 2, 5][level];
    for (let k = 1; k <= n; k++) { const a = (k / n) * (Math.PI / 2) * 0.93; P.push([w * tuck - r * (1 - Math.cos(a)), t - r + r * Math.sin(a)]); }
    P.push([w * 0.45, t + 0.01], [0, t + 0.015]);
    return [...P.map(([z, v]) => [x, v, z]), ...P.slice(0, -1).reverse().map(([z, v]) => [x, v, -z])];
  });
  parts.push(dress(skin(rows), o));
  for (const [row, s] of [[rows[0], 1], [rows.at(-1), -1]]) {
    const last = row.at(-1), loop = [...row, ...[1, 2, 3, 4].map((i) => last.map((v, k) => v + ((row[0][k] - v) * i) / 4))], cy = (low + last[1] + top(row[0][0])) / 2.4;
    const ring = (k, out) => loop.map(([x, y, z]) => [x + s * out, cy + (y - cy) * k, z * k]);
    parts.push(dress(skin(level ? [loop, ring(0.96, 0.03), ring(0.85, 0.05), ring(0.0005, 0.07)] : [loop, ring(0.0005, 0.05)]), o));
  }
  return parts;
}

/** A wheel standing at x, its outer side at z. */
function wheel(x, z, R, wide, level) {
  const seg = [8, 12, 24][level], s = Math.sign(z), hub = { wheel: [x, R, z - s * wide * 0.5] }, out = [];
  const at = (p, o) => out.push(dress(soften(new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(r, h)), seg)).rotateX((s * Math.PI) / 2).translate(x, R, z - s * wide * 0.5), { ...o, ...hub }));
  const h = wide / 2, r = R * 0.58;
  at(level ? [[r, h * 0.7], [r + 0.02, h], [R - 0.05, h], [R - 0.01, h * 0.8], [R, h * 0.4], [R, -h]] : [[r, h * 0.8], [R, h * 0.8], [R, -h]], { color: [0.018, 0.018, 0.019], rough: 0.9 });
  at(level > 1 ? [[0.0001, h * 0.95], [R * 0.16, h * 0.95], [R * 0.2, h * 0.5], [R * 0.44, h * 0.35], [R * 0.54, h * 0.6], [r, h * 0.92]] : [[0.0001, h * 0.6], [r, h * 0.85]], { color: [0.3, 0.305, 0.31], rough: 0.45, kind: RIM });
  return out;
}
const box = (w, h, d, x, y, z, o, r = 0) => dress((r ? rbox(w, h, d, r, 1) : new THREE.BoxGeometry(w, h, d)).translate(x, y, z), o);

/** Where the city's buses have a second floor (LOOK.heavy.double), and are red: how much higher they are, and how much of that a coach, which has the same shape, is to be without. */
const DOUBLE = !!LOOK.heavy.double, UP = DOUBLE ? 1.38 : 0, LESS = ((3.02 - 1.05) / (3.02 + UP - 1.05)).toFixed(4), FLOOR = 1.53;
/** Twelve metres of bus: as a trolley it has poles, as a coach it is taller. */
function bus(level) {
  const half = rail([[6, 1.1], [5.97, 1.17], [5.88, 1.23], [5.7, 1.265], [5.4, 1.275], [0, 1.275], [-5.6, 1.275], [-5.85, 1.255], [-5.96, 1.21], [-6, 1.15]]);
  const top = rail([[6, 2.86], [5.96, 2.93], [5.85, 2.98], [5.6, 3.01], [5, 3.02], [0, 3.02], [-5.5, 3.02], [-5.85, 2.98], [-6, 2.88]].map(([x, y]) => [x, y + UP]));
  const parts = loft({ half, top, low: 0.3, from: 6, to: -6, arches: [3.25, -2.65], R: 0.57, WY: 0.48 }, level, { paint: 1, rough: 0.34, kind: BUS });
  parts.push(box(11.2, 0.4, 2.2, 0, 0.62, 0, { color: [0.004, 0.004, 0.004], rough: 1 }));
  for (const x of [3.25, -2.65]) for (const s of [1, -1]) parts.push(...wheel(x, s * 1.225, 0.48, x < 0 ? 0.5 : 0.28, level));
  // what stands on the roof, and the poles, which only a trolley has
  parts.push(box(2.3, 0.26, 1.7, 2.6, 3.13, 0, { color: [0.62, 0.63, 0.64], rough: 0.6 }, level > 1 ? 0.08 : 0));
  parts.push(box(3.4, 0.3, 1.5, -1.2, 3.15, 0, { color: [0.6, 0.42, 0.02], rough: 0.55, kind: GEAR }, level > 1 ? 0.08 : 0));
  for (const s of [1, -1]) {
    const { x, y, long } = POLES, rise = 2.18, l = Math.hypot(long, rise), pole = new THREE.CylinderGeometry(0.022, 0.035, l, level > 1 ? 6 : 3, 1, true).rotateZ(Math.PI / 2 - Math.atan2(rise, long));
    parts.push(dress(pole.translate(x - long / 2, y + rise / 2, s * 0.25), { color: [0.03, 0.03, 0.032], rough: 0.5, kind: POLE }));
    if (level) parts.push(box(0.5, 0.16, 0.12, x, y + 0.02, s * 0.25, { color: DARK, rough: 0.7, kind: POLE }));
    // mirrors on bent arms
    if (level) parts.push(box(0.1, 0.42, 0.2, 6.16, 2.2, s * 1.38, { color: DARK, rough: 0.5 }, level > 1 ? 0.04 : 0));
    if (level > 1) parts.push(box(0.3, 0.05, 0.05, 6.02, 2.46, s * 1.3, { color: DARK, rough: 0.5 }));
  }
  return mergeGeometries(parts);
}

/** The cab of a lorry, its front at x. */
function cab(x, level, k = 1) {
  const half = rail([[x, 0.92 * k], [x - 0.05, 1.0 * k], [x - 0.16, 1.06 * k], [x - 0.4, 1.09 * k], [x - 1.7, 1.09 * k]]), top = rail([[x, 1.5], [x - 0.08, 1.75], [x - 0.24, 2.1], [x - 0.42, 2.32], [x - 0.75, 2.4], [x - 1.7, 2.38]]);
  const parts = loft({ half, top, low: 0.42, from: x, to: x - 1.7, arches: [x - 0.95], R: 0.5, WY: 0.4, tuck: 0.9, corner: 0.16 }, level, { paint: 1, rough: 0.38, kind: CAB });
  if (level) for (const s of [1, -1]) parts.push(box(0.09, 0.36, 0.18, x - 0.18, 1.72, s * (1.25 * k), { color: DARK, rough: 0.5 }, level > 1 ? 0.03 : 0));
  return parts;
}
function lorry(level) {
  const parts = cab(3.6, level);
  parts.push(box(5.25, 2.22, 2.24, -0.96, 2.08, 0, { paint: 0, color: [0.86, 0.86, 0.84], rough: 0.5, kind: BOX }));
  parts.push(box(6.7, 0.26, 0.9, -0.1, 0.72, 0, { color: DARK, rough: 0.9 }), box(0.1, 0.24, 2.1, -3.52, 0.72, 0, { color: GREY, rough: 0.7, kind: TAIL }));
  if (level) for (const s of [1, -1]) parts.push(box(2.1, 0.36, 0.05, 0.35, 0.66, s * 1.02, { color: [0.2, 0.2, 0.2], rough: 0.8 }));
  for (const s of [1, -1]) parts.push(...wheel(2.65, s * 1.04, 0.4, 0.26, level), ...wheel(-1.75, s * 1.08, 0.4, 0.46, level));
  return mergeGeometries(parts);
}
function refuse(level) {
  const parts = cab(4.1, level, 1.06);
  // a ribbed hold that leans back, and the hopper where the bins go
  const half = () => 1.2, top = rail([[2.25, 3.05], [2.1, 3.14], [0, 3.16], [-2, 3.14], [-2.6, 3.05], [-3.3, 2.7], [-3.95, 2.1]]);
  parts.push(...loft({ half, top, low: 1.02, from: 2.25, to: -3.95, arches: [], R: 0, WY: 0, tuck: 1, corner: 0.12 }, Math.min(level, 1), { paint: 0, color: [0.86, 0.86, 0.84], rough: 0.5, kind: HOPPER }));
  parts.push(box(7.6, 0.28, 0.95, 0, 0.82, 0, { color: DARK, rough: 0.9 }), box(0.12, 0.26, 2.2, -4.02, 0.82, 0, { color: GREY, rough: 0.7, kind: TAIL }));
  parts.push(box(0.36, 0.05, 2.1, -4.24, 0.47, 0, { color: GREY, rough: 0.8 })); // the step for the crew
  if (level) parts.push(dress(puff(0.09, 0.07, 0.09, 0.8, 0.8, 10, 6).translate(3.4, 2.47, 0.55), { color: [0.9, 0.35, 0.02], rough: 0.3, kind: BEACON }));
  for (const s of [1, -1]) parts.push(...wheel(3.15, s * 1.1, 0.48, 0.3, level), ...wheel(-1.25, s * 1.14, 0.48, 0.5, level));
  return mergeGeometries(parts);
}
export const SHAPES = { bus, lorry, refuse };

// What is written on them: lines of the city, and firms that do not exist. Buses, trolleys, coaches, lorries, and last of all the refuse lorries.
const { buses: BUSES, trolleys: TROLLEYS, coaches: COACHES, boards: BOARDS } = LOOK.heavy;
const ROWS = 16;
const FIRST = [0, BUSES.length, BUSES.length + TROLLEYS.length, BUSES.length + TROLLEYS.length + COACHES.length], LAST = FIRST[3] + BOARDS.length - 1;
const text = { map: { value: null }, rows: { value: 0 } }; // the picture of all the texts, and how many there are below each other
// A city with more lines than that has all of them in a picture of its own shape: so many columns, and cells so many pixels wide and high. Only the brightness is kept of it, or it would take too much memory
const ALL = LINES.length > 2 * ROWS, [COLS, W, H] = !ALL ? [2, 512, 64] : PLATES ? [5, 409, 38] : [5, 204, 24];
/** Which of the texts one shows. style: 0 bus, 1 trolley, 2 coach, 3 lorry, 4 refuse lorry. */
export function says(style, look) {
  if (style < 2 && look >= FROM && (ALL || text.rows.value > ROWS)) return (ALL ? LAST + 1 : 2 * ROWS) + (look - FROM);
  return style > 3 ? LAST : FIRST[style] + (look % [BUSES, TROLLEYS, COACHES, BOARDS.slice(1)][style].length);
}
/** Paints all the texts, in two columns. south: with the lines of the southern suburbs, which are twice as many. */
export function letter(south) {
  if (ALL && text.map.value) return; // it has had all of them from the start
  text.map.value?.dispose();
  const all = [...BUSES, ...TROLLEYS, ...COACHES, ...BOARDS], lines = ALL ? LAST + 1 : 2 * ROWS, rows = (text.rows.value = ALL ? Math.ceil((lines + LINES.length) / COLS) : south ? 2 * ROWS : ROWS);
  if (south || ALL) LINES.forEach((l, i) => (all[lines + i] = l.replace('*', '')));

  const c = document.createElement('canvas'), x = c.getContext('2d'), k = W / 512;
  (c.width = ALL ? W * COLS : 1024), (c.height = (rows + MORE) * H);
  x.fillStyle = '#000', x.fillRect(0, 0, c.width, c.height), (x.fillStyle = '#fff'), (x.textBaseline = 'middle');
  all.forEach((t, i) => {
    const [, no, to] = i < FIRST[2] || i >= lines ? t.match(/^(\S+) (.*)$/) : [0, '', t], X = Math.floor(i / rows) * W, Y = (i % rows) * H + (34 * H) / 64;
    if (no) (x.font = `800 ${54 * (H / 64)}px "Arial Narrow", Arial`), (x.textAlign = 'left'), x.fillText(no, X + 12 * k, Y, 100 * k);
    (x.font = `${no ? 700 : 800} ${44 * (H / 64)}px "Arial Narrow", Arial`), (x.textAlign = 'center'), x.fillText(to, X + (no ? 312 : 256) * k, Y, (no ? 380 : 480) * k);
  });
  if (MORE) letters(x, rows * H, H);
  text.map.value = ALL ? bright(c, x) : spent(new THREE.CanvasTexture(c));
  text.map.value.anisotropy = 8;
}
/** How bright a picture is, one byte for each of its pixels. */
function bright(c, x) {
  const { width, height } = c, { data } = x.getImageData(0, 0, width, height), out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let i = 0, to = (height - 1 - y) * width; i < width; i++) out[to + i] = data[(y * width + i) * 4];
  const t = new THREE.DataTexture(out, width, height, THREE.RedFormat);
  return Object.assign(t, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, unpackAlignment: 1, needsUpdate: true });
}
const linear = (hex) => { const c = new THREE.Color(hex); return `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(4))})`; };

export function heavyMaterial(mats) {
  letter(false);
  return mats.lit('heavy', new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8 }), (s) => {
    Object.assign(s.uniforms, { tText: text.map, uRows: text.rows });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 surf; attribute vec3 hub; attribute vec3 iPaint; attribute vec4 iState; attribute vec3 iMore;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vMore; varying ${NO.type} vHub;`)
      .replace('#include <beginnormal_vertex>', TURNS.normal)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        ${TURNS.wheels}
        vHub.xy = rolls ? position.xy - hub.xy : vec2(0.);
        if (surf.z > .5 && surf.z < 2.5) {
          if (abs(iMore.x - 1.) > .5) transformed = vec3(0., .7, 0.); // no trolley: folded away inside
          else if (surf.z < 1.5) {
            // the poles turn towards the wires
            vec2 a = transformed.xz - vec2(${POLES.x.toFixed(2)}, 0.); float c = cos(iMore.z), d = sin(iMore.z);
            transformed.xz = vec2(a.x * c + a.y * d, a.y * c - a.x * d) + vec2(${POLES.x.toFixed(2)}, 0.);
          }
        } else if (iMore.x > 1.5 && iMore.x < 2.5 && transformed.y > 1.05) transformed.y = 1.05 + (transformed.y - 1.05) * ${DOUBLE ? `1.24 * ${LESS}` : '1.24'}; // a coach is taller
        ${TURNS.body}
        vSurf = surf; vState = ${TURNS.state}; ${NO.take} vLoc = position; vNor = normal; vMore = iMore;${DOUBLE ? `
        if (surf.z > 9.5 && surf.z < 10.5 && iMore.x > .5 && vLoc.y > 1.05) vLoc.y = 1.05 + (vLoc.y - 1.05) * ${LESS};` : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight, uWet, uTime, uRows; uniform sampler2D tNoise, tText;
        varying vec3 vSurf; varying vec4 vState; varying vec3 vPaint; varying vec3 vLoc; varying vec3 vNor; varying vec3 vMore; varying ${NO.type} vHub;
        float fR, fCoat; vec3 fE;
        float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
        // what is thinner than a pixel gets fainter and not wider: otherwise the gaps of the doors are black stripes down the street
        float ink(float d, float w){ float soft = max(fwidth(d), .0012) * 1.2; return (1. - smoothstep(w, w + soft, abs(d))) * (2. * w + .00144) / (2. * w + soft); }
        float fill(float d){ return 1. - smoothstep(-.5, .5, d / max(fwidth(d), 1e-4)); }
        /** One of the texts. u: from 0 to 1 across its row. */
        float words(float no, vec2 u, vec2 dx, vec2 dy){
          if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.;
          vec2 k = vec2(${ALL ? (1 / COLS).toFixed(4) : '.5'}, 1. / (uRows + ${MORE}.));
          return textureGrad(tText, (vec2(floor(no / uRows), uRows - ${1 - MORE}. - mod(no, uRows)) + u) * k, dx * k, dy * k).r;
        }
        ${MORE ? PLATE_GLSL : ''}`)
      .replace('#include <color_fragment>', `
        vec3 p = vLoc, n = normalize(vNor); float az = abs(p.z);
        fR = vSurf.y; fCoat = vSurf.x; fE = vec3(0.);
        vec3 base = mix(vColor.rgb, vPaint, vSurf.x);
        int kind = int(vSurf.z + .5); float style = floor(vMore.x + .5), says = floor(vState.w + .5);
        float left = step(1.5, mod(says, 4.)), right = step(3.5, mod(says, 8.)), blink = p.z < 0. ? left : right;
        float dirt = texture2D(tNoise, p.xz * .22 + p.y * .15).g;
        float glass = 0., side = step(.6, abs(n.z)), front = step(.45, abs(n.x)), rear = front, lit = vState.x;
        if (p.x > 0.) rear = 0.; else front = 0.; // the skins do not all look outwards
        // text on the front, or on the back, seen from there
        vec2 face = vec2(p.x > 0. ? -p.z : p.z, p.y), fx = dFdx(face), fy = dFdy(face), flank = vec2(p.z > 0. ? p.x : -p.x, p.y), sx = dFdx(flank), sy = dFdy(flank);
        if (kind == 3) {
          // steel wheels: a ring of holes, and the nuts
          float r = length(vHub.xy), a = atan(vHub.y, vHub.x);
          base *= .8 + .4 * dirt;
          float hole = length(vec2((fract(a / .6283) - .5) * .6283 * r, r - .2)), fast = ${BLURRED};
          base = mix(base, vec3(.01), mix(fill(hole - .032), .4 * fill(abs(r - .2) - .032), fast)); base *= 1. - .6 * ink(r - .115, .004);
        }
        if (kind == 10) {
          float coach = step(1.5, style), trolley = step(.5, style) * (1. - coach), city = 1. - coach - trolley; ${DOUBLE ? 'float dd = city' : 'const float dd = 0.'}; // a constant is worked out before anything is drawn
          const vec3 WHITE = ${linear(0xe9ebe8)}, BLUE = ${linear(0x1c57a5)}, SKY = ${linear(0x7fb2dd)}, YELLOW = ${linear(0xf0bd08)}, VIOLET = ${linear(0x3f3d95)}, LILAC = ${linear(0xa8a7d6)};
          // the blue and white of the buses: a skirt, and a sweep up to the roof at the back
          float up = p.x + 3.4 + (p.y - .8) * 1.15;
          vec3 coat = mix(WHITE, BLUE, max(fill(p.y - .82 - .1 * smoothstep(5., 6., p.x)), fill(up)));
          coat = mix(coat, SKY, max(fill(abs(up - .22) - .11), 0.) * step(.82, p.y));
          // the yellow and violet of the trolleys: slanted patches along the flanks
          float u = fract((p.x + p.y * 1.05 + .9) / 5.2);
          vec3 patch_ = u < .42 ? YELLOW : u < .6 ? LILAC : VIOLET;
          patch_ = mix(patch_, YELLOW, max(step(2.42, p.y) * step(-3.6, p.x), rear * step(1.2, p.y)));
          patch_ = mix(patch_, VIOLET, step(p.x, -4.6 + (p.y - 1.) * .6) * step(p.y, 2.42));
          if (p.x > 5.55) patch_ = abs(face.x - .1) < .95 - (1.1 - p.y) * .9 && p.y < 1.12 ? VIOLET : YELLOW;
          coat = mix(coat, patch_, trolley);
          float wave = p.y - 1.02 - .22 * sin(p.x * .55 + 1.);
          coat = mix(coat, mix(vPaint, mix(vPaint, vec3(1.), .5) * .6, fill(wave)), coach);
          coat = mix(coat, ${linear(0xb3101a)}, dd);${DOUBLE ? `
          // a pale roof, a dark skirt, and between the two floors what somebody paid for: a long board on the side of the traffic, a short one by the kerb
          coat = mix(coat, vec3(.62, .62, .6), dd * fill(4.33 - p.y));
          coat = mix(coat, vec3(.035, .036, .04), dd * fill(p.y - .44));
          float ad = fill(rr(vec2(p.x - (p.z > 0. ? -.9 : -.55), p.y - 2.47), vec2(p.z > 0. ? 2.05 : 3.3, .2), .02)) * side * dd * step(.3, fract(vMore.y * .377));
          vec3 sold = .05 + .6 * pow(.5 + .5 * cos(6.283 * (vMore.y * .618 + vec3(0., .36, .69))), vec3(1.6));
          float slogan = words(${FIRST[3]}. + mod(vMore.y, ${BOARDS.length}.), vec2((flank.x + (p.z > 0. ? .9 : -.55)) / (p.z > 0. ? 3.9 : 5.6) + .5, (p.y - 2.47) / .36 + .5), vec2(sx.x / (p.z > 0. ? 3.9 : 5.6), sx.y / .36), vec2(sy.x / (p.z > 0. ? 3.9 : 5.6), sy.y / .36));
          coat = mix(coat, mix(sold, dot(sold, vec3(.33)) > .3 ? vec3(.02) : vec3(.86), slogan), ad);` : ''}
          base = coat;
          base = mix(base, vec3(.17, .15, .125), (1. - uWet * .8) * smoothstep(1.3, .3, p.y) * .35 * dirt);
          // windows all along, black between them, and doors on the right
          float lo = mix(1.22, 1.12, coach), hi = mix(2.44, 2.12, dd), Y = p.y - ${FLOOR} * dd * step(2.43, p.y) /* upstairs is as downstairs */, belt = Y - (lo + hi) * .5, high = (hi - lo) * .5;
          float band = fill(rr(vec2(p.x + .02, belt), vec2(5.62, high), .12)) * side;
          float pane = abs(mod(p.x + .1, 1.42) - .71) - .68, open = ink(Y - mix(2.08, 1.9, dd), .012) * (1. - coach);
          float bar = max(1. - fill(pane), open);
          float door = 1e3;
          if (p.z > 0.) door = min(rr(vec2(p.x - 4.78, p.y - 1.42), vec2(.56, 1.02), .06), coach > .5 ? rr(vec2(p.x + .3, p.y - 1.42), vec2(.45, 1.02), .06) : min(rr(vec2(p.x - .62, p.y - 1.42), vec2(.64, 1.02), .06), rr(vec2(p.x + 4.05, p.y - 1.42), vec2(.64, 1.02), .06) + 9. * dd)), door = max(door, dd * (p.y - 2.16));
          float inDoor = fill(door) * side, leaf = p.x > 3. ? p.x - 4.78 : coach > .5 ? 1. : p.x > -2. ? p.x - .62 : p.x + 4.05;
          float frame = max(max(1. - fill(door + .07), ink(leaf, .03)), ink(p.y - 1.02, .015));
          glass = max(band * (1. - bar), 0.); float black = band;
          glass = mix(glass, 1. - frame, inDoor); black = max(black, inDoor);
          // the front: one pane, and above it the number and where it goes
          float w = rr(vec2(p.z, p.y - mix(1.78, 1.7, dd)), vec2(1.16, mix(.62, .52, dd)), .14); w = min(w, rr(vec2(p.z, p.y - 3.24), vec2(1.12, .47), .14) + 9. * (1. - dd)); float shield = fill(w) * front, plateY = .5;
          glass = max(glass * (1. - front), shield); black = max(black, fill(w - .05) * front);
          float blind = mix(2.66, 2.5, dd), sign_ = rr(vec2(p.z, p.y - blind), vec2(1.02, .165), .03);
          float board = fill(sign_ - .02) * front;
          // at the back a smaller pane, with the number in it
          float back = fill(rr(vec2(p.z, p.y - mix(2.02, 3.24, dd)), vec2(1.0, .36), .1)) * rear;
          glass = max(glass * (1. - rear), back); black = max(black, back);
          vec3 inside = mix(vec3(.014, .015, .016), vec3(.045, .05, .053), smoothstep(lo, hi, Y));
          inside *= 1. - .55 * fill(rr(vec2(mod(p.x + .3, .78) - .39, Y - lo - .12), vec2(.17, .22), .07)); // seat backs
          base = mix(base, vec3(.007), black); base = mix(base, inside, glass);
          fR = mix(fR, .3, black); fR = mix(fR, .05, glass); fCoat = mix(fCoat, .6, black);
          // lit inside when it is dark, more towards the ceiling, with people in front of it
          float who = fract(sin(floor((p.x + .3) / .78) * 12.9 + vMore.y * 7.3 + step(0., p.z) * 3.) * 437.5);
          vec2 at = vec2(mod(p.x + .3, .78) - .39 - (who - .75) * .3, Y - lo - .32 - .12 * (who - .5));
          float head = max(fill(length(at) - .095), fill(rr(at + vec2(0., .27), vec2(.18, .16), .1))) * step(.5, who) * side;
          ${DOUBLE ? `// by day as well one sees who sits there, in their coats, and the yellow rails they hold on to
          vec3 wool = .03 + .22 * pow(.5 + .5 * cos(6.283 * (who * 7.3 + vec3(0., .2, .45))), vec3(2.)), skin_ = mix(vec3(.09, .05, .03), vec3(.5, .32, .24), fract(who * 31.7));
          base = mix(base, mix(wool, skin_, fill(length(at) - .095)) * .55, head * glass * dd);
          base = mix(base, vec3(.5, .33, .02), .75 * ink(mod(p.x + .71, 1.56) - .78, .014) * glass * side * dd);` : ''}
          fE += glass * (1. - shield * .94) * lit * uNight * vec3(1., .93, .78) * mix(.02, .24, smoothstep(lo - .2, hi, Y)) * (1. - .8 * head) * mix(1., .35, coach);
          board = max(board, fill(rr(vec2(face.x - .6, p.y - 2.26), vec2(.26, .13), .03)) * rear * (1. - coach)); // the number at the back has a dark box of its own
          board = max(board, dd * fill(rr(vec2(p.x - 3.1, p.y - 2.3), vec2(.8, .1), .03)) * side * step(0., p.z));
          fE *= 1. - board;
          base = mix(base, vec3(.004), board); fR = mix(fR, .2, board);
          float t = words(vMore.y, vec2(face.x / 1.84 + .5, (p.y - blind) / .28 + .5), vec2(fx.x / 1.84, fx.y / .28), vec2(fy.x / 1.84, fy.y / .28)) * front;
          float number = words(vMore.y, vec2((face.x - .42) / 1.6 + .02, (p.y - 2.26) / .24 + .5), vec2(fx.x / 1.6, fx.y / .24), vec2(fy.x / 1.6, fy.y / .24)) * rear * step(face.x, .76) * step(.42, face.x) * (1. - coach);
          float aside = words(vMore.y, vec2((flank.x - 2.35) / 1.5, (p.y - 2.28) / .19 + .5), vec2(sx.x / 1.5, sx.y / .19), vec2(sy.x / 1.5, sy.y / .19)) * side * step(0., p.z) * (1. - coach);
          float amber = max(t, max(number, aside));
          base = mix(base, vec3(.85, .4, .02), amber); fE += amber * vec3(1., .42, .02) * (.55 + 1.3 * uNight);
          glass *= 1. - amber;
          // lamps, bumper, plates
          vec2 lp = vec2(az - .93, p.y - .8);
          float lamp = fill(rr(lp, vec2(.18, .085), .05)) * front, tail = fill(rr(vec2(az - 1.05, p.y - 1.05), vec2(.07, .3), .03)) * rear;
          base = mix(base, mix(vec3(.08), vec3(.7, .73, .78), fill(length(vec2(abs(lp.x) - .08, lp.y)) - .06)), lamp); fR = mix(fR, .12, lamp);
          fE += lamp * vec3(1., .95, .84) * (lit * 6. * fill(length(vec2(abs(lp.x) - .08, lp.y)) - .055) + .12);
          float seg = p.y - 1.05;
          base = mix(base, seg > .12 ? vec3(.4, .1, .01) : vec3(.34, .008, .01), tail); fR = mix(fR, .15, tail);
          fE += tail * step(seg, .1) * vec3(1., .025, .012) * (lit * .5 + vState.y * 2.8);
          fE += ${AMBER} * blink * (tail * step(.12, seg) + fill(rr(vec2(az - 1.1, p.y - .98), vec2(.05, .05), .02)) * front + fill(rr(vec2(p.x - 2.1, p.y - .98), vec2(.05, .03), .01)) * side);
          float low = fill(p.y - .56) * max(front, rear) + fill(p.y - .36);
          base = mix(base, vec3(.02), min(1., low) * .85); fCoat *= 1. - min(1., low);
          float grille = fill(rr(vec2(p.z, p.y - 1.0), vec2(.78, .3), .04)) * rear;
          base = mix(base, base * (.35 + .5 * step(.4, fract(p.y / .06))), grille);
          float plate = fill(rr(vec2(p.z, p.y - .62), vec2(.26, .056), .008)) * max(front, rear);
          ${numbers('.62', `mix(vec3(.74), vec3(.03), step(.35, fract((face.x + .2) / .054)) * step(abs(face.x - .02), .2) * step(abs(p.y - .62), .032) * step(.3, fract(face.x * 91. + p.y * 37.)) * .85)`)} fCoat *= 1. - plate;
          #if NUM_SPOT_LIGHTS > 0
            fThrown = 1. + 1.4 * plate + 5. * tail; // as on the cars
          #endif
          // the flaps over the wheels and the engine
          fCoat *= 1. - .7 * rear; // or whoever drives behind it is dazzled by their own lamps
          base *= 1. - .5 * side * step(p.y, 1.16) * (ink(mod(p.x + .4, 1.9) - .95, .004) * step(.45, p.y) + ink(p.y - 1.16, .004)) * (1. - inDoor);
        }
        if (kind == 20) {
          base = mix(base, vec3(.17, .15, .125), (1. - uWet * .8) * smoothstep(1.2, .4, p.y) * .4 * dirt);
          float top = step(.2, abs(n.x)), X = p.x - (style > 3.5 ? 4.1 : 3.6);
          float w = fill(rr(vec2(p.z, p.y - 1.82), vec2(.93 - (p.y - 1.5) * .12, .34), .1)) * top;
          float s = fill(max(rr(vec2(X + .82, p.y - 1.8), vec2(.42, .33), .06), X + .5 + (p.y - 1.5) * .3)) * side;
          glass = max(w, s);
          base = mix(base, vec3(.012), max(fill(rr(vec2(p.z, p.y - 1.82), vec2(.98, .39), .12)) * top, 0.) * (1. - glass));
          base = mix(base, vec3(.02, .022, .024), glass); fR = mix(fR, .05, glass);
          base *= 1. - .8 * side * (ink(X + .32, .004) + ink(X + 1.3, .004)) * step(.62, p.y) * step(p.y, 2.2);
          float grille = fill(rr(vec2(p.z, p.y - 1.08), vec2(.62, .17), .04)) * front;
          base = mix(base, vec3(.02) + .05 * step(.5, fract(p.y / .07)), grille);
          float low = fill(p.y - .74) * max(front, step(-.25, X)); base = mix(base, vec3(.03), low); fCoat *= 1. - low;
          vec2 lp = vec2(az - .78, p.y - .84);
          float lamp = fill(rr(lp, vec2(.15, .085), .03)) * step(-.35, X) * step(.1, abs(n.x));
          base = mix(base, vec3(.6, .63, .68), lamp); fR = mix(fR, .12, lamp);
          fE += lamp * vec3(1., .95, .84) * (lit * 6. * fill(length(lp) - .07) + .1);
          fE += ${AMBER} * blink * fill(rr(vec2(az - 1., p.y - .84), vec2(.05, .07), .02)) * step(-.5, X);
          float plate = fill(rr(vec2(p.z, p.y - .6), vec2(.26, .056), .01)) * front;
          ${numbers('.6', 'vec3(.7)')}
        }
        if (kind == 21) {
          base *= .93 + .1 * dirt;
          float edge = max(step(1.07, az), max(step(3.12, p.y), step(p.y, 1.05))), long_ = step(abs(p.x + .96), 2.55);
          base = mix(base, vec3(.35), side * max(step(3.11, p.y), max(step(p.y, 1.06), 1. - long_)) + rear * edge);
          // the firm's name on both flanks and the back, over a band in its colour
          float text = words(vMore.y, vec2((flank.x + (p.z > 0. ? .96 : -.96)) / 4.4 + .5, (p.y - 2.3) / .55 + .5), vec2(sx.x / 4.4, sx.y / .55), vec2(sy.x / 4.4, sy.y / .55)) * side;
          vec3 firm = .02 + .42 * pow(.5 + .5 * cos(6.283 * (vMore.y * .37 + vec3(0., .33, .67))), vec3(2.)); // each its own colour
          base = mix(base, firm, side * long_ * fill(abs(p.y - 1.62) - .14)); base = mix(base, firm * .7, text);
          float doors = rear * (ink(p.z, .008) + ink(az - .35, .012) * step(1.2, p.y) + ink(p.y - 1.75, .01) * step(az, .5));
          base *= 1. - .7 * min(1., doors); fCoat = 0.;
        }
        if (kind == 22) {
          float t = fill(rr(vec2(az - .82, p.y - ${'(style > 3.5 ? .82 : .72)'}), vec2(.2, .07), .02)) * step(.4, -n.x), in_ = step(az, .8);
          base = mix(base, mix(vec3(.4, .1, .01), vec3(.34, .008, .01), in_), t);
          fE += t * in_ * vec3(1., .025, .012) * (lit * .5 + vState.y * 2.8) + t * (1. - in_) * blink * ${AMBER};
          float plate = fill(rr(vec2(p.z, p.y - ${'(style > 3.5 ? .82 : .72)'}), vec2(.26, .056), .01)) * step(.4, -n.x);
          ${numbers('(style > 3.5 ? .82 : .72)', 'vec3(.72)')}
        }
        if (kind == 30) {
          const vec3 GREEN = ${linear(0x2c7a4b)};
          base = mix(base, GREEN, step(p.y, 1.75) + step(p.x, -2.2) * step(1.75, p.y));
          base *= 1. - .35 * side * ink(mod(p.x + 2.2, .74) - .37, .03) * step(-2.2, p.x);
          base = mix(base, base * vec3(.6, .57, .5), .5 * dirt);
          float text = words(vMore.y, vec2((flank.x + (p.z > 0. ? -.1 : .1)) / 4. + .5, (p.y - 2.35) / .5 + .5), vec2(sx.x / 4., sx.y / .5), vec2(sy.x / 4., sy.y / .5)) * side * step(-2.1, p.x);
          base = mix(base, GREEN * .7, text);
          float hole = fill(rr(vec2(p.z, p.y - 1.62), vec2(1.02, .42), .08)) * rear; base = mix(base, vec3(.008), hole);
          float stripe = fill(abs(p.y - 1.12) - .07) * rear; base = mix(base, mix(vec3(.7, .02, .01), vec3(.8), step(.5, fract((p.z + p.y) / .3))), stripe);
          fCoat = 0.;
        }
        if (kind == 4) { float turn = smoothstep(.2, 1., sin(uTime * 7. + vMore.y)); fE += vec3(1., .32, .01) * mix(.45, 1., lit) * turn * 14.; } // on by day as well: it is always at work
        fCoat = mix(fCoat, .6, glass);
        diffuseColor.rgb = base;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fR;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= fCoat;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fE;');
    s.grainLess = '1. - .9 * vSurf.x';
  }, { relief: [PEEL, 0.3, 0.05, 0.25], moves: true });
}
