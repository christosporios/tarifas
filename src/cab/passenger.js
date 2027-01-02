// The person on the back seat, as the mirror shows them, and as they are for whoever looks round. Everybody has a face of their own: one body
// (tools/passenger.py) that grows older, wider, longer in the nose, and then gets skin, eyes, hair, a beard, glasses and clothes.
// Cab space: x forward, y up, z right. The numbers in the file count from between the eyes.
import * as THREE from 'three';
import { load } from '../files.js';
import { SMALL } from '../level.js';
import { free } from '../world/free.js';
import { U } from '../world/materials.js';
import { METAL, pipe } from './shapes.js';
import { gape } from './costumes.js';
import { inFront } from '../game/guests.js';
import { SHIRT } from '../game/folk.js';
import { picture } from '../facing.js';
import { LOOKS, cuff, goes, grip, grow, hold, sleeve, sculpt, slimmer, strip, tuck } from './guests.js';

const SKIN = 0, TOP = 1, HAIR = 3, EYE = 4, FRAME = 7, LENS = 8, CUFF = 9; // and 2 trousers, 5 mouth, 6 lashes
const MOVES = ['blink', 'open', 'smile', 'raise'];
const LAYERS = SMALL ? 6 : 10; // hair stands in so many thin shells, one over the other
const SEAT = [-1.115, 1.262, 0.262]; // between their eyes. Not behind the headrest in front, or the driver sees half a face
const LAP = 0.66; // metres from there down to the seat, on which a child sits as well
/** Where they may look: how far to the right, how far up. In the mirror they meet the driver's eyes. */
const SIGHTS = { road: [-0.1, -0.02], window: [0.85, -0.06], across: [-0.75, -0.04], driver: [-0.19, 0.035], lap: [0.12, -0.42] };
/** The same beside the driver, who is right there on the left. Across from there is the taximeter. */
const BESIDE = { at: [-0.225, 1.262, 0.345], sights: { road: [-0.03, -0.03], window: [1.0, -0.06], across: [-0.45, -0.3], driver: [-1.5, -0.03], lap: [-0.05, -0.45] } };
const DOOR = 0.4; // how much of the usual leaning there is room for between the arm of the driver and that door
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
/** Through these places: [[x, y], …]. */
const line = (P, x) => {
  let i = 1;
  while (i < P.length - 1 && x > P[i][0]) i++;
  return lerp(P[i - 1][1], P[i][1], sm(P[i - 1][0], P[i][0], x));
};

