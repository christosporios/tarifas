// The coat of the real cars (models.js) with all that the garage sells drawn on it: rims, signs, stickers and dark glass, and what crashes leave on it until somebody puts it right there. It is all in the shader, and only dents move a corner of the car.
// Fetched, and made by the card, only once somebody is in the street who has been there (`tailor` in vehicles.js). The number comes from fits.js, and is 0 for a cab as it left the factory, which then looks as in the plain coat.
import * as THREE from 'three';
import { U } from '../world/materials.js';
import { spent } from '../world/photo.js';
import { FITS } from '../game/cars.js';
import { DOOR_GLSL, OWN, tDoor } from './doors.js';
import { LOGO, logo, TIP, tip } from './brand.js';
import { CAB, MANY, REAR } from './plates.js';
import { turn } from '../side.js';
import { BLURRED, FINER, WHEEL } from './sway.js';

/** The places in the lists of cars.js by name, so that a number in the shader says what it is. */
export const NO = Object.fromEntries(['wheels', 'sign', 'sticker', 'tint'].map((kind) => [kind, Object.fromEntries(FITS[kind].all.map(([id], i) => [id, i]))]));
const { wheels: W, sign: S, sticker: K, tint: T } = NO;

/** The Greek key: a line below, and on it a hook that turns in on itself, six squares wide and five high, the lowest row first. */
const HOOK = ['######', '#.....', '#.###.', '#...#.', '#####.'].join('');
const KEY = [...HOOK].reduce((n, c, i) => n + (c === '#' ? 2 ** i : 0), 0);

/** For what the shader itself writes, and where it has to know which end of a word it is at: where the game is turned round (side.js) that is read from the other side. Words and logos in a picture are turned already (turned.js, facing.js). */
const FLIP = (q) => (turn() < 0 ? ` ${q}.x = -${q}.x;` : '');

const PAD = 1.04, WIDE = 1024; // the picture of the logo has a little room all round it, or its edge would be cut off where it is small
let brand = null;
/** One picture for all cars, made when the first of them is. */
function picture() {
  if (brand) return brand;
  const c = document.createElement('canvas'), g = c.getContext('2d');
  (c.width = WIDE), (c.height = Math.round((WIDE * LOGO.h) / LOGO.w));
  g.fillStyle = '#000', g.fillRect(0, 0, c.width, c.height), (g.fillStyle = '#f00'), (g.globalCompositeOperation = 'lighter'); // the logo is in the red of it, and the name of TipSoolCS in the green
  logo(g, (WIDE * (1 - 1 / PAD)) / 2, (c.height * (1 - 1 / PAD)) / 2, WIDE / PAD);
  (g.fillStyle = '#0f0'), tip(g, (WIDE * (1 - 1 / PAD)) / 2, (c.height - (WIDE / PAD) * (TIP.h / TIP.w)) / 2, WIDE / PAD);
  brand = spent(new THREE.CanvasTexture(c));
  brand.anisotropy = 4;
  return brand;
}

/** Where the text of the owner stands on the front doors, and how large: metres along the car and up, and the size of the whole place. Where a sticker fills the doors it is small and under the window, and with flames it is on the back doors, which they do not reach. Πατατούλης has his head on the left front door, so on that side it is on the back one, over his name. */
const DOORS = { all: [0.55, 0.755, 0.76, 0.285], small: [0.62, 0.845, 0.4, 0.15], back: [-0.52, 0.8, 0.6, 0.225], right: [0.62, 0.87, 0.4, 0.15], left: [-0.42, 0.87, 0.4, 0.15] }, LEAVE = ['none', 'stripe', 'eyes', 'waves'];
const place4 = (l) => `vec4(${l.map((n) => n.toFixed(3)).join(', ')})`;

