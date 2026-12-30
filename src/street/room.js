// Whether an odd scene still has room where tools/seldom-places.mjs found some: the map changes more often than its list of places.
// Each page asks this when it comes near, of what the map itself puts there and not of what street life adds, so all come to the same answer.
const off = ({ nav }, x, z) => nav.offRoad(x, z), stands = (P, x, z, r, wall) => off(P, x, z) && P.vacant(x, z, r, wall) && !P.parked(x, z);
export const ROOM = {
  /** Two side by side, 1.5 m apart, with their stand between them. */
  witnesses: (P, [x, z, h]) => stands(P, x, z, 1.1, 1.2) && [-0.74, 0.74].every((v) => off(P, x - Math.sin(h) * v, z + Math.cos(h) * v)),
  laterna: (P, [x, z]) => stands(P, x, z, 0.5, 0.9),
};
