// The free-standing things by which one knows a place in Athens. One of the `sites` (ground.js): they stand among the props of the piece of the map they are in, so they cost no draw call.
// Places are those of OpenStreetMap in world metres, headings as everywhere: 0 looks east, a quarter turn south. Shapes and sizes are from photographs and descriptions.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { here } from '../../world/grounds.js';
import * as art from './marks-art.js';
import { frame } from './marks-frame.js';
import * as people from './marks-people.js';
import * as tall from './marks-tall.js';

const Q = 1 / 50, KERB = 0.14;

/** [what, x, z, where it looks]. Where the map does not say which way, it is towards the street it is seen from. */
export const MARKS = [
  ['runner', 1281.2, -126, 2.37],
  // footbridges, by the middle of the deck, and what else is seen from far off
  ['katehaki', 3637.5, -1989.5, 0.8], ['kalamaki', -2046.2, 7204.6, 2.275], ['kifisias', 4382.9, -4406.6, -2.608], ['olp', -8125, 3081.1, 0], ['olympic', 905.5, 7108.5, -1.68], ['lighthouse', -559, -4091, 0.2],
  // sculptures and monuments
  ['pentakyklo', -554, -924, 1.27], ['ikaros', -1162, -1121, 0.51], ['birds', -1180, -1148, -2.93], ['reconciliation', -298.5, -439, -0.59], ['clytemnestra', 1762, -635, 0.69], ['theseus', -603, -712, -2.95], ['delphi', 1238, -90, -1.19],
  ['spheres', 574.2, -28.2, 1.74], ['crete', 958, -17.7, 0], ['globe', -1734, -306, 0.96], ['teacher', 1417, 32, -1.87], ['anzac', 84.4, -1802.3, 1.73], ['imia', 693, 36, -1.42], ['khachkar', 1050, 143, -2.28],
  // whoever stands, sits or rides on a pedestal
  ['truman', 778, 311, 0.86], ['canning', -312, -1110, 2.5], ['pericles', -652, -737, 0.19], ['venizelos', 159, -46, -1.41], ['trikoupis', -146.6, -229.4, -0.61], ['gladstone', -145, -559, 2.55], ['sailor', -8303, 4057, -2.29], ['thinker', -87, -496, 2.55], ['thinker', -83, -492, 2.55],
  ['centaur', -475, -1970, -2.95], ['constantine', -122, -1833, 2.74], ['emperor', -3746, 5738, -0.69], ['general', -1354, 8060, -0.19], ['papagos', 4350, -2557, -2.38], ['boxer', -2478, -4130, 1.12],
  // Πλατεία Εσταυρωμένου in Αιγάλεω: tools/egaleo.mjs has its church. The two on it are named by aegaleotown.blogspot.com (2017), where on it they stand is a guess
  ['liberty', -4640, -1896, 1.83], ['bust', -4634, -1859, -1.31],
  ['planter', -4660, -1806, 0.27], ['planter', -4630, -1797, 0.27], ['planter', -4654, -1838, 0.27], ['planter', -4622, -1829, 0.27],
  ['lantern', -4676, -1796, 0], ['lantern', -4650, -1788, 0], ['lantern', -4628, -1781, 0], ['lantern', -4667, -1828, 0], ['lantern', -4640, -1820, 0], ['lantern', -4613, -1812, 0], ['lantern', -4655, -1858, 0], ['lantern', -4630, -1851, 0], ['lantern', -4604, -1843, 0], ['lantern', -4652, -1905, 0], ['lantern', -4646, -1926, 0], ['lantern', -4628, -1897, 0], ['lantern', -4603, -1890, 0], ['lantern', -4589, -1912, 0],
  ['uplight', -4633.5, -1919.5, 0.26], ['uplight', -4631.5, -1927.5, 0.26], ['uplight', -4611.5, -1899.5, 1.83], ['uplight', -4600, -1900.5, 1.83], ['uplight', -4616, -1938, -1.31], ['uplight', -4603.5, -1935.5, -1.31], ['uplight', -4594, -1911, 3.4],
  // the square of the town hall of Peristeri, and what lights it
  ['dome', -3404.6, -4139.6, 0],
  ['lantern', -3462, -4128, 0], ['lantern', -3461, -4147, 0], ['lantern', -3466, -4180, 0], ['lantern', -3433, -4166, 0], ['lantern', -3436, -4142, 0], ['lantern', -3417, -4122, 0], ['lantern', -3440, -4100, 0], ['lantern', -3430, -4146, 0], ['uplight', -3476.5, -4119, 3.14], ['uplight', -3467, -4131, 3.14], ['uplight', -3464.5, -4140, 3.14], ['uplight', -3464.5, -4150, 3.14], ['uplight', -3468, -4162, 3.14], ['uplight', -3464.8, -4173, 3.14], ['uplight', -3470.5, -4180, 3.14], ['uplight', -3429.5, -4185, 0.35], ['uplight', -3426, -4172.5, 0.8], ['uplight', -3420, -4163, 0.9], ['uplight', -3403, -4162, 1.9],
];
/** Of each sort: who builds it, how high it is, how near no tree stands, all in metres, and what stops a cab: half as long and wide, and where its middle is. */
export const SORTS = {
  runner: [art.runner, 9.1, 9, [4.05, 2.2]],
  katehaki: [null, 50, 6, [0.9, 1.6, -41, 0], [2.3, 3, 44, -1.5]], kalamaki: [null, 13.1, 6, [1.3, 1.4, -24, 0], [1.3, 1.4, 24, 0]], kifisias: [null, 8.7, 6, [1.4, 1.7, -21, 0], [1.4, 1.7, 21, 0]], olp: [null, 22, 2.6, [1.3, 1.3, -23.6, 0], [0.6, 0.5, -18.7, 0], [2.7, 4, -18.7, 17], [2.7, 3.2, -18.7, -13.1], [1.2, 1.2, 15.2, 2.9], [0.4, 1.3, 18.6, 0], [2.4, 1.6, 28.8, 0]], olympic: [tall.neon, 25.8, 6, [0.3, 3]], lighthouse: [tall.moons, 15.2, 5, [1.6, 1.6]],
  pentakyklo: [art.pentakyklo, 15, 5, [3.6, 3.6]], ikaros: [art.ikaros, 9.4, 9, [7.5, 7.5]], birds: [art.birds, 3.8, 3, [0.55, 0.85]], reconciliation: [art.reconciliation, 8, 5, [3, 3]], clytemnestra: [art.clytemnestra, 7, 5, [1.1, 3.4]],
  theseus: [art.theseus, 5.9, 8, [3, 7]], delphi: [art.delphi, 2.9, 3, [0.75, 1.35]], spheres: [art.spheres, 5.2, 4, [0.9, 3.1]], crete: [art.crete, 3.8, 4, [0.7, 3.3]], globe: [art.globe, 10, 4, [1.15, 1.15]], teacher: [art.teacher, 3.8, 4, [2.1, 3]],
  anzac: [art.anzac, 14.4, 6, [3.2, 3.2]], imia: [art.imia, 3.7, 3, [0.6, 0.95]], khachkar: [art.khachkar, 3.5, 3, [0.5, 0.85]],
  truman: [people.truman, 5.3, 3, [1.15, 1.15]], canning: [people.canning, 5.4, 3, [1.05, 1.05]], pericles: [people.pericles, 4.6, 3, [0.85, 0.85]], venizelos: [people.venizelos, 4.9, 3, [1.3, 1.3]], trikoupis: [people.trikoupis, 7.3, 3.5, [1.9, 1.9]],
  gladstone: [people.gladstone, 5.5, 3, [1.2, 1.2]], sailor: [people.sailor, 4.2, 3, [1.05, 1.05]], thinker: [people.thinker, 4.2, 2.5, [1.35, 1]],
  centaur: [people.centaur, 7, 4, [2.6, 2.6]], constantine: [people.constantine, 11, 11, [9.6, 6.9]], emperor: [people.emperor, 9.8, 6, [4.2, 3.2]], general: [people.general, 5.8, 4, [2.2, 1.3]], papagos: [people.papagos, 7.4, 4, [2.6, 1.7]], boxer: [people.boxer, 9.5, 23, [5.2, 5.2]],
  liberty: [people.liberty, 6.6, 3, [1.2, 1.2]], bust: [people.bust, 3, 2.5, [0.55, 0.55]], planter: [art.planter, 1.4, 0, [2.6, 5.2]],
  dome: [art.dome, 6.4, 9, [7.4, 7.4]], lantern: [art.lantern, 5.5, 3, [0.2, 0.2]], uplight: [art.uplight, 0.4, 2, [0.2, 0.3]],
};
/** What of them goes into the mesh of the houses. */
export const FAR = { katehaki: tall.katehaki, kalamaki: tall.kalamaki, kifisias: tall.kifisias, olp: tall.olp, olympic: tall.olympic, lighthouse: tall.lighthouse };
/** What the map has for a house there. */
export const GONE = { '17_19': [[27512, 0.5]], '18_19': [[28266, 0.5]] };