const YOUNG = { round: 0.6, square: 0, long: 0, taper: 0, cheeks: 0.7, eyesBig: 0.9, jaw: -0.6, hump: -0.4, noseBig: -0.7, noseWide: -0.1, noseLong: -0.5, noseDeep: 0, cheekBones: -0.3, eyeBags: 0, eyeFold: 0, thin: 0.3, heavy: 0, fat: 0, neckDouble: 0, chinLong: -0.5, chinWide: -0.3, forehead: 0.5, lips: 0.1, aged: 0, oldWoman: 0, oldMan: 0 };
/** A child, or on the way from one: look.young is 1 at seven or eight. */
function youth(made, { young }, one) {
  const { woman, shape } = made;
  for (const k in YOUNG) shape[k] = lerp(shape[k] ?? 0, YOUNG[k], young);
  shape.woman = lerp(shape.woman, woman ? 0.6 : 0, young);
  return { ...made, age: 0, recede: 0, bald: 0, beard: 0, hair: woman ? one('long', 'bangs', 'side') : one('shaggy', 'crop', 'shaggy'), wear: made.wear === 'jumper' ? 'jumper' : one('hood', 'jumper', 'hood'), scarf: null, glasses: made.glasses && made.glasses !== 'sun' ? 'round' : null, makeup: 0, lipstick: null, brows: 0.55 };
}
/** The same person has the same face whenever they are drawn: chance begins with how tall they are. */
function dice(look) {
  let s = Math.floor((look.size * 1e6) % 1 * 2147483646) + 1;
  for (let i = 0; i < 4; i++) s = (s * 48271) % 2147483647;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

// ---------------------------------------------------------------- who it is
const STYLES = {
  crop: { top: 0.012, side: 0.006 }, under: { top: 0.0058, side: 0.0045 }, // the last only fills what lies under the locks of guests.js
  buzz: { top: 0.004, side: 0.003 }, parted: { top: 0.026, side: 0.009, part: 0.03 }, back: { top: 0.028, side: 0.012, back: 1 },
  curls: { top: 0.036, side: 0.02, curl: 1 }, mop: { top: 0.017, side: 0.008, curl: 1 }, shaggy: { top: 0.026, side: 0.018, fringe: 0.036, wave: 1 },
  long: { top: 0.017, side: 0.014, part: 0.002, tip: -0.185, wave: 0.7 }, side: { top: 0.02, side: 0.014, part: 0.03, tip: -0.17, wave: 1 }, bangs: { top: 0.018, side: 0.014, fringe: 0.024, tip: -0.175 },
  bob: { top: 0.02, side: 0.017, part: 0.022, tip: -0.095 }, bun: { top: 0.009, side: 0.006, back: 1, bun: 1 }, pixie: { top: 0.024, side: 0.012, fringe: 0.034, wave: 0.6 }, set: { top: 0.036, side: 0.03, curl: 1 },
};
const EYES = [[0.075, 0.032, 0.014], [0.075, 0.032, 0.014], [0.05, 0.022, 0.012], [0.12, 0.075, 0.025], [0.085, 0.07, 0.03], [0.10, 0.12, 0.13]];
const SHIRTS = [0xd9dde2, 0xc4d2e0, 0xe6e1d6, 0x9fb4c8, 0x2b2f36, 0x7d2f33];

/** All that a face is made of, from how somebody looked on the pavement. */
export function character(look, cold = true) {
  cold ||= look.kind[3] === SHIRT; // the same face in summer as in the picture that they chose
  const r = dice(look), woman = look.kind[0] < 0.94, grey = look.hair.r > 0.15, long = look.kind[1] > 0.5, dark = look.skin.g < 0.12;
  const one = (...l) => l[Math.floor(r() * l.length)], some = (a) => (r() + r() - 1) * a, shape = {};
  const age = grey ? 0.6 + 0.4 * r() : r() < 0.35 ? 0.25 * r() : 0.05 * r();
  shape.woman = woman ? 0.85 + 0.25 * r() : -0.85 - 0.3 * r();
  shape[woman ? 'oldWoman' : 'oldMan'] = age;
  shape.aged = age * 0.8;
  if (dark) shape.african = 0.6 + 0.3 * r();
  else if (!grey && r() < 0.06) shape.asian = 0.7;
  const weight = some(1) + age * 0.25;
  shape[weight > 0 ? 'heavy' : 'thin'] = Math.abs(weight) * 0.75;
  shape.fat = Math.max(0, weight) * 0.6;
  shape.neckDouble = Math.max(0, weight - 0.3) * 0.7;
  shape[one('round', 'square', 'long', 'taper')] = 0.2 + 0.5 * r();
  for (const [k, a, b = 0] of [['hump', 0.8, woman ? 0.05 : 0.35], ['noseWide', 0.5], ['noseLong', 0.6, 0.1], ['noseDeep', 0.5, 0.1], ['noseTip', 0.6], ['noseBig', 0.5, age * 0.4], ['lips', 0.6, woman ? 0.05 : -0.2], ['mouthWide', 0.6], ['chinWide', 0.6], ['chinOut', 0.6],
    ['chinLong', 0.6], ['jaw', 0.6, woman ? -0.1 : 0.2], ['cheekBones', 0.6], ['cheeks', 0.6], ['eyesBig', 0.3, woman ? 0.05 : -0.1], ['eyesOut', 0.4], ['eyesTilt', 0.7], ['browsUp', 0.6, woman ? 0.2 : -0.1], ['browsOut', 0.5, woman ? -0.2 : 0.2], ['browsTilt', 0.45, -0.1], ['ears', 0.7, 0.1], ['forehead', 0.5]]) shape[k] = b + some(a);
  shape.eyeBags = Math.max(0, some(0.6)) + age * 0.5;
  shape.eyeFold = Math.max(0, some(0.7)) + age * 0.4;
  const hair = woman ? (long ? one('long', 'side', 'bangs', 'long', 'side') : grey ? one('set', 'bob', 'pixie') : one('bob', 'bun', 'pixie', 'bun')) : grey ? one('parted', 'crop', 'back', 'parted', 'buzz') : one('crop', 'parted', 'back', 'curls', 'shaggy', 'crop', 'buzz', 'parted');
  const recede = woman ? 0 : Math.max(0, age * 1.1 - 0.25 * r()) + (r() < 0.2 ? 0.35 : 0), bald = !woman && (grey ? r() < 0.4 : r() < 0.07) ? 0.6 + 0.4 * r() : 0;
  const beard = woman ? 0 : r() < 0.3 ? 0.06 : r() < 0.45 ? 0.32 : r() < 0.6 ? 0.6 : 1;
  const wear = look.kind[3] > 3.5 ? 'jumper' : look.kind[3] > 1.5 ? 'jacket' : cold ? one('coat', 'hood', 'shirt', 'jumper', 'coat') : one('shirt', 'tee', 'tee', 'shirt');
  const made = {
    shape, age, woman, hair: bald ? 'crop' : hair, recede, bald, beard, wear,
    scarf: cold && wear !== 'hood' && r() < (wear === 'coat' ? 0.5 : 0.15) ? new THREE.Color(one(0x7a2430, 0x2c3e55, 0xb9ab90, 0x4b5a3c, 0x3a3a3e, 0xa8763a)) : null,
    under: new THREE.Color(one(...SHIRTS)), eyes: dark ? EYES[0] : one(...EYES),
    glasses: r() < (grey ? 0.55 : 0.2) ? one('round', 'square', 'thin') : r() < 0.06 ? 'sun' : null, frames: new THREE.Color(one(0x0c0b0b, 0x1a0f0a, 0x30180c, 0x54565a)),
    makeup: woman ? 0.35 + 0.65 * r() : 0, lipstick: woman && r() < 0.45 ? new THREE.Color(one(0x8e2230, 0x9c3a40, 0x7c2b3a)) : null, brows: (woman ? 0.6 : 0.85) + 0.25 * r(), seed: r() * 50,
  };
  if (look.kind[3] === SHIRT) return { ...made, wear: 'tee', scarf: null, wears: [], short: 0.3, slim: 0.86, arms: 0.9 };
  if (look.young) return youth(made, look, one);
  return LOOKS[look.guest] ? { ...made, ...LOOKS[look.guest].who } : made;
}

// ---------------------------------------------------------------- the surface of them
const VERTEX = `#include <common>
  attribute vec4 part, blink, open, smile, raise;
  uniform vec4 uMoves, uUnits; uniform vec3 uTurn, uNeck, uEye, uArm, uElbow, uRaise;
  varying vec4 vPart; varying vec3 vP, vE, vN;
  vec3 turned(vec3 p, vec3 a){
    vec3 s = sin(a), c = cos(a);
    p.yz = vec2(c.x * p.y - s.x * p.z, s.x * p.y + c.x * p.z);
    p.xy = vec2(c.z * p.x - s.z * p.y, s.z * p.x + c.z * p.y);
    p.xz = vec2(c.y * p.x + s.y * p.z, c.y * p.z - s.y * p.x);
    return p;
  }
  vec3 lifted(vec3 p, vec3 a){ // turned about a, as far as a is long
    float t = length(a); if (t < .0001) return p;
    vec3 k = a / t; return p * cos(t) + cross(k, p) * sin(t) + k * dot(k, p) * (1. - cos(t));
  }`;
const MOVED = `
  vec3 q = position + blink.xyz * (uMoves.x * uUnits.x) + open.xyz * (uMoves.y * uUnits.y) + smile.xyz * (uMoves.z * uUnits.z) + raise.xyz * (uMoves.w * uUnits.w);
  vPart = part; vP = position; vN = normal;
  vE = position - vec3(uEye.xy, uEye.z * sign(position.z));
  float along = blink.w; // how much of the head's turn it goes along with
  vec3 objectNormal = turned(normal, uTurn * along);
  q = turned(q - uNeck, uTurn * along) + uNeck;
  if (open.w > .004) { q = lifted(q - uElbow, uArm * open.w) + uElbow + uRaise * open.w; objectNormal = lifted(objectNormal, uArm * open.w); } // the arm that holds something`;
const FRAGMENT = `#include <common>
  uniform sampler2D tFace, tNoise; uniform vec3 uSkin, uTop, uLegs, uHair, uIris, uUnder, uScarf, uFrames, uLips, uGaze; uniform vec4 uFace, uCut, uCloth; uniform sampler2D tWord; uniform float uWord; uniform vec2 uStubble; uniform float uSeed, uNight, uFoam, uSilver, uChecks, uYoke; uniform vec4 uShine;
  varying vec4 vPart; varying vec3 vP, vE, vN;
  float slotOf(){ return floor(vPart.x + .01); }`;
const COLOUR = `
  float slot = slotOf(), level = fract(vPart.x + .01), shade = clamp(vPart.y, 0., 1.), height = 0., rough = .8, dull = 1., metal = 0., blouse = 0.; vec3 col = vec3(.5);
  if (slot < .5) {
    // skin: blood close under it on cheeks, nose and ears, then what grows on it and what the years have drawn
    vec4 m = texture2D(tFace, vPart.zw);
    float spots = texture2D(tNoise, vP.zy * 4.3 + uSeed).r, fine = texture2D(tNoise, vP.zy * 21. + vP.x * 9.).g;
    float cheek = smoothstep(.034, .008, length(vec2(abs(vP.z) - .038, (vP.y + .034) * 1.1))) * step(-.05, vP.x), nose = smoothstep(.02, .006, length(vP.zy - vec2(0., -.036))) * step(.0, vP.x);
    float rosy = max(cheek * .75, nose * .65) + .55 * smoothstep(.075, .084, abs(vP.z)) * step(-.06, vP.y);
    col = uSkin * (.9 + .22 * spots) * (.95 + .1 * fine);
    col *= mix(vec3(1.), vec3(1.12, .82, .78), rosy * (.45 + .5 * spots));
    col *= mix(vec3(1.), vec3(.86, .82, .86), smoothstep(.024, .006, length(vec2(abs(vP.z) - .03, (vP.y + .013) * 1.5))) * (.35 + .5 * uFace.x)); // tired eyes
    col *= 1. - vec3(.20, .27, .29) * m.a * uFace.x;
    col *= 1. - uFace.x * .22 * smoothstep(.62, .8, texture2D(tNoise, vP.zy * 9. + uSeed * .7).r);
    col = mix(col, mix(col * vec3(.62, .60, .64), uHair * .8, .45), m.b * min(1., uFace.y * 1.15) * (.55 + .45 * fine));
    if (uStubble.x > 0.) { // a few days old, and the skin shows between the hairs: most of it on the upper lip, at the corners of the mouth, under the lip and on the chin
      float z = abs(vP.z), y = vP.y, across = vP.z - vP.x * sign(vP.z), hairs = texture2D(tNoise, vec2(across * 131. + y * 23., y * 37. - across * 9.) + uSeed).g * .5 + texture2D(tNoise, vec2(across * 97. - y * 31., y * 29. + across * 13.)).g * .5, some = texture2D(tNoise, vec2(across * 61., y * 19.)).g;
      float lip = smoothstep(.0120, .0025, abs(y + .0545 + 9. * z * z)) * smoothstep(.040, .026, z), tail = smoothstep(.0090, .0010, abs(z - .034)) * smoothstep(-.056, -.063, y) * smoothstep(-.094, -.078, y);
      float under = smoothstep(.015, .008, z) * smoothstep(-.0815, -.0850, y), chin = smoothstep(-.086, -.097, y) * smoothstep(.050, .030, z), side = max(smoothstep(0., .022, z - .045 - (y + .060)), smoothstep(.078, .088, z)) * max(smoothstep(-.066, -.056, vP.x), smoothstep(-.052, -.064, y)); // not on the ears
      float much = smoothstep(.15, .6, m.b) * max(max(lip * 1.25, tail), max(max(under * .95, chin * .86), .74 * side)) * (.75 + .5 * some);
      col *= 1. - .22 * much;
      col = mix(col, mix(uHair * .7, vec3(.15, .135, .12), uStubble.y * smoothstep(.42, .62, some)), clamp(much + (hairs - .5) * 3.4, 0., 1.) * smoothstep(0., .25, much) * uStubble.x);
    }
    col = mix(col, uLips * (.85 + .3 * spots), m.g * .85);
    col = mix(col, uHair * .55, m.r * uFace.z);
    float lid = smoothstep(.0215, .0165, length(vE * vec3(.7, 1., .8))) * smoothstep(-.004, .008, vE.y); // the upper lids
    col *= 1. - uFace.w * .45 * lid;
    if (uYoke > 0. && level < .25 && vP.y < -.104 && abs(vP.z) > .060) col = uTop * (.8 + .2 * fine); // a shoulder that the coat leaves bare beside its collar
    height = -m.a * uFace.x * .0009 + fine * .00012;
    rough = .47 + .16 * fine - .06 * smoothstep(.03, .0, abs(vP.z)) + .2 * m.b * uFace.y - m.g * .12;
    if (!gl_FrontFacing || (vP.y - uCut.x - (uCut.y - vP.x) * uCut.z < -.02 && level < .25)) discard; // not its inside, which would catch the sun along every edge. And nothing of it comes through the clothes, but for the hands
  } else if (slot < 1.5 || slot > 8.5 && slot < 9.5) {
    float weave = texture2D(tNoise, vP.zy * 38. + vP.x * 21.).g, slow = texture2D(tNoise, vP.zy * vec2(2.2, 1.3) + vP.x + uSeed).r, mid = texture2D(tNoise, vec2(vP.z * 5. + vP.y * 3.4, vP.y * 2.1 - vP.x * 2.) + uSeed).r;
    float over = vP.y - uCut.x - (uCut.y - vP.x) * uCut.z + uCut.w * max(0., .055 - abs(vP.z)) * step(-.12, vP.x); // above the neckline
    float fleece = step(4.5, uCloth.x);
    col = uTop;
    height = (slow * .010 + mid * .0045) * uCloth.y;
    if (slot < 1.5) {
      if (over > .003) discard;
      if (uWord != 0.) { vec2 w = vec2(.5 - vP.z * uWord / .27, (vP.y + (uWord < 0. ? .190 : .262)) * abs(uWord) / .0675 + .5); if (vP.x > -.14 && min(w.x, w.y) > 0. && max(w.x, w.y) < 1.) col = mix(col, vec3(.86), texture2D(tWord, w).r); } // what is printed on it. The mirror shows no more of them than the collar, so there it stands higher
      if (uCloth.x > 4.5) { // a half zip, open to the breast, with a T-shirt under it, that of the pocket beside it, and the seams from the neck to under the arms, measured on photographs of a real one
        float z = abs(vP.z), y = vP.y, k = clamp((-.187 - y) / .128, 0., 1.), front = step(-.1, vP.x), t = clamp((y + .252) * 10., 0., 1.), gape = .0535 * pow(t, 2.6); // as gape() in costumes.js
        float tape = min(z - gape - .0055, length(vec2(vP.z + .034 - .010 * k, y + .187 + .128 * k)) - .0062), dark = smoothstep(.0003, -.0003, tape) * front, shirt = smoothstep(-.0003, .0003, gape - z) * front;
        float bow = (y + .285) / .13, seam = abs(z - .155 + .09 * bow * bow), sewn = step(-.36, y) * step(.5, vPart.z) * (1. - dark) * (1. - shirt), stitch = mix(step(.4, fract(y * 330. + seam * 160.)), .6, smoothstep(.4, 1.2, fwidth(y * 330.)));
        col *= 1. - .30 * front * smoothstep(.0045, .0, tape);
        col = mix(col, uUnder * (.75 + .5 * smoothstep(.0004, .0010, z + gape)), dark);
        col = mix(col, vec3(.020, .021, .027), .8 * sewn * stitch * smoothstep(.0044, .0036, seam));
        col = mix(col, uScarf * (.35 + .65 * smoothstep(0., .014, gape - z)), shirt);
        height += .0014 * smoothstep(.0006, -.0010, tape) * front * (1. - shirt) - .0012 * sewn * smoothstep(.0050, .0030, seam) - .004 * shirt;
        if (dark + shirt > .5) fleece = 0.;
        height += .016 * smoothstep(.22, .38, vPart.z) * smoothstep(.70, .50, vPart.z) * texture2D(tNoise, vec2(vPart.z * 3.1, (vP.y + vP.x) * .7) + uSeed).r; // the sleeves are thick, and gather at the elbows
      }
      else if (uCloth.x > 3.5 && vPart.z < .80) { col = uUnder * (.9 + .1 * smoothstep(.80, .76, vPart.z)); height = slow * .006 + mid * .003; } // sleeves of the shirt under it
      else if (uCloth.x > 2.5) { // open at the front, with something lighter underneath
        float w = .012 + max(0., over + .16) * .34, z = abs(vP.z) - w;
        if (vP.x > -.1 && z < 0.) { blouse = 1.; col = uUnder; height = slow * .004; float b = abs(vP.z); col *= 1. - .35 * smoothstep(.0016, .0006, abs(b - .008)); col *= .55 + .45 * smoothstep(0., .02, -z); }
        else {
          if (vP.x > -.1) col *= .72 + .28 * smoothstep(0., .004, z);
          if (uCloth.x > 3.5) { float q = abs(fract(vP.y * 17. + .012 * sin(vP.z * 60.)) - .5) * 2.; height += .0075 * sqrt(max(0., 1. - q * q)); col *= .62 + .38 * smoothstep(1., .80, q); col *= .6 + .4 * smoothstep(.80, .83, vPart.z); } // quilted
        }
      } else if (uCloth.x > 1.5) { if (vP.x > -.1) { float b = abs(vP.z - .004); col *= 1. - .45 * smoothstep(.0022, .0010, abs(b - .011)); col *= mix(1., .4, smoothstep(.0052, .0042, length(vec2(vP.z - .002, mod(vP.y + .012, .085) - .042)))); } } // buttons down the front
      else if (uCloth.x > .5) { float s = fract(vP.y * 13. + .2); col = mix(col, uUnder * .85, step(.55, s)); }
    } else {
      if (vPart.z > .5) { col = vPart.z > 1.5 ? uScarf : uUnder; }
      height += (vPart.z > 1.5 ? .0016 * sin(vPart.w * 560.) + slow * .006 : uCloth.x < 1.5 && vPart.z < .5 ? .0009 * sin(vPart.w * 900.) : 0.);
      col *= .82 + .18 * shade;
    }
    if (uChecks > 0. && (slot < 1.5 ? blouse < .5 : vPart.z < .5)) { // tweed: broad bands both ways, and a thin line between them. Round whatever it is on
      vec2 on = vec2(atan(vP.z, vP.x + .09) * (vP.y > -.12 ? .115 : .24), vP.y + (vP.y > .09 ? vP.x * .5 : 0.)) / .034, f = abs(fract(on) - .5), g = abs(fract(on + .5) - .5);
      float fat = .5 * (smoothstep(.27, .24, f.x) + smoothstep(.27, .24, f.y)), thin_ = max(smoothstep(.045, .025, g.x), smoothstep(.045, .025, g.y));
      col = mix(col, uScarf, fat * (.75 + .25 * step(.5, fract((on.x + on.y) * 9.))));
      col = mix(col, vec3(.34, .09, .03), .7 * thin_);
    }
    if (slot > 1.5) {
      if (vPart.z > .5) fleece = 0.;
    }
    if (fleece > .5) { // knitted of a dark, a red and here and there a light yarn, and brushed
      vec2 on = vec2(vP.z, vP.y - vP.x);
      float yarn = texture2D(tNoise, mat2(.81, .59, -.59, .81) * on * 118.).r * .4 + texture2D(tNoise, mat2(.92, -.39, .39, .92) * on * 67.).g * .35 + texture2D(tNoise, mat2(.34, .94, -.94, .34) * on * 41.).r * .25;
      col *= mix(.46, 1.10, smoothstep(.38, .54, yarn));
      col = mix(col, col * 1.4 + vec3(.030, .016, .012), smoothstep(.55, .64, yarn));
      float rib = sin(vP.z * 2900.) * (1. - smoothstep(.8, 2.4, fwidth(vP.z * 2900.)));
      col *= 1. + .13 * rib;
      height += yarn * .0004 + rib * .00012;
    }
    float end = slot < 1.5 && uCloth.w > 1.1 ? uCloth.w - 1. : -1.; // where a short sleeve ends
    if (vPart.z < end) { col = uSkin * (.92 + .16 * mid) * (.95 + .1 * weave) * (.6 + .4 * smoothstep(end, end - .05, vPart.z)); height = 0.; rough = .5; }
    else {
      col *= (.72 + .5 * weave) * (.82 + .3 * slow) * (1. - .3 * step(vPart.z, end + .030) * step(end + .024, vPart.z));
      height += weave * .0004;
      rough = .92 - uCloth.z;
    }
  } else if (slot < 2.5) {
    col = uLegs * (.75 + .5 * texture2D(tNoise, vP.xz * 30.).g);
    height = texture2D(tNoise, vP.xz * 4. + vP.y).r * .008;
    rough = .93;
  } else if (slot < 3.5) {
    // hair: every shell keeps only the locks that reach it, and the outermost only their tips. shade: how far inside the hairline
    float lock = texture2D(tNoise, vPart.zw * vec2(1., .16) + uSeed).r, thin = texture2D(tNoise, vPart.zw * vec2(5., .4) + uSeed).g;
    if (lock * .55 + thin * .62 < level * .5 + .14 * step(.005, level) - .08 || smoothstep(.22, .78, thin * .7 + lock * .3) < 1. - shade * 1.15) discard;
    vec3 n = normalize(vN);
    float ring = (smoothstep(.34, .0, abs(n.y - .55 + (thin - .5) * .5)) + .4 * smoothstep(.3, .0, abs(n.y - .06 + (thin - .5) * .5))) * (.4 + 1.2 * thin);
    col = (uHair + .004) * (.35 + .95 * thin) * (.55 + .65 * level) * (1. + 1.2 * ring) + ring * .009;
    height = thin * .0016 + lock * .003;
    col = mix(col, vec3(.13, .12, .11) * (.5 + thin), uStubble.y * .8 * smoothstep(.052, .066, abs(vP.z)) * smoothstep(.075, .045, vP.y) * step(-.09, vP.x));
    shade = .45 + .55 * level;
    rough = .5;
  } else if (slot < 4.5) {
    // white, iris with its dark rim, pupil. The lid throws a shadow on it
    vec3 e = normalize(vE);
    float a = acos(clamp(dot(e, uGaze), -1., 1.)), spoke = texture2D(tNoise, vec2(atan(e.y - uGaze.y, e.z - uGaze.z) * 1.6, a * .6)).g;
    float red = smoothstep(.45, 1.1, a);
    col = mix(vec3(.60, .565, .53), vec3(.50, .33, .28), red * .5);
    vec3 iris = uIris * (.55 + 1.3 * spoke) * mix(1.5, .8, smoothstep(.16, .40, a));
    iris *= mix(1., .22, smoothstep(.36, .44, a));
    col = mix(iris, col, smoothstep(.425, .475, a));
    col *= smoothstep(.145, .185, a) * .985 + .015;
    shade = min(1., shade * .5 + .62 * smoothstep(.0085, .0005, vE.y));
    rough = a < .5 ? .06 : .22;
  } else if (slot < 5.5) { if (vPart.z < .5 && !gl_FrontFacing) discard; col = mix(vec3(.16, .035, .03), vec3(.62, .57, .48), step(.5, vPart.z)) ; shade = vPart.z > .5 ? .5 * smoothstep(.027, .017, abs(vP.z)) : .3; rough = .35; }
  else if (slot < 6.5) { if (length(vE) > .0152 + .004 * (.3 + .7 * uFace.w) * (.5 + .5 * abs(fract(vP.z * (uFace.w > 1.2 ? 640. : 330.)) * 2. - 1.))) discard; col = vec3(.012, .009, .008); rough = .7; }
  else if (slot < 7.5) col = uFrames, rough = .28;
  else if (slot < 8.5) col = vec3(.012, .013, .016), rough = .08;
  else {
    // a thing in its own colour, or a single hair of one
    col = vPart.yzw; shade = 1.; rough = max(.04, level);
    if (slot < 11.5) { if (col.r < 0.) { col.r = -col.r; metal = .92; } }
    else {
      // a lock of hair. y: whose, and how light; z: across it; w: how far along, and which one
      float kind = floor(vPart.y), tone = fract(vPart.y), k = mod(vPart.w, 2.), id = floor(vPart.w * .5), a = vPart.z;
      vec4 h = texture2D(tNoise, vec2(a * (kind < .5 ? .15 : kind < 1.5 ? .34 : .30) + id * .371, k * (kind < .5 ? .10 : .16) + id * .613)), g = texture2D(tNoise, vec2(a * .08 + id * .77, k * .05 + id * .29));
      float s = clamp(.5 + (h.g - .5) * 1.5, 0., 1.);
      if (k > .62 + .55 * s || 1. - abs(a) < (.10 + .55 * k * k) * (1.25 - s) * step(abs(a), 1.01) - .06 || kind > .5 && s < (kind < 1.5 ? .68 : .30) * k) discard;
      if (kind < .5) col = uHair * mix(.30, 2.9, smoothstep(.28, .80, s * .62 + tone * .46));
      else if (kind < 1.5) col = (uCloth.w > .5 ? uScarf : uTop) * (.60 + .5 * s) * (.82 + .22 * tone);
      else {
        vec3 n = normalize(vN);
        float ring = (smoothstep(.36, .0, abs(n.y - .52 + (s - .5) * .5)) + .5 * smoothstep(.3, .0, abs(n.y - .02 + (s - .5) * .5))) * (.3 + 1.2 * s);
        col = (uHair + .003) * (.42 + 1.05 * s) * (.72 + .5 * tone) * (1. + .9 * ring) + ring * .006;
      }
      shade = level * 1.1 * (.72 + .28 * g.r); rough = kind > .5 && kind < 1.5 ? .85 : .46; height = kind > .5 && kind < 1.5 ? 0. : s * .0011;
      if (kind < .5) col = mix(col, vec3(.80, .66, .47), uFoam * smoothstep(.026, .014, abs(vP.z) + (s - .5) * .012) * smoothstep(-.052, -.060, vP.y)); // what a sip leaves on it
    }
  }
  if (uSilver > 0. && (slot < 3.5 || slot > 5.5 && slot < 6.5 || slot > 8.5 && slot < 9.5 || slot > 11.5)) { // painted all over, and it has cracked where he moves after all
    float was = dot(col, vec3(.3, .6, .1)) / max(.02, dot(slot < .5 ? uSkin : slot < 3.5 && slot > 2.5 || slot > 11.5 ? uHair : slot < 2.5 && slot > 1.5 ? uLegs : uTop, vec3(.3, .6, .1))), worn = texture2D(tNoise, vP.zy * 13. + vP.x * 7.).r;
    col = vec3(.47, .49, .52) * clamp(.35 + .6 * was, .2, 1.15) * (.86 + .22 * worn);
    metal = .74; rough = slot < .5 ? .40 + .14 * worn : .46 + .2 * worn;
  }
  diffuseColor.rgb = col;`;
const BUMP = `
  if (slot > 11.5) normal = normalize(vNormal); // a lock looks the same from both sides
  {
    vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), g1 = cross(py, normal), g2 = cross(normal, px);
    float det = dot(px, g1) * (float(gl_FrontFacing) * 2. - 1.);
    vec3 slope = sign(det) * (clamp(dFdx(height), -.004, .004) * g1 + clamp(dFdy(height), -.004, .004) * g2);
    normal = normalize(abs(det) * normal - slope);
  }`;
const LIGHT = `
  {
    // light that comes round a corner of the skin has been through blood
    vec3 dim = slot < .5 ? pow(vec3(shade), vec3(.86, 1.02, 1.08)) : vec3(shade);
    if (slot < .5) dim = mix(dim, vec3(1.), .3 * smoothstep(-.085, -.12, vP.y)); // the throat, not a hole
    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.030, .029, .031) * uNight * (.6 + .4 * vN.x); // what the instruments and the shop windows give
    reflectedLight.indirectDiffuse *= dim; reflectedLight.directDiffuse *= min(vec3(1.), dim * 1.8);
    reflectedLight.indirectSpecular *= shade * shade; reflectedLight.directSpecular *= shade;
    if (uShine.w > 0.) { // light from what she holds in front of her face
      float lit = .3 + 1.5 * uNight;
      vec3 to = uShine.xyz - vP; float far = dot(to, to);
      reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .93, .88) * lit * max(0., dot(normalize(vN), to / sqrt(far))) * .022 / (far + .006) * (slot > 9.5 && slot < 11.5 ? 0. : 1.);
      if (slot > 10.5 && slot < 11.5) reflectedLight.indirectDiffuse += col * (.5 + .35 * lit);
    }
    if (slot > 2.5 && slot < 3.5 || slot > 11.5) { vec3 own = .22 + uHair * 1.2; reflectedLight.directSpecular *= own; reflectedLight.indirectSpecular *= own; } // it shines in its own colour
  }`;

function surface() {
  const white = () => ({ value: new THREE.Color(1, 1, 1) }), m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 });
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;
  m.userData.u = {
    tFace: { value: blank }, tNoise: U.noise, uNight: U.night, uMoves: { value: new THREE.Vector4() }, uUnits: { value: new THREE.Vector4() }, uTurn: { value: new THREE.Vector3() }, uNeck: { value: new THREE.Vector3(-0.085, -0.1, 0) },
    uEye: { value: new THREE.Vector3(0, 0, 0.031) }, uGaze: { value: new THREE.Vector3(1, 0, 0) }, uSkin: white(), uTop: white(), uLegs: white(), uHair: white(), uIris: white(), uUnder: white(), uScarf: white(), uFrames: white(), uLips: white(),
    uFace: { value: new THREE.Vector4() }, // years, beard, brows, make-up
    uCut: { value: new THREE.Vector4() }, // the neckline: height, where that is measured, how it climbs to the back, how deep a V
    uCloth: { value: new THREE.Vector4() }, // 0 plain 1 stripes 2 buttons 3 open; folds; how much it shines; 1 if the fur on it has a colour of its own, more if the sleeves are short: 1 and how far from the wrist they end
    uStubble: { value: new THREE.Vector2() }, // how strong a beard of a few days is, and how grey that and the temples are
    uSeed: { value: 0 }, uArm: { value: new THREE.Vector3() }, uElbow: { value: new THREE.Vector3() }, uRaise: { value: new THREE.Vector3() }, // how the arm that holds something is turned, and about where
    uSilver: { value: 0 }, uChecks: { value: 0 }, uYoke: { value: 0 }, // 1 each: painted silver from head to foot; what they wear is checked, in uScarf; the shoulders beside the collar belong to the coat
    tWord: { value: blank }, uWord: { value: 0 }, // what stands on their shirt, and how much smaller than 27 cm: below 0 to be read in a mirror, 0 for nothing
    uFoam: { value: 0 }, uShine: { value: new THREE.Vector4() }, // on a moustache; and a light: where, and how bright
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', VERTEX).replace('#include <beginnormal_vertex>', MOVED).replace('#include <begin_vertex>', 'vec3 transformed = q;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', FRAGMENT).replace('#include <color_fragment>', COLOUR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;').replace('#include <normal_fragment_maps>', BUMP).replace('#include <aomap_fragment>', LIGHT);
  };
  return m;
}

