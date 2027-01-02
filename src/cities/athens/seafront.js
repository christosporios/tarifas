// What the map does not know about the sea front of Piraeus: the fence round the passenger port with its gates, and the tables of Μικρολίμανο.
// Like grounds.js it goes into the props, the signs and the walls of the piece it stands in, so nothing is downloaded and nothing needs a draw call
// or a shader of its own. All places in world metres. The line of the fence, the gates and the colour that each of them has are those of OpenStreetMap;
// the islands behind each gate those of the port's own list.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { along } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { LORRIES, onQuay } from './port.js';
import { furnish, lanes } from './quay.js';

const KERB = 0.14, hyp = Math.hypot;
const PLAIN = 0, BARS = 1, STRIPES = 3, CANVAS = 4, GLASS = 8, GLOBE = 14;

/** The fence, open where a street goes through. */
export const FENCES = [
  // round Hetioneia, gate E2 to gate E3
  [-8914, 3415.4, -8906, 3419.4, -8893.4, 3427.6, -8887.2, 3432.6, -8885.2, 3436.4], [-8862.9, 3422.7, -8863.9, 3418.7, -8863.6, 3413.2],
  [-8898.7, 3378.5, -8886.1, 3377.3, -8858.9, 3371.5, -8844.7, 3367.6], [-8827.7, 3361.5, -8816.9, 3357], [-8764.4, 3328.8, -8748.3, 3315.7, -8738.2, 3305.8, -8726.4, 3291.9],
  [-8719.9, 3283.5, -8708.9, 3266.6, -8702, 3253.8, -8691.9, 3228.2, -8688.3, 3213.6, -8684.9, 3190.8, -8684.6, 3176.4], [-8678.5, 3024, -8679.4, 3007.9, -8680.1, 2972.2, -8669.3, 2957.1, -8665, 2957.5, -8662.8, 2959],
  // Ακτή Κονδύλη
  [-8656, 2949.7, -8653.2, 2945.5], [-8649.6, 2940, -8647.7, 2937.1, -8650.7, 2931.7, -8641.1, 2925, -8630.1, 2921, -8614, 2919.4, -8570, 2919.5, -8462, 2919.3, -8441, 2920.7], [-8419.5, 2920.6, -8386, 2920.4], [-8366, 2926.6, -8246, 2926.4],
  [-8229, 2920.9, -8190, 2921, -8178, 2923.4, -8164, 2931.6, -8154, 2942, -8145.6, 2955, -8145.6, 2957.2],
  // Ακτή Καλλιμασιώτη
  [-8144.6, 2972.2, -8141, 2974.7, -8141.1, 2996.8, -8152.7, 2997, -8152.2, 3038.3, -8144.8, 3038.3, -8144.8, 3049.1, -8152.1, 3049.2, -8151.5, 3118.2, -8141.2, 3118, -8140.7, 3168.7, -8144.4, 3174.8, -8144.3, 3199, -8148.1, 3205.6, -8156, 3207.2],
  // Ακτή Τζελέπη
  [-8179.8, 3209.4, -8197.1, 3209.3], [-8213, 3209.2, -8279.2, 3209.6, -8279.3, 3211.6],
  [-8311.7, 3311, -8311.8, 3312.5, -8244.7, 3316.5], [-8237.7, 3316.9, -8230.2, 3317.4], [-8223.1, 3317.8, -8207.6, 3318.7], [-8201.1, 3319.1, -8186.6, 3321.1, -8123.9, 3354.7, -8096.8, 3374.5, -8094.3, 3379.1, -8036.9, 3418.5, -8028.1, 3428.8, -8021, 3439.1, -8018, 3466.8],
  [-8014.4, 3471.9, -8009.8, 3506.5],
  // Ακτή Μιαούλη
  [-8225.2, 3859.2, -8277.4, 3935.5, -8284.1, 3931.1],
  // from gate E1 along Ακτή Βασιλειάδη to Ηετιώνεια, and round the cruise port from gate E11 to the lion and on to Ακτή Θεμιστοκλέους
  [-9412.9, 3642.7, -9409.8, 3648.1, -9514.9, 3704.5, -9535.7, 3715.3, -9556.7, 3676.7, -9560.1, 3678.6, -9571.9, 3656.9, -9568.9, 3655.2, -9584.8, 3625.9, -9582.2, 3624.5], [-9527.8, 3595.2, -9503.3, 3582.1],
  [-9496.2, 3578.3, -9457.7, 3557.6], [-9450.8, 3554, -9395.6, 3523.9, -9392.2, 3530], [-9389.9, 3534.4, -9383.2, 3546.6], [-9380.4, 3551.8, -9374.2, 3563.2], [-9370.9, 3569.3, -9365.2, 3579.8],
  [-9361.9, 3585.9, -9349.6, 3608.6, -9410.3, 3641.4], [-9118.3, 3512.3, -9030.9, 3431.1, -9018.5, 3420, -9008.6, 3414.9, -9001, 3412.7],
  [-8993.9, 3412, -8977.5, 3412.6, -8964.5, 3415.3, -8957.3, 3419.1, -8949.1, 3425.1, -8947, 3426.9], [-8941.2, 3431.8, -8928.4, 3443.8],
  [-9892.8, 4550.2, -9846.5, 4578.9, -9817.1, 4593.3, -9748.1, 4563.7, -9709.6, 4450.6, -9706.4, 4441.1, -9669.8, 4454.3],
  [-9630.1, 4439.7, -9621.1, 4412.7, -9525.1, 4446.1, -9453.4, 4350.4, -9431.8, 4321.9, -9403.1, 4298.2], [-9392.6, 4289.5, -9381.7, 4280.2, -9360.1, 4254.8, -9284, 4162.6, -9254.4, 4126.9, -9251.5, 4123.1],
  [-9246, 4110.5, -9243.2, 4094.6, -9240.7, 4091.3, -9236.2, 4088.6, -9234.6, 4088.3],
  [-9229.8, 4082.3, -9227.5, 4078.8, -9226.4, 4077.7, -9240.1, 4045.7, -9208.3, 4033, -9197.5, 4059.1, -9189.8, 4059.4, -9192, 4083.5], [-9028.2, 4097.3, -9008.3, 4097.9],
  [-9005.4, 4097.9, -8994.3, 4098.2, -8994.1, 4095.3, -8960, 4097.4, -8946.4, 4100.5, -8933.2, 4105.8, -8922.1, 4112.3, -8826.3, 4183.9, -8792.2, 4209.6],
  [-9007.1, 4095.1, -9005.8, 4082.7, -9001.6, 4078.8, -8996.6, 4076.6, -8988.9, 4075.7, -8957.3, 4078.4, -8938.1, 4082.7, -8906.1, 4095.7, -8894.1, 4102.2, -8866.8, 4121.9, -8811.2, 4162.7, -8804.5, 4165.9, -8795.8, 4168.1, -8782.4, 4168.3, -8779.8, 4167.8],
  [-8768.9, 4164.3, -8727.4, 4150.3, -8723.5, 4150.8], [-8715.7, 4151.9, -8666.7, 4158.6],
  [-9767.6, 4656.2, -9741.2, 4576.4, -9715.1, 4564.7, -9672, 4548.9, -9654.1, 4545.8, -9648.6, 4544.2, -9634.8, 4537.1, -9625, 4533.5, -9612, 4531.7, -9601.5, 4533, -9573.6, 4538.2, -9567.2, 4537.5, -9557.9, 4533.3, -9551.6, 4528.7, -9544.1, 4518.7, -9520.3, 4479.9, -9507.6, 4461, -9436.6, 4364.4, -9409.8, 4330.1, -9396.9, 4320.9, -9384.2, 4313.6],
  [-9316.7, 4240.9, -9298.3, 4219.9], [-9285.9, 4205.8, -9238, 4149.5, -9230.5, 4139, -9237, 4127.8, -9224, 4117.8, -9229.1, 4108.4], [-9234.3, 4098.1, -9232.5, 4089.8],
  [-9958.8, 3881.4, -9957.5, 3826.6, -9961.9, 3820.6, -9961.1, 3761.2, -9971.7, 3761.1, -9971.5, 3752.7, -9961, 3752.8, -9960.9, 3749.9], [-9960.7, 3742, -9958.8, 3681.7, -9957.9, 3681.7],
  [-9950.4, 3681.9, -9951.2, 3705.8], [-9951.2, 3729.6, -9948.9, 3736.9, -9943.9, 3744.4, -9942.7, 3745.7], [-9929.4, 3740.5, -9935.7, 3734.5, -9928.8, 3729], [-9904.7, 3735.5, -9913.8, 3729.7, -9919.3, 3725],
  [-9921.1, 3723.2, -9924, 3719.1, -9928.4, 3709.5, -9930.9, 3696.8, -9931.2, 3695], [-9931.3, 3692.1, -9931, 3681.2], [-9929.1, 3640.3, -9926.8, 3632, -9919.9, 3620.6, -9918.7, 3619.1],
  [-9909.8, 3611.2, -9895.1, 3607.4, -9777.5, 3586.1, -9750.6, 3580.8, -9738.6, 3575.6, -9729.4, 3573.4, -9726.5, 3571.5, -9726, 3570.9],
  [-9674.3, 3562.3, -9645.7, 3556.9, -9622.6, 3550.2, -9594, 3539.9, -9583.3, 3535], [-9357.7, 3430.6, -9333, 3426.4, -9300, 3423.5], [-9152.8, 3417.6, -9099.4, 3412.3, -9059.1, 3406.9],
  [-8956.3, 3404.8, -8917.5, 3412.6], [-9073.4, 4407.9, -9075.2, 4409.8, -9079, 4417.9, -9076.3, 4432.2, -9117.3, 4440],
  [-8918.2, 3455.6, -8903.8, 3473, -8902.6, 3476.6, -8903, 3479.9, -8911.5, 3493.8, -8918.5, 3504.6],
];
/** What stands over the way in at each gate, as street photographs show it: two posts and a beam in the colour of the gate, and on the beam a board with its number.
 * [number, colour, where to, the same for visitors, x, z: the middle of the way in, which way it goes, how far each post is from it]. Gate E6 is for people on foot and mostly shut. */
