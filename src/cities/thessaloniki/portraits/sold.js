// The shops that the map has in the measured houses. Their boards are on the portrait already, and chunk.worker.js gives a shop whose house has no room for it to the next wall within reach, which is the neighbour's.
import { bare, words } from '../../../world/portrait.js';

const PARTY = 0.7; // metres from the front: a little more than the reach of a shop in `keep`
const SAME = 15; // metres within which two shops of one name are one: the map is often a house off
const plain = (s) => bare(s).replace(/[^\p{L}\p{N}]/gu, '');
const read = new WeakMap(), said = (pic) => read.get(pic) || (read.set(pic, words(pic).map(plain)), read.get(pic));
/** Whether a board says it, in one line or in several. */
const says = (lines, name) => (name.length > 2 && lines.join('').includes(name)) || lines.some((l) => l.length > 3 && name.startsWith(l));

const off = (x, z) => ([ax, az, bx, bz]) => { const u = bx - ax, v = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * v) / (u * u + v * v))); return Math.hypot(ax + t * u - x, az + t * v - z); };
const known = new Map();
/** Whether x, z is on the front of a measured house, on the pieces of the map that are here: what others hang on walls is made up, and hides what the photographs show. */
export const measured = (x, z) => [...known.values()].some((fronts) => fronts.some((f) => off(x, z)(f) < PARTY));

export function tend(c) {
  const own = [...Object.values(c.portraits || {}), ...(c.portraits?.beside || [])].filter((p) => p.ring), place = `${c.ox} ${c.oz}`;
  known.delete(place);
  if (!own.length) return;
  const houses = own.map((p) => ({ boards: Object.values(p.pictures || {}).map(said), fronts: p.ring.flatMap(([x, z, sort], k) => { const [ex, ez] = p.ring[(k + 1) % p.ring.length]; return sort === 1 ? [[x, z, ex, ez].map((v, i) => v + p.at[i % 2])] : []; }) }));
  known.set(place, houses.flatMap((h) => h.fronts));
  c.shops = c.shops?.filter(([sx, sz, , , name]) => {
    const x = c.ox + sx / 50, z = c.oz + sz / 50, called = plain(name || '');
    return !houses.some(({ boards, fronts }) => {
      const far = Math.min(...fronts.map(off(x, z)));
      return far < PARTY || (far < SAME && boards.some((lines) => says(lines, called)));
    });
  });
}
