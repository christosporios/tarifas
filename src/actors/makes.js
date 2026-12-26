// Who made the cars: a badge on the grille and on the boot, and the name of the car behind. As with the number plates (plates.js) there is no attribute, no picture and no draw call
// of their own: the make follows from the number, and the badges and names stand in rows that the picture of the roof signs has to spare.

import * as THREE from 'three';
import { BAKED } from './baked.js';
import { LOGOS } from './logos.js';
import { CAB, MANY, POLICE } from './plates.js';

export const MAKES = ['SKODA', 'MERCEDES', 'TOYOTA', 'VOLKSWAGEN', 'PEUGEOT', 'OPEL', 'FIAT', 'CITROEN', 'HYUNDAI', 'SUZUKI', 'RENAULT', 'NISSAN', 'FORD', 'BMW', 'AUDI', 'SEAT', 'TESLA', 'HONDA', 'PIAGGIO', 'SYM', 'YAMAHA']; // the last four only make motorbikes here
export const SKODA = 0, MERCEDES = 1, BMW = 13; // the first and the last have their badge on the edge of the bonnet, the others on the grille
/** What there is of each shape in vehicles.js: sedan, hatch, people carrier and delivery van. The first sedan is the cab, and the patrol car; the second one is the finer cab, and nobody else has it. */
export const MODELS = [
  ['SKODA OCTAVIA', 'MERCEDES E 220 d', 'MERCEDES C 200', 'TOYOTA COROLLA', 'BMW 320i', 'AUDI A4', 'VOLKSWAGEN PASSAT', 'FORD FOCUS', 'NISSAN ALMERA', 'HYUNDAI ELANTRA', 'OPEL ASTRA', 'PEUGEOT 301', 'SEAT TOLEDO', 'SKODA OCTAVIA'],
  ['TOYOTA YARIS', 'PEUGEOT 208', 'OPEL CORSA', 'VOLKSWAGEN POLO', 'CITROEN C3', 'HYUNDAI i20', 'SUZUKI SWIFT', 'RENAULT CLIO', 'NISSAN MICRA', 'FORD FIESTA', 'FIAT PANDA', 'SKODA FABIA', 'SEAT IBIZA'],
  ['CITROEN BERLINGO', 'FIAT DOBLO', 'RENAULT KANGOO', 'VOLKSWAGEN CADDY', 'PEUGEOT PARTNER'],
  ['FORD TRANSIT', 'MERCEDES SPRINTER', 'FIAT DUCATO', 'CITROEN JUMPER'],
].map((all) => all.map((name) => { const [make] = name.split(' '); return { make: MAKES.indexOf(make), name, model: name.slice(make.length + 1) }; }));

/** The real cars (models.js). What a surface of theirs is, for the shader; 3 is the sign of a taxi in vehicles.js as well. */
export const KIND = { plain: 0, sign: 3, glass: 7, tail: 8, head: 9, day: 10, bowl: 11, plate: 12, badge: 13, name: 14, amber: 15, screen: 16 };
/** as: the shape of vehicles.js in whose place it drives, the one nearest to it in length. body: the one that it looks like from afar. often: how many more of them there are in Athens than of a rare one. cab: used as a taxi. */
export const REAL = [
  // saloons and liftbacks
  ...Object.entries({ octavia: 3, octavia2: 3, octavia4: 2, prius3: 1, e210: 0.5, e211: 0.7, e212: 1, e213: 1, e214: 0.3 }).map(([id, often]) => ({ id, often, as: 0, body: 0, cab: true })),
  ...Object.entries({ corolla8: 1, corolla9: 2, corolla10: 2, corolla11: 1, corolla12: 1.5, accent1: 0.7, accent2: 1 }).map(([id, often]) => ({ id, often, as: 0, body: 0 })),
  // longer than a small car
  ...Object.entries({
    golf4: 2, golf5: 2, golf6: 2, golf7: 2, golf8: 1, astrag: 2, astrah: 3, astraj: 2, astrak: 1.5, astral: 0.7, focus1: 1.5, focus2: 2, focus3: 1.5, focus4: 1, p307: 1.5, xsara: 1,
    qashqai1: 2, qashqai2: 3, qashqai3: 1.5, p2008b: 2, p2008a: 1.5, chr1: 1.5, chr2: 0.7, vitara: 1.5, yariscross: 2, modely: 1,
  }).map(([id, often]) => ({ id, often, as: 0, body: 1 })),
  ...Object.entries({
    yaris: 3, yaris1: 2, yaris2: 3, yaris4: 2, tcross: 2, corsab: 1, corsac: 2, corsad: 3, corsae: 2, corsaf: 2, polo3: 1, polo4: 2, polo5: 3, polo6: 2, p206: 2, p208a: 2, p208b: 3,
    c3a: 1.5, c3b: 1.5, c3c: 2, c3d: 0.7, saxo: 1.5, clio3: 1.5, clio4: 2, clio5: 1.5, fiesta5: 1.5, fiesta6: 2.5, fiesta7: 1.5, i10a: 2, i10b: 2, i10c: 1.5, i20a: 1.5, i20b: 2, i20c: 1.5, getz: 1.5,
    panda2: 2.5, panda3: 2, punto1: 1, punto2: 2, punto3: 2, swift1: 2, swift2: 2, swift3: 1.5, swift4: 0.5,
  }).map(([id, often]) => ({ id, often, as: 1, body: 1 })),
];
/** The file of one version of a car, 0 for the finest and 3 for the plainest. */
export const file = (id, version) => `cars/${id}.${version}.${BAKED[id].split(' ')[version]}.bin`;
export const PLAIN = 3;
const FINE = /^e2/;
/** Which of these drives in place of this shape, by its place among them, the common ones more often. -1: none.
    It follows from the number alone and never from the day, the device or what has been downloaded: players who meet must see the same cab, and the same cars parked. */
