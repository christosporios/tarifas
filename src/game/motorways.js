// Where nobody waits for a cab: on a motorway, and around an airport anywhere but at its rank.
import { ROADS } from '#here';

const FAST = 70, SURE = 80, BESIDE = 4; // km/h: from here on a wide road without a pavement is one, and from here on with one too, for that belongs to the street next to it. And metres from its kerb
const AVENUES = /Συγγρού|Ποσειδώνος|^Αθηνών$|Αλίμου|Καραμανλή/; // as fast and as wide, and yet people walk along them

/** Is this street a motorway? The map has them in the first class together with the widest avenues. */
export const motorway = (nav, e) => !!e && e.cls === 0 && e.speed >= FAST && !!e.one && (e.speed >= SURE || !(e.sides[0] || e.sides[1])) && !AVENUES.test(nav.names[e.name]?.[0] || '');
/** Does this place lie on one, or at its edge? */
export const onMotorway = (nav, x, z) => { const hit = nav.nearest(x, z, 20, (e) => motorway(nav, e)); return !!hit && hit.d < hit.e.hw + BESIDE; };
/** Around an airport, where people go to the rank. more: metres further out. */
export const ranked = (x, z, more = 0) => (ROADS.ranked || []).some(([X, Z, r]) => Math.hypot(x - X, z - Z) < r + more);
