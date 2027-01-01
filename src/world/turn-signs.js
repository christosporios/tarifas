// The signs that forbid a turn. The map was made without them, and making it again would have everybody download it again: so they join the traffic signs of a piece as it comes in, and are drawn with those.
// Where they stand: tools/turn-signs.mjs.
import { GROUND } from '#ground';

export const LEFT = 1, RIGHT = 2, BACK = 4, SHARED = 8, LIGHT = 16; // in the last number of each: which turns, on the post of another sign, above a traffic light
const KIND = [[LEFT, 12], [RIGHT, 13], [BACK, 14]]; // as in tools/signs.mjs
export const OVER_LIGHTS = 3.55; // metres from the pavement: higher than the lamps of a light on its post (signalGeometry in props.js)
const MOVED = 250; // a sign that shares a post looks for it as far as this, in the units of the map, for some posts are moved as a piece comes in (cities/thessaloniki/seafront.js)

export const plates = (what) => KIND.flatMap(([bit, kind]) => (what & bit ? [[kind]] : []));

/** TURN_SIGNS of the city, by piece: x and z in fiftieths of a metre from its corner, the way of those they are for in thousandths of a radian, and what. */
export function turnSigns(c, i, j) {
  const all = GROUND.turnSigns?.[`${i}_${j}`] || [];
  for (let k = 0; k < all.length; k += 4) {
    const [x, z, a, what] = all.slice(k, k + 4), far = (p) => Math.hypot(p[0] - x, p[1] - z);
    const [post] = what & SHARED ? (c.traffic || []).filter((p) => far(p) < MOVED && Math.cos((p[2] - a) / 1000) > 0.9 && !p[4]).sort((p, q) => far(p) - far(q)) : [];
    if (post) post[3] = [...post[3], ...plates(what)];
    else (c.traffic ||= []).push([x, z, a, plates(what), ...(what & LIGHT ? [true] : [])]);
  }
}
