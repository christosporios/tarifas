// Greek number plates: three letters, a dash and four figures, behind the blue strip of the EU. Taxis have yellow ones that begin with ΤΑ, the police has ΕΑ and five figures.
// Every car carries a number of its own, and the card works out from it what to write. There is no attribute, no picture and no draw call for them: the number travels in the red
// of the car's paint, as twice so much, and the letters stand in one more row below the writing that the cars have anyway (tSign in vehicles.js, tText in heavy.js).

import { CITY } from '#here';

const LETTERS = 'ABEZHIKMNOPTYX'; // the fourteen that Greek and Latin share, written as Latin ones: the narrow fonts have no Greek
const GLYPHS = [...'0123456789', ...LETTERS, 'GR'];
const { cars, cabs: CABS } = CITY.plates, HERE = cars.split(' '); // src/cities/<id>/city.js
export const PRIVATE = 0, CAB = 1, POLICE = 2, MANY = 1024;

/** The number of a car, from anything that is always the same about it. */
export const plate = (what, sort = PRIVATE) => (Math.imul((Math.floor(what) | 0) ^ 0x5bd1e995, 0x9e3779b1) >>> 22) + MANY * sort;
/** Puts it into the paint at k. */
export const mount = (paint, k, no) => void (paint[k] += 2 * no);

const mix = (no) => { const h = Math.imul(no + 1, 0x9e3779b1) >>> 0; return Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; };
/** What the card writes for it (`mark` below), for the tests. */
export function read(no) {
  const sort = Math.floor(no / MANY), h = mix(no), figures = String(1000 + (h >>> 8) % 9000);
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
  Object.assign(x, { fillStyle: '#fff', textAlign: 'center', textBaseline: 'alphabetic', font: `700 ${high}px "DIN Alternate", Bahnschrift, "Arial Narrow", Arial` });
  const tall = x.measureText('H').actualBoundingBoxAscent || high * 0.72;
  GLYPHS.forEach((c, i) => {
    // each fills its cell, whatever font there is: the cells are of another shape than the letters on the car
    const m = x.measureText(c), wide = Math.max(m.width, c === 'GR' ? 0 : x.measureText('0').width);
    x.setTransform((w * 0.88) / wide, 0, 0, (high * 0.84) / tall, (i + 0.5) * w, y + high * 0.92);
    x.fillText(c, 0, 0);
  });
  x.restore();
}

/** For the vertex shader: takes the number out of the paint. */
export const UNMOUNT = 'float plateNo = floor(iPaint.x * .5); vPaint = vec3(iPaint.x - 2. * plateNo, iPaint.yz);';
const at = (c) => GLYPHS.indexOf(c);
/** plateOf(map, rows, no, q, dx, dy): the colour of a plate at q, metres from its middle; dx and dy: how that changes from pixel to pixel. rows: of the picture, the letters are the lowest.
    ink: 1 where the letters are white on black, 0 the other way round. */
export const PLATE_GLSL = /* glsl */ `
  const int HERE[${HERE.length * 2}] = int[](${HERE.flatMap((p) => [...p].map(at)).join(', ')}), CABS[${CABS.length}] = int[](${[...CABS].map(at).join(', ')});
  float glyph(sampler2D map, float rows, int c, vec2 u, vec2 dx, vec2 dy){
    if (abs(u.x - .5) > .5 || abs(u.y - .5) > .5) return 0.;
    vec2 k = vec2(${(1 / GLYPHS.length).toFixed(6)}, 1. / rows);
    return textureGrad(map, (vec2(float(c), 0.) + u) * k, dx * k, dy * k).r;
  }
  int mark(uint h, int sort, int k){
    int n = 1000 + int((h >> 8u) % 9000u);
    if (sort == ${POLICE}) { if (k < 2) return k == 0 ? ${at('E')} : ${at('A')}; if (k == 2) return 1 + int((h >> 5u) % 4u); }
    else if (k < 2) return sort == ${CAB} ? (k == 0 ? ${at('T')} : ${at('A')}) : HERE[int(h % ${HERE.length}u) * 2 + k];
    else if (k == 2) return sort == ${CAB} ? CABS[int(h % ${CABS.length}u)] : 10 + int((h >> 5u) % 14u);
    return k == 3 ? n / 1000 : k == 4 ? n / 100 % 10 : k == 5 ? n / 10 % 10 : n % 10;
  }
  vec3 plateOf(sampler2D map, float rows, float no, vec2 q, vec2 dx, vec2 dy){
    int id = int(no + .5), sort = id / ${MANY};
    uint h = uint(id + 1) * 0x9e3779b1u; h = (h ^ (h >> 15u)) * 0x85ebca6bu;
    vec3 c = sort == ${CAB} ? vec3(.8, .5, .02) : vec3(.74);
    float w = max(length(dx), length(dy));
    if (max(abs(q.x) - .2565, abs(q.y) - .0525) > 0.) return vec3(.05); // the rim: a yellow one could not be seen on a yellow cab
    if (q.x < -.222) {
      // the strip: twelve stars, which from here are a ring, and the country
      c = vec3(.01, .06, .4);
      float ring = 1. - smoothstep(.0025, .0025 + w, abs(length(q - vec2(-.241, .022)) - .0105));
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
/** bikePlateOf: the same for a motorbike's. Needs PLATE_GLSL before it. */
export const BIKE_PLATE_GLSL = /* glsl */ `
  vec3 bikePlateOf(sampler2D map, float rows, float no, vec2 q, vec2 dx, vec2 dy){
    uint h = uint(int(no + .5) + 1) * 0x9e3779b1u; h = (h ^ (h >> 15u)) * 0x85ebca6bu;
    float w = max(length(dx), length(dy));
    if (max(abs(q.x) - .0965, abs(q.y) - .0765) > 0.) return vec3(.05);
    if (q.x < -.068) {
      float ring = 1. - smoothstep(.0025, .0025 + w, abs(length(q - vec2(-.082, .05)) - .0085));
      const vec2 G = vec2(.026, .026);
      return mix(mix(vec3(.01, .06, .4), vec3(.75, .55, .02), ring), vec3(.8), glyph(map, rows, ${at('GR')}, (q - vec2(-.082, -.05)) / G + .5, dx / G, dy / G));
    }
    const vec2 S = vec2(.046, .062);
    bool up = q.y > 0.;
    float x = (q.x - .0145) / S.x + 1.5, ink = 0.;
    if (x >= 0. && x < 3.) {
      int k = int(x), n = 100 + int((h >> 8u) % 900u);
      int c = up ? (k < 2 ? HERE[int(h % ${HERE.length}u) * 2 + k] : 10 + int((h >> 5u) % 14u)) : k == 0 ? n / 100 : k == 1 ? n / 10 % 10 : n % 10;
      ink = glyph(map, rows, c, vec2(fract(x), (q.y - (up ? .036 : -.036)) / S.y + .5), dx / S, dy / S);
    }
    return mix(vec3(.74), vec3(.015), smoothstep(.15, .75, ink));
  }`;
