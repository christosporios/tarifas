// The places of the taxi ranks as the map of a city has them (tools/stands.mjs), for the pages and the city server (stands.js) and for the workers that lay out the streets, where nobody parks in them.
/** One rank: [busy, x, z and which way it looks in thousandths for each place]. */
export const places = ([, ...at]) => Array.from({ length: at.length / 3 }, (_, i) => ({ x: at[i * 3], z: at[i * 3 + 1], h: at[i * 3 + 2] / 1000 }));

const LONG = 5.6, FRONT = 8.5, BACK = 9, LEFT = 1.8, RIGHT = 2.3; // metres from the middle of a place to that of a parked car: beside it, before the first one, for whoever drives off, behind the last one, for whoever drives in, and across
/** For a piece of the map that begins at ox, oz: says whether a parked car at a place would stand in a rank, or shut one in. */
export function kept(all = [], ox, oz, size) {
  const list = all.filter(([, x, z]) => x > ox - 60 && x < ox + size + 60 && z > oz - 60 && z < oz + size + 60).map(places);
  return (x, z) => list.some((row) => row.some((p, i) => {
    const c = Math.cos(p.h), s = Math.sin(p.h), u = (x - p.x) * c + (z - p.z) * s, v = (z - p.z) * c - (x - p.x) * s;
    return u < (i ? LONG : FRONT) && u > (i < row.length - 1 ? -LONG : -BACK) && v < RIGHT && v > -LEFT;
  }));
}
