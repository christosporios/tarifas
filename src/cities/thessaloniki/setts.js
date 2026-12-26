// Streets laid with stones and not with asphalt: granite setts in the lanes of the Άνω Πόλη, concrete pavers in others. LOOK.setts: src/world/roads.js asks which street is one, and the
// ground shader (materials.js) draws them. Every stone keeps its place in its own street, so the rows run across it and turn with it.
import { LAID } from './setts-map.js';

const CELL = 60, near = new Map();
for (const [kind, , ...lines] of LAID) for (const g of lines) for (let k = 0; k + 3 < g.length; k += 2) {
  const s = [g[k], g[k + 1], g[k + 2], g[k + 3], kind];
  for (let i = Math.floor((Math.min(s[0], s[2]) - 5) / CELL); i <= Math.floor((Math.max(s[0], s[2]) + 5) / CELL); i++) for (let j = Math.floor((Math.min(s[1], s[3]) - 5) / CELL); j <= Math.floor((Math.max(s[1], s[3]) + 5) / CELL); j++) {
    const at = i + '_' + j;
    near.has(at) ? near.get(at).push(s) : near.set(at, [s]);
  }
}
/** What lies at a place: 0 asphalt, 1 setts, 2 pavers. */
export function laid(x, z) {
  for (const [ax, az, bx, bz, kind] of near.get(Math.floor(x / CELL) + '_' + Math.floor(z / CELL)) || []) {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(ax + dx * t - x, az + dz * t - z) < 3.5) return kind;
  }
  return 0;
}
const known = new WeakMap();
/** The same for a whole street between two crossings: what lies at most of it. */
export function kind(e) {
  if (known.has(e)) return known.get(e);
  const votes = [0, 0, 0], P = e.pts;
  for (let k = 0; k + 1 < P.length; k++) {
    const [ax, az] = P[k], [bx, bz] = P[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 6));
    for (let q = 0; q < n; q++) votes[laid(ax + ((bx - ax) * (q + 0.5)) / n, az + ((bz - az) * (q + 0.5)) / n)] += l / n;
  }
  const got = votes.indexOf(Math.max(...votes));
  known.set(e, got);
  return got;
}

/** For the ground shader, after asphalt(): it reads the same rS (along the street), rD (from its middle), rK (to the kerb) and rId, which is above 100 on setts and above 230 on pavers. */
export const GLSL = /* glsl */ `
          void setts(vec2 p, vec2 gx, vec2 gy, vec3 b, inout vec3 col, inout vec4 m) {
            if (rId < 100.) return;
            vec2 far = abs((p - uRoadAt.xy) * uRoadAt.z); float on = smoothstep(.485, .40, max(far.x, far.y)) * smoothstep(-.7, -.45, rK) * (1. - aIron);
            // here and there somebody dug for a pipe, and had only asphalt left
            vec2 dug = vec2(floor(rS / 32.), rId); float e = max(abs(rS - (dug.x + .2 + .6 * h21(dug + 2.)) * 32.) - .35 - .5 * h21(dug + 4.), h21(dug + 6.) < .5 ? -rD : rD);
            on *= 1. - step(h21(dug + 1.), .3) * smoothstep(.04, -.04, e + (b.g - .5) * .2);
            if (on <= 0.) return;
            float dx = dFdx(rD), dy = dFdy(rD), id_ = rId; vec2 r = normalize(vec2(dx * gy.y - dy * gx.y, dy * gx.x - dx * gy.x) * sign(gx.x * gy.y - gx.y * gy.x) + 1e-7), s = vec2(r.y, -r.x);
            bool pavers = rId > 230.;
            vec2 S = pavers ? vec2(.21, .105) : vec2(.112, .118), g;
            float bow = 0.;
            if (!pavers && h21(vec2(rId, 2.)) < .62) { float c = fract(rD / 1.34 + .5) - .5; bow = .52 * (1. - 4. * c * c); } // laid in arcs, as wide as an arm reaches
            g.y = (rS + bow) / S.y; float row = floor(g.y);
            g.x = rD / S.x + (pavers ? .5 * mod(row, 2.) : .5 * mod(row, 2.) + .3 * h21(vec2(row, 5.)));
            if (rK < .26) { S = vec2(.26, .24); g = vec2(rK / .26 + 60. * sign(rD), rS / .24); row = floor(g.y); } // a line of longer ones for the gutter
            vec2 id = vec2(floor(g.x), row), f = fract(g) - .5; float h = h21(id + rId), h2 = h21(id * 1.7 + 9.);
            float px = max(length(gx), length(gy)) / S.y, seen = 1. - smoothstep(.30, 1.0, px);
            float round_ = pavers ? .40 : .27, out_ = length(max(abs(f) - round_, 0.)) + round_, joint = smoothstep((pavers ? .455 : .40) - .06 * h2 * float(!pavers), .49, out_ + .3 * px);
            vec3 n = texture2D(tNoise, p * .9).rgb;
            vec3 stone = pavers ? mix(vec3(.225, .210, .190), vec3(.255, .150, .112), step(.66, h21(vec2(floor(id_ / 3.), 4.))) * .8) * (.86 + .28 * h) : mix(vec3(.180, .176, .168), h2 < .2 ? vec3(.135, .140, .150) : h2 > .86 ? vec3(.235, .205, .170) : vec3(.195, .190, .180), .8) * (.70 + .60 * h);
            stone *= (.84 + .32 * n.g) * (.84 + .30 * b.r);
            vec3 gap = mix(vec3(.060, .054, .044), vec3(.052, .070, .028), smoothstep(.52, .68, b.g) * (1. - track));
            float filth = 1. - .30 * smoothstep(.55, .75, b.b) - .16 * track;
            float sunk = joint * seen;
            vec3 c = mix(stone * mix(1., .80, 1. - seen), gap, sunk * .92) * filth;
            c *= .90 + .20 * texture2D(tNoise, p * .021).g;
            c = mix(c, vec3(.16, .14, .11), .35 * smoothstep(.9, .05, rK) * b.g);
            float bend = seen * (pavers ? .55 : 1.25) * smoothstep(.10, .5, out_) * (1. - .5 * sunk); vec2 lean = (r * f.x + s * f.y) * bend + (vec2(h, h2) - .5) * .10 * seen;
            col = mix(col, c, on); m = mix(m, vec4(.5 + .5 * vec2(lean.x, -lean.y), mix(mix(.80, .60, track * .8 + .2 * h), .96, sunk), mix(.75, .35, sunk)), on);
          }`;
