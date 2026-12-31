// Line 1 through Μοσχάτο, from just past the Kifisos to Πάτμου: the walls that part the two sides of Θεσσαλονίκης, and the rails between them.
// The map had open ground there, and one drove across the line from one side of the street to the other. The only ways over are the bridges of Χρυσοστόμου Σμύρνης and of the Kifisos.
// Like seafront.js it goes into the props and the walls of the piece it stands in. All places in world metres; the walls and the rails are those of OpenStreetMap. The station itself is tools/moschato.mjs.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { here, meets } from '../../world/grounds.js';

const PLAIN = 0, BARS = 1, KERB = 0.14, hyp = Math.hypot, UP = [0, 1, 0];

/** West of the station and east of it, closed at the far ends: round the first from the north side to the south, round the second the other way. */
export const FENCES = [
  [-4856.6, 2270.3, -4865.5, 2273.9, -4926, 2298.6, -5234.2, 2420.9, -5268.1, 2434.3, -5300.8, 2445.8, -5316.4, 2451, -5326.3, 2454.6, -5350.8, 2463.3, -5371, 2471.4, -5390.8, 2479.2, -5452.8, 2503.5, -5521.1, 2528.4,
    -5517.2, 2544.6, -5498.7, 2536.4, -5482, 2530, -5468.7, 2524.6, -5455, 2519.2, -5445.6, 2515.4, -5380.4, 2489.2, -5297, 2457.5, -5230.2, 2431.1, -4921.9, 2308.8, -4861.1, 2284.7, -4852.4, 2281.2],
  [-4717.4, 2228.6, -4713.7, 2227.1, -4655.8, 2203.4, -4583.7, 2174.4, -4559.1, 2164.9, -4498.8, 2141.8, -4491.3, 2138.9, -4448, 2122.3, -4336.3, 2076.8, -4254.3, 2044.8, -4226.1, 2034.3, -4178, 2016.5, -4149.5, 2005.9, -4132.6, 1999.4, -4116.8, 1993, -4010.7, 1950.8, -3950, 1924.8, -3801.2, 1869.1, -3778, 1859.8,
    -3782.8, 1848.2, -3833.5, 1868.6, -3857.3, 1878.1, -3878.1, 1885.7, -3938.9, 1908.9, -3994.1, 1930.3, -4121.8, 1981.1, -4139.1, 1988.2, -4153.3, 1993.7, -4182.5, 2004.3, -4230.7, 2022.1, -4259, 2032.7, -4341.1, 2064.7, -4452.8, 2110.3, -4498.8, 2127.9, -4563.8, 2152.8, -4588.6, 2162.4, -4660.7, 2191.4, -4718.8, 2214.9, -4722.3, 2216.3],
];
/** The middle of each track, up to the hall of the station and on from the end of its platforms. */
export const TRACKS = [
  [-4857, 2274.2, -4868.8, 2278.9, -5232.3, 2423.5, -5299.7, 2450.5, -5383.1, 2482.3, -5448.4, 2508.5, -5471.5, 2517.7, -5499.3, 2529.2, -5514.8, 2535.9, -5518, 2537.3], [-4855, 2278.8, -4866.9, 2283.6, -5231.3, 2428.3, -5298.1, 2454.7, -5381.5, 2486.5, -5446.7, 2512.6, -5469.9, 2521.8, -5497.5, 2533.4, -5513, 2540.1, -5516, 2541.4],
  [-4719, 2219, -4659.2, 2195.1, -4587.1, 2166.1, -4562.3, 2156.5, -4494.6, 2130.5, -4451.3, 2114, -4339.7, 2068.4, -4257.6, 2036.5, -4229.3, 2025.8, -4181.1, 2008.1, -4151.9, 1997.4, -4135.6, 1991.2, -4120.3, 1984.7, -3992.6, 1934, -3937.5, 1912.6, -3876.6, 1889.4, -3855.8, 1881.8, -3832.1, 1872.3, -3783, 1852.6],
  [-4717.2, 2223.7, -4657.3, 2199.7, -4585.2, 2170.7, -4560.6, 2161.1, -4492.8, 2135.2, -4449.5, 2118.6, -4337.8, 2073.1, -4255.8, 2041.1, -4227.5, 2030.5, -4179.4, 2012.7, -4150.2, 2002.1, -4134.1, 1995.9, -4118.3, 1989.3, -3990.8, 1938.6, -3935.7, 1917.2, -3874.9, 1894.1, -3854, 1886.5, -3830.2, 1876.9, -3781, 1857.1],
];
/** Small houses that the map has on the rails, where there are none. */
export const GONE = { '-4_36': [[31138, 0.5], [6289, 0.5], [14208, 0.5], [22133, 0.5], [30046, 0.5], [5198, 0.5]], '-3_36': [[8287, 0.5], [16206, 0.5], [32044, 0.5], [7195, 0.5], [30575, 0.5]] };
const BOX = FENCES.flat().reduce((b, v, i) => ((b[i % 2] = Math.min(b[i % 2], v)), (b[2 + (i % 2)] = Math.max(b[2 + (i % 2)], v)), b), [1e9, 1e9, -1e9, -1e9]);

