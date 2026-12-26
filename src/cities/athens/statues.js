// The statues that a driver passes round the Zappeion and the National Garden, built of tapering limbs. They stand among the props of the piece
// of the map they are in, so they cost no draw call. Places in world metres, headings as everywhere: 0 looks east, a quarter turn south.
const BRONZE = 0x3b3d33, GREEN = 0x52695a, DARK = 0x2b2c2b, MARBLE = 0xe9e5da, STONE = 0xb8b0a0, GRANITE = 0x26282a;

// A figure is a list of limbs: [from, to, half as thick there, and there], each end [forward, to the right, up] in metres.
/** A horse on its feet, head up, walking with one foreleg raised. */
const horse = [
  [[-0.85, 0, 1.5], [0.55, 0, 1.55], 0.42, 0.4], [[-0.95, 0, 1.48], [-0.6, 0, 1.52], 0.3, 0.42], [[0.45, 0, 1.55], [0.82, 0, 1.72], 0.42, 0.3], [[0.62, 0, 1.68], [1.02, 0, 2.5], 0.32, 0.17], [[0.95, 0, 2.52], [1.62, 0, 2.36], 0.17, 0.1],
  [[-1.05, 0, 1.62], [-1.5, 0, 1.72], 0.1, 0.15], [[-1.5, 0, 1.72], [-2.15, 0, 1.32], 0.15, 0.05],
  [[-0.85, 0.2, 1.35], [-0.95, 0.2, 0.72], 0.24, 0.1], [[-0.95, 0.2, 0.72], [-1.28, 0.2, 0.04], 0.09, 0.07], [[-0.75, -0.2, 1.35], [-0.6, -0.2, 0.72], 0.24, 0.1], [[-0.6, -0.2, 0.72], [-0.82, -0.2, 0.04], 0.09, 0.07],
  [[0.6, -0.2, 1.4], [0.72, -0.2, 0.7], 0.2, 0.09], [[0.72, -0.2, 0.7], [0.62, -0.2, 0.02], 0.08, 0.07], [[0.65, 0.2, 1.45], [1.25, 0.2, 1.3], 0.2, 0.09], [[1.25, 0.2, 1.3], [1.32, 0.2, 0.8], 0.08, 0.07],
];
/** Turned back on its hind legs by an angle: whatever is not a hind leg goes round the hocks. */
const rear = (F, a, x = -0.9, y = 1.2) => F.map(([p, q, ...r]) => [...[p, q].map(([u, v, w]) => (w < 0.1 || (u < -0.55 && w < 0.8) ? [u, v, w] : [x + (u - x) * Math.cos(a) - (w - y) * Math.sin(a), v, y + (u - x) * Math.sin(a) + (w - y) * Math.cos(a)])), ...r]);
/** A robe down to the feet, and a head over it. */
const robe = (x, y, h, wide = 0.42) => [[[x, y, 0], [x, y, h * 0.55], wide, wide * 0.72], [[x, y, h * 0.55], [x, y, h * 0.8], wide * 0.72, wide * 0.66], [[x, y, h * 0.8], [x, y, h * 0.86], wide * 0.6, wide * 0.24], [[x + 0.03, y, h * 0.87], [x + 0.03, y, h], h * 0.05, h * 0.052]];