const inPiece = (i, j) => MARKS.filter(([, x, z]) => here(x, z, X0 + i * CHUNK, Z0 + j * CHUNK));
/** The corners of each foot of a mark. */
export const feet = ([who, x, z, h]) => SORTS[who].slice(3).map(([a, b, u = 0, v = 0]) => {
  const c = Math.cos(h), s = Math.sin(h);
  return [[a, b], [a, -b], [-a, -b], [-a, b]].map(([p, q]) => [x + c * (u + p) - s * (v + q), z + s * (u + p) + c * (v + q)]);
});

/** Where its feet stand, and how near no tree does. */
export const standing = ([who, x, z, h]) => SORTS[who].slice(3).map(([, , u = 0, v = 0]) => [x + Math.cos(h) * u - Math.sin(h) * v, z + Math.sin(h) * u + Math.cos(h) * v, SORTS[who][2]]);

export function walls(i, j) {
  return inPiece(i, j).flatMap(feet).flatMap((r) => r.map((a, k) => [...a, ...r[(k + 1) % 4]]));
}

/** The map has trees, bins and lamps where they stand, or right before them. */
export function tend(c, i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, own = inPiece(i, j);
  if (!own.length) return;
  if (GONE[`${i}_${j}`]) c.gone = [...GONE[`${i}_${j}`], ...(c.gone || [])];
  const near = own.flatMap(standing);
  for (const k of ['trees', 'stuff', 'lamps']) {
    const S = c.s[k], out = [];
    if (!S) continue;
    for (let q = 0; q < S.length; q += 4) if (!near.some(([x, z, r]) => Math.hypot(ox + S[q] * Q - x, oz + S[q + 1] * Q - z) < r)) out.push(...S.slice(q, q + 4));
    c.s[k] = S.constructor.from(out);
  }
}

