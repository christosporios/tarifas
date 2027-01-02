// What grows before and beside the flats of quiet streets: oleanders and thickets under the windows, now and then a lemon tree or a cypress in the yard
// between two houses. The map knows the trees of the pavements only, so all of that ground was bare slabs. Only what can be seen from the street is planted.
import { GROUND } from '#ground';
import { CHUNK, pointInRing, rnd } from '../../tools/grid.mjs';

const Q = 1 / 50, orange = () => (GROUND.abroad ? 1 : 0) /* a mulberry where no orange grows */, CYPRESS = 3, BUSH = 6, THICKET = 7; // kinds of trees: props.js
const PATH = 1.6, DEEP = 9, APART = 2.6; // metres: left free for whoever walks along the kerb, how far from it somebody still sees into a yard, and from one plant to the next

/** Everything that is planted in a piece: [x, z, kind, size, seed]. list: its houses (homely: flats without shops; own: with a yard of their own, see lowly.js). hedged: whether a front (a house, and which of its walls) has a hedge of its own.
    door: how far along a front of that length its door is. toKerb: how far a place is from the nearest kerb, or the last number where that is further. taken: [x, z] of what stands there already. paved: whether people walk there. */
export function gardens(list, { hedged, door, toKerb, taken, paved }) {
  const out = [], full = [...taken], boxes = list.map((b) => b.rings[0].reduce((m, q) => [Math.min(m[0], q[0]), Math.min(m[1], q[1]), Math.max(m[2], q[0]), Math.max(m[3], q[1])], [1e9, 1e9, -1e9, -1e9]));
  const built = (x, z, r) => list.some((b, k) => x > boxes[k][0] - r && z > boxes[k][1] - r && x < boxes[k][2] + r && z < boxes[k][3] + r && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([u, v]) => pointInRing(x + u, z + v, b.rings[0])));
  const free = (x, z) => x > 1 && z > 1 && x < CHUNK - 1 && z < CHUNK - 1 && !built(x, z, 0.45) && !full.some((p) => Math.abs(p[0] - x) < APART && Math.abs(p[1] - z) < APART && Math.hypot(p[0] - x, p[1] - z) < APART) && !paved(x, z);
  for (const b of list) if (b.homely && b.style === 0 && !b.own) b.rings[0].forEach((A, i, ring) => {
    const B = ring[(i + 1) % ring.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]), front = A[2] === 1;
    if (len < 4 || (front && hedged(b, i))) return;
    const r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], n = [-r[1], r[0]], way = front ? door(b, len) : -9;
    for (let u = 1; u < len - 0.8; u += APART + 3 * rnd(b.seed, i, u * 7)) {
      const q = rnd(b.seed, i, u * 13 + 5), s = rnd(b.seed, i, u * 17 + 9), tree = !front && q < 0.14, o = front ? 0.75 : tree ? 2 : 1.1, at = (o) => [B[0] + r[0] * u + n[0] * o, B[1] + r[1] * u + n[1] * o], [x, z] = at(o);
      if (q > (front ? 0.5 : 0.62) || Math.abs(u - way) < 1.6) continue;
      // the foot of the wall is further from the kerb than the plant is from the wall: so the street is not between them
      const k = toKerb(x, z, DEEP);
      if (k < PATH + 0.6 || k === DEEP || toKerb(...at(0), o) < o || !free(x, z)) continue;
      full.push([x, z]);
      out.push([x, z, tree ? (s < 0.75 ? orange() : CYPRESS) : s < 0.8 ? BUSH : THICKET, tree ? 0.6 + 0.3 * s : front ? 0.6 + 0.35 * s : 0.75 + 0.5 * s, q]);
    }
  });
  return out;
}

/** The same as rows of the map's list of trees. */
export const asTrees = (plants) => Int16Array.from(plants.flatMap(([x, z, kind, size]) => [x / Q, z / Q, kind, size * 100].map(Math.round)));

const WIDE = 4, OUT = 0.3, SMALL = 0.35; // metres: how far the leaves of a thicket reach at size 1, and how far they may hang over the kerb; no thicket is smaller than that size
/** The thickets of a piece that would stand out into the road are cut back to the kerb. They have leaves from the ground up, so no car could be seen behind them. One with no room for that becomes an oleander.
    T: the map's list of trees, which is changed. toKerb: as above. */
export function cutBack(T, toKerb) {
  for (let k = 0; k < T.length; k += 4) {
    if (T[k + 2] !== THICKET) continue;
    const reach = (WIDE * T[k + 3]) / 100, room = toKerb(T[k] * Q, T[k + 1] * Q, reach) + OUT, size = room / WIDE;
    if (room >= reach) continue;
    if (size >= SMALL) T[k + 3] = Math.round(size * 100);
    else (T[k + 2] = BUSH), (T[k + 3] = Math.round(100 * Math.min(1.2, Math.max(0.6, room))));
  }
}
