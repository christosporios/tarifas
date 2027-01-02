// The ground of the map has a point every 25 m and is flat between them, and a bridge or a ramp lies so and so many metres above it: every edge of that ground came through as a kink in the road, and so did every end of a ramp.
// This evens out the height that one drives at, along the streets and on from one into the next, and leaves the ground alone. Streets that lie on the ground all along stay as they are.
const TIMES = 60, MOST = 0.7, FLAT = 0.02; // how often every point moves to the middle of its two neighbours, and how far from its place at most, in metres

/** edges: [{ i, a, b, pts, cum, len, up }]; up is changed. H: the ground. at(e, s): the place s metres along a street. */
export function smooth(edges, { H, at, times = TIMES, most = MOST, skip = () => false }) {
  const first = new Map(), y = [], was = [], ground = [], still = [], next = [], spot = (x, z, up, fixed) => (ground.push(H(x, z)), y.push(ground.at(-1) + up), was.push(y.at(-1)), still.push(fixed), next.push([]), y.length - 1);
  const high = edges.filter((e) => e?.up && !skip(e)), low = new Set(edges.filter((e) => e && !high.includes(e) && (!e.up || skip(e))).flatMap((e) => [e.a, e.b])), rows = new Map();
  for (const e of high) {
    const n = e.up.length - 1, row = e.up.map((up, k) => {
      const end = k === 0 ? e.a : k === n ? e.b : null, [x, z] = at(e, (e.len * k) / n);
      if (end === null) return spot(x, z, up, false);
      if (!first.has(end)) first.set(end, spot(x, z, up, low.has(end))); // who comes from a street on the ground goes on at its height
      return first.get(end);
    });
    row.forEach((p, k) => k && (next[p].push([row[k - 1], n / e.len]), next[row[k - 1]].push([p, n / e.len])));
    rows.set(e, row);
  }
  for (let t = 0; t < times; t++) for (let p = (t & 1 ? y.length - 1 : 0); p >= 0 && p < y.length; p += t & 1 ? -1 : 1) {
    if (still[p] || next[p].length < 2) continue;
    let sum = 0, all = 0;
    for (const [q, w] of next[p]) (sum += y[q] * w), (all += w);
    y[p] = Math.min(was[p] + most, Math.max(was[p] - most, (y[p] + sum / all) / 2));
  }
  let moved = 0;
  for (const [e, row] of rows) row.forEach((p, k) => { const up = y[p] - ground[p]; moved = Math.max(moved, Math.abs(up - e.up[k])), (e.up[k] = Math.abs(up) < FLAT ? 0 : Math.round(up * 100) / 100); });
  return { streets: rows.size, moved };
}