/** One of them, into the props of the piece at ox, oz. Says what light it throws. */
export function put(P, [who, x, z, h], ox, oz, H, fine) {
  return (SORTS[who][0]?.(frame(P, x - ox, H(x, z) + KERB, z - oz, h, (a, b) => H(a + ox, b + oz) + KERB), fine) || []).flatMap(([u, v, w, ...light]) => [x - ox + Math.cos(h) * u - Math.sin(h) * v, H(x, z) + KERB + w, z - oz + Math.sin(h) * u + Math.cos(h) * v, ...light]);
}
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  for (const m of inPiece(i, j)) {
    glows.push(...put(P, m, ox, oz, H, fine));
    // people walk round circles: as many of them as fill the foot
    const [who, x, z, h] = m, c = Math.cos(h), s = Math.sin(h);
    for (const [a, b, u = 0, v = 0] of SORTS[who].slice(3)) { const r = Math.min(a, b), far = Math.max(a, b) - r, n = Math.ceil(Math.max(a, b) / r); for (let k = 0; k < n; k++) { const o = n > 1 ? far * ((2 * k) / (n - 1) - 1) : 0, p = a > b ? [u + o, v] : [u, v + o]; spots.push(x + c * p[0] - s * p[1], z + s * p[0] + c * p[1], r); } }
  }
  return { glows, spots };
}
export function draw(i, j, H, fine, quad) {
  const P = { quad: (a, b, c, d, n, layer, col) => quad(a, b, c, d, n, col) }, ground = (x, z) => H(x, z) + KERB;
  for (const [who, x, z, h] of inPiece(i, j)) FAR[who]?.(frame(P, x, ground(x, z), z, h, ground), fine);
}
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return inPiece(i, j).flatMap(([who, x, z, h]) => (tall.WRITTEN[who] || []).map(({ v, up, ...b }, k) => ({ ...b, key: `${who}${k}`, x: x - ox - Math.sin(h) * v, y: H(x, z) + KERB + up, z: z - oz + Math.cos(h) * v, r: [Math.sin(h), -Math.cos(h)] })));
}
