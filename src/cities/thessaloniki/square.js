// The ground of Πλατεία Αριστοτέλους and of the street up to Εγνατία: what lies where, and what stands on it. Measured on the beds and paths of OpenStreetMap, the patterns from photographs of 2018 to 2026.
// The map has the beds, but calls all that lies between the paths grass, also the open field in the middle, on which nothing has ever grown.
import { CHUNK } from '../../../tools/grid.mjs';
import { lay, put as swap } from '../../world/grounds.js';

/** Metres along a line up from the sea, and across it to the east. The street is not quite in line with the square. */
const frame = (x, z, r) => ({ at: (u, c) => [x + r[0] * u - r[1] * c, z + r[1] * u + r[0] * c], to: (X, Z) => [(X - x) * r[0] + (Z - z) * r[1], (Z - z) * r[0] - (X - x) * r[1]], x, z, r });
export const SQUARE = frame(17.2, 18.05, [0.5986, -0.801]), STREET = frame(165, -174, [0.5751, -0.8181]);
export const FIELD = [-32.7, 33, 15]; // from, to, and half as wide as it is

const box = (f, u0, u1, c0, c1) => [f.at(u0, c0), f.at(u1, c0), f.at(u1, c1), f.at(u0, c1)].flat();
/** The lawns in the middle of the street: from, to, and their middle. */
export const LAWNS = [[-152, -120.6, -8.1], [-83.7, -57, -9.95], [-47.3, -12.3, -9.95], [4.3, 33.2, -9.95], [45, 74.6, -9.95], [97.3, 120.5, -9.95], [132.8, 156.5, -9.95]];
const HALF = 3.5;

/** Broad evergreen ones along the walks before the cafés, and small ones in iron grates beside the lawns of the street: [x, z, kind, size]. Kinds: TREES in src/world/portrait.js. */
const PRIVET = 8, ORANGE = 0;
export const GROWN = [
  ...[[-31.5, -25.6, 115], [-25, -25.6, 105], [-18.5, -25.6, 120], [-12.5, -25.5, 100], [13, -24.5, 130], [22, -25.6, 100], [39.5, -23, 110], [-39, 24, 110], [-29, 25, 105], [-13, 24.6, 100], [14, 25, 100], [27, 23.6, 130], [41.5, 21, 105]].map(([u, c, size]) => [...SQUARE.at(u, c), PRIVET, size]),
  ...LAWNS.flatMap(([a, b, m]) => [[a * 0.75 + b * 0.25, -1], [a * 0.25 + b * 0.75, 1]].map(([u, side]) => [...STREET.at(u, m + side * (HALF + 1.2)), ORANGE, 62])),
];
/** Benches with their backs to the lawns: [x, z, which way whoever sits there looks]. */
export const BENCHES = [-31, -23.5, -16, -10.5, 12, 19, 29, 35.5].flatMap((u) => [-1, 1].map((side) => [...SQUARE.at(u, side * 19.2), Math.atan2(SQUARE.r[0] * -side, -SQUARE.r[1] * -side)]));
/** Floodlights on green poles, at the kerb of the field. */
export const MASTS = [[-21, -15.7], [21, -15.7], [-21, 15.7], [21, 15.7]].map(([u, c]) => SQUARE.at(u, c));

/** Tables before the arcades, where the cafés are, the first two before the hotel and the cinema. Left to look for a place, they would stand among the figures round the Christmas tree. Written as TERRACES in seafront-plan.js. */
export const TABLES = [[41.3, -64.4, 0, 7, 1], [90.2, -26, 1.57, 6, 1], ...[[-36, -47.9], [-20, -47.4], [-8, -47.3], [14, -46.9], [38, -46.3], [-40, 47.4], [-22, 47.5], [12, 48.3], [34, 49]].map(([u, c]) => [...SQUARE.at(u, c), Math.atan2(SQUARE.r[1], SQUARE.r[0]), 6, 2])];

