// What everybody knows of Παλαιό Φάληρο and drives past on Ποσειδώνος: shapes for tools/more.mjs. The outlines are the map's; the pages named here give the rest, and what they do not say is a guess.
import { GLASS, ROUGH, SLABS, circle, grow, rect } from './site.mjs';

const lerp = (a, b, t) => a + (b - a) * t, mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);

/** Merlons all along a wall, with the gaps of a castle between them. */
function battlements(S, ring, y, col, { step = 1.15, high = 0.75 } = {}) {
  for (const F of S.around(ring)) { const n = Math.max(1, Math.round(F.L / step)), w = F.L / n; for (let k = 0; k < n; k++) F.box(w * (k + 0.22), w * (k + 0.78), -0.34, 0.03, y, y + high, col); }
}
/** A window with a pointed head in a frame of pale stone, which is where the neo-Gothic shows. */
function pointed(F, u, w, y0, y1, { frame, glass = 0x2b3238, v = 0, lit = 0.3 }) {
  const slab = (h, top, out, col, o) => F.box(u - h, u + h, v - 0.1, v + out, y0, top, col, { shape: 1, rh: h * 1.25, dir: (F.along() + 90) % 360, roof: col, ...o });
  slab(w / 2 + 0.17, y1 + 0.24, 0.07, frame), slab(w / 2, y1, 0.1, glass, { pat: [GLASS, w / 2, 1.2], from: y0, lit });
  F.box(u - w / 2 - 0.25, u + w / 2 + 0.25, v - 0.1, v + 0.16, y0 - 0.16, y0, frame);
}
/** The Kouloura house, 1897, since 2017 the toy museum of the Benaki: a little castle of stone, neo-Gothic, with two eight-sided towers towards the sea and battlements (lifo.gr/node/375404, the old site of the
    museum). Three levels, 229 m² each; how high they are is a guess. */
