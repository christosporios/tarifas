// What the sea needs to know, worked out when somebody comes near it (sea.js): one square of waves, and where the water is calm.
import { CELL } from '../../tools/grid.mjs';

export const N = 256, STEEP = 1.6; // points across the picture of the waves, and the steepest slope it can hold
/** A square of sea that fits to itself on all sides: slope to the east and to the south, height, and the square of the slope, from which smaller sizes of the picture still tell how rough it was.
    The wind blows along +x. Waves of every length are about equally steep, as they are out there. */
export function* waves(n = N) {
  const sin = Float32Array.from({ length: n }, (_, i) => Math.sin((i / n) * 2 * Math.PI)), quarter = n / 4, H = new Float32Array(n * n), A = H.slice(), B = H.slice(), M = n - 1;
  let seed = 7;
  const chance = () => ((seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff), seed / 0x7fffffff);
  for (let w = 0; w < 110; w++) {
    const k = 2 * 24 ** ((w + chance()) / 110), way = (chance() + chance() + chance() - 1.5) * 1.5, kx = Math.round(k * Math.cos(way)), kz = Math.round(k * Math.sin(way)), l = Math.hypot(kx, kz) || 1, p = Math.floor(chance() * n), a = 1 / l;
    for (let z = 0, i = 0; z < n; z++)
      for (let x = 0, q = kz * z + p; x < n; x++, i++, q += kx) {
        const s = sin[q & M], c = sin[(q + quarter) & M];
        (H[i] += a * s), (A[i] += a * kx * c), (B[i] += a * kz * c);
      }
    yield;
  }
  let s2 = 0, h2 = 0;
  for (let i = 0; i < H.length; i++) (s2 += A[i] ** 2 + B[i] ** 2), (h2 += H[i] ** 2);
  const s = Math.sqrt(H.length / s2), h = Math.sqrt(H.length / h2), out = new Uint8Array(n * n * 4), byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  // one is the usual slope, so that the shader says how steep it is. Crests are sharper than troughs
  for (let i = 0; i < H.length; i++) {
    const up = H[i] * h, k = s * (1 + 0.22 * Math.max(-1.5, Math.min(2, up))), a = A[i] * k, b = B[i] * k;
    out.set([byte(a / STEEP / 4 + 0.5), byte(b / STEEP / 4 + 0.5), byte(up / 6 + 0.5), byte((a * a + b * b) / 8)], i * 4);
  }
  return out;
}

/** How open the water is to the wind, and how near to land, both 0 to 1: a harbour is calm and green, and the gulf is neither. cover: what the ground is made of, `sea` among them.
    boats: where they lie, [x, z] in tenths of a metre, for nobody ties up where there are waves. */
export function* shelter(cover, sea, { x0, z0, nx, nz }, boats = []) {
  const out = new Uint8Array(nx * nz * 2), cells = nx * nz, ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  let v = new Float32Array(cells), to = new Float32Array(cells); // no more than these two, for a phone has little to spare
  /** The mean over a square of 2 r + 1, sums running along. */
  function* blur(r) {
    for (const [n, m, step, row] of [[nx, nz, 1, nx], [nz, nx, nx, 1]]) {
      for (let j = 0; j < m; j++) {
        const at = (i) => v[j * row + Math.min(n - 1, Math.max(0, i)) * step];
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += at(i);
        for (let i = 0; i < n; i++) (to[j * row + i * step] = sum / (2 * r + 1)), (sum += at(i + r + 1) - at(i - r));
        if (j % 80 === 79) yield;
      }
      [v, to] = [to, v];
    }
  }
  const land = () => { for (let k = 0; k < cells; k++) v[k] = cover[k] === sea ? 0 : 1; };
  land();
  yield* blur(1);
  yield* blur(2);
  for (let k = 0; k < cells; k++) out[k * 2 + 1] = 255 * v[k];
  yield;
  land();
  yield* blur(5);
  yield* blur(6);
  for (let k = 0; k < cells; k++) out[k * 2] = 255 * ease(0.62, 0.12, v[k]);
  yield;
  v.fill(0);
  for (const [x, z] of boats) v[Math.min(nz - 1, Math.max(0, Math.round((z / 10 - z0) / CELL))) * nx + Math.min(nx - 1, Math.max(0, Math.round((x / 10 - x0) / CELL)))] = 1;
  yield* blur(1);
  yield* blur(1);
  for (let k = 0; k < cells; k++) out[k * 2] *= 1 - 0.85 * ease(0, 0.2, v[k]);
  return out;
}
