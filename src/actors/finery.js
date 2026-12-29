// The coat of the real cars (models.js) with all that the garage sells drawn on it: rims, signs, stickers and dark glass. Nothing here moves a corner of the car: it is all in the shader.
// Fetched, and made by the card, only once somebody is in the street who has been there (`tailor` in vehicles.js). The number comes from fits.js, and is 0 for a cab as it left the factory, which then looks as in the plain coat.
import { U } from '../world/materials.js';
import { FITS } from '../game/cars.js';
import { BLURRED, FINER, WHEEL } from './sway.js';

/** The places in the lists of cars.js by name, so that a number in the shader says what it is. */
export const NO = Object.fromEntries(['wheels', 'sign', 'sticker', 'tint'].map((kind) => [kind, Object.fromEntries(FITS[kind].all.map(([id], i) => [id, i]))]));
const { wheels: W, sign: S, sticker: K, tint: T } = NO;

/** The Greek key: a line below, and on it a hook that turns in on itself, six squares wide and five high, the lowest row first. */
const HOOK = ['######', '#.....', '#.###.', '#...#.', '#####.'].join('');
const KEY = [...HOOK].reduce((n, c, i) => n + (c === '#' ? 2 ** i : 0), 0);

export const FINERY_GLSL = /* glsl */ `
  uniform vec2 uFitAt; uniform vec3 uFitRim; uniform float uFitClock;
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
      if (abs(q.x) > 1. || abs(q.y) > .36) return c;
      return mix(c, fitPotato(q, max(px.x, px.y), c), side);
    }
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

const change = (text, from, to) => {
  if (!(typeof from === 'string' ? text.includes(from) : from.test(text))) throw Error(`finery: nothing like ${from} in the coat of the cars`); // somebody has changed models.js, and finery.test.js says so first
  return text.replace(from, typeof to === 'string' ? () => to : to);
};
/** Does all of that to the shader that `coat` in models.js has made. size: one of SIZES in fits.js. The cars differ in nothing but these numbers, so all of them share one. */
export function refine(s, [front, long, rim, ahead, behind]) {
  s.uniforms.uFitAt = { value: [front, long] };
  s.uniforms.uFitRim = { value: [rim, ahead, behind] };
  s.uniforms.uFitClock = U.time;
  const V = [
    ['varying vec3 vSurf;', 'varying vec4 vSurf;'], // the number goes where there is room: a browser need not take a row more, see grain.js
    ['vec3 transformed = position;', 'vec3 transformed = position; float fitA = floor(iPaint.y * .5);'],
    ['vSurf = surf;', 'vSurf = vec4(surf, fitA);'],
    ['iPaint.yz);', 'iPaint.y - 2. * fitA, iPaint.z);'],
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
    ['void main() {', `${FINERY_GLSL}\nvoid main() {`],
    ['vec3 base = mix(vColor.rgb, vPaint, vSurf.x);', `
        int fitA = int(vSurf.w + .5), wheelNo = fitA & 7, signNo = (fitA >> 3) & 7, stickerNo = (fitA >> 6) & 7, tintNo = (fitA >> 9) & 3;
        vec3 fitPx = max(abs(dFdx(p)) + abs(dFdy(p)), vec3(1e-4)), fitPaint = vPaint; vec2 fitBend = vec2(0.);
        if (kind == 0 && stickerNo > 0 && vSurf.x > .01) fitPaint = fitStuck(stickerNo, p, n, fitPx, vPaint);
        vec3 base = mix(vColor.rgb, fitPaint, vSurf.x);
        if (kind == ${WHEEL} && wheelNo > 0) base = vec3(vColor.r);`],
    // rubber is known by how dull it is, as in wheelOf
    [/wheelOf\((vLin\.xy[^;]*fMetal)\);/, (_, all) => `{
          if (wheelNo > 0 && abs(fR - .9) > .05) fitRim(wheelNo, vLin.xy, vPaint.xy, vColor.gb, p.z, p.x > 0. ? uFitRim.y : uFitRim.z, vPaint.z, texture2D(tNoise, vLin.xy * .9 + vState.w * .37).g, base, fR, fMetal, fitBend);
          else wheelOf(${all});
        }`],
    ['fR = .04; fCoat = .6;', `fR = .04; fCoat = .6;
          if (tintNo > 0) base *= mix(tintNo == ${T.smoke} ? .38 : .07, 1., p.x > 0. && n.x > .25 ? .5 : 0.); // less in front: they still have to see the road`],
    ['.05 * uNight : .12 + 1.5 * uNight);', `.05 * uNight : .12 + 1.5 * uNight);
          if (signNo > 0) fitSign(signNo, p, n, fitPx, vLin.x, t, licence > .5 ? (1. - taken) * (.3 + .3 * uNight) + .05 * uNight : .12 + 1.5 * uNight, licence > .5 ? taken : 0., licence > .5 ? mix(vec3(.9, .9, .86), vec3(.34, .34, .32), taken) : vec3(.95, .68, .04), vLin.z, base, fE);`],
    [`if (${FINER} && vSurf.x > .5)`, `if (${FINER} && vSurf.x > .5 && (stickerNo == 0 || stickerNo == ${K.stripe} || stickerNo == ${K.eyes}))`], // the line of the finer cab runs where the other stickers are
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