const inLawn = ([u, c]) => LAWNS.some(([a, b, m]) => u > a && u < b && Math.abs(c - m) < HALF + 2);
const inSquare = ([u, c]) => u > -47.5 && u < 46 && Math.abs(c) < 27;
const GROUND = 8, PED = 2, GREEN = [3, 4];

/** Cuts leave corners halfway along the edge of a neighbour, and there the sky shines through a hair of a gap. So whoever has such a corner on an edge is cut there as well. */
const LAID = ['ped', 'grass', 'forest', 'ground'], CELL = 500, HAIR = 1.2, EDGE = CHUNK * 50; // fiftieths of a metre, as the map counts
function stitch(c, areas) {
  const meets = (P, a, b, d) => areas.some(([x0, z0, x1, z1]) => Math.max(P[a], P[b], P[d]) > x0 && Math.min(P[a], P[b], P[d]) < x1 && Math.max(P[a + 1], P[b + 1], P[d + 1]) > z0 && Math.min(P[a + 1], P[b + 1], P[d + 1]) < z1);
  const found = LAID.filter((l) => c.s[l + 'I']).map((l) => { const P = c.s[l + 'P'], I = c.s[l + 'I'], mine = [], stay = []; for (let k = 0; k < I.length; k += 3) (meets(P, I[k] * 2, I[k + 1] * 2, I[k + 2] * 2) ? mine : stay).push(I[k], I[k + 1], I[k + 2]); return { l, P, mine, stay }; });
  // corners at one place may be a hair apart: the later one moves, but none on the edge of the piece, which the next piece has as well
  const moved = new Map(), cells = new Map(), key = (x, z) => x * 4096 + z, all = found.flatMap(({ P, mine }) => mine.map((i) => [P[i * 2], P[i * 2 + 1]]));
  for (const first of [true, false]) for (const v of all) {
    const id = v.join();
    if (v.some((q) => q % EDGE === 0) !== first || moved.has(id)) continue;
    const [i, j] = v.map((q) => Math.floor(q / CELL)), twin = !first && [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => cells.get(key(i + a, j + b)) || [])).find((w) => Math.hypot(w[0] - v[0], w[1] - v[1]) < 3 * HAIR);
    moved.set(id, twin || v);
    if (!twin) cells.has(key(i, j)) ? cells.get(key(i, j)).push(v) : cells.set(key(i, j), [v]);
  }
  /** The corners on the way from a to b, in order. */
  const between = (a, b) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), on = [];
    for (let i = Math.floor((Math.min(a[0], b[0]) - 2) / CELL); i <= (Math.max(a[0], b[0]) + 2) / CELL; i++) for (let j = Math.floor((Math.min(a[1], b[1]) - 2) / CELL); j <= (Math.max(a[1], b[1]) + 2) / CELL; j++)
      for (const v of cells.get(key(i, j)) || []) { const x = v[0] - a[0], z = v[1] - a[1], t = (x * dx + z * dz) / l; if (t > HAIR && t < l - HAIR && Math.abs(x * dz - z * dx) / l < HAIR) on.push([t, v]); }
    return on.sort((p, q) => p[0] - q[0]).map(([, v]) => v);
  };
  /** A triangle with corners on its edges, in triangles without: ab are those from A to B, and so on. */
  const fan = (A, B, C, ab, bc, ca) => {
    if (!ab.length) return bc.length ? fan(B, C, A, bc, ca, ab) : ca.length ? fan(C, A, B, ca, ab, bc) : [[A, B, C]];
    const way = [A, ...ab, B], last = ab.length;
    return way.slice(1).flatMap((p, k) => fan(way[k], p, C, [], k === last ? bc : [], k ? [] : ca));
  };
  for (const { l, P, mine, stay } of found) {
    const cut = [];
    for (let k = 0; k < mine.length; k += 3) {
      const was = [0, 1, 2].map((e) => [P[mine[k + e] * 2], P[mine[k + e] * 2 + 1]]), [A, B, C] = was.map((v) => moved.get(v.join()));
      if (A === B || B === C || C === A) continue;
      const on = [between(A, B), between(B, C), between(C, A)];
      on.some((e) => e.length) || was.some((v, e) => v.join() !== [A, B, C][e].join()) ? cut.push(...fan(A, B, C, ...on)) : stay.push(mine[k], mine[k + 1], mine[k + 2]);
    }
    if (cut.length) swap(c, l, cut, stay);
  }
}

