// Houses that stand on the lanes of a street. passable.mjs makes room for a street to exist; this makes room for who drives in it, once it is known where the lanes lie: a strip goes from every house that reaches into one.
// Where a street runs right through a house, two houses are left, and the floors over the passage stay: `lids`, each { ring, from, house }.
// A famous building, or one that the map has in parts, keeps its looks: only the walls that stop a car (`walls`) open, or nobody could drive through Admiralty Arch.
import * as G from './geo.mjs';
import { BLUNT, clean, CLOSED, ctDifference, ctIntersection, offset, op, ribbons, SC, toC, tree } from './clip.mjs';

export const SIDE = 1.15; // metres from the middle of a lane to the nearest wall: half a cab, and a hand's breadth
const KERB = 0.3; // metres from the edge of the road that a house may have
const STEP = 0.75, ON = 1.2, JOIN = 4, LEFT = 9; // metres between two places looked at, how far a strip goes on beyond the house, and how short a gap between two strips is closed; m² of a house that are worth keeping
const FREE = 4.9; // metres from the road to the first floor that stays over it

/** How far the lanes of a street reach to its two sides, or null. */
function reach(e) {
  const all = [...(e.fwd || []), ...(e.bwd || []).map((v) => -v)];
  const edge = e.hw - KERB; // the whole of the road and not only the lanes: a gap as narrow as a cab is no fun to steer through
  return all.length ? [Math.min(Math.min(...all) - SIDE, -edge), Math.max(Math.max(...all) + SIDE, edge)] : null;
}
/** level(e, s): is the street on the ground there? */
export function wayThrough({ nav, houses, hash, level }) {
  const ways = new Map();
  for (const e of nav.edges) {
    const r = e && e.cls < 6 && reach(e);
    if (!r) continue;
    const [lo, hi] = r, m = Math.max(1, Math.ceil((hi - lo) / 0.5)), open = new Map();
    const close = (b, [from, to]) => { const line = []; for (let s = from - ON; ; s = Math.min(s + 2, to + ON)) { const [x, z, u, v] = nav.at(e, Math.min(Math.max(s, 0), e.len), 1), o = (lo + hi) / 2, more = s < 0 ? s : Math.max(0, s - e.len); line.push([x - v * o + u * more, z + u * o + v * more]); if (s >= to + ON) break; } (ways.get(b) || ways.set(b, []).get(b)).push([line, (hi - lo) / 2, e]); };
    for (let s = 0.2; s < e.len; s += STEP) {
      if (!level(e, s)) continue;
      const [x, z, u, v] = nav.at(e, s, 1), near = hash.query(x - 9, z - 9, x + 9, z + 9);
      if (!near.size) continue;
      const hit = new Set();
      for (let k = 0; k <= m; k++) { const o = lo + ((hi - lo) * k) / m, px = x - v * o, pz = z + u * o; for (const b of near) if (!hit.has(b) && px >= b.bb[0] && px <= b.bb[2] && pz >= b.bb[1] && pz <= b.bb[3] && inside(px, pz, b.rings)) hit.add(b); }
      for (const b of hit) { const was = open.get(b); if (was && s - was[1] < JOIN) was[1] = s; else { if (was) close(b, was); open.set(b, [s, s]); } }
    }
    for (const [b, run] of open) close(b, run);
  }
  const cut = new Map(), lids = [];
  for (const [b, list] of ways) {
    const [ox, oz] = b.rings[0][0], back = (r) => r.map((p) => [ox + p.X / SC, oz + p.Y / SC]), area = (r) => Math.abs(G.ringArea(r)), way = list.flatMap(([l, half]) => ribbons([[toC(l, ox, oz), half]], BLUNT)), ring = b.rings.map((r) => toC(r, ox, oz));
    const left = tree(ctDifference, [ring[0]], [...way, ...ring.slice(1).map(flip)]).map(({ outer, holes }) => [outer, ...holes].map((r, k) => { const p = back(clean([r])[0] || []); /* tidyRing would take all corners of a gentle bend at once, and with them the strip */ return p.length < 3 ? null : G.ringArea(p) > 0 === (k === 0) ? p : p.reverse(); }).filter(Boolean)).filter((r) => r.length && area(r[0]) > LEFT && thick(r[0]));
    cut.set(b, left.sort((p, q) => area(q[0]) - area(p[0])));
    if (left.length > 1 || list.some(([, , e]) => /building_passage/.test(e.tags?.tunnel || '') || e.tags?.covered === 'yes')) {
      const over = clean(offset(offset(op(ctIntersection, [ring[0]], way), 0.05, CLOSED), 0.02, CLOSED)).map(back).filter((r) => area(r) > 12);
      for (const r of over) lids.push({ ring: G.ringArea(r) > 0 ? r : r.reverse(), from: FREE, house: b });
    }
  }
  return { cut, lids, streets: new Set([...ways.values()].flat().map((w) => w[2])) };
}
const flip = (r) => (G.ringArea(r.map((p) => [p.X, p.Y])) > 0 ? r : r.slice().reverse());
const inside = (x, z, [outer, ...holes]) => G.pointInRing(x, z, outer) && !holes.some((h) => G.pointInRing(x, z, h));
/** Is it more than a sliver? */
const thick = (r) => offset([toC(r, ...r[0])], -0.6, CLOSED).length > 0;
