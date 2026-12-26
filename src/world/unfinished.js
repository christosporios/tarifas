// Flat roofs with columns that wait for one more floor: a stump of concrete with its iron bars in the air (αναμονές), for the son when he marries. He is fifty by now and lives in Munich.
// Called by chunk.worker.js for each house; it goes into the props of its piece. No famous building, no old house with tiles and nothing higher than four floors has them.
import { rnd } from '../../tools/grid.mjs';

const PLAIN = 0, CONCRETE = 0xa9a59b, RUST = [0x6b3f2c, 0x7a4a30, 0x5a382b];
const HIGH = 4, WIDE = 420, APART = 4.2, IN = 0.35, HALF = 0.17; // floors, square metres, then metres: from column to column, from the edge of the roof, half a column

/** Whether the roof of a house still waits. own: one of those that tools/infill.mjs made up; x: where it is, metres from Syntagma; centre: in the middle of Athens, where the plots are used up. */
export function waits(b, x, centre) {
  if (b.style !== 0 || b.levels > HIGH || b.area > WIDE || b.up?.length || b.kept) return false;
  return rnd(b.seed, 910) < (b.own ? 0.55 : centre ? 0.06 : x < -4750 ? 0.35 : 0.15);
}

/** Where the columns stand: [x, z, along the wall, out of it, number]. A phone gets those along the street. */
export function columns(b, fine) {
  const ring = b.rings[0], out = [];
  ring.forEach((a, i) => {
    const z = ring[(i + 1) % ring.length], l = Math.hypot(z[0] - a[0], z[1] - a[1]);
    if (l < 2.5 || !(fine || a[2] === 1 || ring[(i + ring.length - 1) % ring.length][2] === 1)) return;
    const d = [(z[0] - a[0]) / l, (z[1] - a[1]) / l], n = [d[1], -d[0]], m = Math.max(1, Math.round(l / APART));
    for (let k = 0; k < (fine || a[2] === 1 ? m : 1); k++) {
      const u = IN + (k * l) / m;
      out.push([a[0] + d[0] * u - n[0] * IN, a[1] + d[1] * u - n[1] * IN, d, n, i * 16 + k]);
    }
  });
  return out;
}

/** Puts them on the roof, high enough to be seen from the street over its edge. */
export function waiting(P, b, fine) {
  const y = b.top, h = 1.45 + 0.4 * rnd(b.seed, 911), iron = RUST[b.seed % 3], s = 0.02;
  for (const [x, z, d, n, k] of columns(b, fine)) {
    const c = [x, y, z], long = 0.5 + 0.45 * rnd(b.seed, k, 912);
    if (fine) P.box(c, d, n, HALF, HALF, h, PLAIN, CONCRETE);
    else P.thin(c, [x, y + h, z], HALF, [n[0], 0, n[1]], [d[0], 0, d[1]], CONCRETE);
    // four bars, each bent its own way; a quad shows from both sides, so every second one looks along the wall
    for (let q = 0; q < 4; q += fine ? 1 : 3) {
      const [p, o] = [[-0.12, -0.12], [0.12, -0.12], [0.12, 0.12], [-0.12, 0.12]][q], [r, f] = q % 2 ? [n, d] : [d, n], X = x + d[0] * p + n[0] * o, Z = z + d[1] * p + n[1] * o;
      const t = y + h + long * (0.75 + 0.5 * rnd(b.seed, k * 4 + q, 913)), lean = 0.2 * (rnd(b.seed, k * 4 + q, 914) - 0.5);
      P.quad([X - r[0] * s, y + h, Z - r[1] * s], [X + r[0] * s, y + h, Z + r[1] * s], [X + r[0] * (s + lean), t, Z + r[1] * (s + lean)], [X + r[0] * (lean - s), t, Z + r[1] * (lean - s)], [f[0], 0, f[1]], PLAIN, iron);
    }
  }
}
