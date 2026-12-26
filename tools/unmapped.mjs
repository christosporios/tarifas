// The houses that OpenStreetMap does not have. Round Κερατσίνι, Νίκαια and Κορυδαλλός it knows the streets but hardly a house, and a cab would drive between empty plots.
// tools/fetch-houses.py brings what Microsoft found there on aerial pictures. They are taken only where most houses are missing: elsewhere such a shape is a shed, a lorry or a boat.
// The streets were laid out before them and stay as they are, so a house gives way where it would stand on one.
import fs from 'node:fs';
import { segDist } from './cemetery.mjs';
import { clean, CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, ribbons, SC, toC } from './clip.mjs';
import { floors, old, tall } from './floors.mjs';
import * as G from './geo.mjs';

const SMALL = 40, LEFT = 0.4; // square metres that a house has at least, and how much of it has to be left when it has given way
const MISSING = [[120, 12, 0.35], [50, 2, 0.5]], AROUND = MISSING[0][0]; // where houses are missing: in a whole neighbourhood, in one block, or two alone where half of what stands there is missing (outer settlements). Within how many metres, how many at least, and what share of all that stand there
const SHALLOW = 3; // metres: thinner than that is no house
const STREET = 45; // metres to the next street, at most
const HALL = 1500; // square metres from which it is a workshop or a school rather than flats

const size = (rings) => rings.reduce((s, r) => s + G.ringArea(r.map((p) => [p.X, p.Y])), 0) / SC / SC;
const boxOf = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
const middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
const near = (hash, [x0, z0, x1, z1], m) => [...hash.query(x0 - m, z0 - m, x1 + m, z1 + m)];

/** file: what fetch-houses.py wrote. houses, streets: a Hash with those of the map, and one with { e, k } for the pieces of every street. ways: [points, how far from them no house may stand].
    grounds: rings where none may stand at all. ours: is a place in the part of the map that is being made? Gives houses as build-map.mjs has them, to go with the others. */
export function unmapped(file, { houses, streets, ways, grounds, ours }) {
  const { houses: found } = JSON.parse(fs.readFileSync(file, 'utf8')), taken = new G.Hash(40), lines = new G.Hash(40), shut = new G.Hash(40), all = new G.Hash(AROUND), count = { standing: 0, scattered: 0, 'off the streets': 0, 'given way': 0 };
  for (const [pts, r] of ways) for (let k = 1; k < pts.length; k++) { const l = [pts[k - 1], pts[k]]; lines.insert(...boxOf(l), [l, r]); }
  for (const r of grounds) shut.insert(...boxOf(r), r);
  const there = new Set([...houses.m.values()].flat());
  for (const b of there) if (b.area >= SMALL) all.insert(b.cx, b.cz, b.cx, b.cz, { x: b.cx, z: b.cz });

  const absent = [];
  for (const [id, flat] of found) {
    const ring = Array.from({ length: flat.length / 2 }, (_, k) => [G.toX(flat[k * 2]), G.toZ(flat[k * 2 + 1])]), [x, z] = middle(ring), bb = boxOf(ring);
    if (!ours(x, z) || Math.abs(G.ringArea(ring)) < SMALL) continue;
    const shape = [orient(toC(ring, x, z))], on = near(houses, bb, 0).map((b) => orient(toC(b.rings[0], x, z)));
    if (on.length && size(op(ctIntersection, shape, on)) > 0.1 * size(shape)) { count.standing++; continue; }
    const h = { id, x, z, bb, shape, on };
    absent.push(h), all.insert(x, z, x, z, h);
  }
  const out = [];
  for (const h of absent) {
    const { id, x, z, bb, on } = h, round = near(all, [x, z, x, z], AROUND).map((o) => [Math.hypot(o.x - x, o.z - z), o.id]);
    if (!MISSING.some(([m, some, share]) => { const here = round.filter((o) => o[0] < m), lost = here.filter((o) => o[1]).length; return lost >= some && lost >= share * here.length; })) { count.scattered++; continue; }
    if (!near(streets, [x, z, x, z], STREET).some(({ e, k }) => e.cls <= 5 && segDist(x, z, e.pts[k - 1], e.pts[k]) < STREET) || near(shut, bb, 0).some((r) => G.pointInRing(x, z, r))) { count['off the streets']++; continue; }
    const by = near(streets, bb, 12).map(({ e, k }) => [toC([e.pts[k - 1], e.pts[k]], x, z), e.hw + e.walk]), rest = near(lines, bb, 6).map(([l, r]) => [toC(l, x, z), r]);
    const cut = [...ribbons([...by, ...rest]), ...on, ...near(taken, bb, 0).map((b) => orient(toC(b.rings[0], x, z)))];
    const left = clean(op(ctDifference, h.shape, op(ctUnion, cut))).map((r) => [r, size([r])]).sort((a, b) => b[1] - a[1])[0];
    if (!left || left[1] < Math.max(SMALL, LEFT * size(h.shape)) || !offset([left[0]], -SHALLOW / 2, CLOSED).length) { count['given way']++; continue; }
    const ring = G.cleanRing(left[0].map((p) => [x + p.X / SC, z + p.Y / SC])), area = Math.abs(G.ringArea(ring));
    if (ring.length < 3) { count['given way']++; continue; }
    const [cx, cz] = middle(ring), seed = parseInt(id.slice(0, 8), 16) % 32749, style = area > HALL ? 3 : area < 420 && old(cx, cz, seed) ? 1 : 0, levels = floors({ cx, cz, area, seed, style });
    const b = { id: 'm' + id, rings: [G.ringArea(ring) > 0 ? ring : ring.reverse()], cx, cz, area, seed, style, levels, height: tall(levels, style), name: '', bb: boxOf(ring) };
    out.push(b), taken.insert(...b.bb, b);
  }
  return { houses: out, count };
}
