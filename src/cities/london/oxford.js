// Oxford Street since 26 October 2026: nobody drives between Orchard Street and Great Portland Street any more. The old kerbs are still there, and the road between them belongs to people: fat bollards in green and red wherever
// a street still crosses, trees in large pots, benches of timber and steel, and signs that explain it all. One of the `sites` in ground.js. The line is the middle of the road in OpenStreetMap; the words are ours.
// Who crosses, and what is there: TfL, the London papers of October 2026 and the map, looked up on 1 January 2027.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';

const LINE = [[-441.4, -448.4], [-457.6, -451.3], [-490.7, -457.2], [-528.4, -464.2], [-543.4, -466.4], [-597.3, -473.4], [-621.8, -476.6], [-660.7, -484.2], [-692.5, -490.7], [-746.7, -500.7], [-770.7, -505.2], [-833, -516.9], [-851.9, -519.4], [-894.9, -528], [-940.8, -537.6], [-996, -549.4], [-1031.9, -556.7], [-1049.7, -561.7], [-1097.9, -572.1], [-1140.9, -580.7], [-1164, -583.5], [-1194, -588.8], [-1228, -598], [-1264, -606], [-1279, -610]];
/** From one street that crosses to the next: Orchard Street, Duke Street, Stratford Place with Davies Street, Vere Street with New Bond Street, Harewood Place with Holles Street, Regent Street, Great Portland Street. By x. */
const PARTS = [[-447, -523], [-540, -666], [-694, -827], [-849, -1009], [-1027, -1160], [-1201, -1274]];
const KERB = 0.14, PLAIN = 0, GREEN = 0x12583a, RED = 0xb3202a, TEAL = 0x1f4a41, STEEL = 0x33393b, WOOD = 0x9a6a3f, SOIL = 0x2c231b, WHITE = 0xf2f1ea, HALF = 5.1, SANS = '"Helvetica Neue", Arial, sans-serif';

const at = (x) => { // where the middle of the road is, and which way it runs: towards the west
  const k = Math.max(1, LINE.findIndex((p) => p[0] <= x)), [a, b] = [LINE[k - 1], LINE[k]], t = (x - a[0]) / (b[0] - a[0]), l = Math.hypot(a[0] - b[0], a[1] - b[1]);
  return { x, z: a[1] + (b[1] - a[1]) * t, f: [(a[0] - b[0]) / l, (a[1] - b[1]) / l] };
};
const aside = ({ x, z, f }, v, u = 0) => ({ x: x - f[1] * v + f[0] * u, z: z + f[0] * v + f[1] * u, f });
/** Everything: [kind, x, z, f, number]. */
const ALL = PARTS.flatMap(([a, b], part) => {
  const out = [], put = (kind, p, n = 0) => out.push({ kind, ...p, n });
  for (const x of [a, b]) for (let k = -6; k <= 6; k++) put('bollard', aside(at(x), k * 1.55), k + 6);
  const long = a - b, n = Math.floor((long - 16) / 11);
  for (let k = 0; k <= n; k++) {
    const p = at(a - 8 - ((long - 16) * k) / n), s = k % 2 ? 1 : -1;
    if (k % 7 === 3) put('board', aside(p, s * 0.6), part * 3 + k);
    else if (k % 3 === 1) put('table', aside(p, s * 2.1), k);
    else put('pot', aside(p, s * 2.5), k), put('bench', aside(p, s * 2.5, 2.9), k);
  }
  return out;
}).concat([[-456, 0], [-1150, 1], [-1210, 2]].map(([x, n]) => ({ kind: 'name', ...aside(at(x), 0), n })));
const WIDE = { bollard: [0.19, 0.19], pot: [0.85, 0.85], bench: [1.05, 0.3], table: [0.95, 0.85], board: [0.08, 0.55], name: [0.3, 2.9] };
const mine = (i, j) => { const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK; return ALL.filter(({ x, z }) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK).map((o) => ({ ...o, ox, oz, r: [-o.f[1], o.f[0]] })); };

/** The trees in the pots: young ones, and every third an evergreen. */
export function tend(c, i, j) {
  const pots = mine(i, j).filter((o) => o.kind === 'pot');
  if (pots.length) c.s.trees = Int16Array.from([...(c.s.trees || []), ...pots.flatMap(({ x, z, n }) => [(x - c.ox) * 50, (z - c.oz) * 50, n % 3 ? 4 : 7, n % 3 ? 52 : 46].map(Math.round))]);
}
/** What a car runs into. */
export const walls = (i, j) => mine(i, j).flatMap(({ kind, x, z, f, r }) => { const [u, v] = WIDE[kind]; return [[f, u], [r, v]].map(([[a, b], w]) => [x - a * w, z - b * w, x + a * w, z + b * w]); });

