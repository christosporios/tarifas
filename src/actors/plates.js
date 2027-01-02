// Greek number plates: three letters, a dash and four figures, behind the blue strip of the EU. Taxis have yellow ones that begin with ΤΑ, the police has ΕΑ and five figures.
// Every car carries a number of its own, and the card works out from it what to write. There is no attribute, no picture and no draw call for them: the number travels in the red
// of the car's paint, as twice so much, and the letters stand in one more row below the writing that the cars have anyway (tSign in vehicles.js, tText in heavy.js).
// British ones (`british` in CITY.plates): two letters, two figures and three letters, white in front and yellow behind, and no strip. Everybody has the same kind, cabs and police too.

import { CITY } from '#here';
import { turn } from '../side.js';

const BRITISH = !!CITY.plates.british, LETTERS = BRITISH ? 'ABCDEFGHJKLMNOPRSTUVWXY' : 'ABEZHIKMNOPTYX'; // the fourteen that Greek and Latin share, written as Latin ones: the narrow fonts have no Greek
/** For the shaders of whatever has a plate: that this is the one behind, which only there has a colour of its own. */
export const REAR = BRITISH ? ' + (p.x < 0. ? .25 : 0.)' : '';
const GLYPHS = [...'0123456789', ...LETTERS, 'GR'];
const { cars, cabs: CABS } = CITY.plates, HERE = cars.split(' '); // src/cities/<id>/city.js
export const PRIVATE = 0, CAB = 1, POLICE = 2, MANY = 1024;
export const RESCUE = 2046, FORCE = 2047, ABOVE = (FORCE - 0.5).toFixed(1); // what an ambulance and a police car have in place of a licence, above every number of a cab (CABS in game/wire.js), and from where on it is police, for the shaders
export const LAMPS = ((FORCE - 0.5) * 32).toFixed(1); // the same for the last number of iState, which holds 32 times the licence (traffic.js): from there on the roof has the bar of blue lamps and not a taxi sign

/** The number of a car, from anything that is always the same about it. */
export const plate = (what, sort = PRIVATE) => (Math.imul((Math.floor(what) | 0) ^ 0x5bd1e995, 0x9e3779b1) >>> 22) + MANY * sort;
/** Puts it into the paint at k. */
export const mount = (paint, k, no) => void (paint[k] += 2 * no);

const YEARS = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76]; // when it was new: from March on the year itself, from September on 50 more
const mix = (no) => { const h = Math.imul(no + 1, 0x9e3779b1) >>> 0; return Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; };
/** What the card writes for it (`mark` below), for the tests. */
export function read(no) {
  const sort = Math.floor(no / MANY), h = mix(no), figures = String(1000 + (h >>> 8) % 9000), n = LETTERS.length, l = (by) => LETTERS[(h >>> by) % n];
  if (BRITISH) return `${sort === CAB ? CABS : HERE[h % HERE.length]}${YEARS[(h >>> 5) % YEARS.length]} ${l(9)}${l(14)}${l(19)}`;
  if (sort === POLICE) return `EA-${1 + (h >>> 5) % 4}${figures}`;
  return `${sort === CAB ? 'TA' + CABS[h % CABS.length] : HERE[h % HERE.length] + LETTERS[(h >>> 5) % 14]}-${figures}`;
}

/** What a motorbike carries: its plate is nearly square, with the letters above and three figures below. */
export function readBike(no) {
  const h = mix(no);
  return `${HERE[h % HERE.length]}${LETTERS[(h >>> 5) % 14]} ${100 + (h >>> 8) % 900}`;
}

/** The row of letters, in a canvas: from y on, so many pixels high, all across. */
export function letters(x, y, high) {
  const w = x.canvas.width / GLYPHS.length;
  x.save();
  const { flat } = x;
  x.flat = true; // the shader reads the whole plate from the other side where it has to: turned round one by one they would stand in the wrong order
  Object.assign(x, { fillStyle: '#fff', textAlign: 'center', textBaseline: 'alphabetic', font: `700 ${high}px "DIN Alternate", Bahnschrift, "Arial Narrow", Arial` });
  const tall = x.measureText('H').actualBoundingBoxAscent || high * 0.72;
  GLYPHS.forEach((c, i) => {
    // each fills its cell, whatever font there is: the cells are of another shape than the letters on the car
    const m = x.measureText(c), wide = Math.max(m.width, c === 'GR' ? 0 : x.measureText('0').width);
    x.setTransform((w * 0.88) / wide, 0, 0, (high * 0.84) / tall, (i + 0.5) * w, y + high * 0.92);
    x.fillText(c, 0, 0);
  });
  x.restore();
  x.flat = flat;
}

