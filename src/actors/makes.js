// Who made the cars: a badge on the grille and on the boot, and the name of the car behind. As with the number plates (plates.js) there is no attribute, no picture and no draw call
// of their own: the make follows from the number, and the badges and names stand in rows that the picture of the roof signs has to spare.

import * as THREE from 'three';
import { LOGOS } from './logos.js';
import { CAB, MANY, POLICE } from './plates.js';

export const MAKES = ['SKODA', 'MERCEDES', 'TOYOTA', 'VOLKSWAGEN', 'PEUGEOT', 'OPEL', 'FIAT', 'CITROEN', 'HYUNDAI', 'SUZUKI', 'RENAULT', 'NISSAN', 'FORD', 'BMW', 'AUDI', 'SEAT'];
export const SKODA = 0, MERCEDES = 1, BMW = 13; // the first and the last have their badge on the edge of the bonnet, the others on the grille
/** What there is of each shape in vehicles.js: sedan, hatch, people carrier and delivery van. The first sedan is the cab, and the patrol car; the second one is the finer cab, and nobody else has it. */
export const MODELS = [
  ['SKODA OCTAVIA', 'MERCEDES E 220 d', 'MERCEDES C 200', 'TOYOTA COROLLA', 'BMW 320i', 'AUDI A4', 'VOLKSWAGEN PASSAT', 'FORD FOCUS', 'NISSAN ALMERA', 'HYUNDAI ELANTRA', 'OPEL ASTRA', 'PEUGEOT 301', 'SEAT TOLEDO', 'SKODA OCTAVIA'],
  ['TOYOTA YARIS', 'PEUGEOT 208', 'OPEL CORSA', 'VOLKSWAGEN POLO', 'CITROEN C3', 'HYUNDAI i20', 'SUZUKI SWIFT', 'RENAULT CLIO', 'NISSAN MICRA', 'FORD FIESTA', 'FIAT PANDA', 'SKODA FABIA', 'SEAT IBIZA'],
  ['CITROEN BERLINGO', 'FIAT DOBLO', 'RENAULT KANGOO', 'VOLKSWAGEN CADDY', 'PEUGEOT PARTNER'],
  ['FORD TRANSIT', 'MERCEDES SPRINTER', 'FIAT DUCATO', 'CITROEN JUMPER'],
].map((all) => all.map((name) => { const [make] = name.split(' '); return { make: MAKES.indexOf(make), name, model: name.slice(make.length + 1) }; }));

/** The real cars (models.js). What a surface of theirs is, for the shader; 3 is the sign of a taxi in vehicles.js as well. */
export const KIND = { plain: 0, sign: 3, glass: 7, tail: 8, head: 9, day: 10, bowl: 11, plate: 12, badge: 13, name: 14 };
/** as: the shape of vehicles.js in whose place it drives. */
export const REAL = [{ id: 'octavia', as: 0 }, { id: 'yaris', as: 1 }, { id: 'tcross', as: 1 }];

/** One of the colours that the maker sold it in, as often as it is seen. v: any number, always the same colour for the same one. */
export function painter(colours) {
  const all = colours.map(([hex, share]) => [new THREE.Color(hex), share]), sum = all.reduce((s, c) => s + c[1], 0);
  return (v) => { let t = (((v * 7919) % 1000) / 1000) * sum; return (all.find((c) => (t -= c[1]) < 0) || all[0])[0]; };
}

/** The car with this number, as the card works it out (`makeOf` below). */
export function made(kind, no, fine = false) {
  const all = MODELS[kind], sort = Math.floor(no / MANY);
  if (!kind && sort === CAB) return all[fine ? 1 : 0];
  if (!kind && sort === POLICE) return all[0];
  const from = kind ? 0 : 2;
  return all[from + ((Math.imul(no + 1, 0x9e3779b1) >>> 16) % (all.length - from))];
}

/** What else is written on the real ones (models.js). */
export const MORE = ['T-CROSS', 'ŠKODA'];
export const WORDS = [...new Set([...MAKES, ...MODELS.flat().map((m) => m.model), ...MORE])];
const WIDE = 11, LOW = 36, SIDE = 72; // names in a row, how high they are, and a badge
/** Rows of 72 pixels that all of it takes: the names, two lines to a row, and the badges below them. */
const NAMES = Math.ceil(WORDS.length / WIDE / 2);
export const ROWS = NAMES + 1;

