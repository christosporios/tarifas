// What is behind the windows of a bus and of a tram: rows of seats, people who sit and who stand, and through the windows on the other side the street. None of it is there as a shape, and nothing more is drawn for it: where the line of
// sight goes on behind the glass, it is looked up in three places, from near to far, who or what stands there. As soon as something does, the rest is not looked at any more. (The cars have theirs in models.js.)

/** From here on, in metres, only the walls: a head is as small as a few pixels then. */
const SEEN = 45;
/** Where the eye is, as seen from a thing whose own places are p and normals n, without one more varying (see grain.js): how both change from pixel to pixel tells how the thing is turned. vViewPosition runs the other way; the normals tell whether the picture is a mirror's. */
export const EYE_GLSL = (p, n) => /* glsl */ `
  vec3 ax = dFdx(vViewPosition), ay = dFdy(vViewPosition), an = cross(ax, ay), bx = dFdx(${p}), by = dFdy(${p}), bn = cross(bx, by);
  vec3 eye = (-dot(vViewPosition, cross(ay, an)) * bx - dot(vViewPosition, cross(an, ax)) * by + dot(vViewPosition, an) * bn * sign(dot(an, vNormal) * dot(bn, ${n}))) / max(dot(an, an), 1e-20);
  float wide = length(fwidth(normalize(vViewPosition)));`;
/** In place of where the driver sits: there is none, and everybody is seated. */
export const SEATED = '200.';
/** A colour without its light. p: a place on the glass, to: from the eye to there, wide: how much its direction changes from pixel to pixel. ends: how far the room reaches forward and back. size: half its width, its floor, its ceiling.
    panes: from where to where the windows reach up. high: the head of somebody who sits. seed: another whole number for each of them, so that other people are in it. wheel: where the driver sits, more than ends.x: there is none. */