/** What stands on what. base: [half its depth, half its width, height, colour] from below upwards. */
const FIGURES = {
  // Yannis Pappas, 1972: young, unarmed, one hand thrown up, on black granite; he looks to the sea
  alexander: { base: [[1.75, 0.75, 3, GRANITE]], col: DARK, limbs: [...horse, [[-0.05, 0, 1.98], [0.02, 0, 2.55], 0.21, 0.24], [[0.02, 0, 2.55], [0.05, 0, 2.72], 0.2, 0.08], [[0.08, 0, 2.74], [0.1, 0, 3.02], 0.13, 0.12], [[0, 0.3, 2.62], [0.02, 0.45, 2.98], 0.09, 0.07], [[0.02, 0.45, 2.98], [0.08, 0.42, 3.42], 0.07, 0.06], [[0, -0.28, 2.6], [0.12, -0.34, 2.25], 0.09, 0.07], [[0.12, -0.34, 2.25], [0.55, -0.18, 2.12], 0.07, 0.05], ...[-1, 1].flatMap((s) => [[[0, s * 0.18, 2.05], [0.42, s * 0.44, 1.72], 0.17, 0.12], [[0.42, s * 0.44, 1.72], [0.12, s * 0.46, 1.18], 0.11, 0.07]])] },
  // Michael Tombros: the general of 1821 on a rearing horse, high up on a block of grey stone
  karaiskakis: { base: [[1.75, 1.35, 0.35, STONE], [1.45, 1.05, 4.3, STONE], [1.2, 0.85, 0.35, STONE]], col: BRONZE, limbs: [...rear([...horse, [[-0.05, 0, 1.98], [0.02, 0, 2.6], 0.25, 0.27], [[0.02, 0, 2.6], [0.05, 0, 2.76], 0.22, 0.09], [[0.08, 0, 2.78], [0.1, 0, 3.08], 0.14, 0.15], ...[-1, 1].flatMap((s) => [[[0, s * 0.18, 2.05], [0.42, s * 0.44, 1.72], 0.18, 0.13], [[0.42, s * 0.44, 1.72], [0.12, s * 0.46, 1.18], 0.12, 0.08]])], 0.62), [[-0.75, 0.3, 3.1], [-0.35, 0.55, 3.55], 0.1, 0.08], [[-0.35, 0.55, 3.55], [0.15, 0.5, 4.05], 0.08, 0.05], [[-0.8, -0.3, 3.05], [-0.2, -0.4, 3], 0.1, 0.07]] },
  // Chapu and Falguiere, 1896: Greece holds a wreath over the poet, who leans on her
  byron: { base: [[2.3, 2.3, 0.3, MARBLE], [1.85, 1.85, 0.3, MARBLE], [1.25, 1.25, 0.4, MARBLE], [1.02, 1.02, 1.9, MARBLE], [1.2, 1.2, 0.22, MARBLE]], col: 0xf0ede4, limbs: [...robe(-0.1, -0.3, 3.1, 0.52), [[-0.1, -0.3, 3.05], [-0.1, -0.3, 3.35], 0.19, 0.21], [[-0.05, 0, 2.5], [0.12, 0.55, 2.75], 0.11, 0.07], [[0.12, 0.55, 2.75], [0.2, 0.6, 2.62], 0.14, 0.14], [[-0.05, -0.6, 2.45], [0.2, -0.75, 1.75], 0.11, 0.07],
    [[0.15, 0.62, 0], [0.2, 0.58, 0.55], 0.1, 0.12], [[0.55, 0.42, 0], [0.4, 0.44, 0.6], 0.1, 0.12], [[0.2, 0.58, 0.55], [0.15, 0.5, 1.1], 0.12, 0.17], [[0.4, 0.44, 0.6], [0.22, 0.42, 1.1], 0.12, 0.17], [[0.18, 0.46, 1.05], [0.1, 0.36, 1.75], 0.22, 0.27], [[0.1, 0.36, 1.75], [0.12, 0.38, 1.95], 0.22, 0.08], [[0.14, 0.42, 1.95], [0.15, 0.46, 2.25], 0.12, 0.13], [[0.12, 0.66, 1.7], [0.42, 0.72, 1.35], 0.1, 0.08], [[-0.5, 0.1, 0], [-0.35, 0.05, 0.9], 0.5, 0.35]] },
  // Kostas Dimitriadis, 1924: both hands over his head, the discus between them
  discobolus: { base: [[1.05, 1.05, 0.25, MARBLE], [0.72, 0.72, 1.55, MARBLE], [0.85, 0.85, 0.16, MARBLE]], col: GREEN, limbs: [[[0.42, -0.14, 0], [0.34, -0.14, 0.52], 0.07, 0.1], [[0.34, -0.14, 0.52], [0.06, -0.11, 1.02], 0.1, 0.15], [[-0.42, 0.2, 0], [-0.24, 0.17, 0.52], 0.07, 0.1], [[-0.24, 0.17, 0.52], [0, 0.11, 1.02], 0.1, 0.15], [[0.02, 0, 0.98], [-0.06, 0.03, 1.28], 0.18, 0.17], [[-0.06, 0.03, 1.28], [-0.12, 0.06, 1.6], 0.18, 0.23], [[-0.12, 0.06, 1.6], [-0.08, 0.06, 1.72], 0.2, 0.08], [[-0.05, 0.07, 1.72], [0.02, 0.08, 1.97], 0.1, 0.11],
    [[-0.12, 0.28, 1.6], [-0.06, 0.52, 1.9], 0.09, 0.07], [[-0.06, 0.52, 1.9], [0, 0.3, 2.22], 0.07, 0.045], [[-0.12, -0.16, 1.62], [-0.02, -0.26, 1.98], 0.09, 0.07], [[-0.02, -0.26, 1.98], [0.02, 0.06, 2.24], 0.07, 0.045], [[-0.05, 0.17, 2.2], [0.09, 0.17, 2.27], 0.17, 0.17], [[-0.5, 0.2, 0], [0.5, -0.1, 0.02], 0.12, 0.12]] },
  // Dimitrios Filippotis, 1872: a boy breaks a branch across his knee
  woodbreaker: { base: [[0.95, 0.95, 0.25, STONE], [0.7, 0.7, 1.1, MARBLE], [0.8, 0.8, 0.14, MARBLE]], col: 0xe3ddcf, limbs: [[[-0.2, -0.16, 0], [-0.12, -0.15, 0.5], 0.07, 0.1], [[-0.12, -0.15, 0.5], [-0.2, -0.08, 0.98], 0.1, 0.15], [[0.35, 0.16, 0.28], [0.36, 0.15, 0.78], 0.07, 0.1], [[0.36, 0.15, 0.78], [-0.15, 0.09, 0.98], 0.1, 0.15], [[0.35, 0.16, 0], [0.35, 0.16, 0.28], 0.22, 0.17], [[-0.2, 0, 0.95], [0.02, 0, 1.5], 0.17, 0.22], [[0.02, 0, 1.5], [0.12, 0, 1.6], 0.18, 0.08], [[0.14, 0, 1.58], [0.28, 0, 1.76], 0.11, 0.11], ...[-1, 1].flatMap((s) => [[[0.02, s * 0.23, 1.45], [0.12, s * 0.42, 1.12], 0.08, 0.065], [[0.12, s * 0.42, 1.12], [0.36, s * 0.52, 0.92], 0.06, 0.045]]), [[0.36, -0.75, 0.9], [0.4, 0.75, 0.9], 0.05, 0.04]] },
  // merchants and benefactors: a long coat, one leg forward, on a high pedestal
  gentleman: { base: [[1.25, 1.25, 0.3, MARBLE], [0.95, 0.95, 0.35, MARBLE], [0.72, 0.72, 2, MARBLE], [0.86, 0.86, 0.18, MARBLE]], col: MARBLE, limbs: [...robe(-0.05, 0, 2.5, 0.4), [[0.2, 0.12, 0], [0.12, 0.1, 0.9], 0.11, 0.16], [[-0.02, 0.34, 1.95], [0.1, 0.44, 1.5], 0.1, 0.08], [[0.1, 0.44, 1.5], [0.42, 0.3, 1.45], 0.08, 0.06], [[-0.02, -0.34, 1.95], [-0.02, -0.42, 1.2], 0.1, 0.07]] },
};
// Varvakis has four more of them sitting at the corners of his pedestal
const SEATED = [[[0, 0, 0], [0, 0, 0.55], 0.34, 0.3], [[0, 0, 0.5], [0.38, 0, 0.55], 0.26, 0.2], [[0.38, 0, 0.55], [0.44, 0, 0], 0.2, 0.24], [[0, 0, 0.55], [0.02, 0, 1.15], 0.24, 0.24], [[0.02, 0, 1.15], [0.04, 0, 1.25], 0.2, 0.08], [[0.05, 0, 1.25], [0.06, 0, 1.5], 0.11, 0.12]];
FIGURES.varvakis = { ...FIGURES.gentleman, base: [[2.1, 2.1, 0.5, MARBLE], [1.7, 1.7, 0.7, MARBLE], [0.85, 0.85, 2.6, MARBLE], [1.02, 1.02, 0.2, MARBLE]], seats: [1.35, 1.2] };

