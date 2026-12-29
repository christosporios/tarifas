// The fences round the two campuses, Πολυτεχνειούπολη and Πανεπιστημιούπολη, that OpenStreetMap does not have:  node --import tsx tools/campus-edge.mjs [another graph.json]
// Writes src/cities/athens/campus-map.js, which goes to yards.js together with the lines of yards-map.js. Again when streets there change; the other graph is one whose streets must stay free as well.
// Every line is moved behind the pavement and cut where a street, a house or another fence is, as tools/yards.mjs does.
import fs from 'node:fs';
import { GATES } from '../src/cities/athens/campus-gates.js';
import { LINES } from '../src/cities/athens/yards-map.js';
import { around, off, within } from './around.mjs';
import { inPublic } from './whole.mjs';

const { hypot, round } = Math, FENCE = 1;
/** Read off photographs of 2018 to 2024: which look (campus-looks.js), and the corners in metres, roughly along the kerb. */
const SEEN = [
  // Ηρώων Πολυτεχνείου, from Κοκκινοπούλου: iron on yellowish stone; from Σμύρνης the fence stands back behind the pines
  [1001, [[3378, -343], [3421, -335], [3466, -322], [3504, -307], [3533, -292], [3658, -220], [3704, -192]]],
  [1002, [[3704, -192], [3715, -182], [3804, -72]]], [1002, [[3838, -28], [3874, 18], [3960, 108], [4014, 165], [4064, 236]]],
  // Κοκκινοπούλου: cast concrete as far as the bridge, then iron before the halls of residence
  [1003, [[3451, -525], [3532, -502], [3621, -487], [3656, -489], [3689, -502], [3712, -513]]],
  [1004, [[3722, -524], [3766, -559], [3826, -608]]], [1005, [[3850, -627], [4019, -763], [4046, -785]]],
  // and across it
  [1009, [[3560, -517], [3617, -510], [3652, -512], [3692, -528], [3772, -594]]], [1008, [[3780, -601], [3960, -748]]],
  // the school of theology and the woods of Ιλίσια
  [1007, [[2711, 337], [2750, 361], [2789, 386]]],
  [1007, [[2789, 386], [2814, 402], [2780, 468], [2850, 505], [2853, 606], [3146, 701], [3187, 629], [3384, 737], [3429, 752], [3469, 732], [3521, 676], [3564, 635], [3637, 623], [3906, 621], [3983, 606], [4081, 584], [4083, 562]]],
  [1007, [[4138, 527], [4143, 560], [4152, 610]]],
  // Καισαριανή: behind Ανατολικής Θράκης, and the rubble wall under the pines at the traffic lights
  [1007, [[3474, 965], [3478, 933], [3444, 933], [3346, 950], [3292, 952], [3225, 938], [3099, 907], [3014, 896], [2844, 880], [2768, 860], [2693, 821], [2627, 757], [2522, 629], [2441, 570], [2273, 467], [2201, 433], [2128, 408]]],
  [1012, [[3380, 1148], [3440, 1128], [3478, 1114]]], [1013, [[3535, 1160], [3566, 1156]]], [1014, [[4180, 1062], [4212, 1072]]],
];

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), streets = [];
for (const f of [inPublic('map/graph.json'), ...process.argv.slice(2)]) for (const e of read(f).edges) for (let k = 0; k + 3 < e[9].length; k += 2) {
  const s = e[9].slice(k, k + 4).map((v) => v / 10);
  if (s[0] > 1900 && s[0] < 5200 && s[1] > -1100 && s[1] < 1400) streets.push({ s, hw: e[5] / 10, walk: e[2] < 6 ? e[10] / 10 : 0 });
}
const drawn = LINES.flatMap(([, , ...s]) => { const p = []; let x = 0, z = 0; for (let k = 0; k < s.length; k += 2) p.push([(x += s[k]) / 10, (z += s[k + 1]) / 10]); return p.slice(1).map((b, k) => [...p[k], ...b]); });
const cache = new Map(), there = (x, z) => { const k = `${round(x / 200)} ${round(z / 200)}`; return cache.get(k) || cache.set(k, around(round(x / 200) * 200, round(z / 200) * 200)).get(k); };

/** Where a point may stand, or nothing. along: the way the fence goes there. */
function place([x, z], along) {
  let p = [x, z];
  for (let turn = 0; turn < 3; turn++) for (const { s, hw, walk } of streets) {
    const d = off(...p, s), room = hw + walk + 0.15;
    if (d >= room) continue;
    const u = [s[2] - s[0], s[3] - s[1]], l = hypot(...u) || 1;
    if (Math.abs(u[0] * along[0] + u[1] * along[1]) / l < 0.8 || room - d > 4 || d < 0.3) { if (d < hw + 0.8) return null; continue; }
    const t = Math.min(1, Math.max(0, ((p[0] - s[0]) * u[0] + (p[1] - s[1]) * u[1]) / l / l)), q = [s[0] + u[0] * t, s[1] + u[1] * t];
    p = [q[0] + ((p[0] - q[0]) * room) / d, q[1] + ((p[1] - q[1]) * room) / d];
  }
  const T = there(...p);
  if (streets.some(({ s, hw }) => off(...p, s) < hw + 0.5) || T.road.some((t) => within(...p, t)) || T.houses.some((r) => within(...p, r) || r.some((a, k) => off(...p, [...a, ...r[(k + 1) % r.length]]) < 0.5))) return null;
  if (drawn.some((s) => off(...p, s) < 2.5) || GATES.some((g) => hypot(p[0] - g.x, p[1] - g.z) < g.clear)) return null;
  return p;
}
const thin = (r) => {
  let far = 0, at = 0;
  for (let k = 1; k < r.length - 1; k++) { const d = off(...r[k], [...r[0], ...r.at(-1)]); if (d > far) (far = d), (at = k); }
  return far < 0.25 ? [r[0], r.at(-1)] : [...thin(r.slice(0, at + 1)).slice(0, -1), ...thin(r.slice(at))];
};
const out = [];
for (const [seed, line] of SEEN) {
  const runs = [[]];
  line.slice(1).forEach((b, k) => {
    const a = line[k], l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = round(l);
    for (let q = 0; q < n; q++) {
      const p = place([a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n], d), last = runs.at(-1).at(-1);
      if (!p || (last && hypot(p[0] - last[0], p[1] - last[1]) > 3)) runs.push([]);
      if (p) runs.at(-1).push(p);
    }
  });
  for (const r of runs) if (r.length > 4) {
    const q = thin(r).map((p) => p.map((v) => round(v * 10)));
    out.push([FENCE, seed, ...q.flatMap((p, k) => (k ? [p[0] - q[k - 1][0], p[1] - q[k - 1][1]] : p))]);
    console.log(seed, r.length, 'm', r[0].map(round), r.at(-1).map(round));
  }
}
fs.writeFileSync(new URL('../src/cities/athens/campus-map.js', import.meta.url), `// Made by tools/campus-edge.mjs: do not change it by hand. The fences round the two campuses, as LINES in yards-map.js.\nexport const FENCES = ${JSON.stringify(out)};\n`);