function koulouras(S, [{ rings: [R] }]) {
  // the corners as the map has them: the towers take 1..5 and 6..11 (their centres come from three of their corners)
  const heart = (a, b, c) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q = [a, b, c].map((p) => p[0] ** 2 + p[1] ** 2); return [(q[0] * (b[1] - c[1]) + q[1] * (c[1] - a[1]) + q[2] * (a[1] - b[1])) / d, (q[0] * (c[0] - b[0]) + q[1] * (a[0] - c[0]) + q[2] * (b[0] - a[0])) / d]; };
  const stone = 0xc9baa0, dark = 0xb3a48b, trim = 0xe9e2d2, BASE = 1.5, FLOOR = 4.5, top = BASE + 2 * FLOOR, high = top + 2.9, rough = { pat: [ROUGH, 0.75, 0.38] };
  const towers = [heart(R[1], R[2], R[3]), heart(R[8], R[9], R[10])], r = Math.hypot(R[2][0] - towers[0][0], R[2][1] - towers[0][1]), hall = [R[0], R[5], R[6], R[11]], c = middle(hall);
  S.flood = 0.45;
  S.prism(grow(hall, 0.1), 0, BASE, dark, rough), S.prism(hall, BASE, top + 0.5, stone, { ...rough, roof: 0xb8ab97 });
  for (const y of [BASE, BASE + FLOOR, top]) S.prism(grow(hall, 0.14), y - 0.12, y + 0.14, trim);
  battlements(S, hall, top + 0.5, stone);
  const F = S.face(R[5], R[6], c), away = Math.atan2(F.n[1], F.n[0]);
  for (const t of towers) {
    const ring = (q) => Array.from({ length: 8 }, (_, k) => [t[0] + Math.cos(away + ((k + 0.5) / 8) * 2 * Math.PI) * q, t[1] + Math.sin(away + ((k + 0.5) / 8) * 2 * Math.PI) * q]);
    S.prism(ring(r + 0.1), 0, BASE, dark, rough), S.prism(ring(r), BASE, high, stone, rough);
    for (const y of [BASE, BASE + FLOOR, top + 0.1]) S.prism(ring(r + 0.14), y - 0.12, y + 0.14, trim);
    S.prism(ring(r + 0.3), high - 0.35, high + 0.1, trim, { roof: 0xb8ab97 }), battlements(S, ring(r + 0.26), high + 0.1, stone, { step: 1, high: 0.8 });
    for (const E of S.around(ring(r))) {
      if (E.n[0] * (c[0] - t[0]) + E.n[1] * (c[1] - t[1]) > 1.8) continue; // inside the house
      for (const y of [BASE, BASE + FLOOR]) pointed(E, E.L / 2, 0.95, y + 1, y + 3.4, { frame: trim });
      E.box(E.L / 2 - 0.16, E.L / 2 + 0.16, -0.1, 0.05, top + 0.8, top + 1.9, 0x2b3238);
    }
  }
  // between the towers: the door over a few steps, a balcony on brackets, and three windows close together above it
  const m = F.L / 2;
  pointed(F, m, 1.5, BASE, BASE + 3.3, { frame: trim, glass: 0x4a3222, lit: 0.1 });
  F.steps(m - 1.3, m + 1.3, 0, 7, trim, BASE / 7, 0.3), S.block(F.quad(m - 1.3, m + 1.3, 0, 2.1));
  F.box(m - 1.9, m + 1.9, -0.1, 1.05, BASE + FLOOR - 0.05, BASE + FLOOR + 0.14, trim), F.fins(m - 1.8, m + 1.8, 12, 0.13, 0.86, 1, BASE + FLOOR + 0.14, BASE + FLOOR + 0.95, trim), F.box(m - 1.9, m + 1.9, 0.8, 1.05, BASE + FLOOR + 0.95, BASE + FLOOR + 1.1, trim);
  for (const u of [-1.15, 0, 1.15]) pointed(F, m + u, 0.85, BASE + FLOOR + 0.2, BASE + FLOOR + 3.2, { frame: trim });
  for (const [a, b] of [[R[0], R[11]], [R[0], R[1]], [R[11], R[10]]]) {
    const E = S.face(a, b, c), n = Math.max(2, Math.round(E.L / 3.4));
    for (let k = 0; k < n; k++) for (const y of [BASE, BASE + FLOOR]) pointed(E, (E.L * (k + 0.5)) / n, 1.05, y + 0.9, y + 3.4, { frame: trim });
  }
  F.sign('ΜΟΥΣΕΙΟ ΠΑΙΧΝΙΔΙΩΝ', m, 0.02, top - 0.55, 0.34, 0x4a4036, { serif: true });
}

/** The hall of 2004 for handball and taekwondo, an oval of 140 m by 90 m: «the little Peace and Friendship Stadium», since it looks like that one (Wikipedia). So it is drawn like it, lower: leaning ribs over a deck,
    a white rim that rises and falls, and dark glass behind. Its height is a guess from its 8,500 seats. */
