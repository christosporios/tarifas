// Where the part of town begins that comes on a second sheet of the map (src/cities/<id>/roads.js): in Athens the southern suburbs, Piraeus to Glyfada. Everywhere else all is as it is without them.
import { ROADS } from '#here';

const { south: S } = ROADS;
/** Metres from a place to the southern suburbs, 0 inside them. */
export const away = ({ x, z }) => (S ? Math.min(Math.hypot(Math.max(0, x - S.west), Math.max(0, S.north - z)), Math.max(0, S.edge - z)) : Infinity);
/** How far a place is from the border, on either side of it. */
export const border = (p) => away(p) || Math.hypot(Math.max(0, S.west - p.x), Math.max(0, p.z - S.edge));