// ---------------------------------------------------------------- putting somebody together
/** The model, once it has been read. */
export function read(buf) {
  const n = new DataView(buf).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)).trim()), base = 4 + n;
  const KIND = { at: Int16Array, slot: Uint8Array, ao: Uint8Array, skullAt: Uint8Array, collarAt: Uint8Array, headShare: Uint8Array };
  const get = (k) => { const [o, size] = info.table[k]; return new (KIND[k] || (k.endsWith('D') ? Int8Array : Uint16Array))(buf, base + o, size); };
  const M = { ...info, moves: {}, shapes: {} };
  for (const k of ['at', 'from', 'index', 'slot', 'ao', 'spot', 'skull', 'skullAt', 'collar', 'collarAt', 'headShare']) M[k] = get(k);
  for (const kind of ['shapes', 'moves']) for (const k in info[kind]) M[kind][k] = { ids: get(k + 'I'), d: get(k + 'D'), unit: info[kind][k] };
  return M;
}

/** Collects triangles; everything ends up in one shape, drawn at once. */
export class Pile {
  p = []; n = []; part = []; along = []; from = []; idx = []; lift = {};
  /** rows by columns of { p, n, part }. lift: how far it goes along with the arm. from: the point of the body whose expressions it shares, or -1. */
  grid(rows, closed, along = 1, lift = 0) {
    const C = rows[0].length, base = this.along.length;
    if (lift) for (let i = 0; i < rows.length * C; i++) this.lift[base + i] = lift;
    for (const row of rows) for (const q of row) this.p.push(...q.p), this.n.push(...q.n), this.part.push(...q.part), this.along.push(q.along ?? along), this.from.push(q.from ?? -1);
    for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < (closed ? C : C - 1); c++) {
      const a = base + r * C + c, b = base + r * C + ((c + 1) % C), d = a + C, e = b + C;
      if (rows[r][c].off && rows[r + 1][c].off && rows[r][(c + 1) % C].off && rows[r + 1][(c + 1) % C].off) continue;
      this.idx.push(a, b, d, b, e, d);
    }
  }
  /** Smooth normals for a grid that has none yet. out: a place inside it. */
  smooth(rows, closed) {
    const R = rows.length, C = rows[0].length, at = (r, c) => rows[Math.min(R - 1, Math.max(0, r))][closed ? (c + C) % C : Math.min(C - 1, Math.max(0, c))].p;
    rows.forEach((row, r) => row.forEach((q, c) => {
      const a = at(r, c + 1), b = at(r, c - 1), d = at(r + 1, c), e = at(r - 1, c), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [d[0] - e[0], d[1] - e[1], d[2] - e[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
      q.n = n.map((k) => k / l);
    }));
    return rows;
  }
}
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** One person, in steps: { g, eye }, the shape and the middle of the right eye. */
export function* build(M, who, face) {
  // ---- the body: one shape after the other on top of the average
  const count = M.at.length / 3, P = new Float32Array(count * 3);
  for (let i = 0; i < P.length; i++) P[i] = M.at[i] * M.fine;
  for (const k in who.shape) {
    const s = M.shapes[k], w = who.shape[k] * s.unit;
    for (let i = 0; i < s.ids.length; i++) for (let c = 0; c < 3; c++) P[s.ids[i] * 3 + c] += s.d[i * 3 + c] * w;
  }
  if (who.sculpt) yield* sculpt(P, who.sculpt);
  yield;
  const hands = 1 + Math.max(...M.shapes.woman.ids); // the last points of the body, which keep their shape whoever it is
  const N = new Float32Array(P.length), ix = M.index, F = M.from, of = (slot) => { const T = []; for (let i = 0; i < ix.length; i += 3) if (M.slot[ix[i]] === slot) T.push([F[ix[i]], F[ix[i + 1]], F[ix[i + 2]]]); return T; };
  const isLeft = (f) => f >= hands && M.at[f * 3 + 2] < 0, arm = who.holds && grip(who, P, hands, isLeft), guest = arm || who.wears, tris = guest && of(TOP), left = arm ? sleeve(P, tris, -1) : new Map(); // one of the rare guests: src/cab/guests.js
  if (arm) tuck(P, left, arm, who.thick ? -0.02 : 1);
  const bare = who.short && [-1, 1].map((side) => sleeve(P, tris, side));
  if (bare) bare.forEach((all, i) => strip(P, all, i * 2 - 1));
  if (who.slim) bare?.forEach((all) => slimmer(P, all, who.arms));
  if (who.slim) for (let i = 0; i < count; i++) P[i * 3 + 2] *= lerp(1, who.slim, sm(-0.13, -0.20, P[i * 3 + 1])); // narrower shoulders, and all below them
  if (who.knees) for (let i = 0; i < count; i++) if (P[i * 3 + 1] < -0.6) P[i * 3 + 2] *= lerp(1, who.knees, sm(0, 0.25, P[i * 3])); // closer together: beside the driver there is the tunnel between the seats
  for (let i = 0; i < ix.length; i += 3) {
    const a = F[ix[i]] * 3, b = F[ix[i + 1]] * 3, c = F[ix[i + 2]] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const q of [a, b, c]) (N[q] += x), (N[q + 1] += y), (N[q + 2] += z);
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; (N[i] /= l), (N[i + 1] /= l), (N[i + 2] /= l); }
  yield;
  /** A net that lies on the body, wherever that is by now. */
  const net = (ids, at, [R, C]) => Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => {
    const o = (r * C + c) * 3, p = [0, 0, 0], n = [0, 0, 0], sum = at[o] + at[o + 1] + at[o + 2];
    for (let k = 0; k < 3; k++) for (let x = 0; x < 3; x++) (p[x] += (P[ids[o + k] * 3 + x] * at[o + k]) / sum), (n[x] += N[ids[o + k] * 3 + x] * at[o + k]);
    return { p, n: unit(n) };
  }));
  const cloth = who.thick ?? { tee: 0.003, jumper: 0.006, shirt: 0.004, vest: 0.006, jacket: 0.009, coat: 0.013, hood: 0.010 }[who.wear], out = new Pile(), [low, mid, climbs] = cutOf(who), fit = (x, y) => lerp(0.3, 1, sm(0.01, -0.07, y - low - (mid - x) * climbs)); // a thick coat is not as thick at the neck
  for (let i = 0; i < F.length; i++) {
    const f = F[i], s = M.slot[i], k = s === TOP ? (who.thick ? lerp(0.004, cloth, sm(0.03, 0.20, left.get(f) ?? 1)) * fit(P[f * 3], P[f * 3 + 1]) : cloth) : s === 2 ? 0.006 : 0;
    out.p.push(P[f * 3] + N[f * 3] * k, P[f * 3 + 1] + N[f * 3 + 1] * k, P[f * 3 + 2] + N[f * 3 + 2] * k);
    out.n.push(N[f * 3], N[f * 3 + 1], N[f * 3 + 2]);
    if (who.gloves && f >= hands && s === SKIN) out.part.push(10.75, ...who.gloves.toArray());
    else out.part.push(f < hands ? s : 0.5, M.ao[i] / 255, M.spot[i * 2] / 65535, M.spot[i * 2 + 1] / 65535);
    out.along.push(s === TOP || s === 2 ? 0 : M.headShare[f] / 255), out.from.push(f);
  }
  for (let i = 0; i < ix.length; i += 3) if (!who.suit || (M.slot[ix[i]] !== TOP && !(F[ix[i]] >= hands && M.slot[ix[i]] === SKIN))) out.idx.push(ix[i], ix[i + 1], ix[i + 2]); // inside a whole suit there are no arms to be seen
  yield;
  const skull = net(M.skull, M.skullAt, M.skullGrid), collar = net(M.collar, M.collarAt, M.collarGrid);
  if (guest) {
    const r = dice({ size: who.seed / 100 }), right = (who.wear === 'vest' || who.wear === 'zip') && sleeve(P, tris, 1), front = [...new Set(of(SKIN).flat())].filter((i) => i < hands && P[i * 3] > -0.03 && P[i * 3 + 1] > -0.13);
    for (let i = 0; i < F.length; i++) {
      const f = F[i];
      if (bare && M.slot[i] === TOP) out.part[i * 4 + 2] = Math.min(1, (bare[0].get(f) ?? bare[1].get(f) ?? 1) / 0.6);
      if (arm && M.slot[i] === TOP) (out.lift[i] = goes(left.get(f))), right && (out.part[i * 4 + 2] = Math.min(1, (left.get(f) ?? right.get(f) ?? 1) / 0.6));
      else if (arm && M.slot[i] === SKIN && f >= hands) isLeft(f) ? (out.lift[i] = 1) : (out.p[i * 3 + 1] += who.hand ?? 0.012);
    }
    if (arm) {
      const palm = F.findIndex((f) => isLeft(f));
      cuff(out, who, arm, [M.spot[palm * 2] / 65535, M.spot[palm * 2 + 1] / 65535]);
      hold(out, who, arm, r);
      yield;
    }
    const [y0, x0, climb] = cutOf(who), above = ([x, y]) => y - y0 - (x0 - x) * climb;
    yield* grow(out, who, { P, N, front, cloth: tris, thick: cloth, fit: who.thick ? fit : () => 1, left, r, skull, collar, above, arm, edge: (p) => p.y - hairline(who, (Math.atan2(Math.abs(p.z), p.x + 0.082) * 180) / Math.PI), open: (p) => above(p) > -0.004 || (p[0] > -0.1 && Math.abs(p[2]) < 0.016 + Math.max(0, above(p) + 0.16) * 0.34) });
    yield;
  }
  yield* hair(out, skull, who);
  if (who.beard > 0.9) yield* beard(out, M, P, N, face, who.trim);
  yield;
  dress(out, collar, who, who.thick ? cloth * 0.4 : cloth);
  const eye = eyesOf(M, P);
  if (who.glasses) glasses(out, eye, who);
  yield;

  const g = new THREE.BufferGeometry(), V = out.along.length, set = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm));
  set('position', new Float32Array(out.p), 3);
  set('normal', Int8Array.from({ length: V * 4 }, (_, i) => (i % 4 === 3 ? 0 : Math.round(out.n[(i >> 2) * 3 + (i % 4)] * 127))), 4, true);
  set('part', new Float32Array(out.part), 4);
  for (const k of MOVES) {
    yield;
    const a = new Int8Array(V * 4), all = new Int8Array(count * 3), { ids, d } = M.moves[k];
    for (let i = 0; i < ids.length; i++) for (let c = 0; c < 3; c++) all[ids[i] * 3 + c] = d[i * 3 + c];
    for (let i = 0; i < V; i++) {
      if (out.from[i] >= 0) for (let c = 0; c < 3; c++) a[i * 4 + c] = all[out.from[i] * 3 + c];
      if (k === 'blink') a[i * 4 + 3] = Math.round(out.along[i] * 127);
      if (k === 'open') a[i * 4 + 3] = Math.round((out.lift[i] || 0) * 127);
    }
    set(k, a, 4, true);
  }
  g.setIndex(new THREE.BufferAttribute(V > 65535 ? new Uint32Array(out.idx) : new Uint16Array(out.idx), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -0.4, 0), 0.9);
  return { g, eye, arm };
}

