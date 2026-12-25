// The names of companies in big letters on the roofs of tall blocks along the avenues, lit at night. The companies are made up: no real one hangs here.
// The letters are strokes and no picture, so they take no memory for pictures, need no shader of their own, and stay sharp when one drives by underneath.
import { rnd } from '../../tools/grid.mjs';

const BLUE = 0x2f7be8, RED = 0xe8323a, GREEN = 0x35b463, AMBER = 0xf0a020, WHITE = 0xf4f4ef;
/** What is written, and in which colour. */
export const NAMES = [
  ['ΑΥΡΙΟ Α.Ε.', BLUE],
  ['ΘΑ ΔΟΥΜΕ ΑΣΦΑΛΙΣΤΙΚΗ', RED],
  ['ΕΘΝΙΚΗ ΑΝΑΒΟΛΗ', WHITE],
  ['ΠΡΟΣΩΡΙΝΗ ΚΑΤΑΣΚΕΥΑΣΤΙΚΗ', AMBER],
  ['ΓΝΩΣΤΟΣ & ΥΙΟΙ ΣΥΜΒΟΥΛΟΙ', GREEN],
  ['ΤΡΑΠΕΖΑ ΥΠΟΜΟΝΗΣ', BLUE],
  ['ΚΑΤΟΠΙΝ ΕΟΡΤΩΝ ΣΥΜΜΕΤΟΧΕΣ', RED],
  ['ΔΙΕΘΝΗΣ ΞΑΔΕΡΦΟΣ', WHITE],
  ['ΣΕ ΠΕΝΤΕ ΛΕΠΤΑ ΜΕΤΑΦΟΡΕΣ', AMBER],
  ['ΟΜΙΛΟΣ ΜΠΑΤΖΑΝΑΚΗ', GREEN],
  ['ΓΕΝΙΚΗ ΑΣΑΦΕΙΑ', BLUE],
  ['ΧΩΡΙΣ ΑΠΟΔΕΙΞΗ ΛΟΓΙΣΤΙΚΗ', RED],
  ['ΠΑΡΑΤΑΣΗ Α.Ε.', WHITE],
  ['ΑΛΛΟ ΓΚΙΣΕ ΣΥΣΤΗΜΑΤΑ', AMBER],
  ['ΗΜΙΥΠΑΙΘΡΙΟΣ ΑΚΙΝΗΤΑ', GREEN],
  ['ΕΧΟΥΜΕ ΕΝΑΝ ΔΙΚΟ ΜΑΣ', WHITE],
];