/** A round thing with a slanting side. */
function turned(P, x, y, z, steps, n) {
  for (const [y0, y1, a, b, col] of steps) for (let k = 0; k < n; k++) {
    const c = (q) => [Math.cos((q / n) * 2 * Math.PI), Math.sin((q / n) * 2 * Math.PI)], [p, q] = [c(k), c(k + 1)], up = (a - b) / (y1 - y0 || 1), l = Math.hypot(1, up), nor = (v) => [v[0] / l, up / l, v[1] / l];
    P.quad([x + q[0] * a, y + y0, z + q[1] * a], [x + p[0] * a, y + y0, z + p[1] * a], [x + p[0] * b, y + y1, z + p[1] * b], [x + q[0] * b, y + y1, z + q[1] * b], nor([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), PLAIN, col), P.bend(nor(q), nor(p));
  }
}
export function build(P, i, j, H, fine) {
  const spots = [], glows = [];
  for (const { kind, x: X, z: Z, f, r, n, ox, oz } of mine(i, j)) {
    const x = X - ox, z = Z - oz, y = H(X, Z), box = (u, v, h, a, b, t, col) => P.box([x + f[0] * u + r[0] * v, y + h, z + f[1] * u + r[1] * v], f, r, a, b, t, PLAIN, col);
    spots.push(X, Z, Math.max(...WIDE[kind]) + 0.2);
    if (kind === 'bollard') turned(P, x, y, z, [[0, 0.12, 0.24, 0.22, STEEL], [0.12, 0.95, 0.19, 0.15, n % 2 ? RED : GREEN], [0.95, 1.06, 0.15, 0.04, n % 2 ? RED : GREEN]], fine ? 12 : 6), fine && turned(P, x, y, z, [[0.7, 0.8, 0.168, 0.162, WHITE]], 12);
    if (kind === 'pot') turned(P, x, y, z, [[0, 0.85, 0.66, 0.85, n % 2 ? TEAL : 0x6a6f6c], [0.85, 0.9, 0.85, 0.79, STEEL], [0.9, 0.78, 0.79, 0.77, STEEL]], fine ? 20 : 8), turned(P, x, y, z, [[0.78, 0.84, 0.77, 0.01, SOIL]], fine ? 12 : 6);
    if (kind === 'bench') {
      for (const u of [-0.8, 0.8]) box(u, 0, 0, 0.05, 0.24, 0.42, STEEL);
      for (const v of fine ? [-0.21, -0.07, 0.07, 0.21] : [0]) box(0, v, 0.42, 1.05, fine ? 0.06 : 0.27, 0.06, WOOD);
      if (n % 2) for (const h of [0.62, 0.78]) box(0, 0.3, h, 1.05, 0.025, 0.11, WOOD); // half of them have a back
      if (n % 2) for (const u of [-0.8, 0.8]) box(u, 0.28, 0.4, 0.03, 0.03, 0.5, STEEL);
    }
    if (kind === 'table') {
      box(0, 0, 0, 0.07, 0.07, 0.72, STEEL), box(0, 0, 0.72, 0.8, 0.4, 0.05, WOOD);
      for (const v of [-0.68, 0.68]) box(0, v, 0, 0.5, 0.05, 0.42, STEEL), box(0, v, 0.42, 0.9, 0.17, 0.05, WOOD);
    }
    if (kind === 'board') box(0, 0, 0, 0.06, 0.52, 2.3, GREEN), box(0, 0, 0, 0.16, 0.6, 0.08, STEEL);
    if (kind === 'name') box(0, 0, 0, 0.3, 2.9, 0.35, STEEL), box(0, 0, 0.35, 0.16, 2.8, 1.35, GREEN), glows.push(x, y + 1.3, z, 3, 1.5, 1.2, 1.2);
  }
  return { glows, spots };
}

const SAYS = [['TAKE YOUR TIME', 'no bus is coming'], ['MIND THE PIGEONS', 'they were here first'], ['THE ROMANS', 'walked here too'], ['SIT DOWN', 'you have earned it'], ['NO CARS', 'just you, and the shops'], ['LOOK UP', 'the best of it is upstairs']];
/** See things.js. */
export function boards(i, j, H) {
  const out = [], no = (v) => [-v[0], -v[1]];
  for (const o of mine(i, j)) {
    const { kind, x, z, f, r, n } = o, both = (key, w, h, hw, hh, up, off, lit, draw) => { for (const [d, q] of [[f, no(r)], [no(f), r]]) out.push({ x: x - o.ox + d[0] * off, y: H(x, z) + up, z: z - o.oz + d[1] * off, key, w, h, r: q, hw, hh, gap: 0, lit, draw }); };
    if (kind === 'board') both(`oxford ${n % SAYS.length}`, 220, 470, 0.5, 1.07, 1.2, 0.066, 0.25, (g) => says(g, ...SAYS[n % SAYS.length]));
    if (kind === 'name') both('oxford name', 520, 124, 2.7, 0.62, 1.03, 0.166, 0.7, (g) => { paint(g, '#12583a', 0, 0, 520, 124), word(g, 'OXFORD ST', 260, 92, 92, '#f4f3ec', 490, 800); });
  }
  return out;
}
const paint = (g, c, x, y, w, h) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
const word = (g, s, x, y, size, c, wide, weight = 700) => ((g.fillStyle = c), (g.textAlign = 'center'), (g.font = `${weight} ${size}px ${SANS}`), g.fillText(s, x, y, wide));
/** A short word large, the rest small, and where the street is for people. */
function says(g, big, small) {
  paint(g, '#12583a', 0, 0, 220, 470), paint(g, '#dfe9d2', 0, 330, 220, 140);
  big.split(' ').forEach((s, k) => word(g, s, 110, 64 + k * 52, 46, '#f4f3ec', 200, 800)), word(g, small, 110, 300, 21, '#bcd8b4', 200, 500);
  word(g, 'OXFORD STREET', 110, 362, 22, '#12583a', 200), paint(g, '#8aa79a', 20, 384, 180, 8), paint(g, '#b3202a', 62, 380, 92, 16), word(g, 'for people on foot', 110, 430, 18, '#12583a', 200, 500);
}