// ---------------------------------------------------------------- hair
/** How low hair grows, in metres above the eyes, by how far round from the front (degrees). */
const LINE = [[0, 0.066], [22, 0.064], [40, 0.056], [54, 0.038], [64, 0.012], [74, -0.014], [84, -0.020], [92, 0.004], [104, 0.018], [120, 0.010], [134, -0.030], [150, -0.064], [180, -0.072]];
const hairline = (who, a) => line(LINE, a) + who.recede * (0.020 * sm(6, 28, a) * sm(62, 40, a) + 0.022 * sm(75, 20, a));
function* hair(out, skull, who) {
  const S = STYLES[who.hair], C = skull[0].length, seed = who.seed, wob = (a, b, c) => Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 7 + b * 60 + seed * 2) * 0.3 + Math.sin(b * 130 + c * 4 + seed * 3) * 0.2;
  const angle = (c) => { const a = (c / C) * 360; return a > 180 ? 360 - a : a; };
  const lay = skull.map((row, r) => row.map(({ p, n }, c) => {
    const a = angle(c), up = sm(0.0, 0.075, p[1]), front = sm(75, 20, a);
    let edge = p[1] - hairline(who, a);
    if (who.bald) edge = Math.min(edge, lerp(0.075, 0.035, who.bald) + 0.01 * sm(60, 140, a) - p[1]);
    let t = lerp(S.side, S.top, up) * (1 - 0.5 * Math.min(1, who.recede)) * (1 + 0.16 * wob((c / C) * 6.283, p[1], r) * (S.curl ? 1.6 : 1));
    if (S.part !== undefined && p[0] > -0.13) t *= 0.35 + 0.65 * sm(0.0, 0.022, Math.abs(p[2] - S.part)) + 0.25 * sm(0.02, 0.05, S.part - p[2]) * (S.part > 0.01);
    if (S.back) t *= 1 + 0.35 * front * up;
    t *= 0.1 + 0.9 * sm(0, S.top < 0.013 ? 0.025 : 0.05, edge) ** 0.8;
    const comb = S.back ? [-0.5, 0.25, 0] : S.fringe ? [0.45, -0.1, 0] : S.part ? [0.1, 0, p[2] < S.part ? -0.25 : 0.25] : [0.12, 0, 0];
    return { p, n, a, t, edge, dir: unit(add(n, comb, up)) };
  }));
  const u = (c) => (c / C) * 9, layers = who.bald ? 3 : S.top < 0.006 ? 4 : LAYERS;
  for (let l = 0; l < layers; l++) {
    yield;
    const k = l / layers, deep = (l + 0.12) / (layers - 0.88);
    out.grid(lay.map((row, r) => [...row, row[0]].map((q, c) => {
      const aside = S.part === undefined ? 0 : sm(-0.12, -0.07, q.p[0]) * sm(0.0, 0.04, q.p[1]); // parted hair lies across the head, the rest runs down from the crown
      return {
        p: add(q.p, q.dir, 0.0004 + q.t * deep ** 0.85), n: q.n, off: q.edge < -0.002, along: 1,
        part: [HAIR + k * 0.97, q.edge / (S.curl ? 0.016 : 0.022), lerp(u(c) + (S.curl ? Math.sin(r * 1.9 + c) * 0.25 : 0), q.p[0] * 17, aside), lerp(r * 0.17 * (S.curl ? 2.4 : 1), Math.abs(q.p[2] - (S.part || 0)) * 13, aside)],
      };
    })));
  }
  /** Hair that hangs: from where it lies on the head straight down. The inner layers reach further to the front, so that it has a round edge there. */
  const hang = function* (from, to, start, tip, wide, layers) {
    for (let l = 0; l < layers; l++) {
      yield;
      const reach = from > 0 ? from + 13 * (1 - l / (layers - 1)) ** 1.5 : 0, cols = [];
      for (let c = 0; c < C; c++) if (angle(c) >= reach && angle(c) <= to) cols.push(c);
      if (!from) cols.sort((a, b) => ((a + C / 2) % C) - ((b + C / 2) % C));
      const ROWS = 11, grid = Array.from({ length: ROWS }, (_, k) => cols.map((c) => {
        const a = angle(c), col = lay.map((row) => row[c]);
        let q = col[0];
        for (const s of col) if (s.p[1] >= start(a) || Math.hypot(s.p[0] + 0.082, s.p[2]) < 0.055) q = s;
        const t = k / (ROWS - 1), s = add(q.p, q.dir, q.t * (1 - (l / layers) * 0.8)), dx = s[0] + 0.082, dz = s[2], R0 = Math.hypot(dx, dz), y = lerp(s[1], tip(a) + (from ? 0.012 : 0.009) * wob(c * 1.7, 0, l * 0.15), t);
        const below = Math.max(1, col.findIndex((v) => v.p[1] < y)), [v, w] = [col[below - 1], col[below]].map(({ p }) => [p[1], Math.hypot(p[0] + 0.082, p[2])]);
        const under = lerp(w[1], v[1], Math.min(1, Math.max(0, (y - w[0]) / (v[0] - w[0] || 1)))) + 0.003 + (layers - l) * 0.0015; // never inside the head
        const wave = (S.wave || 0) * 0.005 * Math.sin(t * 9 + c * 0.35 + seed) * sm(0.1, 0.4, t), ear = 0.010 * sm(76, 92, a) * sm(130, 110, a) * sm(0, 0.25, t) * sm(1, 0.5, t);
        const R = Math.max(under, from ? lerp(R0, wide(a), sm(0, 0.8, t)) + ear + wave - l * 0.0048 * sm(0, 0.2, t) : lerp(R0 - 0.004, 0, sm(0, 0.25, t)));
        const side = from ? 0.5 + (0.6 * Math.min(12, a - reach)) / 12 : 0.5 + 0.6 * sm(to, to - 12, a);
        return { p: [-0.082 + (dx / R0) * R, y, (dz / R0) * R], along: tip(a) < -0.12 ? 1 - 0.8 * sm(0.4, 1, t) : 1, part: [HAIR + (1 - l / layers) * (from ? 0.42 : 0.5), Math.min(1.1, (1 - t) * (from ? 2.6 : 1.7)) * side, u(from || c <= C / 2 ? c : c - C) + l * (from ? 0.37 : 0.06), 2 + t * 2.4] };
      }));
      out.grid(out.smooth(grid));
    }
  };
  if (S.tip) yield* hang(46, 180, (a) => line([[46, 0.052], [75, 0.035], [180, 0.0]], a), (a) => S.tip - 0.02 * sm(110, 60, a) * (S.tip < -0.12), (a) => (S.tip < -0.12 ? line([[46, 0.100], [100, 0.108], [140, 0.114], [180, 0.118]], a) : line([[46, 0.086], [100, 0.096], [180, 0.096]], a)), SMALL ? 4 : 7);
  if (S.fringe) yield* hang(0, 58, () => 0.105, (a) => S.fringe - 0.01 - 0.02 * sm(36, 58, a), () => 0.09, SMALL ? 3 : 5);
  if (S.bun) {
    const mid = add(lay[4][C / 2].p, [-0.012, 0.034, 0]);
    for (let l = 0; l < 3; l++) out.grid(out.smooth(Array.from({ length: 11 }, (_, r) => Array.from({ length: 21 }, (_, c) => {
      const v = (r / 10) * Math.PI, w = (c / 20) * Math.PI * 2, R = 0.034 + l * 0.002 + 0.002 * Math.sin(w * 3 + v * 4);
      return { p: [mid[0] + Math.sin(v) * Math.cos(w) * R, mid[1] + Math.cos(v) * R * 0.85, mid[2] + Math.sin(v) * Math.sin(w) * R * 1.1], part: [HAIR + l * 0.2, 1.2, c * 0.14 + r * 0.2, r * 0.3] };
    }))));
  }
}
/** A full beard: shells again, on that part of the skin where the picture says that one grows. */
function* beard(out, M, P, N, face, trim = 1) {
  const dens = (i) => { const x = Math.floor((M.spot[i * 2] / 65535) * 511), y = Math.floor((M.spot[i * 2 + 1] / 65535) * 511); return face.data[(y * 512 + x) * 4 + 2] / 255; };
  const near = new Map(), T = [];
  for (let i = 0; i < M.index.length; i += 3) {
    const t = [M.index[i], M.index[i + 1], M.index[i + 2]];
    if (t.every((v) => M.slot[v] === SKIN && M.spot[v * 2] && (near.has(v) || near.set(v, dens(v)).get(v) >= 0)) && t.some((v) => near.get(v) > 0.2) && t.every((v) => P[M.from[v] * 3 + 1] > -0.128) && !t.some((v) => P[M.from[v] * 3] < -0.05 && P[M.from[v] * 3 + 1] > -0.035)) T.push(t);
  }
  const layers = SMALL ? 3 : 6;
  for (let l = 0; l < layers; l++) {
    yield;
    const base = out.along.length, id = new Map(), k = (l + 1) / layers;
    for (const t of T) for (const v of t) {
      if (!id.has(v)) {
        const f = M.from[v], d = Math.min(1, near.get(v) * 1.5), y = P[f * 3 + 1], h = (0.004 + 0.007 * sm(-0.05, -0.1, y)) * trim * d * k;
        id.set(v, base + id.size);
        out.p.push(P[f * 3] + N[f * 3] * h, P[f * 3 + 1] + N[f * 3 + 1] * h - h * 0.35, P[f * 3 + 2] + N[f * 3 + 2] * h), out.n.push(N[f * 3], N[f * 3 + 1], N[f * 3 + 2]);
        out.part.push(HAIR + 0.12 + k * 0.6, d, P[f * 3 + 2] * 14 + 3, y * 3), out.along.push(M.headShare[f] / 255), out.from.push(f);
      }
      out.idx.push(id.get(v));
    }
  }
}