export function realOf(all, kind, no, { taxi, fine } = {}) {
  const fits = (m) => (taxi ? m.cab && FINE.test(m.id) === !!fine : m.as === kind);
  let sum = 0;
  for (const m of all) if (fits(m)) sum += m.often;
  // neighbouring numbers must not come to neighbouring cars
  const h = Math.imul(no + 1, 0x9e3779b1), mixed = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  let t = (((mixed ^ (mixed >>> 13)) >>> 0) / 4294967296) * sum;
  return all.findIndex((m) => fits(m) && (t -= m.often) < 0);
}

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
export const MORE = [
  'T-CROSS', 'ŠKODA', 'Š  K  O  D  A', 'A  S  T  R  A', 'C L I O', 'G O L F', 'P E U G E O T', 'Q A S H Q A I', 'F', 'O', 'C', 'U', 'S', 'CITROËN', 'ACCENT', 'C-HR', 'HYBRID', 'E 200', 'E 220', 'CDI', 'GETZ', 'GOLF', 'I10', 'I20',
  '2008', '206', '208', '307', 'PRIUS', 'QASHQAI', 'SAXO', 'SWIFT', 'VITARA', 'XSARA', 'YARIS CROSS',
];
/** And on the motorbikes (bikes.js). */
const BIKES = [
  'GS', 'R 1200', 'MT', 'CFMOTO', 'CARGO 125', 'ECO', 'DAYTONA', 'DY125RS', 'RS', 'ADV', '350', 'HONDA', 'ASTREA', 'GRAND', 'CB500X', 'INNOVA', 'PCX', 'SH MODE', 'ESP', 'SH', '150I', 'ESP+', 'SH300I', 'PGM-FI', 'TRANSALP', 'RALLYTOURING', 'VISION', 'P', 'BEVERLY', 'S', 'LIBERTY', 'PIAGGIO', 'MEDLEY', 'V-STROM', 'CITYCOM.300I', 'SYM', 'JET 14 EVO', 'SYMPHONY SR', 'SYMPHONY ST', '125', 'VESPA', 'GTS SUPER', 'CRYPTON', 'YAMAHA', 'CRYPTON X', '135', 'MT-07', 'NMAX', 'TMAX', '530', 'XMAX', 'ZONTES', '368G',
];
export const WORDS = [...new Set([...MAKES, ...MODELS.flat().map((m) => m.model), ...MORE, ...BIKES])];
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
/** The wing on the motorcycles of Honda, whose cars have an H. */
function wing(x) {
  for (let i = 0; i < 5; i++) {
    x.beginPath(), x.moveTo(-0.92 + i * 0.09, -0.8 + i * 0.2);
    x.quadraticCurveTo(0, -0.72 + i * 0.2, 0.9 - i * 0.06, -0.28 + i * 0.12), x.quadraticCurveTo(0, -0.52 + i * 0.19, -0.86 + i * 0.09, -0.66 + i * 0.2), x.fill();
  }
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
  else if (name === 'HONDA') wing(x);
  else if (name === 'SYM') x.lineWidth = 0.1, x.beginPath(), x.arc(0, 0, 0.92, 0, 7), x.stroke(), text(x, 'SYM', 1.5, 0.8);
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
