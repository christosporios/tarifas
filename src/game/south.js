// Where the part of town begins that comes on a second sheet of the map (src/cities/<id>/roads.js): in Athens the southern suburbs, Piraeus to Glyfada. Everywhere else all is as it is without them.
import { ROADS } from '#here';

const { south: S, dytika: D, attica: A } = ROADS;
/** Metres from a place to the southern suburbs, 0 inside them. */
export const away = ({ x, z }) => (S ? Math.min(Math.hypot(Math.max(0, x - S.west), Math.max(0, S.north - z)), Math.max(0, S.edge - z)) : Infinity);
/** The same for the western ones, and for whichever suburb is the nearest. */
export const westward = ({ x, z }) => (D ? Math.hypot(Math.max(0, x - D.east), Math.max(0, z - D.south)) : Infinity);
/** And for what lies round all three: 0 there. */
const beyond = ({ x, z }) => (A ? Math.max(0, Math.min(x - A.west, A.east - x, z - A.north, A.south - z)) : Infinity);
export const outward = (p) => Math.min(away(p), westward(p), beyond(p));
/** How far a place is from the border, on either side of it. */
export const border = (p) => away(p) || Math.hypot(Math.max(0, S.west - p.x), Math.max(0, p.z - S.edge));
/** And from the end of the centre, in whichever of them it lies. */
export const edge = (p) => outward(p) || Math.min(...[S && !(p.z < S.north && p.z < S.edge) && border(p), D && p.z < D.south && D.east - p.x, A && !beyond(p) && Math.hypot(Math.max(0, A.centre - p.x, p.x - A.east), Math.max(0, A.north - p.z, p.z - A.south))].filter((v) => v > 0), Infinity);