function taekwondo(S, [{ rings: [R] }]) {
  const N = 64, c = middle(rect(R)), P = 3.6, box = rect(R), A = Math.atan2(box[1][1] - box[0][1], box[1][0] - box[0][0]), a = 72.5, b = 50.5, concrete = 0xcac6bc;
  const at = (k, t) => { const w = (k / N) * 2 * Math.PI, u = Math.cos(w) * a * t, v = Math.sin(w) * b * t; return [c[0] + Math.cos(A) * u - Math.sin(A) * v, c[1] + Math.sin(A) * u + Math.cos(A) * v]; };
  const h = (k) => P + 14.2 + 2.6 * Math.cos((k / N) * 4 * Math.PI), piece = (k, n, t0, t1) => [at(k, t1), at(k + n, t1), at(k + n, t0), at(k, t0)], course = (p, q) => ((Math.atan2(q[0] - p[0], p[1] - q[1]) * 180) / Math.PI + 360) % 360;
  S.flood = 0.35;
  S.prism(R, 0, P, 0xd2cdc2, { roof: 0xbdb8ac, pat: [SLABS, 4, 1.8] });
  for (let k = 0; k < N; k += 2) {
    const [y0, y1] = [h(k), h(k + 2)], dir = course(at(k, 1), at(k + 2, 1)), low = Math.min(y0, y1);
    S.prism(piece(k, 2, 0.86, 0.985), y0 - 3.4, y0, 0xe4e2db, { dir, skew: y1 - y0, flood: 0.5 });
    S.prism(piece(k, 2, 0.6, 0.8), P, lerp(P, low - 3, 0.5), 0x46525a, { pat: [GLASS, 2.8, 3.2], lit: 0.6, from: P }), S.prism(piece(k, 2, 0.6, 0.87), lerp(P, low - 3, 0.5), low - 3, 0x59636a, { pat: [GLASS, 2.8, 3.2], lit: 0.2, from: P });
    const F = S.face(at(k, 0.76), at(k, 0.965), at(k + 5, 0.8));
    F.beam(0, P - 1.6, F.L, y0 - 4.4, 2.6, -0.5, 0.5, concrete, { flood: 0.45 });
  }
  // the roof lies in the rim like a shallow dish turned over
  S.prism(Array.from({ length: 32 }, (_, k) => at(k * 2, 0.9)), P + 9, P + 12.4, 0xd9dbda), S.prism(Array.from({ length: 32 }, (_, k) => at(k * 2, 0.74)), P + 12, P + 13.4, 0xdfe1e0), S.prism(Array.from({ length: 24 }, (_, k) => at((k * N) / 24, 0.46)), P + 13, P + 14.1, 0xe4e6e5);
}

/** The Eugenides foundation with its planetarium, 2003: three levels round a court, and in the corner away from Συγγρού a square block (the map has it as a part of its own, roof: dome) with the dome over a
    screen 24.5 m across (in.gr, 7 June 2022). Heights are guesses. */
function eugenides(S, [{ rings: [R, court] }]) {
  const DOME = [[-3398.1, 3955.1], [-3378.6, 3975.1], [-3358.7, 3955.9], [-3379, 3936.5]], c = middle(DOME), H = 3.9, top = 3 * H, marble = 0xe6e1d5, holes = [court];
  S.flood = 0.35;
  S.prism(R, 0, top, marble, { holes, pat: [SLABS, 2.4, 1.3], roof: 0xbab6ac });
  for (const F of S.around(R)) {
    if (F.L < 6) continue;
    for (let k = 0; k < 3; k++) F.box(0.9, F.L - 0.9, -0.1, 0.05, k * H + 1.1, k * H + 3.1, 0x33424c, { pat: [GLASS, 1.6, 2], lit: 0.3 });
    F.fins(0.9, F.L - 0.9, Math.max(1, Math.round(F.L / 3.2)), 0.35, -0.1, 0.32, 0.6, top - 0.5, 0xf0ece2);
  }
  S.prism(grow(R, 0.18), top, top + 0.9, marble, { holes: [grow(R, -0.4)] });
  S.prism(grow(DOME, 0.1), 0, top + 2, 0xd8d3c7, { pat: [SLABS, 2.4, 1.3] });
  S.prism(circle(...c, 13.6, 40), top + 1.8, top + 2.8, 0xc9cccd), S.prism(circle(...c, 13.2, 40), top + 2.7, top + 10.7, 0xc3c9cc, { shape: 5, rh: 8, roof: 0xc3c9cc });
}

export const FALIRO = [
  ['Μουσείο Παιχνιδιών', [-4164, 5071], ['w917322540'], koulouras, 1200],
  ['Γήπεδο Ταεκβοντό', [-3838, 4372], ['r11279751'], taekwondo, 2200],
  ['Πλανητάριο Ευγενίδου', [-3370, 3922], ['r6693233'], eugenides, 1500],
];