export const FINERY_GLSL = /* glsl */ `${DOOR_GLSL}
  uniform sampler2D tBrand; uniform vec2 uFitAt; uniform vec3 uFitRim; uniform float uFitClock;
  // d: metres to an edge, less than 0 inside. w: how many metres of it there are in a dot
  float fitOver(float d, float w){ return 1. - smoothstep(-.5, .5, d / max(w, 1e-4)); }
  // squares, already mixed as far as a dot holds several of them: so they turn grey far away, and do not crawl
  float fitChecks(vec2 q, vec2 w){
    w = max(w, vec2(1e-3));
    vec2 i = 2. * (abs(fract((q - .5 * w) * .5) - .5) - abs(fract((q + .5 * w) * .5) - .5)) / w;
    return .5 - .5 * i.x * i.y;
  }
  float fitKeyAt(vec2 c){
    if (c.y < 0. || c.y > 4.) return 0.;
    int i = int(mod(c.x, 6.) + .5) + 6 * int(c.y + .5);
    return float((${KEY}u >> uint(i)) & 1u);
  }
  float fitKey(vec2 q, vec2 w){
    vec2 c = floor(q - .5), e = clamp((q - c - 1.) / clamp(w, vec2(1e-3), vec2(1.)) + .5, vec2(0.), vec2(1.));
    float near = mix(mix(fitKeyAt(c), fitKeyAt(c + vec2(1., 0.)), e.x), mix(fitKeyAt(c + vec2(0., 1.)), fitKeyAt(c + vec2(1., 1.)), e.x), e.y);
    return mix(near, .6 * step(0., q.y) * step(q.y, 5.), smoothstep(.8, 2., max(w.x, w.y)));
  }

  float fitLine(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; p -= a; return length(p - d * clamp(dot(p, d) / dot(d, d), 0., 1.)); }
  /** Metres to the edge of an ellipse, near enough for a line of the same width all round it. */
  float fitRound(vec2 p, vec2 r){ float k = length(p / r); return k * (k - 1.) / max(length(p / (r * r)), 1e-3); }
  /** How far it is to the middle of the stroke of letter i of ΠΑΤΑΤΟΥΛΗΣ. All but the last have two sides alike, so a stroke or two of one side is enough. */
  float fitLetter(int i, vec2 q){
    const vec2 L = vec2(.04, .082);
    vec2 m = vec2(abs(q.x), q.y), low = vec2(L.x, -L.y), top = vec2(0., L.y);
    if (i == 5) return abs(length(vec2(q.x, max(abs(q.y) - L.y + L.x, 0.))) - L.x); // Ο
    if (i == 9) { m.y = abs(q.y); return min(fitLine(q.y > 0. ? q : vec2(q.x, -q.y), vec2(-L.x, L.y), L), fitLine(vec2(q.x, m.y), vec2(-L.x, L.y), vec2(.3 * L.x, 0.))); } // Σ
    if (i == 0) return min(fitLine(m, low, L), fitLine(m, top, L)); // Π
    if (i == 8) return min(fitLine(m, low, L), fitLine(m, vec2(0.), vec2(L.x, 0.))); // Η
    if (i == 6) return min(fitLine(m, vec2(0., -L.y), vec2(0.)), fitLine(m, vec2(0.), L)); // Υ
    if (i == 7) return fitLine(m, low, top); // Λ
    if (i == 1 || i == 3) return min(fitLine(m, low, top), fitLine(m, vec2(0., -.4 * L.y), vec2(.7 * L.x, -.4 * L.y))); // Α
    return min(fitLine(m, vec2(0., -L.y), top), fitLine(m, top, L)); // Τ
  }
  /** Πατατούλης: the potato of cab/trinkets.js in a better mood, and his name. q: metres from the middle of it, as one reads. w: how many of them a dot holds. */
  vec3 fitPotato(vec2 q, float w, vec3 c){
    // the name, leaning forward and climbing a little
    vec2 t = q - vec2(.2, .012 + .05 * q.x); t.x -= .16 * t.y;
    const float STEP = .131;
    float at = t.x / STEP + 4.5, i = clamp(floor(at + .5), 0., 9.), beside = clamp(i + (at > i ? 1. : -1.), 0., 9.);
    float name = min(fitLetter(int(i + .5), vec2((at - i) * STEP, t.y)), fitLetter(int(beside + .5), vec2((at - beside) * STEP, t.y))) - .017;
    // himself, with his head to one side
    vec2 e = mat2(.985, .174, -.174, .985) * (q + vec2(.665, .012));
    vec2 egg = vec2(.142 - .1 * e.y, .205);
    float body = max(fitRound(e, egg), -.15) + .003 * sin(e.y * 40.);
    vec2 h = e - vec2(0., .126);
    float cap = max(fitRound(h, vec2(.15, .1)), -h.y), peak = fitRound(h - vec2(.006, -.012 + 1.1 * h.x * h.x), vec2(.142, .021));
    float all = min(name, min(body, cap));
    c = mix(c, vec3(.8, .8, .77), fitOver(all - .032, w)); // cut out of white film
    c = mix(c, vec3(.008, .011, .032), fitOver(all - .017, w));
    c = mix(c, mix(vec3(.88, .2, .012), vec3(.95, .56, .06), smoothstep(-.07, .06, t.y)), fitOver(name, w)); // chips: browner below

    vec2 m = vec2(abs(e.x), e.y);
    vec3 skin = mix(vec3(.5, .27, .085), vec3(.68, .42, .16), smoothstep(-.1, .08, e.y - e.x));
    skin = mix(skin, vec3(.24, .11, .03), .7 * fitOver(min(min(length(e - vec2(.105, -.005)), length(e + vec2(.112, .02))), length(e - vec2(-.085, .03))) - .006, w)); // the eyes that every potato has
    skin = mix(skin, vec3(.75, .16, .08), .5 * smoothstep(.034, .012, length(m - vec2(.088, -.035))));
    float vest = e.y + .1 - .5 * max(m.x - .02, 0.);
    skin = mix(skin, vec3(.008), fitOver(vest - .006, w));
    skin = mix(skin, mix(vec3(.58, .86, .012), vec3(.55, .57, .58), fitOver(abs(e.y + .148) - .011, w)), fitOver(vest, w));
    skin = mix(skin, vec3(.12, .2, .008), fitOver(m.x - .003, w) * step(vest, 0.));
    // one eye open, and he winks with the other
    vec2 o = e - vec2(-.05, .062);
    skin = mix(skin, vec3(.008), fitOver(length(o / vec2(1., 1.2)) - .037, w));
    skin = mix(skin, vec3(.86), fitOver(length(o / vec2(1., 1.2)) - .031, w));
    skin = mix(skin, vec3(.006), fitOver(length(o - vec2(.008, -.004)) - .017, w));
    skin = mix(skin, vec3(.9), fitOver(length(o - vec2(.014, .004)) - .006, w));
    vec2 k = e - vec2(.055, .042);
    skin = mix(skin, vec3(.008), fitOver(max(abs(length(k) - .03) - .0065, -k.y), w));
    // the grin, with a moustache over it
    vec2 g = e - vec2(.004, -.045);
    float grin = max((length(g / vec2(.062, .046)) - 1.) * .05, g.y);
    skin = mix(skin, vec3(.05, .006, .006), fitOver(grin - .005, w));
    skin = mix(skin, vec3(.85, .85, .8), fitOver(max(grin, -g.y - .017), w));
    vec2 b = vec2(m.x - .04, e.y + .026 - 1.6 * m.x * m.x * step(.03, m.x));
    skin = mix(skin, vec3(.018, .009, .005), fitOver((length(b / vec2(.052, .019)) - 1.) * .022, w));
    skin = mix(skin, vec3(.6, .3, .1), fitOver(length(e - vec2(.003, .004)) - .019, w));
    c = mix(c, skin, fitOver(body, w));

    vec3 navy = mix(vec3(.012, .024, .085), vec3(.03, .055, .16), smoothstep(.03, .1, h.y - h.x * .3));
    navy = mix(navy, vec3(.78, .43, .06), fitOver(abs(h.y - .026) - .008, w));
    navy = mix(navy, vec3(.95, .62, .12), fitOver(length(h - vec2(.012, .056)) - .016, w));
    c = mix(c, vec3(.006), fitOver(min(cap, max(peak, abs(h.x) - .14)) - .006, w));
    c = mix(c, navy, fitOver(cap, w));
    return mix(c, mix(vec3(.012), vec3(.16, .17, .2), smoothstep(.01, .002, abs(h.y - .008)) * .8), fitOver(peak, w));
  }

  /** How much of a dot the logo in the picture tBrand covers. q: metres from the middle of it, as one reads. wide: how wide all of it is. */
  float fitLogo(vec2 q, vec2 px, float wide){
    vec2 s = vec2(wide, wide * ${(LOGO.h / LOGO.w).toFixed(5)}) * ${PAD.toFixed(3)}, u = q / s + .5;
    if (abs(u.x - .5) > .5 || abs(u.y - .5) > .5) return 0.;
    return smoothstep(.2, .8, textureGrad(tBrand, u, vec2(px.x / s.x, 0.), vec2(0., px.y / s.y)).r);
  }
  /** The mark alone, which stands at the left end of it as one reads. */
  float fitMark(vec2 q, vec2 px, float wide){
    float all = wide * ${(LOGO.w / LOGO.mark).toFixed(5)};
    return abs(q.x) > wide * .53 ? 0. : fitLogo(q ${turn() < 0 ? '+' : '-'} vec2(.5 * (all - wide), 0.), px, all);
  }
  /** Metres to the edge of one of the leaves that the mark is made of: two of its corners are round. */
  float fitLeaf(vec2 q, vec2 b, float r){ if (q.x * q.y < 0.) r = .012; vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
  /** What Wealthyhood have from us. how: 0 their logo on a cab of the usual colour, 1 all but the roof blue, 2 the same by night. The colours are those of their posters, a little darker than on paper, because light falls on them here. */
  vec3 fitWealthy(int how, vec3 p, vec3 n, vec3 px, float side, float up, vec3 c){
    const vec3 BLUE = vec3(.045, .08, .6), LIGHT = vec3(.085, .14, .78), NAVY = vec3(.0015, .003, .022), DEEP = vec3(.006, .012, .13);
    float s = p.z > 0. ? 1. : -1., w = max(px.x, px.y);
    vec2 q = vec2(s * p.x - .02 * s, p.y - .635), e = vec2(-p.z, uFitAt.y - .62 - p.x); // on the doors, and on the bonnet for whoever stands before it
    float back = fitLogo(vec2(p.z, p.y - .56), px.zy, .66) * smoothstep(-.6, -.75, n.x) * step(p.x, -1.5); // and on the bumper, which is what one sees of a cab most of the time
    if (how == 0) {
      c = mix(c, mix(BLUE, LIGHT, smoothstep(-1., 1., q.x + q.y)), fitOver(fitLeaf(q, vec2(.86, .185), .185), w) * side);
      c = mix(mix(c, vec3(.92), fitLogo(q, px.xy, 1.36) * side), BLUE, back);
      return mix(c, BLUE, fitMark(e, px.zx, .36) * up * step(.5, p.x));
    }
    vec3 all = mix(how == 1 ? BLUE : NAVY, how == 1 ? LIGHT : DEEP, smoothstep(-1.5, 2.6, p.x + p.y));
    c = mix(all, c, fitOver(max(1.07 - p.y, max(abs(p.z) - .82, -1.72 - p.x)), w)); // the roof stays as it is, or nobody would take it for a cab
    c = mix(c, vec3(.92), max(fitLogo(q, px.xy, 1.5) * side, back));
    return mix(c, vec3(.92), fitMark(e, px.zx, .4) * up * step(.5, p.x));
  }

  /** TipSoolCS, who plays Counter-Strike and this: all but the roof dark, with splinters towards the back, his name on the doors and the bumper, and a crosshair on the bonnet. */
  float fitTipName(vec2 q, vec2 px, float wide){
    q.x -= .16 * q.y;${FLIP('q')} // leaning forward
    vec2 s = vec2(wide, wide * ${(LOGO.h / LOGO.w).toFixed(5)}) * ${PAD.toFixed(3)}, u = q / s + .5;
    if (abs(u.x - .5) > .5 || abs(u.y - .5) > .5) return 0.;
    return smoothstep(.2, .8, textureGrad(tBrand, u, vec2(px.x / s.x, 0.), vec2(0., px.y / s.y)).g);
  }
  /** Metres to the edge of a crosshair: four strokes, a ring and a dot. */
  float fitCross(vec2 q, float r){
    vec2 a = abs(q); float l = length(q);
    return min(min(abs(l - .68 * r) - .055 * r, l - .09 * r), max(min(a.x, a.y) - .06 * r, abs(max(a.x, a.y) - .66 * r) - .34 * r));
  }
  vec3 fitTip(vec3 p, vec3 n, vec3 px, float side, float up, vec3 c){
    const vec3 HOT = vec3(.95, .2, .012), ICE = vec3(.02, .5, .56), WHITE = vec3(.88);
    float s = p.z > 0. ? 1. : -1., w = max(px.x, px.y);
    vec2 q = vec2(s * p.x - .02 * s, p.y - .635), e = vec2(-p.z, uFitAt.y - .62 - p.x), b = vec2(p.z, p.y - .56);${FLIP('q')}${FLIP('b')}
    vec3 all = mix(vec3(.012, .013, .017), vec3(.045, .048, .058), smoothstep(-.02, .02, sin(p.x * 5.2 + p.y * 7.) + sin(p.x * 3.1 - p.y * 9. + 1.)) * step(w, .08));
    // splinters: the edge of each goes up and down in straight lines
    float z = abs(fract((p.y + .3 * abs(p.z)) * 3.1) - .5) * 2., y = abs(fract((p.y + .3 * abs(p.z)) * 2.3 + .35) - .5) * 2.;
    float back = p.x + .98 - .62 * z * z, blue = p.x + 1.2 - .5 * y, front = 1.62 + .34 * y - p.x;
    all = mix(all, HOT, max(fitOver(back, 3. * w), fitOver(abs(front) - .035, 3. * w) * (1. - up))); // none on the bonnet, where the crosshair is
    all = mix(all, vec3(.012, .013, .017), fitOver(back + .1, 3. * w));
    all = mix(all, ICE, fitOver(abs(blue + .2) - .06, 3. * w));
    c = mix(all, c, fitOver(max(1.07 - p.y, max(abs(p.z) - .82, -1.72 - p.x)), w)); // as fitWealthy
    float doors = fitTipName(q, px.xy, 1.5) * side, bumper = fitTipName(b, px.zy, .8) * smoothstep(-.6, -.75, n.x) * step(p.x, -1.5);
    float cs = ${(TIP.cs / TIP.w - 0.5).toFixed(4)};
    c = mix(c, q.x - .16 * q.y > 1.5 * cs ? HOT : WHITE, doors);
    c = mix(c, b.x - .16 * b.y > .8 * cs ? HOT : WHITE, bumper);
    return mix(c, HOT, fitOver(fitCross(e, .3), max(px.x, px.z)) * up * step(.5, p.x));
  }

  /** The paint c with a sticker on it. p: where on the car, in metres. px: how much of that a dot holds, along each axis. */
  vec3 fitStuck(int which, vec3 p, vec3 n, vec3 px, vec3 c){
    float side = smoothstep(.45, .6, abs(n.z)), up = smoothstep(.22, .34, n.y), ends = fitOver(abs(p.x) - uFitAt.y + .26, px.x);
    bool dark = dot(c, vec3(.3, .6, .1)) < .12; // the cabs of Thessaloniki are
    if (which == ${K.checks}) {
      vec2 q = vec2(p.x, p.y - .66);
      float band = fitOver(abs(q.y) - .064, px.y) * side * ends;
      return mix(c, mix(vec3(.01), vec3(.74, .74, .72), fitChecks(q / .064, px.xy / .064)), band);
    }
    if (which == ${K.stripe}) {
      float z = abs(p.z);
      c = mix(c, dark ? vec3(.7, .7, .68) : vec3(.008), fitOver(abs(z - .225) - .011, px.z) * up);
      return mix(c, vec3(.008), fitOver(z - .185, px.z) * up);
    }
    if (which == ${K.waves}) {
      // steeper in front than behind, as if they went the same way as the car
      float t = p.x * 15., calm = 1. - smoothstep(.08, .25, px.x), a = t + .7 * sin(t), b = p.x * 21. + 2.;
      float h = .055 * calm * sin(a), w = px.y + .055 * calm * abs(cos(a) * (1. + .7 * cos(t))) * 15. * px.x, d = p.y - .54 - h;
      c = mix(c, vec3(.008, .085, .33), fitOver(d, w) * side);
      c = mix(c, vec3(.03, .27, .6), fitOver(p.y - .4 - .035 * calm * sin(b), px.y + .035 * calm * abs(cos(b)) * 21. * px.x) * side);
      return mix(c, vec3(.78, .8, .8), fitOver(abs(d + .004) - .011, w) * side);
    }
    if (which == ${K.meander}) {
      // to be read from either side, so on one of them it runs the other way
      const float CELL = .028;
      vec2 q = vec2(p.z > 0. ? p.x : -p.x, p.y - .59) / CELL;
      float ink = max(fitKey(q, px.xy / CELL), fitOver(abs(abs(p.y - .66) - .1) - .007, px.y));
      return mix(c, dark ? vec3(.74, .74, .72) : vec3(.006, .022, .13), ink * side * ends);
    }
    if (which == ${K.flames}) {
      const float LONG = 1.9;
      float t = (uFitAt.x + .1 - p.x) / LONG, d = max(abs(p.y - .592) - .3, t * LONG); // one fire round the wheel, and four tongues of it
      for (int k = 0; k < 4; k++) {
        float i = float(k), far = .6 + .4 * fract(i * .618 + .3), y = .36 + .155 * i + .05 * max(t, 0.) * sin(t * 11. + i * 2.1);
        float thick = .088 * sqrt(max(1. - max(t, 0.) / far, 0.));
        d = min(d, max(abs(p.y - y) - thick, (t - far) * LONG));
      }
      float w = px.y + .4 * px.x, heat = clamp(-d / .075, 0., 1.);
      vec3 fire = mix(vec3(.5, .012, .004), vec3(.86, .16, .008), smoothstep(0., .45, heat));
      fire = mix(fire, vec3(.95, .5, .06), smoothstep(.45, 1., heat) * smoothstep(.55, .1, t));
      c = mix(c, vec3(.02, .003, .002), fitOver(d - .008, w) * side);
      return mix(c, fire, fitOver(d, w) * side);
    }
    if (which == ${K.eyes}) {
      // on the bonnet, over the lamps, as on the bow of a boat. Longer than they are wide, because one sees them from in front and nearly flat
      vec2 e = vec2(abs(p.z) - .4, uFitAt.y - .58 - p.x);
      float w = max(px.x, px.z), white = (length(e / vec2(.14, .18)) - 1.) * .14, on = up * step(.5, p.x);
      vec2 i = (e - vec2(-.012, -.03)) / vec2(1., 1.25);
      float r = length(i);
      vec3 eye = mix(vec3(.8, .8, .78), vec3(.01, .11, .4), fitOver(r - .078, w));
      eye = mix(eye, vec3(.004), fitOver(r - .038, w));
      eye = mix(eye, vec3(.85), fitOver(length(i - vec2(.022, .026)) - .013, w));
      eye = mix(eye, vec3(.006), fitOver(.085 - e.y - .25 * e.x, w)); // the lid: it has been a long shift
      c = mix(c, vec3(.006), fitOver(white - .015, w) * on);
      return mix(c, eye, fitOver(white, w) * on);
    }
    if (which == ${K.potato}) {
      vec2 q = vec2(p.z > 0. ? p.x - .05 : .05 - p.x, p.y - .625); // on the doors, to be read from either side
      if (abs(q.x) > 1. || abs(q.y) > .36) return c;${FLIP('q')}
      return mix(c, fitPotato(q, max(px.x, px.y), c), side);
    }
    if (which == ${K.wealthy}) return fitWealthy(0, p, n, px, side, up, c);
    if (which == ${K.wealthyblue}) return fitWealthy(1, p, n, px, side, up, c);
    if (which == ${K.wealthynight}) return fitWealthy(2, p, n, px, side, up, c);
    if (which == ${K.tipsool}) return fitTip(p, n, px, side, up, c);
    return c;
  }

  float fitSpoke(float a, float r, float n){ float u = 6.2831853 / n; return r * abs(sin((fract(a / u + .5) - .5) * u)); }
  /** Another rim. The wheel has its own spokes, with the brake behind them, and none of its corners is to move: so the new one lies in the plane of its face, and every dot of the wheel asks what of that is before it on the way to the eye.
      own, still, more, dirt: as for wheelOf. lean: how far to the side that way goes for each metre outwards. z: how far to the side the dot is. at: from the middle of the car to the face. */
  void fitRim(int which, vec2 own, vec2 still, vec2 lean, float z, float at, float more, float dirt, inout vec3 base, inout float rough, out float metal, out vec2 bend){
    float R = fract(more), fast = ${BLURRED}, s = z < 0. ? -1. : 1., rim = uFitRim.x;
    vec2 q = own + lean * (s * at - z), b = own + lean * (s * (at - .07) - z), e = fwidth(q);
    float r = length(q), px = max(max(e.x, e.y), 4e-4), k = r / rim, a = atan(q.y, q.x + 1e-6);
    // what one sees between the spokes, turned as the wheel is: the brake holds on to the car
    vec2 turn = vec2(dot(own, still), own.x * still.y - own.y * still.x) / max(dot(own, own), 1e-6);
    vec3 under = vec3(.01); float dull = .6, bare = 0.;
    wheelOf(b, vec2(turn.x * b.x - turn.y * b.y, turn.y * b.x + turn.x * b.y), more, false, dirt, under, dull, bare);
    float hub = min(r - .2 * rim, rim - .018 - r), d = 1., share = clamp(.06 / max(r, .01), 0., .8), shine = .34;
    vec3 tone = vec3(.46, .465, .48); metal = 1.;
    if (which == ${W.covers}) {
      // plastic that wants to be metal, with nine slots
      float u = 6.2831853 / 9.; vec2 c = vec2(r * sin((fract(a / u + .5) - .5) * u), r - .72 * rim);
      d = -rr(c, vec2(.017, .026), .009); share = .86; tone = vec3(.34, .345, .355); shine = .44; metal = .45;
      tone *= 1. - .35 * (1. - smoothstep(.0015, .0015 + px, abs(r - .47 * rim)));
    } else if (which == ${W.five}) {
      d = fitSpoke(a, r, 5.) - rim * mix(.2, .15, k); share = clamp(.09 / max(r, .01), 0., .9);
    } else if (which == ${W.mesh}) {
      d = min(fitSpoke(a + .6 * k, r, 10.), fitSpoke(a - .6 * k, r, 10.)) - .0075; share = .5;
    } else if (which == ${W.black}) {
      d = abs(fitSpoke(a, r, 5.) - mix(.01, .036, k)) - .013;
      float lip = smoothstep(rim - .016 - px, rim - .016, r); // the edge is turned bright again, or nobody would see where the tyre begins
      tone = mix(vec3(.02, .02, .022), vec3(.5, .505, .52), lip); metal = mix(.5, 1., lip); shine = .22;
    } else {
      d = fitSpoke(a, r, 8.) - mix(.019, .015, k); tone = vec3(.68, .4, .075); shine = .25;
    }
    d = min(d, hub);
    float on = fitOver(d, px), high = smoothstep(.004, -.009, d) * .006 + smoothstep(.045, .03, r) * .003;
    tone *= 1. - .6 * (1. - smoothstep(.001, .001 + px, abs(r - .036))); // the cap in the middle
    on = mix(on, mix(share, 1., step(hub, 0.)), fast);
    tone = mix(tone, vec3(.16, .13, .1), .3 * dirt) * mix(.7, 1., smoothstep(.1, .6, k)) * mix(1., .4, smoothstep(.1 * R, .95 * R, still.y)); // as in wheelOf
    bend = vec2(dFdx(high), dFdy(high)) * on * (1. - fast) * (1. - smoothstep(.003, .009, px));
    base = mix(under, tone, on); rough = mix(dull, shine, on); metal = mix(bare, metal, on);
  }

  /** The sign on the roof. t: 0 where something is written on it. glow: how bright it would be. */
  void fitSign(int which, vec3 p, vec3 n, vec3 px, float high, float t, float glow, float taken, vec3 plain, float no, inout vec3 base, inout vec3 light){
    if (which == ${S.checks}) {
      // only where there is no number: at both ends of it, and all round
      vec2 q = vec2(abs(n.x) > .5 ? p.z : p.x + .1, abs(n.y) > .5 ? p.z : p.y - high), w = vec2(abs(n.x) > .5 ? px.z : px.x, abs(n.y) > .5 ? px.z : px.y);
      vec3 c = plain * mix(.02, 1., fitChecks(q / .0325, w / .0325));
      float on = abs(n.x) > .5 ? fitOver(.138 - abs(p.z), px.z) : 1.;
      base = mix(base, c, on); light = mix(light, c * glow, on);
      return;
    }
    vec3 hue = which == ${S.blue} ? vec3(.1, .32, 1.) : which == ${S.pink} ? vec3(1., .16, .5)
      : .5 + .5 * cos(6.2831853 * (uFitClock * .1 + fract(no * .618) + vec3(0., .33, .67))); // ten seconds for all of them: no faster, there are people who cannot look at what flickers
    float full = mix(1., .22, taken); // whoever waits for one has to see that somebody is in it
    base = mix(vec3(.9), hue, .75) * t * mix(1., .4, taken); light = hue * t * full * (.35 + glow);
  }`;

