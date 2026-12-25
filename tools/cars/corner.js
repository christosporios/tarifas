// A lamp that goes round a corner of the body, given once: it is drawn on the unrolled wall and comes back as its two marks, front/rear and side, whose edges then meet on the surface.
import { smooth } from './carbody.js';
const at = (P, v, a, b) => { const T = [...P].sort((p, q) => p[a] - q[a]); if (v <= T[0][a]) return T[0][b]; for (let i = 1; i < T.length; i++) if (v <= T[i][a]) return T[i - 1][b] + ((T[i][b] - T[i - 1][b]) * (v - T[i - 1][a])) / (T[i][a] - T[i - 1][a] || 1); return T[T.length - 1][b]; };
/** car: plan, nose, tail, flank. Returns lamp(view, of, r, low, side, high): low and high are points [z, y] seen from the front (rear), side points [x, y] seen from the side, all in one round; a third number is that corner's own radius. */
export function corners({ plan, nose, tail, flank }) {
  const over = [[plan[1][0], -plan[1][1]], ...plan, [plan.at(-2)[0], -plan.at(-2)[1]]], L = smooth(over, 0.004).filter(([, z]) => z >= 0), s = [0], N = smooth(nose), T = smooth(tail), F = smooth(flank, 0.01), x0 = Math.min(...N.map((p) => p[0])), x1 = Math.max(...T.map((p) => p[0]));
  for (let i = 1; i < L.length; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const wall = (i, y) => { const a = L[Math.max(0, i - 2)], b = L[Math.min(L.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, d = (at(N, y, 1, 0) - x0) * Math.max(0, -nx) ** 2 + (x1 - at(T, y, 1, 0)) * Math.max(0, nx) ** 2 + at(F, y, 0, 1) * nz * nz; return [L[i][0] - nx * d, L[i][1] - nz * d]; };
  return (view, of, r, low, side, high = []) => {
    const rear = view === 'rear', find = (k, v, y) => { const n = L.length; let best = 0, e = 9; for (let j = 0; j < n; j += 1) { const i = rear ? n - 1 - j : j, x = L[i][0], half = rear ? x > (x0 + x1) / 2 : x < (x0 + x1) / 2; if (!half) break; const g = Math.abs(wall(i, y)[k] - v); if (g < e - 1e-5) e = g, best = i; } return s[best]; };
    const P = [...low.map(([z, y, q]) => [find(1, z, y), y, q]), ...side.map(([x, y, q]) => [find(0, x, y), y, q]), ...high.map(([z, y, q]) => [find(1, z, y), y, q])], R = [];
    P.forEach((q, i) => {
      const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), d = Math.min(q[2] ?? r, la * 0.48, lb * 0.48), A = [0, 1].map((k) => q[k] + ((a[k] - q[k]) / la) * d), B = [0, 1].map((k) => q[k] + ((b[k] - q[k]) / lb) * d);
      for (let k = 0; k <= 4; k++) { const t = k / 4, w = 1 - t; R.push([0, 1].map((j) => w * w * A[j] + 2 * w * t * q[j] + t * t * B[j])); }
    });
    const out = [[], []]; // what reaches the middle goes a little over it, so that the two halves close
    R.forEach((p, i) => { const q = R[(i + 1) % R.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.02)); for (let k = 0; k < n; k++) { const S = p[0] + ((q[0] - p[0]) * k) / n, y = p[1] + ((q[1] - p[1]) * k) / n; let i = s.findIndex((v) => v >= S); if (i < 0) i = s.length - 1; const [x, z] = wall(i, y); out[0].push([z < 0.008 ? -0.005 : z, y]), out[1].push([x, y]); } });
    return [{ view, of, r: 0, at: out[0] }, { view: 'side', of, r: 0, at: out[1] }];
  };
}