/** beds: convex pieces of them, as flat lists. */
export function tend(c, beds) {
  const areas = [], near = (p) => p.some((v, k) => k % 2 === 0 && v > c.ox - 60 && v < c.ox + CHUNK + 60 && p[k + 1] > c.oz - 60 && p[k + 1] < c.oz + CHUNK + 60), put = (to, from, p) => {
    if (!near(p)) return;
    lay(c, c.ox, c.oz, to, from, p);
    if (to === GROUND) { const x = p.filter((_, k) => k % 2 === 0).map((v) => (v - c.ox) * 50), z = p.filter((_, k) => k % 2).map((v) => (v - c.oz) * 50); areas.push([Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]); }
  };
  // in strips: `near` looks at the corners only
  for (const [a, b] of [[-48.4, 0], [0, 52]]) put(GROUND, GREEN, box(SQUARE, a, b, -37, 37));
  for (const p of beds) put(GREEN[0], [GROUND, PED], p);
  for (const [a, b, m] of LAWNS) put(GROUND, GREEN, box(STREET, a - 1.5, b + 1.5, m - 5.6, m + 5.6)), put(GREEN[0], [GROUND, PED], box(STREET, a, b, m - HALF, m + HALF));
  if (areas.length) stitch(c, areas);
  const mine = (x, z) => x >= c.ox && x < c.ox + CHUNK && z >= c.oz && z < c.oz + CHUNK, place = (x, z) => [Math.round((x - c.ox) * 50), Math.round((z - c.oz) * 50)];
  const change = (name, gone, more) => {
    const T = c.s[name] || [], stay = [];
    for (let k = 0; k < T.length; k += 4) { const x = c.ox + T[k] / 50, z = c.oz + T[k + 1] / 50; if (!gone(x, z)) stay.push(...T.slice(k, k + 4)); }
    if (stay.length !== T.length || more.length) c.s[name] = Int16Array.from([...stay, ...more.flat()]);
  };
  const grown = GROWN.filter(([x, z]) => mine(x, z)).map(([x, z, ...more]) => [...place(x, z), ...more]);
  for (const [x, z] of grown) (c.rooted ??= new Set()).add([x, z].join()); // seen in photographs, so no other kind may take their place
  const cleared = (x, z) => inSquare(SQUARE.to(x, z)) || inLawn(STREET.to(x, z));
  change('trees', cleared, grown);
  const BENCH = 5; // see `stuff` in tools/chunk-worker.mjs. Its back is to the right of its heading
  change('stuff', cleared, BENCHES.filter(([x, z]) => mine(x, z)).map(([x, z, h]) => [...place(x, z), Math.round(Math.atan2(-Math.cos(h), Math.sin(h)) * 1000), BENCH]));
}