/** For the vertex shader: takes the number out of the paint. */
export const UNMOUNT = 'float plateNo = floor(iPaint.x * .5); vPaint = vec3(iPaint.x - 2. * plateNo, iPaint.yz);';
const at = (c) => GLYPHS.indexOf(c);
/** A list of small whole numbers for a shader, as a function: as many of so many bits as fit go into one number, and comparing tells which one it is. An array would be shorter, but some drivers copy it for every pixel
    when the place in it has to be worked out first. That may be what took the graphics from iPhones before iOS 27 (level.js): nobody had one to try it on. */
export function table(name, list, bits) {
  const each = Math.floor(32 / bits), words = [];
  list.forEach((n, i) => (words[Math.floor(i / each)] = (words[Math.floor(i / each)] || 0) + n * 2 ** ((i % each) * bits)));
  return `int ${name}(int i){ uint w = ${words.map((w, k) => (k < words.length - 1 ? `i < ${(k + 1) * each} ? ` : '') + w + 'u').join(' : ')}; return int(w >> uint(i % ${each} * ${bits}) & ${2 ** bits - 1}u); }`;
}
/** Where the picture is turned round (src/side.js), so is the whole plate. */
const TURNED = turn() < 0 ? ' q.x = -q.x, dx.x = -dx.x, dy.x = -dy.x;' : '';
const GREEK = /* glsl */ `vec3 plateOf(sampler2D map, float rows, float no, vec2 q, vec2 dx, vec2 dy){${TURNED}
    int id = int(no + .5), sort = id / ${MANY};
    uint h = uint(id + 1) * 0x9e3779b1u; h = (h ^ (h >> 15u)) * 0x85ebca6bu;
    vec3 c = sort == ${CAB} ? vec3(.8, .5, .02) : vec3(.74);
    float w = max(length(dx), length(dy));
    if (max(abs(q.x) - .2565, abs(q.y) - .0525) > 0.) return vec3(.05); // the rim: a yellow one could not be seen on a yellow cab
    if (q.x < -.222) {
      // the strip: twelve stars, which from here are a ring, and the country. The further away, the fainter the ring: as a yellow spot on blue it looked like the flag of Ukraine
      c = vec3(.01, .06, .4);
      float ring = (1. - smoothstep(.0018, .0018 + w, abs(length(q - vec2(-.241, .022)) - .0105))) * .0024 / (.0036 + w);
      const vec2 G = vec2(.032, .03);
      return mix(mix(c, vec3(.75, .55, .02), ring), vec3(.8), glyph(map, rows, ${at('GR')}, (q - vec2(-.241, -.026)) / G + .5, dx / G, dy / G));
    }
    // seven letters and figures, and a dash of half the width before the figures
    const vec2 S = vec2(.06, .09);
    float x = (q.x + .213) / S.x, dash = sort == ${POLICE} ? 2. : 3.;
    float ink = 0.;
    if (x > dash && x < dash + .5) ink = (1. - smoothstep(.013, .013 + w, abs(q.x + .213 - (dash + .25) * S.x))) * (1. - smoothstep(.005, .005 + w, abs(q.y)));
    else {
      if (x > dash) x -= .5;
      if (x >= 0. && x < 7.) ink = glyph(map, rows, mark(h, sort, int(x)), vec2(fract(x), q.y / S.y + .5), dx / S, dy / S);
    }
    return mix(c, vec3(.015), smoothstep(.15, .75, ink));
  }`;
/** plateOf(map, rows, no, q, dx, dy): the colour of a plate at q, metres from its middle; dx and dy: how that changes from pixel to pixel. rows: of the picture, the letters are the lowest.
    ink: 1 where the letters are white on black, 0 the other way round. */
