// What a street of London is laid with, where that is not plain asphalt. LOOK.setts: src/world/roads.js asks which street is one, and the ground shader (materials.js) draws them.
import { COATS } from './coats-map.js';

export const SETTS = 1, PAVERS = 2, GRANITE = 3, RED = 4, LANE = 4; // the last with the sides of a red bus lane on top: 5 with the way the street is drawn, 6 against it, 7 both
const of = new Map(COATS.flatMap((list, k) => { let at = 0; return list.map((d) => [(at += d), k + 1]); }));
/** Every other avenue has its bus lanes in red; a bus lane is a matter of the borough, so all of a street is alike. */
const red = (e) => (e.name * 0.61803) % 1 < 0.5;
/** For a street between two crossings: 0 asphalt, or one of those above. */
export const kind = (e) => of.get(e.i) || (e.bus & 3 && red(e) && !(e.one && e.lanes === 1) ? LANE + (e.bus & 3) : 0);

/** After asphalt(): it reads the same rS (along the street), rD (from its middle, right is plus), rK (to the kerb) and rId, which has 128 more for every kind. */
export const GLSL = /* glsl */ `
          void setts(vec2 p, vec2 gx, vec2 gy, vec3 b, inout vec3 col, inout vec4 m) {
            float what = floor(rId / 128.), px = max(length(gx), length(gy));
            vec2 far = abs((p - uRoadAt.xy) * uRoadAt.z); float on = smoothstep(.485, .40, max(far.x, far.y)) * (1. - aIron);
            vec3 n = texture2D(tNoise, p * .9).rgb; float lum = dot(col, vec3(.333));
            if (what < .5) { // boroughs lay their asphalt in different years: nearly black where it is new, pale where the stones show
              float year = h21(vec2(rId, 17.));
              col *= mix(1., year < .22 ? .74 : year > .7 ? 1.34 : 1., on * rOn); return;
            }
            on *= smoothstep(-.7, -.45, rK);
            if (what > 3.5) { // red: the processional way, and bus lanes, worn along the wheels
              float lane = what < 4.5 ? 1. : smoothstep(3.25 + px, 3.15, rK) * (what < 5.5 ? step(0., rD) : what < 6.5 ? step(rD, 0.) : 1.);
              float worn = what < 4.5 ? .12 : .30 + .35 * smoothstep(.45, .7, b.g) + .25 * track;
              col = mix(col, (what < 4.5 ? vec3(.205, .088, .066) : vec3(.190, .066, .052)) * (.45 + 7. * lum), on * lane * (1. - worn)); return;
            }
            bool setts_ = what < 1.5, granite = what > 2.5;
            vec2 dug = vec2(floor(rS / 32.), rId); float e = max(abs(rS - (dug.x + .2 + .6 * h21(dug + 2.)) * 32.) - .35 - .5 * h21(dug + 4.), h21(dug + 6.) < .5 ? -rD : rD);
            if (!granite) on *= 1. - step(h21(dug + 1.), .22) * smoothstep(.04, -.04, e + (b.g - .5) * .2); // somebody dug for a pipe, and had only asphalt left
            if (on <= 0.) return;
            float dx = dFdx(rD), dy = dFdy(rD); vec2 r = normalize(vec2(dx * gy.y - dy * gx.y, dy * gx.x - dx * gy.x) * sign(gx.x * gy.y - gx.y * gy.x) + 1e-7), s = vec2(r.y, -r.x);
            vec2 S = setts_ ? vec2(.20, .125) : granite ? vec2(.20, .10) : vec2(.21, .105), g; // long setts across the street, as London has them
            g.y = rS / S.y; float row = floor(g.y); g.x = rD / S.x + .5 * mod(row, 2.) + (setts_ ? .22 * h21(vec2(row, 5.)) : 0.);
            if (setts_ && rK < .30) { g = vec2(rK / .15 + 60. * sign(rD), rS / .24); row = floor(g.y); } // the gutter runs along
            vec2 id = vec2(floor(g.x), row), f = fract(g) - .5; float h = h21(id + rId), h2 = h21(id * 1.7 + 9.);
            float seen = 1. - smoothstep(.30, 1.0, px / S.y), out_ = length(max(abs(f) - (setts_ ? .30 : .41), 0.)) + (setts_ ? .30 : .41), joint = smoothstep(setts_ ? .41 : .46, .49, out_ + .3 * px);
            vec3 stone;
            if (granite) { // two sets of pale bands that cross each other over the whole width
              vec2 at = vec2(id.x - .5 * mod(row, 2.), row) * S, d = abs(fract(vec2(at.x + at.y * .62, at.x - at.y * .62) / 9.) - .5) * 9.; // dark fields between pale bands, as in the photographs
              float pale = 1. - smoothstep(1.02, 1.10, min(d.x, d.y));
              stone = mix(vec3(.098, .101, .108), vec3(.128, .131, .137), step(.5, h)) * (.88 + .24 * h2); stone = mix(stone, mix(vec3(.43, .415, .38), vec3(.37, .36, .335), step(.55, h)), pale);
            } else if (setts_) stone = mix(vec3(.128, .130, .136), h2 < .25 ? vec3(.098, .102, .112) : h2 > .84 ? vec3(.190, .168, .145) : vec3(.150, .148, .146), .8) * (.72 + .56 * h);
            else stone = mix(vec3(.190, .184, .174), vec3(.225, .132, .100), step(.5, h21(vec2(floor(rId / 3.), 4.))) * .85) * (.86 + .28 * h);
            stone *= (.84 + .32 * n.g) * (.84 + .30 * b.r);
            vec3 gap = mix(vec3(.050, .047, .042), vec3(.045, .058, .028), smoothstep(.55, .70, b.g) * (1. - track) * (granite ? 0. : 1.));
            float sunk = joint * seen; vec3 c = mix(stone * mix(1., .84, 1. - seen), gap, sunk * (granite ? .6 : .9)) * (1. - .22 * smoothstep(.55, .75, b.b) - .14 * track);
            float bend = seen * (setts_ ? 1.1 : .4) * smoothstep(.10, .5, out_) * (1. - .5 * sunk); vec2 lean = (r * f.x + s * f.y) * bend + (vec2(h, h2) - .5) * .08 * seen;
            col = mix(col, c, on); m = mix(m, vec4(.5 + .5 * vec2(lean.x, -lean.y), mix(mix(.78, .58, track * .8 + .2 * h), .96, sunk), mix(.75, .35, sunk)), on);
          }`;