/** What crashes leave on a cab (game/dents.js), n: front, back, left and right, 0 to 2 each. The same few places on every cab: low on the doors and at the corners of the bumpers, so that a name, an advert and the plate can still be read. */
export const DENTS_GLSL = /* glsl */ `
  float dentIn(vec3 p, vec3 at, vec3 r){ vec3 d = (p - at) / r; float k = max(1. - dot(d, d), 0.); return k * k; }
  vec4 dentOf(float no){ return mod(floor(vec4(no, no / 3., no / 9., no / 27.) + .01), 3.); }
  /** Metres inwards, and how far the bonnet has come up. tip: half the car. */
  vec2 dentAt(vec3 p, vec4 n, float tip){
    vec4 on = step(1.5, n); float d = 0., folds = 1. + .2 * sin(p.x * 23. + p.y * 31.) * sin(p.z * 27. - p.y * 17.);
    if (on.x > .5) d += .17 * dentIn(p, vec3(tip - .04, .5, .56), vec3(.5, .42, .38));
    if (on.y > .5) d += .19 * dentIn(p, vec3(-tip + .04, .6, -.68), vec3(.42, .4, .4));
    if (p.z < 0. ? on.z > .5 : on.w > .5) { float s = sign(p.z); d += .13 * dentIn(p, vec3(-.52, .34, s * .86), vec3(.46, .2, .34)) + .07 * dentIn(p, vec3(.42, .34, s * .86), vec3(.4, .18, .3)); }
    float at = tip - .36 + .16 * p.z, x = (p.x - at) / (p.x < at ? .2 : .1), z = (p.z - .22) / .42;
    return vec2(d * folds, on.x * .055 * exp(-x * x - z * z) * step(.62, p.y) * step(.6, p.x));
  }`;
