// The grounds of Πανεπιστημιούπολη: earth under pines where the map has nothing and the game would lay slabs as between houses in town, car parks, and the paved courts before the schools.
// The car parks are those of OpenStreetMap, as is all of the map; the courts were measured on pictures from the air. Writes src/cities/athens/campus-grounds-map.js for campus-grounds.js.
//   usage: node tools/campus-grounds.mjs        some seconds. Again when the roads or the houses there change
import fs from 'node:fs';
import earcut from 'earcut';
import * as G from './geo.mjs';
import { inCity } from './whole.mjs';
import { piece } from './greens.mjs';

const { rnd } = G, hyp = Math.hypot, dm = (v) => Math.round(v * 10) / 10;
/** What belongs to the university, as convex pieces; only bare ground and the floor of the woods in them change. */
const EARTH = [
  [3482, 730, 3530, 675, 3560, 642, 3925, 638, 3925, 900, 3482, 900], [3925, 625, 4140, 588, 4170, 640, 4170, 760, 4150, 1000, 3925, 1000], [4170, 620, 4400, 632, 4600, 700, 4600, 788, 4560, 788, 4170, 722], [4150, 719, 4170, 722, 4560, 788, 4600, 830, 4600, 1000, 4560, 1055, 4140, 990],
  [4560, 780, 4760, 800, 4760, 1060, 4560, 1060], [3560, 900, 4140, 980, 4700, 1060, 4700, 1110, 3560, 1110], [2730, 735, 2960, 735, 2990, 860, 2730, 870], [2575, 360, 2690, 350, 2790, 420, 2740, 560, 2560, 560],
  [2140, 130, 2255, 130, 2335, 195, 2400, 500, 2140, 395], [2335, 195, 2600, 355, 2575, 560, 2400, 500],
];
const COURTS = [
  [3907, 690, 3948, 694, 3954, 742, 3953, 755, 3902, 752], [3954, 742, 3990, 750, 3988, 757, 3953, 755], // the terrace west of Φιλοσοφική
  [3862, 694, 3872, 690, 3905, 692, 3900, 722, 3864, 712], // between the library and its lecture hall
  [3674, 779, 3722, 786, 3715, 808, 3672, 800], [3677, 733, 3716, 742, 3716, 758, 3696, 772, 3676, 768], // the south side of Θεολογική, and its theatre
  [4222, 954, 4240, 958, 4236, 976, 4218, 972], // before Μαθηματικό
];
/** Before Θεολογική only every third pine stays: everybody knows the school by the vaults on its roof, and they are to be seen from the road. */
const VIEW = [[3590, 628, 3700, 636, 3702, 712, 3600, 678], [3500, 690, 3540, 655, 3600, 678, 3585, 775, 3520, 780]];
const PARKS = [
  [4514.6, 782.9, 4472.2, 777.0, 4479.6, 766.5, 4508.3, 771.6, 4511.3, 765.3, 4589.2, 783.7, 4592.8, 774.0, 4655.0, 788.2, 4650.2, 805.3, 4655.9, 806.8, 4647.1, 838.9, 4623.5, 830.9, 4600.5, 817.8, 4590.3, 806.1, 4571.1, 797.2],
  [4585.2, 1023.1, 4567.3, 1020.0, 4568.5, 994.4, 4593.2, 872.9, 4597.1, 869.1, 4604.8, 865.4, 4604.7, 862.3, 4598.0, 862.0, 4607.3, 839.0, 4605.7, 827.7, 4648.5, 851.8, 4640.7, 870.5, 4628.9, 871.4, 4615.2, 872.2, 4608.4, 883.1, 4610.2, 892.9, 4599.5, 908.0, 4592.4, 931.5, 4620.9, 938.7, 4631.5, 944.6, 4627.1, 956.3, 4614.7, 957.3, 4593.0, 954.9, 4586.3, 994.0, 4586.8, 1016.1],
  [4539.9, 911.3, 4573.9, 918.5, 4566.9, 951.8, 4532.9, 944.7, 4536.4, 927.9, 4538.1, 919.8],
  [4270.2, 1007.5, 4274.4, 1013.6, 4408.8, 1040.2, 4414.6, 1036.3],
  [3782.9, 739.1, 3896.2, 767.8, 3890.8, 790.1, 3811.4, 771.8],
  [4320.9, 877.9, 4348.3, 885.2, 4352.1, 860.3, 4368.1, 863.0, 4332.8, 993.3, 4286.1, 983.3, 4287.5, 966.0, 4300.2, 968.2, 4300.2, 951.1, 4329.4, 956.8, 4331.2, 947.8, 4307.5, 942.3],
];
const rings = (l) => l.map((p) => Array.from({ length: p.length / 2 }, (_, k) => [p[k * 2], p[k * 2 + 1]]));
const own = rings(EARTH), courts = rings(COURTS), parks = rings(PARKS), within = (list, p) => list.some((r) => G.pointInRing(...p, r));
const off = ([x, z], [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return hyp(x - a - vx * t, z - b - vz * t); };
const away = (p, r) => (G.pointInRing(...p, r) ? 0 : Math.min(...r.map((a, k) => off(p, a, r[(k + 1) % r.length]))));

const CLEAR = { house: 3.6, asphalt: 3, walk: 2, ped: 2, pitch: 3 }, hash = new G.Hash(20), bare = new G.Hash(20), road = new G.Hash(20), wood = [], put = (h, r, v, m = 5) => { const x = r.map((p) => p[0]), z = r.map((p) => p[1]); h.insert(Math.min(...x) - m, Math.min(...z) - m, Math.max(...x) + m, Math.max(...z) + m, v); };
const ALONG = 12; // metres from a road: further in nobody sees a bush from a cab
const [WEST, EAST, NORTH, SOUTH] = [2100, 4780, 120, 1120];
for (let i = Math.floor((WEST - G.X0) / G.CHUNK); i <= Math.floor((EAST - G.X0) / G.CHUNK); i++) for (let j = Math.floor((NORTH - G.Z0) / G.CHUNK); j <= Math.floor((SOUTH - G.Z0) / G.CHUNK); j++) {
  const m = piece(i, j);
  for (const l of ['asphalt', 'walk', 'ped', 'pitch']) for (const r of m.tris(l)) put(hash, r, { r, d: CLEAR[l], l });
  for (const r of m.house) put(hash, r, { r, d: CLEAR.house, l: 'house' });
  for (const l of ['ground', 'forest']) for (const r of m.tris(l)) put(bare, r, r);
  for (const r of m.tris('asphalt')) put(road, r, r, 2 * ALONG);
  wood.push(...m.old.map((r) => r[0]));
}
// what a recipe built further out than the map's own outline
for (const l of JSON.parse(fs.readFileSync(inCity('more.json'), 'utf8'))) for (const [a, b, c, d] of l.solid || []) if (a > WEST && a < EAST && b > NORTH && b < SOUTH) put(hash, [[a, b], [c, d]], { r: [[a, b], [c, d]], d: 5.5, l: 'house' });
const at = (h, [x, z]) => [...h.query(x, z, x, z)];
// whoever drives past a school has to be able to see it: before one the green is low and thin
const FRONT = 34, schools = new G.Hash(8);
for (const l of JSON.parse(fs.readFileSync(inCity('more.json'), 'utf8'))) if (Math.max(0, ...(l.solid || []).flatMap((w) => [Math.abs(w[0] - l.solid[0][0]), Math.abs(w[1] - l.solid[0][1])])) > 25) for (const [a, b, c, d] of l.solid) if (a > WEST && a < EAST && b > NORTH && b < SOUTH) schools.insert(Math.min(a, c) - FRONT, Math.min(b, d) - FRONT, Math.max(a, c) + FRONT, Math.max(b, d) + FRONT, [[a, b], [c, d]]);
const shown = (p) => within(view, p) || at(schools, p).some((w) => away(p, w) < FRONT);
const view = rings(VIEW), trees = [], bushes = [], stand = new G.Hash(8), root = (p) => stand.insert(p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4, p);
wood.forEach(root);
const room = (p, d) => at(stand, p).every((q) => hyp(q[0] - p[0], q[1] - p[1]) > d), nearest = (p) => at(road, p).reduce((d, r) => Math.min(d, away(p, r)), 1e9);
/** Open ground, and that far from what is built or driven on. */
const free = (p, house) => within(own, p) && at(bare, p).some((t) => G.pointInRing(...p, t)) && ![...courts, ...parks].some((c) => away(p, c) < 2.5) && !at(hash, p).some((s) => away(p, s.r) < (s.l === 'house' ? s.d + house : s.d));
/** Between 0 and 1, changing slowly over the ground: bushes grow in groups. */
const clump = (x, z, size) => {
  const u = x / size, v = z / size, a = Math.floor(u), b = Math.floor(v), s = (t) => t * t * (3 - 2 * t), p = s(u - a), q = s(v - b), r = (i, j) => rnd(a + i, b + j, 9);
  return (r(0, 0) * (1 - p) + r(1, 0) * p) * (1 - q) + (r(0, 1) * (1 - p) + r(1, 1) * p) * q;
};
const STEP = 5.6, LOW = 3.4;
for (let x = WEST; x < EAST; x += STEP) for (let z = NORTH; z < SOUTH; z += STEP) {
  const p = [x + (rnd(x, z, 1) - 0.5) * 4, z + (rnd(x, z, 2) - 0.5) * 4], r = rnd(x, z, 3);
  // close together where one drives past, thinner behind
  if (r > 0.5 || !free(p, 0) || !room(p, 3.4) || (r > 0.16 && shown(p)) || (r > 0.2 && nearest(p) > 2 * ALONG)) continue;
  root(p), trees.push(...p.map(Math.round), rnd(x, z, 5) < 0.82 ? 2 : 3, Math.round(100 * (0.85 + 0.6 * rnd(x, z, 4))));
}
for (let x = WEST; x < EAST; x += LOW) for (let z = NORTH; z < SOUTH; z += LOW) {
  const p = [x + (rnd(x, z, 1) - 0.5) * 2.4, z + (rnd(x, z, 2) - 0.5) * 2];
  if (clump(x, z, 9) < 0.52 || rnd(x, z, 3) > 0.8 || !free(p, -2.2) || !room(p, 1.1) || nearest(p) > ALONG) continue;
  bushes.push(...p.map(Math.round), Math.round(10 * (0.4 + (shown(p) ? 0.15 : 0.75) * rnd(x, z, 4) * clump(x, z, 9))));
}
const lanes = PARKS.flatMap((p) => earcut(p).reduce((l, v, k) => (k % 3 ? l.at(-1).push(p[v * 2], p[v * 2 + 1]) : l.push([p[v * 2], p[v * 2 + 1]]), l), [])), cars = [];
for (const r of parks) for (const [k, a] of r.entries()) {
  const b = r[(k + 1) % r.length], l = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = G.ringArea(r) > 0 ? 1 : -1, n = [-d[1] * s, d[0] * s];
  if (l > 14) for (let u = 3; u < l - 3; u += 2.8) {
    const p = [a[0] + d[0] * u + n[0] * 3, a[1] + d[1] * u + n[1] * 3], in3 = [-2.4, 2.4].every((v) => G.pointInRing(p[0] + n[0] * v, p[1] + n[1] * v, r));
    // the way in stays free, and so does any road through it
    if (rnd(...p, 5) < 0.62 && in3 && !at(hash, p).some((q) => q.l !== 'walk' && away(p, q.r) < 4.5) && !cars.some((c) => hyp(c[0] - p[0], c[1] - p[1]) < 2.6)) cars.push([...p.map(dm), dm(Math.atan2(n[1], n[0])), Math.floor(rnd(...p, 6) * 700)]);
  }
}
fs.writeFileSync(inCity('campus-grounds-map.js'), `// Written by tools/campus-grounds.mjs: the grounds of Πανεπιστημιούπολη, in metres. EARTH, COURTS, PARKS: convex pieces. TREES: x, z, kind, size in hundredths. BUSHES: x, z, size in tenths. VIEW: where few of the map's own trees stay. CARS: x, z, direction, number.\nexport const EARTH = ${JSON.stringify(EARTH)};\nexport const COURTS = ${JSON.stringify(COURTS)};\nexport const PARKS = ${JSON.stringify(lanes.map((l) => l.map(dm)))};\nexport const TREES = ${JSON.stringify(trees)};\nexport const BUSHES = ${JSON.stringify(bushes)};\nexport const VIEW = ${JSON.stringify(VIEW)};\nexport const CARS = ${JSON.stringify(cars.flat())};\n`);
console.log(trees.length / 4, 'trees', bushes.length / 3, 'bushes', cars.length, 'cars');