/** Calls back with every stretch of these lines that is in the piece, none longer than `most` metres. */
function stretches(lines, ox, oz, most, f) {
  for (const l of lines) for (let q = 0; q + 3 < l.length; q += 2) {
    const [ax, az, bx, bz] = l.slice(q, q + 4), long = hyp(bx - ax, bz - az), n = Math.ceil(long / most), at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
    for (let k = 0; k < n; k++) { const a = at(k), b = at(k + 1); if (here((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ox, oz)) f(a, b, long / n, [(bx - ax) / long, (bz - az) / long]); }
  }
}
/** From here to the east the walls are among those that src/world/yards.js has from the map, all but the one across the end and one hole, wide enough for a cab. */
const MAPPED = -4498.8, HOLES = [[-4028.5, 1944, -4031.5, 1945.1]];
const fences = (ox, oz, most, f) => (stretches(HOLES, ox, oz, most, f), stretches(FENCES, ox, oz, most, (a, b, l, d) => ((a[0] + b[0]) / 2 < MAPPED || Math.abs(d[0]) < 0.6) && f(a, b, l, d)));
/** Whether something stands between the walls, or m metres from them. */
export const between = (x, z, m = 0) => FENCES.some((l) => {
  let odd = false, near = false;
  for (let i = 0; i < l.length; i += 2) {
    const [ax, az] = [l[i], l[i + 1]], j = (i + 2) % l.length, [bx, bz] = [l[j], l[j + 1]], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    if (az > z !== bz > z && x < (dx * (z - az)) / dz + ax) odd = !odd;
    near ||= hyp(ax + dx * t - x, az + dz * t - z) < m;
  }
  return odd || near;
});

/** Nothing grows, stands or is parked on the line. */
export function tend(c, i, j) {
  if (!meets(BOX, c.ox, c.oz)) return;
  if (GONE[`${i}_${j}`]) c.gone = [...GONE[`${i}_${j}`], ...(c.gone || [])];
  for (const [kind, m] of [['trees', 1], ['stuff', 0.5], ['lamps', 0.2], ['cars', 1.2]]) {
    const S = c.s[kind];
    if (S) c.s[kind] = S.filter((_, k) => { const q = k - (k % 4); return !between(c.ox + S[q] / 50, c.oz + S[q + 1] / 50, m); });
  }
}

/** What stops a cab: [ax, az, bx, bz] of all that stands in this piece. */
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (meets(BOX, ox, oz)) fences(ox, oz, 20, (a, b) => out.push([...a, ...b]));
  return out;
}

export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, none = { glows: [], spots: [] };
  if (!meets(BOX, ox, oz)) return none;
  /** A strip along a stretch: from o0 beside it and h0 above the ground to o1 and h1. */
  const strips = (a, b, d) => {
    const n = [d[1], 0, -d[0]], at = (p, o, h) => [p[0] - ox + n[0] * o, H(...p) + h, p[1] - oz + n[2] * o];
    return { n, back: [-n[0], 0, -n[2]], strip: (o0, h0, o1, h1, N, pic, col, u = 1) => P.quad(at(b, o0, h0), at(a, o0, h0), at(a, o1, h1), at(b, o1, h1), N, pic, col, u, 1) };
  };
  // a low wall of concrete with a railing on it
  fences(ox, oz, 12, (a, b, l, d) => {
    const { n, back, strip } = strips(a, b, d), y = KERB;
    strip(0.12, -0.3, 0.12, y + 0.85, n, PLAIN, 0xb7b3a7), strip(-0.12, y + 0.85, -0.12, -0.3, back, PLAIN, 0xb7b3a7), strip(0.12, y + 0.85, -0.12, y + 0.85, UP, PLAIN, 0xc9c5b9);
    strip(0, y + 0.88, 0, y + 2, n, BARS, 0x66706c, l / 1.55), strip(0.03, y + 2, 0.03, y + 2.07, n, PLAIN, 0x66706c);
    const many = Math.max(1, Math.round(l / (fine ? 3 : 6)));
    for (let k = 0; k <= many; k++) { const t = k / many, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; P.box([x - ox, H(x, z) + y + 0.8, z - oz], d, [n[0], n[2]], 0.04, 0.04, 1.32, PLAIN, 0x66706c); }
  });
  // the stones, the sleepers and the rails, with the live one under its cover on the side of the other track
  TRACKS.forEach((line, which) => stretches([line], ox, oz, 8, (a, b, l, d) => {
    const { n, back, strip } = strips(a, b, d), live = [1, -1, -1, 1][which];
    strip(1.6, 0.13, -1.6, 0.13, UP, PLAIN, 0x6d655b), strip(2, 0, 1.6, 0.13, UP, PLAIN, 0x635b52), strip(-1.6, 0.13, -2, 0, UP, PLAIN, 0x635b52);
    if (fine) for (let s = 0.5; s < l; s += 1) { const m = [a[0] + d[0] * s, a[1] + d[1] * s], e = [a[0] + d[0] * (s + 0.25), a[1] + d[1] * (s + 0.25)]; strips(m, e, d).strip(1.2, 0.15, -1.2, 0.15, UP, PLAIN, 0x8d877c); }
    for (const v of [-0.72, 0.72]) strip(v + 0.05, 0.3, v - 0.05, 0.3, UP, PLAIN, 0xb1aaa0), strip(v + 0.05, 0.12, v + 0.05, 0.3, n, PLAIN, 0x5f4838), strip(v - 0.05, 0.3, v - 0.05, 0.12, back, PLAIN, 0x5f4838);
    strip(live * 1.4 + 0.1, 0.42, live * 1.4 - 0.1, 0.42, UP, PLAIN, 0xb48f3c), strip(live * 1.4 + 0.1, 0.12, live * 1.4 + 0.1, 0.42, n, PLAIN, 0x8a7030), strip(live * 1.4 - 0.1, 0.42, live * 1.4 - 0.1, 0.12, back, PLAIN, 0x8a7030);
  }));
  return none;
}