/** And where the paint is gone. */
const SCUFFS_GLSL = /* glsl */ `
  float dentLow(vec2 q, vec2 r){ return 1. - smoothstep(.45, 1., length(q / r)); }
  void dentScuff(vec3 p, vec3 n, vec4 no, float tip, inout vec3 c, inout float rough, inout float coat){
    float side = step(.5, abs(n.z)), l = p.z < 0. ? no.z : no.w, s = side * step(.5, l), e = p.x > 0. ? no.x : no.y, ends = step(.5, e) * smoothstep(tip - .75, tip - .4, abs(p.x));
    float where = max(s * max(dentLow(vec2(p.x + .5, p.y - .41), vec2(.62, .13)), .9 * dentLow(vec2(p.x - .45, p.y - .36), vec2(.42, .1))), ends * dentLow(vec2(abs(p.z - (p.x > 0. ? .6 : -.66)), p.y - .5), vec2(.36, .22)) * smoothstep(1.4, .5, abs(n.y) * 2.));
    float level = max(s * l, ends * e), along = side > .5 ? p.x : p.z;
    float lines = texture2D(tNoise, vec2(along * .4 + p.y * .7, p.y * 13. - along * .25)).g, spots = texture2D(tNoise, vec2(along, p.y) * 1.7).g;
    float deep = lines * .8 + spots * .2 + where * .12, at = mix(.68, .625, level - 1.), bare = where * mix(smoothstep(at - .04, at + .04, deep), .1 + .15 * level, smoothstep(.02, .12, fwidth(deep))); // further away the lines run together, and do not crawl
    vec3 under = mix(vec3(.27, .26, .25), vec3(.09), smoothstep(.55, .8, lines));
    c = mix(c, under, bare * .85); rough = mix(rough, .75, bare); coat *= 1. - bare;
    c *= 1. - .18 * where * step(1.5, level) * (1. - bare); // dirt from what it was
  }`;