/** [who, x, z, where he looks]. The place of Alexander is read off photographs of the day he was put up, that of Karaiskakis and of the Discobolus off descriptions; the rest are on the map. */
export const STATUES = [
  ['alexander', -138.5, 511.5, 2.2], ['byron', -108, 518, 2.95], ['varvakis', 39, 408, 1.05], ['gentleman', 138.6, 470.6, 1.98], ['gentleman', 162.6, 481.6, 1.98],
  ['karaiskakis', 403, 525.5, -1.25], ['discobolus', 437.5, 605, 0.9], ['woodbreaker', 402.6, 607, 0.35], ['gentleman', 394, 683, -1.1],
];

/** A piece of a cone from p to q: n flat sides, open where the next limb begins. */
function limb(P, p, q, a, b, n, col) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1, [x, y, z] = d.map((v) => v / l);
  const r = Math.hypot(x, z) > 0.02 ? [-z, 0, x] : [1, 0, 0], s = 1 / Math.hypot(...r), u = r.map((v) => v * s), v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
  const at = (c, w, t) => [0, 1, 2].map((k) => c[k] + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * w);
  for (let k = 0; k < n; k++) {
    const t = (k / n) * 6.2832, e = ((k + 1) / n) * 6.2832, m = [0, 1, 2].map((c) => u[c] * Math.cos((t + e) / 2) + v[c] * Math.sin((t + e) / 2));
    P.quad(at(p, a, t), at(p, a, e), at(q, b, e), at(q, b, t), m, 0, col);
  }
  // a lid on the end that shows
  for (let k = 0; k + 2 < n; k += 2) P.quad(at(q, b, 0), at(q, b, ((k + 1) / n) * 6.2832), at(q, b, ((k + 2) / n) * 6.2832), at(q, b, ((Math.min(k + 3, n) % n) / n) * 6.2832), [x, y, z], 0, col);
}