export const PLATE_GLSL = /* glsl */ `
  ${table('hereAt', HERE.flatMap((p) => [...p].map(at)), 5)} ${table('cabAt', [...CABS].map(at), 5)} ${BRITISH ? table('yearAt', YEARS, 8) : ''}
  float glyph(sampler2D map, float rows, int c, vec2 u, vec2 dx, vec2 dy){
    if (abs(u.x - .5) > .5 || abs(u.y - .5) > .5) return 0.;
    vec2 k = vec2(${(1 / GLYPHS.length).toFixed(6)}, 1. / rows);
    return textureGrad(map, (vec2(float(c), 0.) + u) * k, dx * k, dy * k).r;
  }
  int mark(uint h, int sort, int k){
    ${BRITISH ? `int l = 10 + int((h >> uint(k * 5 - 11)) % ${LETTERS.length}u);
    if (k < 2) return sort == ${CAB} ? (k == 0 ? ${at(CABS[0])} : ${at(CABS[1])}) : hereAt(int(h % ${HERE.length}u) * 2 + k);
    if (k < 4) { int y = yearAt(int((h >> 5u) % ${YEARS.length}u)); return k == 2 ? y / 10 : y % 10; }
    return l;` : ''}
    int n = 1000 + int((h >> 8u) % 9000u);
    if (sort == ${POLICE}) { if (k < 2) return k == 0 ? ${at('E')} : ${at('A')}; if (k == 2) return 1 + int((h >> 5u) % 4u); }
    else if (k < 2) return sort == ${CAB} ? (k == 0 ? ${at('T')} : ${at('A')}) : hereAt(int(h % ${HERE.length}u) * 2 + k);
    else if (k == 2) return sort == ${CAB} ? cabAt(int(h % ${CABS.length}u)) : 10 + int((h >> 5u) % 14u);
    return k == 3 ? n / 1000 : k == 4 ? n / 100 % 10 : k == 5 ? n / 10 % 10 : n % 10;
  }
  ${BRITISH ? /* glsl */ `/** no: with a quarter more for the back of the car. */
  vec3 plateOf(sampler2D map, float rows, float no, vec2 q, vec2 dx, vec2 dy){${TURNED}
    int id = int(no + .5); uint h = uint(id + 1) * 0x9e3779b1u; h = (h ^ (h >> 15u)) * 0x85ebca6bu;
    if (max(abs(q.x) - .2565, abs(q.y) - .0525) > 0.) return vec3(.05);
    const vec2 S = vec2(.064, .09);
    float x = (q.x + .24) / S.x, ink = 0.;
    if (x < 4. || x > 4.5) { if (x > 4.) x -= .5; if (x >= 0. && x < 7.) ink = glyph(map, rows, mark(h, id / ${MANY}, int(x)), vec2(fract(x), q.y / S.y + .5), dx / S, dy / S); }
    return mix(fract(no) > .1 ? vec3(.8, .5, .02) : vec3(.74), vec3(.015), smoothstep(.15, .75, ink));
  }` : GREEK}`;
/** bikePlateOf: the same for a motorbike's. Needs PLATE_GLSL before it. */
export const BIKE_PLATE_GLSL = /* glsl */ `
  vec3 bikePlateOf(sampler2D map, float rows, float no, vec2 q, vec2 dx, vec2 dy){${TURNED}
    uint h = uint(int(no + .5) + 1) * 0x9e3779b1u; h = (h ^ (h >> 15u)) * 0x85ebca6bu;
    float w = max(length(dx), length(dy));
    if (max(abs(q.x) - .0965, abs(q.y) - .0765) > 0.) return vec3(.05);
${BRITISH ? '    if (q.x < -.068) return vec3(.72, .5, .03);\n' : `    if (q.x < -.068) {
      float ring = 1. - smoothstep(.0025, .0025 + w, abs(length(q - vec2(-.082, .05)) - .0085));
      const vec2 G = vec2(.026, .026);
      return mix(mix(vec3(.01, .06, .4), vec3(.75, .55, .02), ring), vec3(.8), glyph(map, rows, ${at('GR')}, (q - vec2(-.082, -.05)) / G + .5, dx / G, dy / G));
    }
`}    const vec2 S = vec2(.046, .062);
    bool up = q.y > 0.;
    float x = (q.x - .0145) / S.x + 1.5, ink = 0.;
    if (x >= 0. && x < 3.) {
      int k = int(x), n = 100 + int((h >> 8u) % 900u);
      int c = up ? (k < 2 ? hereAt(int(h % ${HERE.length}u) * 2 + k) : 10 + int((h >> 5u) % 14u)) : k == 0 ? n / 100 : k == 1 ? n / 10 % 10 : n % 10;
      ink = glyph(map, rows, c, vec2(fract(x), (q.y - (up ? .036 : -.036)) / S.y + .5), dx / S, dy / S);
    }
    return mix(vec3(${BRITISH ? '.72, .5, .03' : '.74'}), vec3(.015), smoothstep(.15, .75, ink));
  }`;
