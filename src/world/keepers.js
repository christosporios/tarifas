// Real shops on the ground floors of a piece of the map, and the boards of firms on the floors above, as photographs show them: `shops` in src/cities/<id>/ground.js. They join those that the map knows, before anything is made of the piece.
import { CHUNK } from '../../tools/geo.mjs';
import { beside } from './houses.js';

const SAME = 40, SHORT = 4; // metres within which the same name is the same shop: the map has many at the middle of their house; and letters that say too little to go by
const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), css = (v) => '#' + v.toString(16).padStart(6, '0');
const alike = (a, b) => a === b || (Math.min(a.length, b.length) >= SHORT && (a.includes(b) || b.includes(a)));

/** rows: see src/cities/athens/shops/index.js. c.shops gets those on the street first, so that they have their place before the others, each with how it looks; c.upstairs those above. c.mapped stays as the map has them. */
export function tend(c, rows) {
  const own = rows.filter(([x, z]) => x >= c.ox && x < c.ox + CHUNK && z >= c.oz && z < c.oz + CHUNK).map(([x, z, name, kind, room, back, ink, face, made, storey, cloth]) => ({ x: x - c.ox, z: z - c.oz, name, kind, storey, how: { room, paint: [css(back), css(ink)], face, look: made, cloth } }));
  if (!own.length) return;
  const street = own.filter((s) => !s.storey), told = own.map((s) => [s, bare(s.name)]);
  c.upstairs = own.filter((s) => s.storey);
  if (!street.length) return;
  const twin = ([x, z, , , name]) => told.some(([s, n]) => Math.hypot(s.x - x / 50, s.z - z / 50) < SAME && alike(n, bare(name)));
  c.mapped = c.shops;
  c.twins = c.shops.filter(twin);
  c.touched = [...street.map((s) => [s.x, s.z, 0.3]), ...c.twins.map(([x, z]) => [x / 50, z / 50, 0.6])];
  c.shops = [...street.map((s) => [s.x * 50, s.z * 50, 0, 180, s.name, s.kind, s.how]), ...c.shops.filter((s) => !twin(s))];
}
/** After all that takes shops out of a piece: they are gone from what the map has as well. */
export const settle = (c) => void (c.mapped &&= c.mapped.filter((s) => c.shops.includes(s) || c.twins.includes(s)));
/** Whether a house has one of them in its walls, or had one of the map that is another's now. */
export const touches = (c, ring) => !!c.touched?.some(([x, z, d]) => ring.some((a, i) => beside([x, z], a, ring[(i + 1) % ring.length]) < d));
const FRONT = 1, SOLD = 2; // the sort of a wall on a street, and how much is sold there: shop by shop (trade.js)
/** Makes fronts of the walls that have one of them. The map calls those of pedestrian streets open sides, as no car drives by, and knows of nothing sold there: the signs would hang over the windows of flats.
    ring: the corners of a house, [x, z, sort of the wall that begins there, how much is sold before it]. What comes back is for `turn`. */
export const open = (c, ring) => ring.filter((a, i) => a[2] && c.touched.some(([x, z, d]) => d < 0.5 && beside([x, z], a, ring[(i + 1) % ring.length]) < d)).map((a) => { const was = [a[2], a[3]]; (a[2] = FRONT), (a[3] ||= SOLD); return [a, was]; });
/** Those walls as they were, and at the next call as `open` left them. */
export const turn = (opened) => opened.forEach((o) => { const [a, was] = o; (o[1] = [a[2], a[3]]), ([a[2], a[3]] = was); });