export const ROOM_GLSL = /* glsl */ `
  vec3 room(vec3 p, vec3 to, float wide, vec2 ends, vec3 size, vec2 panes, float high, float seed, float wheel){
    float far = length(to), fuzz = max(wide * (far + 1.), .002); vec3 d = to / far; d += vec3(equal(d, vec3(0.))) * 1e-4;
    vec3 end = (mix(vec3(ends.y, size.y, -size.x), vec3(ends.x, size.z, size.x), step(0., d)) - p) / d;
    float t = max(min(end.x, min(end.y, end.z)), 0.); vec3 q = p + d * t;
    // the walls, with the windows across, a rail along the ceiling, and the floor
    vec3 c = q.y > panes.y ? vec3(.1, .1, .095) : q.y < size.y + .02 ? vec3(.018, .018, .02) : vec3(.045, .046, .048);
    if (end.z < end.x) c = mix(c, mix(vec3(.05), vec3(.16, .18, .2), smoothstep(-.06, .12, d.y)) * (1. - .85 * uNight), smoothstep(panes.x - fuzz, panes.x + fuzz, q.y) * (1. - smoothstep(panes.y - fuzz, panes.y + fuzz, q.y)) * smoothstep(.04, .04 + fuzz * 2., abs(mod(q.x, 1.42) - .71)));
    if (far > ${SEEN}.) return c;
    bool along = end.z > end.x && abs(d.x) > abs(d.z) * 2.; // from in front or behind one looks along the aisle, over the rows
    const float ROW = .78; seed = floor(seed + .5); // what comes from a corner is never quite whole, and the sum below is not to notice
    float left = 1.; vec3 seen = vec3(0.);
    for (int k = 0; k < 3; k++) {
      // the three places: this row of seats, the aisle, the seats on the other side. Or three rows, one behind the other
      float s, row; vec3 at;
      if (along) {
        row = floor((p.x + d.x * (k == 0 ? .9 : k == 1 ? 2.4 : 4.2)) / ROW); at.x = (row + .5) * ROW;
        s = (at.x - p.x) / d.x; float z = p.z + d.z * s; at.z = k == 1 && abs(z) < .28 ? 0. : sign(z) * .62;
      } else {
        at.z = k == 1 ? 0. : (k == 0 ? -.62 : .62) * sign(d.z);
        s = (at.z - p.z) / d.z; row = floor((p.x + d.x * s) / ROW); at.x = (row + .5) * ROW;
      }
      if (s < 0. || s > t + .3 || at.x > ends.x - .3 || at.x < ends.y + .3) continue;
      float who = fract(sin(row * 12.9 + seed * 7.3 + at.z * 31.7) * 437.5), one = fract(who * 17.3), two = fract(who * 53.9);
      bool stands = at.z == 0., drives = abs(at.x - wheel) < ROW * .5;
      if (drives) { if (at.z > -.1) continue; who = .9; }
      at.y = stands ? high + .46 + .1 * two : high + .06 * two;
      float board = 0.; vec3 cover = mix(vec3(.03, .045, .12), vec3(.022, .05, .055), step(.5, fract(seed * .37)));
      if (!stands) { // the back of the seat: a board that stands upright across the row
        vec3 a = (vec3(at.x - .27, high - 1.1, at.z - .4) - p) / d, b = (vec3(at.x - .17, high - .1, at.z + .4) - p) / d, lo = min(a, b), hi = max(a, b); float from = max(max(lo.x, lo.z), lo.y);
        board = clamp((min(min(hi.x, hi.z), hi.y) - from) / fuzz * .3, 0., 1.) * step(0., from); cover *= from == lo.y ? 1.5 : from == lo.z ? .7 : 1.;
      }
      if (d.x > 0.) seen += left * board * cover, left *= 1. - board, board = 0.; // from behind one sees it before whoever sits there
      if (who > (stands ? wheel < 150. ? .74 : 1. : .45)) {
      // somebody: a head and shoulders
      vec3 cloth = mix(vec3(.3), .5 + .5 * cos(6.283 * (one + vec3(0., .33, .67))), .4) * mix(.05, .3, two * two), skin = mix(vec3(.27, .165, .11), vec3(.17, .098, .062), one * one), hair = two > .8 ? vec3(.2, .195, .19) : mix(vec3(.018, .014, .012), vec3(.07, .04, .022), two);
      const vec3 HEAD = vec3(.098, .125, .083); const vec3 BODY = vec3(.125, .16, .21);
      vec3 o = (p - at) / HEAD, e = d / HEAD; float ee = dot(e, e), m = -dot(o, e) / ee; vec3 n = o + e * m; float r = dot(n, n), on = clamp((1. - sqrt(r)) / (fuzz * sqrt(ee)) + .5, 0., 1.);
      if (on > 0.) {
        n -= e * sqrt(max(1. - r, 0.) / ee);
        seen += left * on * mix(skin, hair, smoothstep(-.06, .06, max(n.y - .5, -.1 - .55 * n.x - .15 * n.y))) * (.72 + .28 * n.y); left *= 1. - on;
      }
      // the rest of them is round and upright, with shoulders on top, and with legs if they stand
      o = (p - at + vec3(.02, .3, 0.)) / BODY; e = d / BODY; ee = dot(e.xz, e.xz); m = -dot(o.xz, e.xz) / ee; n = o + e * m; float down = n.y; n.y = max(n.y, 0.); r = dot(n, n); on = clamp((1. - sqrt(r)) / (fuzz * sqrt(ee)) + .5, 0., 1.);
      if (on > 0.) { n.xz -= e.xz * sqrt(max(1. - r, 0.) / ee); seen += left * on * (stands && down < -2.9 ? vec3(.03, .035, .05) : cloth) * (.66 + .34 * n.y + .12 * abs(n.z)); left *= 1. - on; }
      }
      seen += left * board * cover; left *= 1. - board;
      if (left < .05) break;
    }
    return seen * .75 + left * c;
  }`;