export const GATES = [
  ['Ε1', 0xffcd00, 'Δωδεκάνησα', 'Dodecanese', -9913.9, 3617, 1.57, 4.6],
  ['Ε2', 0x007a53, 'Κρήτη · Χίος · Λέσβος', 'Crete · Chios · Lesvos', -8868, 3425.4, -2.35, 5.6],
  ['Ε3', 0x00ab8e, 'Κρήτη · Κύθηρα', 'Crete · Kythira', -8651.3, 2942.9, -2.47, 3.5],
  ['Ε4', 0x00ab8e, 'Έξοδος οχημάτων', 'Exit', -8425.1, 2919.8, -1.6, 3.5],
  ['Ε5', 0x00ab8e, 'Λεωφορεία λιμανιού', 'Port buses', -8145.5, 2969, 0.2, 3.5],
  ['Ε6', 0x00ab8e, 'Κυκλάδες', 'Cyclades', -8151.6, 3106.9, 0, 3.5],
  ['Ε7', 0x003da5, 'Κυκλάδες', 'Cyclades', -8279.3, 3217.4, -3.13, 5.6],
  ['Ε8', 0x71c5e8, 'Αργοσαρωνικός', 'Saronic islands', -8226.6, 3317.7, -1.5, 3.5],
  ['Ε9', 0xd40f7d, 'Κυκλάδες · Σάμος · Ικαρία', 'Cyclades · Samos · Ikaria', -8085.4, 3658.6, -2.54, 3.5],
  ['Ε10', 0xd40f7d, 'Κυκλάδες · Σάμος · Ικαρία', 'Cyclades · Samos · Ikaria', -8223.2, 3856.3, 0.63, 3.5],
  ['Ε11', 0xff7f32, 'Κρουαζιέρα', 'Cruise ships', -8774.6, 4166.2, -1.88, 5.6],
  ['Ε12', 0xda291c, 'Κρουαζιέρα', 'Cruise ships', -9231.3, 4085.9, -2.63, 3.5],
];
const BEAM = 5.1, LEG = 0.17, BOARD = [2.5, 0.68]; // metres: how high a lorry may be under it, half as thick as a post, half the size of the board
/** The two posts of a gate. */
const posts = ([, , , , x, z, h, far]) => [-1, 1].map((s) => [x - Math.sin(h) * far * s, z + Math.cos(h) * far * s, h]);
/** Huts of the ticket offices: x, z, which way their window looks. */
export const HUTS = [[-8636, 2929.6, -1.2], [-8147.6, 2990, 0], [-8147.4, 3029, 0], [-8264, 3204.4, 1.57], [-8086.4, 3645, 0.585]];
/** Trailers that wait for a ship: x, z, heading, colour. */
export const TRAILERS = [
  [-8566, 2937.6, 0, 0xe9e7e0], [-8549, 2938, 0.02, 0x2f5c86], [-8532, 2937.4, 0, 0xc9c4b6], [-8509, 2937.8, 3.14, 0xa33a2e], [-8492, 2937.4, 0, 0xe9e7e0],
  [-8356, 2934.6, 0, 0xdcd8cc], [-8338, 2935, 0, 0x2e6b4a], [-8320, 2934.4, 3.12, 0xe9e7e0], [-8286, 2934.8, 0, 0xd8a13a],
  [-8162.4, 3012, 1.57, 0xe9e7e0], [-8162, 3070, 1.57, 0x35618c], [-8162.4, 3088, 1.57, 0xd9d5c8], [-8163, 3140, 1.56, 0xa33a2e],
];
/** Under the canvas of the fish tavernas: a line half way between the kerb and the water. */
export const TABLES = [[-6680, 4288, -6682.2, 4245, -6679.8, 4221, -6675.1, 4204.5, -6656.4, 4167.5, -6648.4, 4153.2, -6638.8, 4143.6, -6606, 4118.6]];

