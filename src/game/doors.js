// What has changed in the streets since the map in public/map was drawn, and where a cab really stops for places that have no door on an avenue.
// Nav lays it over the map when it has read it, so the pages, the city server and the tools all know the same. Nobody has to load the map again,
// every street keeps its number, and a map drawn anew needs no other rule: streets are found by name and place.
// The places themselves: src/cities/<id>/doors.js.
import { ROADS } from '#here';
import { raised } from './decks.js';
export { signed, asks, asksEn, asksPlace, asksDoor, asksErrand, beside, goes, hurried, named } from './asks.js';

const { guarded: GUARDED, towns: TOWNS } = ROADS;
export const { doors: DOORS, places: PLACES, southern: SOUTHERN, sights: SIGHTS } = ROADS;

/** [name, 'in' it, latin], or nothing for a place in the middle of nowhere. */
export function town(name, x, z) {
  const which = (t) => (Array.isArray(t?.[0]) ? which(t[+((t[2] === 'x' ? x : z) > t[3])]) : t); // one of two, and that one may be two again
  return which(TOWNS[name]);
}
/** Neither came with the game's recordings: the server makes theirs (lib/prompts.ts). */
export const unrecorded = (en) => [...DOORS, ...PLACES, ...SOUTHERN].some((d) => d[1] === en);

/** Places of these lists as places.json has them. */
function placed(nav, list) {
  const dm = (v) => Math.round(v * 10);
  return list.flatMap(([to, en, street, x, z, px, pz, ...more]) => {
    const hit = nav.nearest(x, z, 25, (e) => e.main && nav.names[e.name]?.[0] === street);
    return hit ? [[to, en, dm(hit.x), dm(hit.z), hit.e.i, dm(px), dm(pz), ...more]] : [];
  });
}
/** nav has its streets, p is places.json. Returns the places as they are now. */
export function amend(nav, p) {
  for (const [x, z] of GUARDED) { const hit = nav.nearest(x, z, 12, (e) => e.cls === 6); if (hit) hit.e.main = 0; }
  if (!p?.famous) return p;
  return { ...p, famous: [...p.famous.filter((f) => !unrecorded(f[1])), ...placed(nav, [...DOORS, ...PLACES, ...(p.towns ? SOUTHERN : [])])], addresses: p.addresses?.filter((a) => !raised(nav.edges[a[4]], a[2] / 10, a[3] / 10)) }; // nobody gets out in a tunnel or on a bridge
}