/** P collects the faces; x, y, z: the ground under the middle of the pedestal, in the piece's own metres. */
export function statue(P, who, x, y, z, h, fine) {
  const F = FIGURES[who], f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], n = fine ? 8 : 5;
  let up = -0.35;
  for (const [k, [deep, wide, high, col]] of F.base.entries()) P.box([x, y + up, z], r, f, wide, deep, high + (k ? 0 : 0.35), 0, col), (up += high + (k ? 0 : 0.35));
  const put = (limbs, ox, oz, oy, dir, col) => {
    const s = [-dir[1], dir[0]], at = ([u, v, w]) => [ox + dir[0] * u + s[0] * v, oy + w, oz + dir[1] * u + s[1] * v];
    for (const [p, q, a, b] of limbs) limb(P, at(p), at(q), a, b, n, col);
  };
  put(F.limbs, x, z, y + up, f, F.col);
  if (F.seats && fine) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const d = [(f[0] * a + r[0] * b) / Math.SQRT2, (f[1] * a + r[1] * b) / Math.SQRT2]; put(SEATED, x + d[0] * F.seats[0], z + d[1] * F.seats[0], y + F.seats[1], d, F.col); }
}
/** How wide the foot of it is. */
export const foot = (who) => Math.max(...FIGURES[who].base[0].slice(0, 2)) + 0.1;