const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
const BOX = [...FENCES, ...TABLES, GATES.flatMap((g) => g.slice(4, 6)), TRAILERS.flatMap((t) => t.slice(0, 2)), HUTS.flatMap((t) => t.slice(0, 2))].flat().reduce((b, v, i) => ((b[i % 2] = Math.min(b[i % 2], v)), (b[2 + (i % 2)] = Math.max(b[2 + (i % 2)], v)), b), [1e9, 1e9, -1e9, -1e9]);
const apart = (ox, oz) => ox > BOX[2] + 9 || ox + CHUNK < BOX[0] - 9 || oz > BOX[3] + 9 || oz + CHUNK < BOX[1] - 9;
/** Calls back with every stretch of the fence that is in this piece, none longer than `most` metres. */
function stretches(ox, oz, most, f) {
  for (const line of FENCES) for (let q = 0; q + 3 < line.length; q += 2) {
    const [ax, az, bx, bz] = line.slice(q, q + 4), l = hyp(bx - ax, bz - az), n = Math.ceil(l / most), at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
    for (let k = 0; k < n; k++) { const a = at(k), b = at(k + 1); if (here((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ox, oz)) f(a, b, l / n, [(bx - ax) / l, (bz - az) / l]); }
  }
}
/** The corners of something that stands at x, z and looks along h. */
const corners = (x, z, h, long, wide) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [x + Math.cos(h) * u * long - Math.sin(h) * v * wide, z + Math.sin(h) * u * long + Math.cos(h) * v * wide]);
export const footprints = () => [...TRAILERS.map(([x, z, h]) => corners(x, z, h, 6.8, 1.25)), ...LORRIES.map(([x, z, h]) => corners(x + 1.2 * Math.cos(h), z + 1.2 * Math.sin(h), h, 8, 1.25)), ...HUTS.map(([x, z, h]) => corners(x, z, h, 1.1, 1.5)), ...GATES.flatMap(posts).map(([x, z, h]) => corners(x, z, h, LEG + 0.08, LEG + 0.08))];