// ---------------------------------------------------------------- clothes and glasses
const CUT = { tee: [-0.150, 0], jumper: [-0.143, 0], shirt: [-0.140, 0.55], vest: [-0.140, 0.55], jacket: [-0.138, 0.5], zip: [-0.150, 0], coat: [-0.138, 0.5], hood: [-0.146, 0] };
const FRONT = -0.055, CLIMB = 0.34;
export const cutOf = (who) => [CUT[who.wear][0], FRONT, CLIMB, CUT[who.wear][1]];
function dress(out, net, who, thick) {
  const R = net.length, C = net[0].length, [y0] = CUT[who.wear];
  /** Where the neckline crosses each line of the net: the place, outwards, and up along the neck. lift: so much higher. */
  const ring = (lift = 0) => Array.from({ length: C }, (_, c) => {
    const over = (q) => q.p[1] - y0 - lift - (FRONT - q.p[0]) * CLIMB;
    let r = 1;
    while (r < R - 1 && over(net[r][c]) > 0) r++;
    const a = net[r - 1][c], b = net[r][c], oa = over(a), ob = over(b), k = Math.min(1, Math.max(0, oa / (oa - ob || 1)));
    return { p: a.p.map((v, i) => lerp(v, b.p[i], k)), n: unit(a.n.map((v, i) => lerp(v, b.n[i], k))), up: unit(add(a.p, b.p, -1)), a: (c / C) * 360 > 180 ? (c / C) * 360 - 360 : (c / C) * 360 };
  });
  /** A strip round the neck: section(angle) gives [up, out] pairs. kind: 0 like the rest, 1 what is worn under it, 2 the scarf. */
  const strip = (at, section, kind) => {
    const line = [...at].sort((a, b) => a.a - b.a);
    line.push(line[0]);
    const S = line.map((q, i) => section(i === line.length - 1 ? 180 : q.a)), rows = S[0].map((_, k) => line.map((q, i) => ({
      p: add(add(q.p, q.up, S[i][k][0]), q.n, S[i][k][1] + thick), part: [CUFF, 0.75 + 0.25 * Math.min(1, S[i][k][1] * 90), kind, (kind === 2 ? S[i][k][0] : 0) + (i / line.length) * (kind === 2 ? 0.02 : 0.45)],
    })));
    out.grid(out.smooth(rows), false, 0.12);
  };
  const roll = (r, up) => () => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [up + Math.sin(a) * r * 2.6, Math.cos(a) * r]; });
  const at = ring();
  if (who.wear === 'tee') strip(at, roll(0.0022, 0), 0);
  if (who.wear === 'jumper') strip(at, roll(0.005, 0.003), 0);
  const gap = (open) => at.filter((q) => Math.abs(q.a) > open);
  if (who.wear === 'shirt' || who.wear === 'vest') split(gap(9), 9, (l, s) => collarSide(l, s, 0.030, 0.036, 0.052, who.wear === 'vest' ? 1 : 0));
  if (who.wear === 'vest') split(gap(26), 26, (l, s) => collarSide(l, s, 0.034, 0.012, 0.016, 0, 0.012));
  if ((who.wear === 'jacket' || who.wear === 'coat') && !who.fur && !who.ruff) {
    split(gap(9), 9, (l, s) => collarSide(l, s, 0.028, 0.032, 0.044, 1));
    split(gap(24), 24, (l, s) => collarSide(l, s, who.wear === 'coat' ? 0.040 : 0.026, who.wear === 'coat' ? 0.058 : 0.046, who.wear === 'coat' ? 0.085 : 0.07, 0, 0.010));
  }
  if (who.wear === 'zip') { // it stands at the back, falls open to both sides at the front, and is dark inside
    strip(at, roll(0.0022, 0), 2);
    const middle = at.reduce((sum, q) => sum + q.p[0], 0) / at.length, EDGE = 0.006;
    split(at, 0, (all) => {
      const past = (q, more) => Math.abs(q.p[2]) - gape(q.p[1]) - more, l = [], from = all.findIndex((q) => past(q, EDGE) > 0);
      for (const more of [0, EDGE * 0.9, EDGE]) { // the front edge, where the zip is sewn on
        const i = Math.max(1, all.findIndex((q) => past(q, more) > 0)), a = all[i - 1], b = all[i], k = Math.min(1, Math.max(0, past(a, more) / (past(a, more) - past(b, more) || 1)));
        l.push({ p: a.p.map((v, c) => lerp(v, b.p[c], k)), a: lerp(a.a, b.a, k), zip: more < EDGE });
      }
      l.push(...all.slice(from));
      const side = Math.sign(l[0].a), start = Math.abs(l[0].a);
      if (side < 0) l.reverse();
      out.grid(out.smooth([[-0.20, 0.000, 0], [0.10, 0.0030, 0], [0.42, 0.0050, 0], [0.78, 0.0045, 0], [0.96, 0.0032, 0], [1, 0.0015, 0], [0.96, -0.0010, 1], [0.6, -0.0010, 1], [0, -0.0030, 1]].map(([up, far, kind]) => l.map((q, i) => {
        const f = sm(start + 75, start, Math.abs(q.a)), w = lerp(0.08, who.zip.falls, f * f), o = unit([q.p[0] - middle, 0, q.p[2]]), u = [0.10, 0.995, 0], h = up * who.zip.collar * (1 + 0.3 * f ** 6);
        const along = u.map((v, c) => v * Math.cos(w) + o[c] * Math.sin(w)), off = u.map((v, c) => o[c] * Math.cos(w) - v * Math.sin(w));
        return { p: add(add(q.p, along, h), off, (Math.abs(q.a) === start ? 0.001 : far) + thick), part: [CUFF, kind ? 0.7 : 1, kind || q.zip ? 1 : 0, i / l.length] };
      }))), false, 0.12);
    });
  }
  /** Left and right apart, each from the front to the middle of the back. */
  function split(all, open, each) {
    for (const s of [-1, 1]) {
      const l = all.filter((q) => q.a * s > 0).sort((a, b) => Math.abs(a.a) - Math.abs(b.a)), last = all.find((q) => Math.abs(q.a) === 180);
      if (last) l.push(last);
      each(l, open);
    }
  }
  /** One side of a folded collar: up the neck, over, and down to its point. */
  function collarSide(l, open, high, deep, point, kind, far = 0) {
    const rows = Array.from({ length: 8 }, () => []);
    l.forEach((q, i) => {
      const f = sm(75, open, Math.abs(q.a)), h = lerp(high, high * 0.5, f), d = lerp(deep, point, f * f);
      [[-0.006, 0], [h * 0.6, 0.001 + far * 0.6], [h, 0.003 + far], [h + 0.0015, 0.006 + far], [h * 0.8, 0.009 + far], [h - d * 0.5, 0.0115 + far], [h - d, 0.0105 + far * 0.6], [h - d + 0.001, 0.007 + far * 0.6]].forEach(([u, o], k) =>
        rows[k].push({ p: add(add(q.p, q.up, u), q.n, o + thick * (kind ? 0.95 : 1)), part: [CUFF, k < 3 ? 0.55 : 1, kind, i / l.length] }));
    });
    if (l[0].a > 0) rows.forEach((r) => r.reverse());
    out.grid(out.smooth(rows), false, 0.15);
  }
  if (who.wear === 'hood' && !who.coat) strip(at, (a) => { // a hood that hangs down the back
    const b = sm(20, 130, Math.abs(a)), r = lerp(0.008, 0.021, b);
    return Array.from({ length: 11 }, (_, i) => { const w = (i / 10) * Math.PI * 2; return [lerp(0.004, 0.012, b) + Math.sin(w) * r * 1.25, r * 0.8 + Math.cos(w) * r]; });
  }, 0);
  if (who.scarf) for (const [lift, r, turn] of [[0.004, 0.0165, 0], [0.024, 0.0135, 2]]) strip(ring(lift), (a) => {
    const k = r * (1 + 0.14 * Math.sin(a / 24 + turn + who.seed) + 0.1 * Math.sin(a / 11 + turn));
    return Array.from({ length: 11 }, (_, i) => { const w = (i / 10) * Math.PI * 2; return [0.004 * Math.sin(a / 40 + turn) + Math.sin(w) * k * 1.15, k * 0.75 + 0.004 + Math.cos(w) * k]; });
  }, 2);
}
function glasses(out, E, who) {
  const first = out.along.length;
  const sun = who.glasses === 'sun', thin = who.glasses === 'thin' ? 0.0007 : 0.0014;
  const ringOf = { round: [0.0215, 0.0195, 1], square: [0.0245, 0.0170, 0.55], thin: [0.0240, 0.0155, 0.7], sun: [0.0255, 0.0195, 0.7] }[who.glasses], nose = Math.max(E[0] + 0.0265, 0.03);
  const tube = (pts, r, closed) => out.grid(out.smooth(pts.map((p, i) => {
    const a = pts[closed ? (i + 1) % pts.length : Math.min(pts.length - 1, i + 1)], b = pts[closed ? (i - 1 + pts.length) % pts.length : Math.max(0, i - 1)], t = unit(add(a, b, -1)), s = unit([-t[2], t[2] * 0.3, t[0] - t[1] * 0.3]);
    const w = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
    return Array.from({ length: 7 }, (_, k) => { const q = (k / 6) * Math.PI * 2; return { p: add(add(p, s, Math.cos(q) * r), w, Math.sin(q) * r), part: [FRAME, 1, 0, 0] }; });
  })));
  for (const s of [-1, 1]) {
    const mid = [nose, E[1] - 0.003, s * (E[2] + 0.001)], pt = (a, k = 1) => { const c = Math.cos(a), d = Math.sin(a), e = ringOf[2]; return [mid[0] - 0.35 * Math.abs(c) ** e * ringOf[0] * k * (c * s > 0 ? 0.5 : -0.05), mid[1] + Math.sign(d) * Math.abs(d) ** e * ringOf[1] * k, mid[2] + Math.sign(c) * Math.abs(c) ** e * ringOf[0] * k]; };
    const loop = Array.from({ length: 29 }, (_, i) => pt((i / 28) * Math.PI * 2));
    tube(loop, thin);
    if (sun) out.grid(out.smooth([0.02, 0.5, 1].map((k) => Array.from({ length: 29 }, (_, i) => ({ p: add(pt((i / 28) * Math.PI * 2, k), [0.0015 * (1 - k), 0, 0]), part: who.lenses ? [10.05, ...who.lenses.toArray()] : [LENS, 1, 0, 0] })))));
    const hinge = pt(s > 0 ? 0.35 : Math.PI - 0.35);
    tube([hinge, [hinge[0] - 0.012, hinge[1] + 0.001, s * Math.max(Math.abs(hinge[2]) + 0.006, 0.071)], [-0.045, 0.004, s * 0.0765], [-0.085, 0.004, s * 0.0775]], thin * 1.1);
  }
  const y = E[1] + 0.002, z = E[2] + 0.001 - ringOf[0];
  tube([[nose, y, -z], [nose + 0.003, y + 0.003, 0], [nose, y, z]], thin);
  if (who.perched) for (let i = first; i < out.along.length; i++) for (const a of [out.p, out.n]) { // pushed up on the hair, turned about the ears
    const x = a[i * 3] + (a === out.p ? 0.085 : 0), y = a[i * 3 + 1] - (a === out.p ? 0.004 : 0), c = Math.cos(who.perched), s = Math.sin(who.perched);
    (a[i * 3] = x * c - y * s - (a === out.p ? 0.075 : 0)), (a[i * 3 + 1] = x * s + y * c + (a === out.p ? 0.016 : 0));
  }
}
/** The middle of the right eye, for this face. */
function eyesOf(M, P) {
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < M.slot.length; i++) if (M.slot[i] === EYE && P[M.from[i] * 3 + 2] > 0) for (let c = (n++, 0); c < 3; c++) sum[c] += P[M.from[i] * 3 + c];
  return sum.map((v) => v / n);
}

