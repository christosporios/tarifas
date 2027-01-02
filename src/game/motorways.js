// Where nobody waits for a cab: on a motorway, beside one, out in the fields, and around an airport anywhere but at its rank.
import { ROADS } from '#here';

const LEAST = 40, SURE = 80, BESIDE = 4; // km/h: from here on a wide road with a pavement is one too, for that belongs to the street next to it. Without a pavement it is one from the first speed on: before a toll station they are slow. And metres from its kerb
const AWAY = 60, AROUND = 120, TOWN = 550; // metres from a motorway within which nobody waits, and how many metres of street with a pavement there are within so many where people live: in the centre of Athens 1200, among the fields of Mesogeia 250
const AVENUES = /Συγγρού|Ποσειδώνος|^Αθηνών$|Αλίμου|Καραμανλή|^Κορίνθου - Πατρών$|^Κίμωνος Σανδράκη$/; // as fast and as wide, and yet people walk along them

/** Is this street a motorway? The map has them in the first class together with the widest avenues. */
export const motorway = (nav, e) => !!e && e.cls === 0 && e.speed >= LEAST && !!e.one && (e.speed >= SURE || !(e.sides[0] || e.sides[1])) && !AVENUES.test(nav.names[e.name]?.[0] || '');
/** How many metres it is from here to the edge of the nearest one, as far as `most`. */
const beside = (nav, x, z, most) => { const hit = nav.nearest(x, z, most + 20, (e) => motorway(nav, e)); return hit ? hit.d - hit.e.hw : most + 1; };
/** Does this place lie on one, or at its edge? */
export const onMotorway = (nav, x, z) => beside(nav, x, z, BESIDE) < BESIDE;
/** Would somebody wait for a cab here? Where there is a pavement, among the streets of a town, and not so near a motorway that whoever drives there takes them for somebody at its edge. */
export function waits(nav, e, x, z) {
  if (!(e.sides?.[0] || e.sides?.[1]) || beside(nav, x, z, AWAY) < AWAY) return false;
  const seen = new Set();
  let town = 0;
  for (const q of nav.hash.query(x - AROUND, z - AROUND, x + AROUND, z + AROUND)) {
    const { e, k } = q;
    if (!e.main || e.cls > 5 || !(e.sides[0] || e.sides[1]) || seen.has(q)) continue;
    seen.add(q);
    const a = e.pts[k - 1], b = e.pts[k];
    if (Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) < AROUND && (town += Math.hypot(b[0] - a[0], b[1] - a[1])) > TOWN) return true;
  }
  return false;
}
/** Is whoever drives here on one? Then nobody waves at them from the streets beside it. */
export const fast = (nav, x, z) => motorway(nav, nav.nearest(x, z, 20, (e) => e.main)?.e);
/** Around an airport, where people go to the rank. more: metres further out. */
export const ranked = (x, z, more = 0) => (ROADS.ranked || []).some(([X, Z, r]) => Math.hypot(x - X, z - Z) < r + more);