/** What stops a cab: [ax, az, bx, bz] of all that stands in this piece. */
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (apart(ox, oz)) return out;
  stretches(ox, oz, 20, (a, b) => out.push([...a, ...b]));
  for (const r of footprints()) if (here(...r[0], ox, oz)) r.forEach((a, k) => out.push([...a, ...r[(k + 1) % 4]]));
  return out;
}

/** Everything that is built, as `build` in grounds.js. edge: where the land ends in this piece, as the map has it. */
export function build(P, i, j, H, fine, edge = []) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  if (apart(ox, oz)) return { glows, spots };
  const ground = (x, z) => H(x, z) + (onQuay(x, z) ? 0 : KERB);
  /** Where something is that stands at x, z and looks along h: u to its front, v to its right, w up. */
  const frame = (x, z, h) => {
    const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], y = ground(x, z);
    return { f, r, y, N: [f[0], 0, f[1]], R: [r[0], 0, r[1]], at: (u, v, w) => [x - ox + f[0] * u + r[0] * v, y + w, z - oz + f[1] * u + r[1] * v] };
  };
  // the fence: blue-grey bars on a low wall
  stretches(ox, oz, 12, (a, b, l, d) => {
    const n = [d[1], 0, -d[0]], ya = ground(...a), yb = ground(...b), at = (p, y, o, h) => [p[0] - ox + n[0] * o, y + h, p[1] - oz + n[2] * o];
    const strip = (o0, h0, o1, h1, N, pic, col, u = 1, v = 1) => P.quad(at(b, yb, o0, h0), at(a, ya, o0, h0), at(a, ya, o1, h1), at(b, yb, o1, h1), N, pic, col, u, v);
    strip(0.13, -0.3, 0.13, 0.42, n, PLAIN, 0xc2bdb0), strip(-0.13, 0.42, -0.13, -0.3, [-n[0], 0, -n[2]], PLAIN, 0xc2bdb0), strip(0.13, 0.42, -0.13, 0.42, [0, 1, 0], PLAIN, 0xd0cbbe);
    strip(0, 0.46, 0, 2.2, n, BARS, 0x3f5a72, l / 1.55), strip(0.03, 2.2, 0.03, 2.28, n, PLAIN, 0x3f5a72);
    const many = Math.max(1, Math.round(l / (fine ? 3 : 6)));
    for (let k = 0; k <= many; k++) { const t = k / many, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; P.box([x - ox, ground(x, z), z - oz], d, [n[0], n[2]], 0.045, 0.045, 2.36, PLAIN, 0x3f5a72); }
  });
  for (const gate of GATES) {
    const [, col, , , x, z, h, far] = gate;
    if (!here(x, z, ox, oz)) continue;
    const two = posts(gate), { f, r } = frame(x, z, h), top = Math.max(...two.map(([a, b]) => ground(a, b))) + BEAM, mid = [x - ox, top, z - oz];
    for (const [a, b] of two) {
      const y = ground(a, b), foot = [a - ox, y - 0.3, b - oz];
      P.box(foot, r, f, LEG + 0.08, LEG + 0.08, 0.65, PLAIN, 0xb9b4a8), P.box(foot, r, f, LEG, LEG, top - y + 0.3, PLAIN, col), P.box([foot[0], top - 0.12, foot[2]], r, f, LEG + 0.06, LEG + 0.06, 0.5, PLAIN, col);
    }
    P.box(mid, r, f, far + 0.45, 0.13, 0.3, PLAIN, col);
    // what holds the beam at its ends, and the board on it
    for (const s of [-1, 1]) { const at = (u, w, o) => [x - ox + r[0] * u * s + f[0] * o, top + w, z - oz + r[1] * u * s + f[1] * o]; for (const o of [-0.1, 0.1]) { const q = [at(far - LEG, 0, o), at(far - LEG, -0.75, o), at(far - LEG - 0.75, 0, o)], up = s * o > 0 ? q : [q[0], q[2], q[1]]; P.quad(up[0], up[2], up[1], up[1], [f[0] * Math.sign(o), 0, f[1] * Math.sign(o)], PLAIN, col); } }
    P.box([mid[0], top + 0.34, mid[2]], r, f, Math.min(BOARD[0], far - 0.4) + 0.05, 0.07, 2 * BOARD[1] + 0.1, PLAIN, 0x8d9396);
    glows.push(x - ox, H(x, z), z - oz, 4.2, 2.6, 2.7, 2.7);
  }
  for (const [x, z, h] of HUTS) if (here(x, z, ox, oz)) {
    const { f, r, at, N, y } = frame(x, z, h);
    P.box(at(0, 0, 0), r, f, 1.5, 1.1, 2.5, PLAIN, 0xf0eee6), P.box(at(0.12, 0, 2.5), r, f, 1.66, 1.4, 0.5, PLAIN, 0x1f4a78), P.box(at(1.16, 0, 0.98), r, f, 1.2, 0.14, 0.05, PLAIN, 0x9a9d9e);
    P.quad(at(1.12, 1.15, 1.05), at(1.12, -1.15, 1.05), at(1.12, -1.15, 2.2), at(1.12, 1.15, 2.2), N, GLASS, 0x6f8792);
    P.box(at(1.14, 0, 1.05), r, f, 0.03, 0.02, 1.15, PLAIN, 0xf0eee6);
    glows.push(...at(2, 0, 0).map((v, k) => (k === 1 ? y - KERB : v)), 2.4, 1.5, 1.7, 1.8);
  }
  for (const [x, z, h, col, lorry] of [...TRAILERS, ...LORRIES.map((l) => [...l, true])]) if (here(x, z, ox, oz)) {
    const { f, r, at, N, R } = frame(x, z, h), back = [-N[0], 0, -N[2]];
    P.box(at(0, 0, 1.15), r, f, 1.25, 6.8, 2.75, PLAIN, col), P.box(at(0, 0, 0.95), r, f, 1.1, 6.75, 0.2, PLAIN, 0x2b2e30);
    // the doors at the back, with their bars and lights
    P.quad(at(-6.82, -1.2, 1.2), at(-6.82, 1.2, 1.2), at(-6.82, 1.2, 3.85), at(-6.82, -1.2, 3.85), back, PLAIN, 0xb9b8b0);
    for (const v of [-0.75, -0.35, 0.35, 0.75]) P.quad(at(-6.85, v - 0.03, 1.2), at(-6.85, v + 0.03, 1.2), at(-6.85, v + 0.03, 3.8), at(-6.85, v - 0.03, 3.8), back, PLAIN, 0x6a6e70);
    P.quad(at(-6.84, -1.2, 0.98), at(-6.84, 1.2, 0.98), at(-6.84, 1.2, 1.14), at(-6.84, -1.2, 1.14), back, PLAIN, 0xa3231c);
    for (const u of [-5.6, -4.3, -3]) P.box(at(u, 0, 0), r, f, 1.18, 0.5, 0.98, PLAIN, 0x17181a);
    if (!lorry) for (const v of [-0.8, 0.8]) P.box(at(3.6, v, 0), r, f, 0.06, 0.08, 0.95, PLAIN, 0x4b4f52);
    else {
      // what pulls it: a cab with a spoiler, windows and a grille
      P.box(at(7.95, 0, 0.6), r, f, 1.22, 1.15, 2.5, PLAIN, 0xf3f2ee), P.box(at(7.8, 0, 3.1), r, f, 1.15, 0.85, 0.55, PLAIN, 0xf3f2ee);
      P.box(at(9.12, 0, 1.75), r, f, 1.08, 0.03, 0.95, GLASS, 0x39454c), P.box(at(9.13, 0, 0.95), r, f, 0.8, 0.03, 0.5, PLAIN, 0x23282b), P.box(at(8.4, 0, 1.85), r, f, 1.24, 0.42, 0.75, GLASS, 0x39454c);
      for (const u of [5.4, 8]) P.box(at(u, 0, 0), r, f, 1.2, 0.5, 0.98, PLAIN, 0x17181a);
    }
    if (fine) for (const s of [-1, 1]) for (let u = -6; u < 6.8; u += 1.5) P.quad(at(u - 0.03 * s, s * 1.27, 1.2), at(u + 0.03 * s, s * 1.27, 1.2), at(u + 0.03 * s, s * 1.27, 3.85), at(u - 0.03 * s, s * 1.27, 3.85), [R[0] * s, 0, R[2] * s], PLAIN, 0x8f8d85);
  }
  furnish(P, ox, oz, H, frame, fine, edge, glows, spots);
  let n = 0;
  for (const line of TABLES) along(line, 7.4, (x, z, dx, dz) => {
    n++;
    if (!here(x, z, ox, oz)) return;
    const { f, r, at, N, R } = frame(x, z, Math.atan2(dz, dx)), q = rnd(n, 7), blue = q < 0.35, cloth = blue ? 0x2b6a9b : 0xf4f1e8, L = 2.9, W = 1.75, wood = pick([0x2f5f8c, 0x2f5f8c, 0x3f7f8c, 0xe9e6de], rnd(n, 8));
    // four posts, canvas over a ridge, a frill along the edges
    for (const u of [-L, L]) for (const v of [-W, W]) P.box(at(u, v, 0), r, f, 0.045, 0.045, 2.5, PLAIN, 0xe9e6de);
    for (const s of [-1, 1]) {
      const e = [0, 1, 2].map((k) => R[k] * s * 0.32 + (k === 1 ? 0.95 : 0));
      P.quad(at(-L * s, s * (W + 0.1), 2.46), at(L * s, s * (W + 0.1), 2.46), at(L * s, 0, 3.05), at(-L * s, 0, 3.05), e, blue ? STRIPES : CANVAS, cloth, 2.4, 1);
      P.quad(at(-L * s, s * (W + 0.1), 2.24), at(L * s, s * (W + 0.1), 2.24), at(L * s, s * (W + 0.1), 2.46), at(-L * s, s * (W + 0.1), 2.46), [R[0] * s, 0, R[2] * s], CANVAS, blue ? 0xf4f1e8 : 0x2b6a9b, 2.4, 0.2);
      if (fine) for (let u = -L + 0.4; u < L; u += 1.03) P.quad(at(u - 0.05 * s, s * W, 2.08), at(u + 0.05 * s, s * W, 2.08), at(u + 0.05 * s, s * W, 2.2), at(u - 0.05 * s, s * W, 2.2), [R[0] * s, 0, R[2] * s], GLOBE, 0xffe7b8); // a string of lamps
    }
    // tables laid in white, four chairs to each
    for (const t of [-1.45, 1.45]) {
      P.box(at(t, 0, 0.5), r, f, 0.44, 0.44, 0.26, CANVAS, rnd(n, t) < 0.5 ? 0xf7f5ee : 0xe4ecf0), P.box(at(t, 0, 0), r, f, 0.05, 0.05, 0.5, PLAIN, 0x4b4f52);
      if (fine) P.box(at(t + 0.12, 0.1, 0.76), r, f, 0.035, 0.035, 0.2, GLASS, 0x4d7a5c), P.box(at(t - 0.14, -0.08, 0.76), r, f, 0.12, 0.07, 0.03, PLAIN, 0xdadfe0);
      for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        if (rnd(n, t * 10, a * 3 + b) < 0.12 || (!fine && a)) continue;
        const u = t + a * 0.72, v = b * 0.72, side = a ? f : r, face = a ? N : R, s = a || b;
        P.box(at(u, v, 0.42), r, f, 0.2, 0.2, 0.04, PLAIN, wood);
        const k = (w, h) => { const [x, y, z] = at(u + a * 0.19, v + b * 0.19, h); return [x + (a ? r[0] : f[0]) * w, y, z + (a ? r[1] : f[1]) * w]; };
        P.quad(k(-0.2, 0.44), k(0.2, 0.44), k(0.2, 0.9), k(-0.2, 0.9), [face[0] * s, 0, face[2] * s], fine ? BARS : PLAIN, wood, 0.3, 1);
        P.quad(k(-0.2, 0), k(0.2, 0), k(0.2, 0.42), k(-0.2, 0.42), [side[0] * s, 0, side[1] * s], BARS, wood, 0.12, 1);
      }
      spots.push(x + f[0] * t, z + f[1] * t, 1.25);
    }
    if (n % 2) glows.push(x - ox, ground(x, z) - KERB, z - oz, 3.6, 3.4, 2.5, 1.5);
  });
  return { glows, spots };
}
const pick = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];