// ---------------------------------------------------------------- on the seat
/** The masks of the face, four in one picture, taken apart: brows, lips, beard and lines become red, green, blue and alpha. */
async function masks(blob) {
  const pic = await createImageBitmap(blob), c = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(pic, 0, 0);
  pic.close();
  const from = g.getImageData(0, 0, 1024, 1024).data, data = new Uint8Array(512 * 512 * 4);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) for (let k = 0; k < 4; k++) data[(y * 512 + x) * 4 + k] = from[((y + (k > 1 ? 512 : 0)) * 1024 + x + (k & 1 ? 512 : 0)) * 4];
  free(g, from);
  const t = new THREE.DataTexture(data, 512, 512);
  Object.assign(t, { magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  return { data, t };
}

/** Where somebody looks who talks with their neighbour, and for how long at least and at most. Two in a car mostly look ahead, and at each other now and then: whoever listens more than whoever speaks. looks: that they do just now. */
function aside(part, looks) {
  const p = Math.random();
  if (looks ? p < 0.15 : p < (part === 2 ? 0.55 : 0.75)) return ['across', 0.6, part === 2 ? 1.8 : 2.8];
  const q = Math.random();
  return q < 0.65 ? ['road', 0.7, 2.6] : q < 0.8 ? ['window', 0.8, 2.4] : ['lap', 0.6, 1.8];
}
const aim = new THREE.Vector3(), LEANS = 0.27; // radians by which whoever reaches forward leans that way
export class Passenger {
  /** other: the one who sits there already. Then this is the second, on the left, and what the first has fetched is good for both. */
  constructor(cabin, other = null) {
    this.other = other;
    if (other) other.mate = this;
    this.mate = other; // who sits beside them, seen from either
    this.back = { at: other ? [SEAT[0], SEAT[1], -SEAT[2]] : SEAT, sights: other ? { ...Object.fromEntries(Object.entries(SIGHTS).map(([k, [right, up]]) => [k, [-right, up]])), driver: [0.15, 0.035] } : SIGHTS }; // the mirror is not in the middle
    this.sits(false);
    const g = new THREE.BufferGeometry(), dot = new Float32Array(12); // nobody yet, but the card can get the shader ready
    for (const [k, n] of [['position', 3], ['part', 4]]) g.setAttribute(k, new THREE.BufferAttribute(dot.slice(0, n * 3), n));
    for (const k of ['normal', ...MOVES]) g.setAttribute(k, new THREE.BufferAttribute(new Int8Array(12), 4, true));
    this.mesh = new THREE.Mesh(g, surface());
    this.mesh.name = 'passenger';
    this.mesh.position.set(...this.at);
    if (other) this.mesh.visible = false; // this one comes in the middle of a drive, perhaps before the model, and update() takes whoever is visible for somebody with a face
    this.mesh.receiveShadow = true;
    this.u = this.mesh.material.userData.u;
    // what the face does just now. to: where they look; head and eyes: how far they have turned there
    this.now = { t: 0, next: 0, to: this.sights.road, off: [0, 0], head: [0, 0], eyes: [0, 0], blink: 2, reach: 0, holds: 0, brace: 0, open: 0, smile: 0, raise: 0, fright: 0, talk: 0, lean: 0, bow: 0, part: 0, says: 0, turns: 0.74, swift: 1 };
    cabin.add(this.mesh);
  }
  /** Fetches the model. Until it is there, and if it never comes, the plain figure sits there: src/actors/people.js */
  load(get = load) {
    return (this.asked ??= Promise.all([get('photo/passenger.bin', 'arrayBuffer', read), get('photo/passenger.webp', 'blob', masks)]).then((got) => this.takes(...got)));
  }
  takes(M, face) {
    (this.model = M), (this.face = face), (this.u.tFace.value = face.t);
    this.u.uUnits.value.set(...MOVES.map((k) => M.moves[k].unit * 127));
  }
  /** On which seat. */
  sits(front) {
    ({ at: this.at, sights: this.sights } = front ? BESIDE : this.back), (this.room = front ? DOOR : 1);
    if (this.now) (this.now.to = this.sights.road), (this.now.next = 0);
  }
  /** Somebody gets in: how they looked on the pavement, or null for nobody. False if we cannot show them. */
  seat(look, cold) {
    if (look && !this.model && this.other?.model) this.takes(this.other.model, this.other.face);
    if (look && this.model && this.look !== look) (this.look = look), (this.work = this.make(look, cold)), (this.mesh.visible = false), this.sits(inFront(look));
    if (!look) (this.look = this.work = null), (this.mesh.visible = false);
    return this.look === look && !!look;
  }
  *make(look, cold) {
    const who = (this.who = character(look, cold)), { g, eye, arm } = yield* build(this.model, who, this.face), u = this.u, grey = (c, k) => c.lerp(new THREE.Color().setScalar(c.r * 0.3 + c.g * 0.6 + c.b * 0.1), k);
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
    u.uEye.value.set(...eye);
    for (const [k, c] of [['uSkin', look.skin], ['uTop', look.top], ['uLegs', look.legs], ['uHair', look.hair], ['uUnder', who.under], ['uFrames', who.frames]]) u[k].value.copy(c);
    grey(u.uSkin.value, 0.14);
    if (who.scarf || who.wrap || who.tee) u.uScarf.value.copy(who.scarf || who.wrap || who.tee);
    u.uIris.value.setRGB(...who.eyes);
    u.uLips.value.setRGB(0.88, 0.52, 0.5).multiply(look.skin);
    if (who.lipstick) u.uLips.value.lerp(who.lipstick, 0.75);
    u.uFace.value.set(who.age, who.beard, who.brows, who.makeup);
    u.uCut.value.set(...cutOf(who));
    u.uCloth.value.set({ jumper: look.kind[3] > 3.5 ? 1 : 0, shirt: 2, jacket: 3, coat: 3, vest: 4, zip: 5 }[who.wear] ?? 0, { coat: 1.5, jacket: 1.2, hood: 1.3, zip: 2.1 }[who.wear] ?? 1, who.wet || 0, who.ruff || who.crest ? 1 : who.short ? 1 + who.short / 0.6 : 0);
    u.uStubble.value.set(who.stubble?.[0] ?? 0, who.stubble?.[1] ?? 0);
    u.uSeed.value = who.seed;
    (u.uSilver.value = +!!who.silver), (u.uChecks.value = +!!who.checks), (u.uYoke.value = +!!who.wears?.includes('yoke'));
    this.prints(look.name);
    this.arm = arm;
    this.small = look.young ? 1 - (1 - Math.min(1, look.size)) * 0.55 : 1; // a child's head is larger than the rest of it
    this.mesh.scale.setScalar(this.small);
    u.uFoam.value = 0;
    u.uArm.value.copy(arm ? arm.held : u.uArm.value);
    if (arm) u.uElbow.value.copy(arm.elbow), u.uRaise.value.copy(arm.up);
    u.uShine.value.set(0, 0, 0, 0);
    if (arm?.light) u.uShine.value.set(...new THREE.Vector3(...arm.light).sub(arm.elbow).applyAxisAngle(arm.held.clone().normalize(), arm.held.length()).add(arm.elbow).add(arm.up), 1);
    Object.assign(this.now, { sip: 0, thirst: 9, foam: 0, reach: 0, holds: 0, brace: 0 });
    this.mesh.visible = true;
  }
  /** Their name, on the shirt. */
  prints(name) {
    this.u.uWord.value = name ? (this.who.woman ? 1.35 : 1) : 0;
    if (!name) return;
    const c = (this.word?.image ?? document.createElement('canvas')), g = (Object.assign(c, { width: 512, height: 128 }), c.getContext('2d'));
    Object.assign(g, { fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle' });
    picture(g, 512);
    for (let dots = 92; dots > 10; dots -= 4) if (((g.font = `800 ${dots}px Commissioner, sans-serif`), g.measureText(name).width < 496)) break;
    g.fillText(name, 256, 66);
    this.word ??= Object.assign(new THREE.CanvasTexture(c), { anisotropy: 4 });
    this.word.needsUpdate = true;
    this.u.tWord.value = this.word;
  }
  /** What is written on them can be read in the mirror as well: those who watch see them there. */
  mirrored(on) { this.u.uWord.value = Math.abs(this.u.uWord.value) * (on ? -1 : 1); }
  /** How far up the eyes of the other one are: a child looks up, and its mother down. */
  level() {
    const eyes = (p) => p.mesh.position.y + p.u.uEye.value.y * p.small;
    return this.mate.look && this.mate.mesh.visible ? Math.atan2(eyes(this.mate) - eyes(this), 2 * SEAT[2]) : this.sights.across[1];
  }
  /** voice: how loud they speak, 0 to 1. heard: the driver speaks to them. beside: the other one on the seat speaks to them, or they to that one. mood: how they like the ride, about -2 to 3. accel, lateral: of the cab, m/s². seat: how far a bump presses them into it, metres.
      still: not a hair of them moves. shows: whoever sits in front points at the road, and one with nothing in her hand holds it up, open. kept: the driver's hand is over there, so theirs stays where it is. */
  update(dt, { voice = 0, heard = false, beside = false, mood = 0, accel = 0, lateral = 0, seat = 0, shows = false, kept = false, still = false }) {
    if (this.work) for (const end = performance.now() + 3; this.work && performance.now() < end; ) if (this.work.next().done) this.work = null; // a few ms of each picture, or the cab would jerk
    if (!this.mesh.visible) return;
    if (still) return; // a statue, at work
    const n = this.now, u = this.u, S = this.sights, to = (k) => 1 - Math.exp(-dt * k), any = (a, b) => a + Math.random() * (b - a);
    n.t += dt;
    n.talk = voice > 0.05 || heard ? 2.5 : n.talk - dt;
    n.fright = accel < -6 ? 1 : Math.max(0, n.fright - dt * 0.8);
    if (heard) beside = false;
    n.says = voice > 0.05 ? 0.8 : n.says - dt; // there are gaps between words
    const part = !beside ? 0 : n.says > 0 ? 2 : 1; // with the other one: 1 listens, 2 speaks
    if (part !== n.part) (n.part = part), (n.next = Math.min(n.next, n.t + any(0.1, 0.9))); // neither turns on the very word, nor both at once
    if (n.t > n.next || (n.talk === 2.5 && !n.met && !beside) || (n.fright === 1 && n.to !== S.road)) {
      const talks = n.talk > 0, p = Math.random();
      n.met = talks; // whoever speaks to the driver, or is spoken to, first looks there
      const [where, a, b] = n.fright === 1 ? ['road', 1, 2] : beside ? aside(part, n.to === S.across) : talks ? (p < 0.72 || n.to !== S.driver ? ['driver', 1.5, 4] : [p < 0.86 ? 'road' : 'window', 0.5, 1.3]) : p < 0.38 ? ['window', 3, 8] : p < 0.7 ? ['road', 2, 6] : p < 0.82 ? ['driver', 0.8, 2] : p < 0.92 ? ['across', 1.5, 4] : ['lap', 2, 6];
      (n.to = S[where]), (n.next = n.t + any(a, b)), (n.off = [any(-0.06, 0.06), any(-0.03, 0.03)]);
      (n.turns = where === 'across' && this.mate ? any(0.3, 0.85) : 0.74), (n.swift = beside ? any(0.5, 1.1) : 1); // to one's neighbour often only the eyes go, and the head a little
      if (Math.random() < 0.4) n.blink = Math.min(n.blink, 0.02); // with the eyes on their way the lids often go too
    }
    for (const c of [0, 1]) {
      const goal = (c && n.to === S.across && this.mate ? this.level() : n.to[c]) + (n.to === S.driver ? 0 : n.off[c]);
      n.head[c] += (goal * (c ? 0.6 : n.turns) + (c ? 0.03 * n.open : 0) - n.head[c]) * to((n.talk > 0 ? 6 : 3.5) * n.swift);
      n.eyes[c] += (Math.max(-0.55, Math.min(0.55, goal - n.head[c])) - n.eyes[c]) * to(30);
    }
    n.blink -= dt;
    const shut = n.blink < 0 ? Math.max(0, 1 - Math.abs(n.blink + 0.09) / 0.08) : 0;
    if (n.blink < -0.17) n.blink = Math.random() < 0.12 ? 0.12 : any(1.6, 5.5);
    n.open += (voice * 0.36 - n.open) * to(24);
    n.smile += (Math.max(-0.35, Math.min(0.85, 0.16 + mood * 0.22 + (this.who.smile || 0))) * (1 - 0.5 * n.fright) - n.smile) * to(2);
    n.raise += (Math.max(n.fright, voice > 0.75 ? 0.6 : 0.05, this.who.wide || 0) - n.raise) * to(n.fright ? 14 : 3);
    u.uMoves.value.set(Math.min(1, shut + Math.max(0, -n.eyes[1]) * 0.9 + Math.max(0, n.smile - 0.3) * 0.2) - 0.14 * Math.max(n.fright, this.who.wide || 0), n.open + 0.12 * n.fright - (this.who.shut || 0), n.smile, n.raise);
    // the body goes with the bends and the brakes, and the head stays upright
    n.lean += (Math.max(-7, Math.min(7, -lateral)) * 0.016 * this.room - n.lean) * to(5);
    n.bow += (Math.max(-8, Math.min(5, accel)) * -0.011 - n.bow) * to(5);
    const bow = n.bow + LEANS * (this.arm?.greets ? 0 : n.reach) * (1 - 0.3 * n.holds); // whoever sits upright does not reach that far
    this.mesh.rotation.set(n.lean * 0.8, 0, -bow * 0.8);
    this.mesh.position.set(this.at[0] + bow * 0.7, this.at[1] - (1 - this.small) * LAP + 0.0012 * Math.sin(n.t * 1.7) - seat, this.at[2] + n.lean * 0.7);
    u.uTurn.value.set(-n.lean * 0.7 + 0.05 * Math.sin(n.t * 0.37), -n.head[0], n.head[1] + bow * 0.5);
    if (this.arm) {
      const { held, sip, reach, greets } = this.arm;
      n.thirst -= dt;
      if (sip && (n.talk > 0 && n.thirst > -0.9)) n.thirst = Math.max(n.thirst, 2.5); // not in the middle of a word
      if (n.thirst < -3.4) n.thirst = any(14, 30), (n.foam = 1);
      n.sip += ((sip && n.thirst < 0 && n.thirst > -2.5 ? 1 : 0) - n.sip) * to(4.5);
      n.foam = Math.max(0.25 * Math.sign(n.foam), n.foam - dt * 0.03); // he licks it off, but never all of it
      if (sip) u.uFoam.value += ((n.sip > 0.7 ? 1 : n.foam) - u.uFoam.value) * to(3);
      u.uArm.value.copy(held);
      if (sip) u.uArm.value.lerp(sip, n.sip);
      if (reach) {
        n.brace = accel < -6 ? 1.1 : n.brace - dt;
        const braces = n.brace > 0;
        n.reach += ((!kept && (braces || shows) ? 1 : 0) - n.reach) * to(braces ? 12 : 4);
        n.holds += ((braces ? 1 : 0) - n.holds) * to(8);
        u.uArm.value.lerp(aim.lerpVectors(reach.shows.turn, reach.braces.turn, n.holds), n.reach);
        u.uRaise.value.copy(this.arm.up).lerp(aim.lerpVectors(reach.shows.up, reach.braces.up, n.holds), n.reach);
      }
      if (greets) { // it lies in her lap until she has somebody to greet
        n.reach += ((shows ? 1 : 0) - n.reach) * to(shows ? 9 : 3.5);
        u.uArm.value.multiplyScalar(n.reach), u.uRaise.value.copy(this.arm.up).multiplyScalar(n.reach);
      }
      u.uArm.value.x += 0.012 * Math.sin(n.t * 0.9) + n.lean * 0.5, (u.uArm.value.z += 0.010 * Math.sin(n.t * 1.3) + 0.05 * voice * Math.sin(n.t * 5.1) * (1 - n.sip) - n.bow * 0.6);
    }
    const [y, p] = n.eyes;
    u.uGaze.value.set(Math.cos(p) * Math.cos(y), Math.sin(p), Math.cos(p) * Math.sin(y));
  }
}
