// Whether an odd scene still has room where tools/seldom-places.mjs found some: the map changes more often than its list of places.
// Each page asks this when it comes near, of what the map itself puts there and not of what street life adds, so all come to the same answer.
const AWAY = 3.4, BODY = 0.95, HALF = 0.23; // metres: from a chair to the middle of the next parked car, half of the width of a car, and half of a chair

const off = ({ nav }, x, z) => nav.offRoad(x, z), stands = (P, x, z, r, wall) => off(P, x, z) && P.vacant(x, z, r, wall) && !P.parked(x, z);
export const ROOM = {
  /** Two side by side, 1.5 m apart, with their stand between them. */
  witnesses: (P, [x, z, h]) => stands(P, x, z, 1.1, 1.2) && [-0.74, 0.74].every((v) => off(P, x - Math.sin(h) * v, z + Math.cos(h) * v)),
  laterna: (P, [x, z]) => stands(P, x, z, 0.5, 0.9),
  /** Where a car would be parked, between two that are, and in no lane. */
  chair(P, [x, z]) {
    const hit = P.nav.nearest(x, z, 8, (e) => e.main);
    if (!hit || hit.e.cls !== 4 || off(P, x, z) || !P.vacant(x, z, 0.5)) return false;
    const { e } = hit, [cx, cz, dx, dz] = P.nav.at(e, hit.s, 1), o = (x - cx) * -dz + (z - cz) * dx, lanes = [...e.fwd, ...e.bwd.map((v) => -v)];
    if (Math.abs(o) <= e.hw - 1.6 || !lanes.length || lanes.some((v) => Math.abs(v - o) <= BODY + HALF)) return false;
    return P.city.around(x, z, 6).every(({ d }) => { for (let k = 0, S = d?.solid || []; k < S.length; k += 3) if (Math.hypot(S[k] - x, S[k + 1] - z) <= AWAY) return false; return true; });
  },
};
/** Is the balcony still there on which she comes out? x, z: where she stands, up: metres above the street, h: which way she looks. */
export const balcony = ({ city }, [x, up, z, h]) => {
  const rx = x + Math.cos(h) * 0.46, rz = z + Math.sin(h) * 0.46, y = city.H(rx, rz) + up;
  return city.around(x, z, 3).some(({ d }) => { for (let k = 0, R = d?.rails || []; k < R.length; k += 3) if (Math.hypot(R[k] - rx, R[k + 2] - rz) < 0.4 && Math.abs(R[k + 1] - y) < 0.4) return true; return false; });
};
/** The middles of these rails, as `balcony` wants them. P: the corners of what is built in a square, rails: the first corner of each, ox, oz: where the square lies. */
export const middles = (P, rails, ox, oz) => Float32Array.from(rails.flatMap((v) => [ox + (P[v * 3] + P[v * 3 + 3]) / 2, P[v * 3 + 1], oz + (P[v * 3 + 2] + P[v * 3 + 5]) / 2]));