/** What is written there, for signsMesh in chunk.worker.js: { key, w, h, draw, x, y, z, r: which way one reads, hw, hh, lit, gap: how far apart its two sides are, 0 for one side only }. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (apart(ox, oz)) return out;
  out.push(...lanes(ox, oz, H));
  for (const gate of GATES) {
    const [no, col, to, en, x, z, h, far] = gate;
    if (!here(x, z, ox, oz)) continue;
    const top = Math.max(...posts(gate).map(([a, b]) => H(a, b) + (onQuay(a, b) ? 0 : KERB))) + BEAM;
    out.push({ key: `gate${no}`, w: 512, h: 139, draw: (g) => paintGate(g, 512, 139, no, col, to, en), x: x - ox, y: top + 0.39 + BOARD[1], z: z - oz, r: [-Math.sin(h), Math.cos(h)], hw: Math.min(BOARD[0], far - 0.4), hh: BOARD[1], lit: 0.55, gap: 0.16 });
  }
  for (const [x, z, h] of HUTS) if (here(x, z, ox, oz)) {
    const f = [Math.cos(h), Math.sin(h)];
    out.push({ key: 'tickets', w: 256, h: 40, draw: paintTickets, x: x - ox + f[0] * 1.54, y: H(x, z) + KERB + 2.75, z: z - oz + f[1] * 1.54, r: [f[1], -f[0]], hw: 1.55, hh: 0.23, lit: 0.9, gap: 0 });
  }
  return out;
}
/** Grey, the number on a square in the colour of the gate, and where the ships go; at the way out a red disc. */
function paintGate(g, W, H, no, col, to, en) {
  const ink = no === 'Ε8' || no === 'Ε1' ? '#10314a' : '#ffffff', out = en === 'Exit', left = out ? 262 : 176, wide = W - left - 14;
  (g.fillStyle = '#d5d8d8'), g.fillRect(0, 0, W, H), (g.fillStyle = `#${col.toString(16).padStart(6, '0')}`), g.fillRect(0, 0, 160, H);
  (g.fillStyle = ink), (g.textAlign = 'center'), (g.font = type('plain', 24)), g.fillText('ΠΥΛΗ · GATE', 80, 32, 144), (g.font = type('plain', 92)), g.fillText(no, 80, 118, 146);
  if (out) (g.fillStyle = '#c8202c'), g.beginPath(), g.arc(211, H / 2, 40, 0, 7), g.fill(), (g.fillStyle = '#ffffff'), g.fillRect(185, H / 2 - 7, 52, 14);
  (g.fillStyle = '#22343f'), (g.textAlign = 'left'), (g.font = type('plain', 44)), g.fillText(to, left, 66, wide), (g.font = type('plain', 32, 500)), g.fillText(en, left, 108, wide);
}
function paintTickets(g) {
  (g.fillStyle = '#1f4a78'), g.fillRect(0, 0, 256, 40), (g.fillStyle = '#ffffff'), (g.textAlign = 'center');
  g.font = type('plain', 24), g.fillText('ΕΙΣΙΤΗΡΙΑ · TICKETS', 128, 29, 244);
}
