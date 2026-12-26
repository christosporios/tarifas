// Streets that a cab cannot get through. OpenStreetMap draws streets and houses from different pictures, and in an old quarter a lane may have less room between its walls than it has in truth,
// or a house stands right across it. There the houses lose what is in the way: a corner, or a strip along the wall. The street stays where it is.
import * as G from './geo.mjs';
import { CLOSED, clean, ctDifference, ctIntersection, offset, op, ribbons, SC, toC } from './clip.mjs';

export const LEAST = 2.5; // metres from wall to wall: a cab is 1.8 wide
const HALF = 1.5, ON = 3, SMALL = 14; // metres: from the middle of the lane to the wall that was cut back, how far it is cut beyond the narrow place, and m² of a house that is not worth keeping
const PAVED = 1.4; // metres of pavement beside a road that runs under a house
const LONG = [-1.5, 0, 1.5]; // metres along the street in which there has to be the same room: two houses can stand in the way together, one left and one right

/** The stretches of a street with less room than `least`, as [from, to] in metres. at: which house is at a place. */
export function narrow({ pts, hw }, at, least = LEAST) {
  const out = [], w = hw + 0.6, all = pts.reduce((m, p, k) => m + (k && Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1])), 0);
  for (let k = 1, gone = 0; k < pts.length; k++) {
    const [ax, az] = pts[k - 1], dx = pts[k][0] - ax, dz = pts[k][1] - az, l = Math.hypot(dx, dz) || 1e-6, n = Math.max(1, Math.round(l));
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n) * l, x = ax + (dx / l) * s, z = az + (dz / l) * s, there = LONG.filter((d) => gone + s + d >= 0 && gone + s + d <= all);
      let room = 0, most = 0;
      for (let t = -w; t <= w; t += 0.2) most = Math.max(most, (room = there.some((d) => at(x + (dx / l) * d - (dz / l) * t, z + (dz / l) * d + (dx / l) * t)) ? 0 : room + 0.2));
      if (most >= Math.min(least, 2 * w - 0.2)) continue;
      const a = gone + (i / n) * l, b = gone + ((i + 1) / n) * l, last = out.at(-1);
      if (last && a - last[1] < 2 * ON) last[1] = b;
      else out.push([a, b]);
    }
    gone += l;
  }
  return out;
}

/** A piece of a line, from so many metres to so many. */
function stretch(pts, from, to) {
  const out = [];
  for (let k = 1, gone = 0; k < pts.length; k++) {
    const [p, q] = [pts[k - 1], pts[k]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, a = Math.max(0, from - gone), b = Math.min(l, to - gone);
    if (b > a) for (const s of out.length ? [b] : [a, b]) out.push([p[0] + ((q[0] - p[0]) / l) * s, p[1] + ((q[1] - p[1]) / l) * s]);
    gone += l;
  }
  return out;
}

/** What is left of a house beside these stretches, each with the metres that go on either side of it: its largest piece, or null. */
export function cut(rings, lines) {
  const [ox, oz] = rings[0][0], way = ribbons(lines.map(([l, half = HALF]) => [toC(l, ox, oz), half])), ring = toC(rings[0], ox, oz);
  if (!op(ctIntersection, [ring], way).length) return rings;
  // slivers that nobody could build go as well
  const left = clean(offset(offset(op(ctDifference, [ring], way), -0.4, CLOSED), 0.4, CLOSED)).map((r) => r.map((p) => [ox + p.X / SC, oz + p.Y / SC])), size = (r) => Math.abs(G.ringArea(r));
  const [best] = left.sort((a, b) => size(b) - size(a));
  if (!best || size(best) < SMALL) return null;
  const good = G.tidyRing(best);
  return [G.ringArea(good) > 0 ? good : good.reverse(), ...rings.slice(1).filter((r) => r.every(([x, z]) => G.pointInRing(x, z, good)))];
}

/** Cuts the houses back. hash: finds them by place. keep: houses that stay as they are. Returns the streets that have room now, and what happened to which house. */
export function passable({ edges, hash, at, keep }) {
  const ways = new Map(), streets = new Set();
  for (const e of edges) {
    if (e.cls > 5) continue;
    // where the map says that a house stands over the road, the road is as wide there as before and after, and there is a pavement beside it
    const under = e.tags?.covered === 'yes', half = under ? (e.full ?? e.hw) + PAVED : HALF;
    for (const [a, b] of narrow(e, at, under ? 2 * half : LEAST)) {
      const line = stretch(e.pts, a - ON, b + ON), xs = line.map((p) => p[0]), zs = line.map((p) => p[1]);
      for (const h of hash.query(Math.min(...xs) - half, Math.min(...zs) - half, Math.max(...xs) + half, Math.max(...zs) + half)) if (!keep(h)) (ways.get(h) || ways.set(h, []).get(h)).push([line, half]), streets.add(e);
    }
  }
  const done = new Map();
  for (const [h, lines] of ways) {
    const rings = cut(h.rings, lines);
    if (rings !== h.rings) done.set(h, rings);
  }
  return { streets, done };
}