/** Colours of those that are not plain chrome: of the mark, and of what lies under it out to so much of the radius. In the marks of Ford and Fiat the letters are holes. */
const COLOURS = { FORD: ['#1238a0', '#fff', 0.99, 0.37], FIAT: ['#b00f28', '#fff', 0.97, 0.97], BMW: ['#fff', '#1f7fd0', 0.56, 0.56] };
function star(x) {
  x.lineWidth = 0.1, x.beginPath(), x.arc(0, 0, 0.94, 0, 7), x.stroke();
  x.beginPath();
  for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3, q = k % 2 ? 0.15 : 0.94; x.lineTo(Math.sin(a) * q, -Math.cos(a) * q); }
  x.fill();
}
function text(x, s, wide, high) {
  x.fillStyle = '#fff', x.textAlign = 'center', x.textBaseline = 'middle', x.font = `700 ${high}px "Arial Narrow", Arial`;
  x.fillText(s, 0, high * 0.05, wide);
}
/** One badge, r in radius round a place in a canvas. */
export function badge(x, make, cx, cy, r) {
  x.save();
  x.translate(cx, cy), x.scale(r, r), (x.fillStyle = x.strokeStyle = '#fff');
  const name = MAKES[make], [mark, under, a, b] = COLOURS[name] || ['#fff'];
  if (under) (x.fillStyle = under), x.beginPath(), x.ellipse(0, 0, a, b, 0, 0, 7), x.fill();
  x.fillStyle = mark;
  if (make === MERCEDES) star(x);
  else x.scale(1 / 12, 1 / 12), x.translate(-12, -12), x.fill(new Path2D(LOGOS[name]));
  x.restore();
}
/** The names and the badges, in a canvas from y on. */
export function badges(x, y) {
  const w = x.canvas.width / WIDE;
  WORDS.forEach((s, i) => {
    x.save(), x.translate(((i % WIDE) + 0.5) * w, y + (Math.floor(i / WIDE) + 0.5) * LOW);
    text(x, s, w * 0.92, LOW * 0.86);
    x.restore();
  });
  MAKES.forEach((_, i) => badge(x, i, (i + 0.5) * SIDE, y + NAMES * SIDE + SIDE / 2, SIDE * 0.45));
}

/** For the cars of one shape. rows: of the whole picture, of which the badges are the last but one. */
export const MAKES_GLSL = (kind, rows, width) => /* glsl */ `
  const ivec2 MODELS[${MODELS[kind].length}] = ivec2[${MODELS[kind].length}](${MODELS[kind].map((m) => `ivec2(${m.make}, ${WORDS.indexOf(m.model)})`).join(', ')});
  ivec2 makeOf(float no, bool fine){
    int id = int(no + .5);
    ${kind ? '' : `if (id >= ${MANY}) return MODELS[id < ${POLICE * MANY} && fine ? 1 : 0];`}
    return MODELS[${kind ? 0 : 2} + int(((uint(id + 1) * 0x9e3779b1u) >> 16u) % ${MODELS[kind].length - (kind ? 0 : 2)}u)];
  }
  // u: from 0 to 1 across what is asked for. A colour, and how much of it there is
  vec4 stuck(sampler2D map, vec2 at, vec2 size, vec2 u, vec2 dx, vec2 dy){
    if (abs(u.x - .5) > .5 || abs(u.y - .5) > .5) return vec4(0.);
    vec3 c = textureGrad(map, at + u * size, dx * size, dy * size).rgb;
    float a = max(c.r, max(c.g, c.b));
    return vec4(c * c / max(a * a, .01), a);
  }
  vec4 badgeOf(sampler2D map, int make, float r, vec2 q, vec2 dx, vec2 dy){
    const vec2 S = vec2(${(SIDE / width).toFixed(6)}, ${(1 / rows).toFixed(6)});
    return stuck(map, vec2(float(make), 1.) * S, S, q / (r * 2.) + .5, dx / (r * 2.), dy / (r * 2.));
  }
  vec4 nameOf(sampler2D map, int word, vec2 half_, vec2 q, vec2 dx, vec2 dy){
    const vec2 S = vec2(${(1 / WIDE).toFixed(6)}, ${(0.5 / rows).toFixed(6)});
    return stuck(map, vec2(float(word % ${WIDE}), float(${(2 + NAMES) * 2 - 1} - word / ${WIDE})) * S, S, q / (half_ * 2.) + .5, dx / (half_ * 2.), dy / (half_ * 2.));
  }`;