const n = (v) => v.toFixed(4), pair = (a, b) => `vec2(${n(a)}, ${n(b)})`;
/** For the ground shader: LOOK.paving in src/world/materials.js. p: where, a and b: the broad noise that it has already read. */
export const GLSL = /* glsl */ `
          float inlay(float d, float half_, float w) { return clamp((half_ - abs(d)) / w + .5, 0., 1.) * min(1., 2. * half_ / w); }
          float seam(vec2 q, vec2 size, float w) { vec2 e = (.5 - abs(fract(q / size) - .5)) * size; return inlay(min(e.x, e.y), .008, w) * (1. - smoothstep(.10, .45, w / min(size.x, size.y))); }
          void paving(vec2 p, vec3 a, vec3 b, inout vec3 col, inout float rough, inout vec2 nn) {
            float w = max(max(length(dFdx(p)), length(dFdy(p))), .002);
            if (vLayer != 2 && vLayer != 8) return;
            vec2 o = p - ${pair(SQUARE.x, SQUARE.z)}, q = vec2(dot(o, ${pair(...SQUARE.r)}), dot(o, ${pair(-SQUARE.r[1], SQUARE.r[0])}));
            vec2 o2 = p - ${pair(STREET.x, STREET.z)}, s = vec2(dot(o2, ${pair(...STREET.r)}), dot(o2, ${pair(-STREET.r[1], STREET.r[0])}));
            bool low = q.x < 50.;
            if (low ? q.x < -52. || abs(q.y) > 49. : s.x > 158.5 || (s.x > -152. ? abs(s.y + 8.2) > 15.5 : abs(q.y) > 40.)) return;
            const vec3 PALE = vec3(.43, .42, .395), DARK = vec3(.100, .103, .110), SLAB = vec3(.285, .280, .265), SETT = vec3(.330, .310, .275), BRICK = vec3(.215, .100, .078), YELLOW = vec3(.40, .235, .045);
            vec3 c, fine = texture2D(tNoise, p * .9).rgb; float gloss = .62;
            vec2 row = q / .6; c = SLAB * (.90 + .18 * h21(floor(row))) * (1. - .55 * seam(q, vec2(.6), w)); // what lies wherever nothing else does
            if (low) {
              vec2 e = abs(q - ${pair((FIELD[0] + FIELD[1]) / 2, 0)}) - ${pair((FIELD[1] - FIELD[0]) / 2 - 2, FIELD[2] - 2)}; float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - 2.; // below 0 on the field
              float walk = abs(q.y) - 29.1;
              if (d < .3) {
                float worn = smoothstep(.35, .7, b.r); vec3 speck = texture2D(tNoise, p * 5.3).rgb;
                c = mix(vec3(.150, .146, .140), vec3(.205, .200, .190), worn) * (.80 + .40 * mix(speck.g, .5, smoothstep(.02, .2, w))) * (.86 + .28 * fine.b);
                c = mix(c, vec3(.075), .55 * smoothstep(.010, .003, abs(a.g - .5)) * smoothstep(.45, .6, b.b)); // cracks
                // the way for bicycles goes round it
                c = mix(c, YELLOW, max(inlay(d + .75, .06, w), inlay(d + 2.1, .06, w)) * smoothstep(-31., -30., q.x) * smoothstep(.25, .55, fine.g + .25 * b.g) * .85);
                c = mix(c, PALE * (.8 + .3 * h21(floor(q / .9))), inlay(d - .13, .15, w)); gloss = .9;
              } else if (abs(walk) < 2.12 && abs(q.x - .3) > 9.) {
                vec2 k = vec2(walk, q.x) / 1.45, id = floor(k + .5), f = k - id; vec2 m = abs(f), far = .5 - m; float t = w / 1.45, line = abs(mod(q.x, 8.7) - .725), r = length(far);
                c = BRICK * (.80 + .40 * h21(floor(q / vec2(.11, .22)))) * (1. - .4 * seam(q, vec2(.11, .22), w));
                float sq = max(m.x, m.y); c = mix(c, DARK, clamp((.36 - sq) / t + .5, 0., 1.));
                c = mix(c, PALE * (.88 + .2 * h21(id)), clamp((.29 - sq) / t + .5, 0., 1.) * (1. - inlay(m.x - m.y, .014, t)));
                c = mix(c, PALE * .95, max(clamp((.21 - r) / t + .5, 0., 1.), clamp((.045 - max(min(m.x, m.y), .5 - max(m.x, m.y))) / t + .5, 0., 1.)) * step(abs(walk), 1.95) * step(.4, line));
                c = mix(c, PALE * .9, max(inlay(abs(walk) - 2.0, .11, w), inlay(line, .11, w))); gloss = .55;
              }
            } else if (s.x > -152.) {
              float m = s.x < -100. ? -8.1 : -9.95, in_ = abs(s.y - m), out_ = 15.5 - abs(s.y + 8.2);
              float end = min(min(min(abs(s.x + 109.), abs(s.x + 86.8)), min(abs(s.x + 8.4), abs(s.x - 5.2))), min(min(abs(s.x - 79.), abs(s.x - 99.8)), abs(s.x - 158.)));
              if (out_ > 4.) {
                vec2 k = s / vec2(.24, .42); k.y += .5 * mod(floor(k.x), 2.); vec2 f = abs(fract(k) - .5);
                float joint = smoothstep(.44, .49, max(f.x, f.y)) * (1. - smoothstep(.06, .2, w));
                c = SETT * (.78 + .42 * h21(floor(k))) * (1. - .5 * joint); gloss = .5; // polished by all who go by
                float across = mod(s.x, 14.) - 7.;
                vec3 dark = DARK * (.85 + .3 * h21(floor(s / vec2(.9, .6)))) * (1. - .4 * seam(s, vec2(.9, .6), w));
                float black = max(max(inlay(across, 1.3, w), clamp((5.1 - in_) / w + .5, 0., 1.)), max(clamp((5.4 - out_) / w + .5, 0., 1.), clamp((4.8 - end) / w + .5, 0., 1.)));
                if (in_ < 3.8 && end > 4.8) { c = BRICK * vec3(.95, 1.2, 1.25) * (.8 + .4 * h21(floor(s / vec2(.12, .24)))); c = mix(c, PALE * .9, inlay(mod(s.x, 2.3) - 1.15, .16, w)); black = 0.; }
                c = mix(c, dark, black);
                // white marble let into it: a line across every so often, and at each crossing two frames within each other
                float white = inlay(across, .22, w) * step(4.8, end) * step(5.1, in_), beside = abs(in_ - 8.6);
                float ring = max(beside - 1.9, abs(end - 2.4) - 1.7); white = max(white, max(inlay(ring + .15, .15, w), inlay(ring + .85, .1, w)) * step(end, 4.8));
                c = mix(c, PALE * (.85 + .2 * h21(floor(s / .8))), max(white, max(inlay(out_ - 4.15, .16, w), inlay(in_ - 3.65, .16, w) * step(4.8, end))));
                c = mix(c, YELLOW, inlay(out_ - 5.2, .055, w) * smoothstep(.30, .5, fine.g + .2 * b.g));
              }
            } else {
              vec2 k = s / vec2(.24, .42); k.y += .5 * mod(floor(k.x), 2.);
              vec2 f = abs(fract(k) - .5); float joint = smoothstep(.44, .49, max(f.x, f.y)) * (1. - smoothstep(.06, .2, w));
              vec3 sett = SETT * vec3(.80, .74, .70) * (.78 + .42 * h21(floor(k))) * (1. - .5 * joint);
              // sweeps of pale slabs between brown setts, and dark where two of them meet
              float r1 = length(q - vec2(58., -26.)) - 24., r2 = length(q - vec2(58., 26.)) - 24.;
              float one = clamp((2.6 - abs(r1)) / w + .5, 0., 1.), two = clamp((2.6 - abs(r2)) / w + .5, 0., 1.);
              c = mix(sett, c * 1.18, max(one, two)); c = mix(c, DARK, one * two); gloss = .52;
            }
            c *= (.80 + .30 * a.r + .10 * b.g) * (.90 + .20 * fine.r);
            c *= 1. - .16 * smoothstep(.55, .78, b.g);
            col = c; rough = gloss + .2 * b.g; nn *= .25;
          }`;