const loop = (...p) => p.map(([x, y], k) => [x, y, ...p[(k + 1) % p.length]]), line = (...p) => p.slice(1).map((q, k) => [...p[k], ...q]);
const O = loop([0.24, 0], [0.56, 0], [0.8, 0.24], [0.8, 0.76], [0.56, 1], [0.24, 1], [0, 0.76], [0, 0.24]);
/** How wide a letter is and its strokes, from and to [x, y], for letters one high. */
const GLYPHS = {
  Α: [0.8, line([0, 0], [0.4, 1], [0.8, 0]), [[0.15, 0.33, 0.65, 0.33]]],
  Β: [0.64, loop([0, 0], [0, 1], [0.44, 1], [0.58, 0.87], [0.58, 0.66], [0.44, 0.53], [0.5, 0.53], [0.64, 0.38], [0.64, 0.14], [0.5, 0]), [[0, 0.53, 0.44, 0.53]]],
  Γ: [0.6, line([0, 0], [0, 1], [0.6, 1])],
  Δ: [0.84, loop([0, 0], [0.42, 1], [0.84, 0])],
  Ε: [0.6, line([0.6, 1], [0, 1], [0, 0], [0.6, 0]), [[0, 0.52, 0.5, 0.52]]],
  Ζ: [0.68, line([0, 1], [0.68, 1], [0, 0], [0.68, 0])],
  Η: [0.7, [[0, 0, 0, 1], [0.7, 0, 0.7, 1], [0, 0.52, 0.7, 0.52]]],
  Θ: [0.8, O, [[0.24, 0.5, 0.56, 0.5]]],
  Ι: [0, [[0, 0, 0, 1]]],
  Κ: [0.68, [[0, 0, 0, 1], [0, 0.36, 0.68, 1], [0.24, 0.58, 0.68, 0]]],
  Λ: [0.8, line([0, 0], [0.4, 1], [0.8, 0])],
  Μ: [0.9, line([0, 0], [0, 1], [0.45, 0.28], [0.9, 1], [0.9, 0])],
  Ν: [0.72, line([0, 0], [0, 1], [0.72, 0], [0.72, 1])],
  Ξ: [0.64, [[0, 1, 0.64, 1], [0.08, 0.5, 0.56, 0.5], [0, 0, 0.64, 0]]],
  Ο: [0.8, O],
  Π: [0.7, line([0, 0], [0, 1], [0.7, 1], [0.7, 0])],
  Ρ: [0.6, line([0, 0], [0, 1], [0.44, 1], [0.6, 0.85], [0.6, 0.6], [0.44, 0.45], [0, 0.45])],
  Σ: [0.66, line([0.66, 1], [0, 1], [0.4, 0.5], [0, 0], [0.66, 0])],
  Τ: [0.72, [[0, 1, 0.72, 1], [0.36, 0, 0.36, 1]]],
  Υ: [0.8, [[0, 1, 0.4, 0.46], [0.8, 1, 0.4, 0.46], [0.4, 0, 0.4, 0.46]]],
  Φ: [0.88, [[0.44, 0, 0.44, 1]], loop([0.2, 0.2], [0.68, 0.2], [0.88, 0.38], [0.88, 0.64], [0.68, 0.82], [0.2, 0.82], [0, 0.64], [0, 0.38])],
  Χ: [0.76, [[0, 0, 0.76, 1], [0, 1, 0.76, 0]]],
  Ψ: [0.88, [[0.44, 0, 0.44, 1]], line([0, 1], [0, 0.55], [0.2, 0.36], [0.68, 0.36], [0.88, 0.55], [0.88, 1])],
  Ω: [0.84, line([0, 0], [0.28, 0], [0.28, 0.12], [0, 0.4], [0, 0.78], [0.22, 1], [0.62, 1], [0.84, 0.78], [0.84, 0.4], [0.56, 0.12], [0.56, 0], [0.84, 0])],
  '&': [0.76, line([0.76, 0], [0.14, 0.72], [0.14, 0.88], [0.26, 1], [0.44, 1], [0.54, 0.88], [0.54, 0.74], [0, 0.32], [0, 0.12], [0.14, 0], [0.4, 0], [0.76, 0.36])],
  '.': [0, [[0, 0, 0, 0]]],
};
const BOLD = 0.19, GAP = 0.17, SPACE = 0.42; // of the height of a letter
const wide = (l) => GLYPHS[l][0] * (1 - BOLD) + BOLD;
export const width = (words) => [...words].reduce((s, l) => s + (l === ' ' ? SPACE : wide(l)) + GAP, -GAP);
/** Writes words: put(four corners [along, up]) for every stroke, from 0, 0 on, h high. */
export function write(words, h, put) {
  let x = 0;
  for (const l of words) {
    if (l !== ' ') for (const [x0, y0, x1, y1] of GLYPHS[l].slice(1).flat()) {
      const [a, b, c, d] = [x0, y0, x1, y1].map((v, k) => (v * (1 - BOLD) + BOLD / 2 + (k % 2 ? 0 : x)) * h), n = Math.hypot(c - a, d - b), t = (BOLD / 2) * h, [u, v] = n ? [((c - a) / n) * t, ((d - b) / n) * t] : [t, 0];
      put([a - u + v, b - v - u], [c + u + v, d + v - u], [c + u - v, d + v + u], [a - u - v, b - v + u]);
    }
    x += (l === ' ' ? SPACE : wide(l)) + GAP;
  }
}

const IRON = 0x55585a, AVENUE = 3; // how busy the street before a wall is, at most
/** Which houses have one, on which of their walls: offices as a rule, tall blocks of flats now and then. */
export function named(b) {
  if (b.levels < 6 || (b.style !== 0 && b.style !== 2) || b.quiet || rnd(b.seed, 901) > (b.style === 2 ? 0.75 : 0.22)) return null;
  const ring = b.rings[0];
  let best = null;
  ring.forEach((A, i) => { const B = ring[(i + 1) % ring.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (A[2] === 1 && A[3] === AVENUE && len > Math.max(11, best?.len || 0)) best = { A, B, len }; });
  return best;
}
/** On the roofs of a piece of the map. list: its houses, laid out. L: the pictures of the props. */
export function roofNames(P, list, L) {
  const used = new Set();
  for (const b of list) {
    const e = b.up && !b.up.length && named(b);
    if (!e) continue;
    let k = Math.floor(rnd(b.seed, 902) * NAMES.length);
    while (used.has(k) && used.size < NAMES.length) k = (k + 1) % NAMES.length; // no two alike side by side
    used.add(k);
    const { A, B, len } = e, [words, col] = NAMES[k], r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], n = [-r[1], r[0]], h = Math.min(b.levels > 8 ? 1.9 : 1.45, (len - 1.5) / width(words)), w = width(words) * h, y = b.top + b.parapet + 0.4;
    const at = (u, o, up) => [B[0] + r[0] * (len / 2 + u) + n[0] * o, y + up, B[1] + r[1] * (len / 2 + u) + n[1] * o], N = [n[0], 0, n[1]];
    write(words, h, (...c) => P.quad(...c.map(([u, up]) => at(u - w / 2, 0.14, up)), N, L.globe, col));
    // the frame that carries them, on the parapet
    for (const up of [0.1, h * 0.78]) P.box(at(0, 0, up), r, n, w / 2, 0.03, 0.06, L.plain, IRON);
    for (let q = 0, m = Math.max(2, Math.round(w / 2.6)); q <= m; q++) P.box(at((q / m - 0.5) * (w - 0.1), 0, -0.5), r, n, 0.03, 0.03, h + 0.4, L.plain, IRON);
  }
}