const change = (text, from, to) => {
  if (!(typeof from === 'string' ? text.includes(from) : from.test(text))) throw Error(`finery: nothing like ${from} in the coat of the cars`); // somebody has changed models.js, and finery.test.js says so first
  return text.replace(from, typeof to === 'string' ? () => to : to);
};
/** Does all of that to the shader that `coat` in models.js has made. size: one of SIZES in fits.js. The cars differ in nothing but these numbers, so all of them share one. */
export function refine(s, [front, long, rim, ahead, behind]) {
  s.uniforms.uFitAt = { value: [front, long] };
  s.uniforms.uFitRim = { value: [rim, ahead, behind] };
  s.uniforms.uFitClock = U.time;
  s.uniforms.tDoor = tDoor;
  s.uniforms.tBrand = { value: picture() };
  const V = [
    ['varying vec3 vSurf;', 'varying vec4 vSurf;'], // the number goes where there is room: a browser need not take a row more, see grain.js
    ['vec3 transformed = position;', `vec3 transformed = position; float fitA = floor(iPaint.y * .5), dents = floor(iPaint.z * .5);
        if (dents > .5 && !rolls) {
          vec2 dent = dentAt(position, dentOf(dents), uFitAt.y); float end = smoothstep(uFitAt.y - .75, uFitAt.y - .35, abs(position.x));
          transformed += vec3(-sign(position.x) * end * dent.x, dent.y, -sign(position.z) * (1. - end) * dent.x);
        }`],
    ['void main() {', `uniform vec2 uFitAt; ${DENTS_GLSL}\nvoid main() {`],
    ['vSurf = surf;', 'vSurf = vec4(surf, fitA + 4096. * dents);'], // all of ROOM in fits.js, and the dents above that
    ['iPaint.yz);', 'iPaint.y - 2. * fitA, iPaint.z - 2. * dents);'],
    ['// glass has no paint and no number', `// where the eye is, as seen from the wheel while it turns: how far to the side for each metre outwards. A rim needs only the red of its colour, so that goes in the other two
        if (rolls && mod(fitA, 8.) > .5) {
          mat4 stands = modelMatrix * instanceMatrix;
          vec3 eye = (cameraPosition - stands[3].xyz) * mat3(stands) - transformed;
          eye.xz = eye.xz * mat2(cd, sd, -sd, cd); eye.xy = eye.xy * mat2(cs, -sn, sn, cs);
          float away = max(abs(eye.z), .3 * length(eye));
          vColor.gb = eye.xy / (eye.z < 0. ? -away : away);
        }
        // glass has no paint and no number`],
  ];
  const F = [
    ['varying vec3 vSurf;', 'varying vec4 vSurf;'],
    ['void main() {', `${FINERY_GLSL}\n${DENTS_GLSL}\n${SCUFFS_GLSL}\nvoid main() {`],
    ['vec3 base = mix(vColor.rgb, vPaint, vSurf.x);', `
        float dents = floor((vSurf.w + .5) / 4096.); int fitA = int(vSurf.w - 4096. * dents + .5), wheelNo = fitA & 7, signNo = (fitA >> 3) & 7, stickerNo = (fitA >> 6) & 15, tintNo = (fitA >> 10) & 3;
        vec3 fitPx = max(abs(dFdx(p)) + abs(dFdy(p)), vec3(1e-4)), fitPaint = vPaint; vec2 fitBend = vec2(0.);
        if (kind == 0 && stickerNo > 0 && vSurf.x > .01) fitPaint = fitStuck(stickerNo, p, n, fitPx, vPaint);
        int deedNo = kind == 0 || kind == 12 ? int(vLin.z + .5) - ${OWN * MANY} : -1; bool fitOwned = false;
        if (kind == 0 && deedNo >= 0 && vSurf.x > .01) {
          vec4 where = ${LEAVE.map((id) => `stickerNo == ${K[id]}`).join(' || ')} ? ${place4(DOORS.all)} : stickerNo == ${K.flames} ? ${place4(DOORS.back)} : stickerNo == ${K.potato} ? (p.z > 0. ? ${place4(DOORS.right)} : ${place4(DOORS.left)}) : ${place4(DOORS.small)};
          vec2 u = vec2((p.z > 0. ? 1. : -1.) * (p.x - where.x), p.y - where.y) / where.zw + .5;
          fitOwned = abs(u.x - .5) < .5 && abs(u.y - .5) < .5 && abs(n.z) > .45;
          float ink = fitDoor(deedNo, 0, u, vec2(fitPx.x / where.z, 0.), vec2(0., fitPx.y / where.w)) * smoothstep(.45, .6, abs(n.z));
          fitPaint = mix(fitPaint, dot(fitPaint, vec3(.3, .6, .1)) < .22 ? vec3(.85) : vec3(.008), ink);
        }
        if (dents > .5 && kind != ${WHEEL}) {
          vec4 each = dentOf(dents); vec2 dent = dentAt(p, each, uFitAt.y);
          float high = dent.y * smoothstep(.3, .7, n.y) - dent.x * smoothstep(1., .6, abs(n.y));
          fitBend = vec2(dFdx(high), dFdy(high));
          if (kind == 0 && vSurf.x > .5) dentScuff(p, n, each, uFitAt.y, fitPaint, fR, fCoat);
        }
        vec3 base = mix(vColor.rgb, fitPaint, vSurf.x);
        if (kind == ${WHEEL} && wheelNo > 0) base = vec3(vColor.r);`],
    [`base = plateOf(tSign, SIGNS.y, vLin.z${REAR}, q, qx, qy);`, `base = plateOf(tSign, SIGNS.y, (deedNo < 0 ? vLin.z : ${CAB * MANY}.)${REAR}, q, qx, qy);
          if (deedNo >= 0${REAR ? '' : ' && q.x > -.222'} && max(abs(q.x) - .2565, abs(q.y) - .0525) < 0.) base = mix(${REAR ? 'p.x < 0. ? vec3(.8, .5, .02) : vec3(.74)' : 'vec3(.8, .5, .02)'}, vec3(.015), fitDoor(deedNo, 1, (q - vec2(${REAR ? '0.' : '.017'}, 0.)) / vec2(.46, .1725) + .5, qx / vec2(.46, .1725), qy / vec2(.46, .1725)));`],
    // rubber is known by how dull it is, as in wheelOf
    [/wheelOf\((vLin\.xy[^;]*fMetal)\);/, (_, all) => `{
          if (wheelNo > 0 && abs(fR - .9) > .05) fitRim(wheelNo, vLin.xy, vPaint.xy, vColor.gb, p.z, p.x > 0. ? uFitRim.y : uFitRim.z, vPaint.z, texture2D(tNoise, vLin.xy * .9 + vState.w * .37).g, base, fR, fMetal, fitBend);
          else wheelOf(${all});
        }`],
    ['fR = .04; fCoat = .15; fMetal = 0.;', `fR = .04; fCoat = .15; fMetal = 0.;
          if (tintNo > 0) base *= mix(tintNo == ${T.smoke} ? .38 : .07, 1., p.x > 0. && n.x > .25 ? .5 : 0.); // less in front: they still have to see the road`],
    ['.05 * uNight : .12 + 1.5 * uNight);', `.05 * uNight : .12 + 1.5 * uNight);
          if (signNo > 0) fitSign(signNo, p, n, fitPx, vLin.x, t, licence > .5 ? (1. - taken) * (.3 + .3 * uNight) + .05 * uNight : .12 + 1.5 * uNight, licence > .5 ? taken : 0., licence > .5 ? mix(vec3(.9, .9, .86), vec3(.34, .34, .32), taken) : vec3(.95, .68, .04), vLin.z, base, fE);`],
    [`if (${FINER} && vSurf.x > .5)`, `if (${FINER} && vSurf.x > .5 && !fitOwned && (stickerNo == 0 || stickerNo == ${K.stripe} || stickerNo == ${K.eyes}))`], // the line of the finer cab runs where the other stickers are
    // as in grain.js. The lacquer has a surface of its own
    ['#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
      {
        vec3 gx = dFdx(vViewPosition), gy = dFdy(vViewPosition), r1 = cross(gy, normal), r2 = cross(normal, gx); float det = dot(gx, r1);
        if (dot(fitBend, fitBend) > 0.) {
          vec3 g = sign(det) * (fitBend.x * r1 + fitBend.y * r2) / max(abs(det), 1e-14);
          g /= max(1., length(g) * 1.5); // slivers seen edge-on
          normal = normalize(normal + g);
          #ifdef USE_CLEARCOAT
            clearcoatNormal = normalize(clearcoatNormal + g);
          #endif
        }
      }`],
  ];
  for (const [from, to] of V) s.vertexShader = change(s.vertexShader, from, to);
  for (const [from, to] of F) s.fragmentShader = change(s.fragmentShader, from, to);
}
