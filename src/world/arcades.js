// The shops under the arcades of famous buildings. A modelled building (landmarks.js) has plain panes at the back of its arcade; here they get what every other shop of the city has: rooms behind the
// glass, boards, lamps, and the names that the map knows. Which arcades: `arcades` of a part drawn by hand (`sites` in src/cities/<id>/ground.js), a list of
//   { line: the corners of the front, in metres of the world, bay: how wide an arch is, deep: how far behind it the shops are, paint }
// A line runs so that whoever looks out of the shops has its beginning to the left. The other fronts of such a building, round the corner, get shops as well.
// For the worker each is a house of its own that has only a ground floor and one wall.
import { rnd } from '../../tools/grid.mjs';
import { quarter, theirs } from './quarters.js';

const GROUND = 4.1, REACH = 5.5; // metres: how high the shops are; from a shop on the map to its door at the back of the arcade
const hyp = Math.hypot;

/** Points along a line about `step` apart, as `pace` in tools/cities/shapes.mjs puts the pillars. */
function pace(line, step) {
  const far = [0];
  for (let k = 1; k < line.length; k++) far.push(far[k - 1] + hyp(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
  const n = Math.max(1, Math.round(far.at(-1) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (far.at(-1) * i) / n, k = Math.max(1, far.findIndex((f) => f >= s - 1e-6)), t = (s - far[k - 1]) / (far[k] - far[k - 1] || 1);
    return [line[k - 1][0] + (line[k][0] - line[k - 1][0]) * t, line[k - 1][1] + (line[k][1] - line[k - 1][1]) * t];
  });
}

/** How far a place is from a line. */
const off = (line, x, z) => Math.min(...line.slice(1).map(([bx, bz], k) => {
  const [ax, az] = line[k], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return hyp(ax + dx * t - x, az + dz * t - z);
}));

/** Those whose middle lies in the piece at ox, oz, `size` metres wide, as `buildings` and `fronts` in chunk.worker.js take a house. houses: of the piece. */
export function arcades(list, houses, ox, oz, size, H, KERB) {
  const out = [];
  const add = (a, b, deep, end, paint) => {
    const l = hyp(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [r[1], -r[0]];
    const put = (u) => [a[0] + r[0] * u - n[0] * deep - ox, a[1] + r[1] * u - n[1] * deep - oz], A = put(end), B = put(l - end), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
    if (mx < 0 || mx >= size || mz < 0 || mz >= size) return;
    const y = [A, B].map(([x, z]) => H(ox + x, oz + z) + KERB), seed = Math.floor(rnd(Math.round(a[0] * 10), Math.round(a[1] * 10), 7) * 65536);
    out.push({ arcade: true, reach: REACH, style: 2, levels: 3, height: 12, seed, area: 100, q: quarter(ox + mx, oz + mz), theirs: theirs(ox + mx, oz + mz), rings: [[[...A, 1, 3], [...B, 2, 0]]], shops: [], up: [], y: (y[0] + y[1]) / 2, y0: Math.min(...y) - 0.4, gf: GROUND, tint: paint });
  };
  for (const { line, bay = 4.5, deep = 3.55, paint = 0xcdbb96 } of list) {
    const at = pace(line, bay), way = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let i = 1; i < at.length; i++) {
      // two arches in one go where the front is straight, so that a shop may be wider than its arch
      const two = at[i + 1] && Math.abs(Math.sin(way(at[i], at[i + 1]) - way(at[i - 1], at[i]))) < 0.03;
      add(at[i - 1], at[two ? i + 1 : i], deep, 0.35, paint), (i += +two);
    }
  }
  for (const b of houses) {
    const R = b.rings[0].map(([x, z, sort]) => [ox + x, oz + z, sort]), on = (x, z, near) => list.some((o) => off(o.line, x, z) < near);
    if (b.style !== 6 || !R.some(([x, z]) => on(x, z, 0.5))) continue;
    R.forEach((A, i) => {
      const B = R[(i + 1) % R.length];
      if (A[2] === 1 && hyp(B[0] - A[0], B[1] - A[1]) > 5 && !on((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 1)) add(A, B, -0.14, 0.5, list[0].paint ?? 0xcdbb96);
    });
  }
  return out;
}
