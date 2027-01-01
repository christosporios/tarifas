// What makes one house differ from the next: what people keep on their balconies, the forest of aerials on the roofs, painted and
// scarred side walls, arcades and open ground floors, scaffolding, houses left to fall down.
// Everything follows from the house's own number and place, so that everybody sees the same. Called by chunk.worker.js; the pictures are in pictures.js.
import { rnd } from '../../tools/grid.mjs';
import { EXARCHIA, KOUKAKI, PLAKA, PORT } from './quarters.js';

export const PICTURES = { aerial: 15, cloth: 16, things: 17, crest: 18, mural: 19, advert: 20, glazing: 21, mural2: 22, ghost: 23, scaffold: 24 };
const X = PICTURES;
const PLANT = 7, PLAIN = 0, GLOBE = 14, CLOTHS = [0x2f6b4a, 0xc9782f, 0xd8cbb0, 0x2f5c86, 0xb9b39f, 0xd9b25c, 0xe6e0d0, 0x7d8f86];

/** Inside a ring, or on its edge. */
export function within(p, ring) {
  let odd = false;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]) < 0.05) return true;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
}

/** The same for a house, asked of many houses: most are ruled out by the box round them. */
function covers(o, p) {
  const b = (o.box ??= o.rings[0].reduce((m, q) => [Math.min(m[0], q[0]), Math.min(m[1], q[1]), Math.max(m[2], q[0]), Math.max(m[3], q[1])], [1e9, 1e9, -1e9, -1e9]));
  return p[0] > b[0] - 0.05 && p[0] < b[2] + 0.05 && p[1] > b[1] - 0.05 && p[1] < b[3] + 0.05 && within(p, o.rings[0]);
}

/** How far p is from the line between a and b. */
export const beside = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); };
/** Whether somebody looks after this house: the map has a shop in its walls (b.shops: where those of its piece are), or says what it is. */
export const kept = (b) => (b.kept ??= !!b.shops?.some((p) => b.rings[0].some((a, i) => beside(p, a, b.rings[0][(i + 1) % b.rings[0].length]) < 0.6)));
/** How much goes on before a house: the busiest of its streets, from 0 to 3 (tools/chunk-worker.mjs counts the shops of the map within 45 m, and avenues are never quiet). */
const bustle = (b) => b.rings[0].reduce((m, q) => Math.max(m, q[3] || 0), 0);
/** Whether the map knows a shop within 45 m of a house, as far as its own piece of the map can tell. */
const near = (b) => !!b.shops?.some((p) => b.rings[0].some((a, i) => beside(p, a, b.rings[0][(i + 1) % b.rings[0].length]) < 45));
/** Flats down to the ground. Where the map comes with what is sold at each front (b.told: trade.js), that decides: they are where nothing is, and a public building then has windows and no shops. Where it does not come,
    where no street before the house is more than a quiet one and the map knows no shop in it: windows, a hedge or an open ground floor. One in ten keeps its
    shops, for the grocer's round the corner. In the centre a street with a few shops, or with none but more cars, has such houses too, among others that have one. Nobody asks for the port,
    where stores and workshops belong, nor for Εξάρχεια and Πλάκα, whose shutters and shops for tourists are their looks; and Κουκάκι has a café or a laundry in every side street. */
const LOOKS = (b) => b.q === PORT || b.q === EXARCHIA || b.q === PLAKA;
export const homely = (b, south) => {
  if (b.told && b.style === 5) return !b.quiet && !kept(b) && !bustle(b);
  if (b.style !== 0 || b.levels < 2 || b.quiet || LOOKS(b) || kept(b)) return false;
  const busy = bustle(b);
  if (b.told) return !busy && rnd(b.seed, 97) > (b.q === KOUKAKI ? 0.3 : 0);
  return busy < (south ? 1 : 2) && rnd(b.seed, 97) > (!busy ? 0.1 : near(b) ? 0.45 : 0.15) + (b.q === KOUKAKI ? 0.3 : 0);
};
/** The same for one side of a house whose shops are round the corner. A: where that wall begins, with how much is sold before it. */
export const aloof = (b, A) => !!b.told && !A[3] && b.levels > 1 && (b.style === 5 || (b.style === 0 && !LOOKS(b)));
/** Old houses nobody lives in: windows bricked up, bushes on the cornice. */
export const forsaken = (b) => b.style === 1 && ((b.seed & 255) * 37 + 11) % 100 < 9 && !kept(b);
/** Houses behind scaffolding. */
export const works = (b) => b.style < 2 && b.levels > 1 && b.levels < 9 && (b.seed * 53 + b.area * 7) % 89 === 0;

/** Which bays of a balcony belong to one flat. */
export function flats(b, i, w) {
  const out = [];
  for (let k = w.b0; k < w.b1; ) {
    const left = w.b1 - k;
    let n = left < 4 ? left : 2 + Math.floor(rnd(b.seed + i, k, 91) * 2);
    if (left - n === 1) n++;
    out.push([k, k + n]), (k += n);
  }
  return out;
}

/** One floor's balcony, flat by flat; at an office or a hotel there are only plants. S: the wall, see facadeProps. */
export function lived(P, S, f, y, homes) {
  const { b, i, bay, at, N3, R3, D, awnings, awnLayer, awnCol, sure, fine } = S, home = b.style < 2, yr = y + 0.17, top = y + b.fh - 0.06;
  for (const [k0, k1] of homes) {
    const u0 = Math.max(k0 * bay, S.u0) + 0.02, u1 = Math.min(k1 * bay, S.u1) - 0.02, l = u1 - u0, h = (q) => rnd(b.seed + i * 131, f * 64 + k0, 400 + q);
    /** Something flat and upright: its middle, how far out, how high, and which part of its picture. */
    const put = (u, o, v, wide, high, layer, cell, col = 0xffffff) => {
      const m = Math.min(Math.max(u, u0 + wide / 2), u1 - wide / 2);
      P.quad(at(m - wide / 2, o, v), at(m + wide / 2, o, v), at(m + wide / 2, o, v + high), at(m - wide / 2, o, v + high), N3, layer, col).part((cell % 2) / 2, (cell >> 1) / 2, 0.5, 0.5);
    };
    if (k1 < S.last) P.quad(at(u1, D - 0.04, yr), at(u1, 0, yr), at(u1, 0, yr + 1.02 + 0.75 * (rnd(b.seed, 92) < 0.5)), at(u1, D - 0.04, yr + 1.02), R3, PLAIN, b.seed % 3 ? 0xd9d5cb : b.tint);
    if (home && fine && l > 2 && h(0) < 0.07 && b.q !== 2) {
      // glazed in, for one more room
      const e = D - 0.07, low = yr + 0.95;
      P.quad(at(u0, e, low), at(u1, e, low), at(u1, e, top), at(u0, e, top), N3, X.glazing, 0xffffff, Math.max(1, Math.round(l / 2.2)), 1);
      P.quad(at(u1, e, low), at(u1, 0, low), at(u1, 0, top), at(u1, e, top), R3, X.glazing, 0xffffff, 0.5, 1);
      P.quad(at(u0, 0, low), at(u0, e, low), at(u0, e, top), at(u0, 0, top), [-R3[0], 0, -R3[2]], X.glazing, 0xffffff, 0.5, 1);
      continue;
    }
    // a lamp under the balcony above, for whoever sits out there at night
    const lamp = home && fine && f + 1 < b.floors && h(60) < 0.3;
    if (lamp) {
      const m = (u0 + u1) / 2, w = Math.min(1.7, l / 2), v = top + 0.05, up = h(61) * 0.6; // at supper time all of them are on, before dawn hardly one
      P.quad(at(m - 0.13, D * 0.5, v - 0.09), at(m + 0.13, D * 0.5, v - 0.09), at(m + 0.13, D * 0.5, v), at(m - 0.13, D * 0.5, v), N3, GLOBE, 0xffffff).glow(up);
      P.quad(at(m - w, 0, v), at(m + w, 0, v), at(m + w, D, v), at(m - w, D, v), [0, -1, 0], GLOBE, 0xb9b5ab).glow(up, true); // as the slab it covers
    }
    if (awnings && !lamp) {
      // rolled up, half out, all the way, or let down to the rail against the low sun
      const a = h(1), col = h(2) < 0.8 || sure ? awnCol : CLOTHS[Math.floor(h(3) * CLOTHS.length)], r = l / 2.4, full = a < 0.3, half = a < 0.44, down = a < 0.62;
      if (full || half) {
        const out = (full ? D + 0.12 : D * 0.6) + 0.2 * h(4), drop = (full ? 0.6 : 0.3) + 0.5 * h(5), s = Math.hypot(out, drop), an = [(N3[0] * drop) / s, out / s, (N3[2] * drop) / s];
        P.quad(at(u0, out, top - drop), at(u1, out, top - drop), at(u1, 0.02, top), at(u0, 0.02, top), an, awnLayer, col, r, 1);
        P.quad(at(u0, out, top - drop - 0.2), at(u1, out, top - drop - 0.2), at(u1, out, top - drop), at(u0, out, top - drop), N3, awnLayer, col, r, 0.2);
      } else if (down) P.quad(at(u0, D + 0.03, yr + 0.55 + 0.7 * h(4)), at(u1, D + 0.03, yr + 0.55 + 0.7 * h(4)), at(u1, D * 0.86, top), at(u0, D * 0.86, top), N3, awnLayer, col, r, 1);
      else if (a < 0.86) P.quad(at(u0, 0.16, top - 0.16), at(u1, 0.16, top - 0.16), at(u1, 0.16, top), at(u0, 0.16, top), N3, awnLayer, col, r, 0.15);
    }
    // washing on a rack, or carpets and quilts over the rail
    const smart = b.q === 2 || b.q === 9, c = home && !smart ? h(6) * (b.q === 1 ? 0.7 : 1) : 1; // nobody hangs their washing out in Κολωνάκι, or before the sea in Γλυφάδα
    if (c < 0.1) put(u0 + l * h(7), D - 0.32, yr, 1.5, 1.5, X.cloth, c < 0.05 ? 0 : 1);
    else if (c < 0.17) put(u0 + l * h(7), D + 0.02, yr + 0.18, 1.7, 0.92, X.cloth, c < 0.135 ? 2 : 3);
    // table and chairs, a cupboard with the broom, a bicycle; a dish on the rail
    const t = home && !smart ? h(8) : 1;
    if (t < 0.34) put(u0 + l * h(9), t < 0.13 ? D * 0.55 : 0.34, yr, 1.7, 1.7, X.things, t < 0.13 ? 0 : t < 0.26 ? 1 : 2);
    if (home && !smart && h(10) < 0.09) put(h(11) < 0.5 ? u0 : u1, D + 0.06, yr + 0.72, 0.95, 0.95, X.things, 3);
    // pots, and boxes of flowers along the rail
    const g = h(12);
    if (g < (smart ? 0.28 : b.q === 3 || b.q === 6 || b.q === 7 ? 0.7 : b.q === 10 ? 0.45 : 0.16)) {
      const a = u0 + 0.25 + h(13) * l * 0.3, m = Math.min(l - 0.5, 1.4 + 2 * h(14)), z = Math.min(u1 - 0.1, a + m), o = D + 0.02;
      for (let k = 0, n = Math.max(1, Math.round((z - a) / 1.1)); k < n; k++) P.quad(at(a + ((z - a) * k) / n, o, yr + 0.66), at(a + ((z - a) * (k + 1)) / n, o, yr + 0.66), at(a + ((z - a) * (k + 1)) / n, o, yr + 1.24), at(a + ((z - a) * k) / n, o, yr + 1.24), N3, PLANT, k % 2 ? 0xffffff : 0xdfe6cf).part(k % 2 ? 0.2 : 0.16, 0.3, 0.64, 0.6);
    }
    for (let k = k0; k < k1; k++) {
      const q = rnd(b.seed + k * 7, i, f + 20);
      if (q > 0.3) continue;
      const u = Math.min(u1 - 0.4, Math.max(u0 + 0.4, (k + 0.3 + q) * bay)), s = 0.36 + q * 0.9, o = D - 0.3;
      P.quad(at(u - s, o, yr + 0.22), at(u + s, o, yr + 0.22), at(u + s, o, yr + 0.22 + s * 2), at(u - s, o, yr + 0.22 + s * 2), N3, PLANT, q < 0.1 ? 0xd6dcc4 : 0xffffff);
      P.quad(at(u - 0.2, o + 0.12, yr), at(u + 0.2, o + 0.12, yr), at(u + 0.2, o + 0.12, yr + 0.32), at(u - 0.2, o + 0.12, yr + 0.32), N3, PLAIN, q < 0.2 ? 0xb4653f : 0xcfc9bc);
    }
  }
}

/** Aerials on the roof and on the stair house (c its middle; r, n along and across), a tank, a railing: what Athens has instead of a skyline. */
export function rooftop(P, b, c, r, n, ring) {
  const h = (q) => rnd(b.seed, q, 430), count = 2 + Math.floor(h(1) * 3 + Math.min(3, b.area / 160));
  for (let k = 0; k < count; k++) {
    const u = k ? (h(10 + k) - 0.5) * 11 : 0.9, v = k ? (h(20 + k) - 0.5) * 7 : 0, x = c[0] + r[0] * u + n[0] * v, z = c[1] + r[1] * u + n[1] * v;
    if (k && !within([x, z], ring)) continue;
    const y = b.top + (Math.abs(u) < 1.6 && Math.abs(v) < 1.3 ? 2.5 : 0), a = h(30 + k) * 3.1, dx = Math.cos(a) * 0.95, dz = Math.sin(a) * 0.95, high = 2.9 + 1.5 * h(40 + k);
    P.quad([x - dx, y, z - dz], [x + dx, y, z + dz], [x + dx, y + high, z + dz], [x - dx, y + high, z - dz], [Math.sin(a), 0, -Math.cos(a)], X.aerial, 0xffffff).part(Math.floor(h(50 + k) * 2) / 2, 0, 0.5, 1);
  }
  if (h(2) < 0.3) {
    const x = c[0] - r[0] * 2.6 - n[0] * 0.4, z = c[1] - r[1] * 2.6 - n[1] * 0.4;
    if (within([x, z], ring)) P.box([x, b.top + 0.5, z], r, n, 0.75, 0.5, 1.05, PLAIN, h(3) < 0.5 ? 0xe4e2da : 0x5b7fa0);
  }
}

/** What there is to see on a wall without windows, where it stands higher than the house next door: a painting, an advert from fifty years ago,
    or the rooms of the house that stood there. roller: where people write on them, see quarters.js. */
export function sideWalls(P, b, all, fine, roller) {
  const wild = b.theirs?.walls || 0; // how many of ten such walls have a painting, where a part of town is known for them (`theirs` in quarters.js)
  if (b.style > 2 || b.levels < (wild ? 3 : 5)) return;
  const ring = b.rings[0];
  ring.forEach((A, i) => {
    if (A[2]) return;
    const B = ring[(i + 1) % ring.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]), q = rnd(b.seed, i, 230);
    if (len < (wild ? 6 : 7.5) || q > (roller ? 0.92 : Math.max(wild / 10, 0.6))) return;
    const r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], n = [-r[1], r[0]];
    let low = -1e9;
    for (const s of [0.12, 0.5, 0.88]) {
      const p = [B[0] + r[0] * len * s + n[0] * 0.8, B[1] + r[1] * len * s + n[1] * 0.8], next = all.find((o) => o !== b && covers(o, p));
      if (!next?.up) return; // next door is in another piece
      low = Math.max(low, next.top + (next.style === 1 ? 1.6 : next.parapet));
    }
    const y0 = low + 0.3, room = b.eave - 0.3 - y0;
    if (room < 4.5) return;
    const picture = (w, h, y, layer, part, o = 0.05) => {
      const u = (len - w) / 2, at = (a, v) => [B[0] + r[0] * a + n[0] * o, v, B[1] + r[1] * a + n[1] * o];
      P.quad(at(u, y), at(u + w, y), at(u + w, y + h), at(u, y + h), [n[0], 0, n[1]], layer, 0xffffff).part(...part);
    };
    const k = rnd(b.seed, i, 231);
    if (q < (wild ? wild / 10 : roller ? 0.44 : 0.24) && room > (wild ? 4.5 : 8) && len > (wild ? 6 : 8)) {
      const h = Math.min(room, (len - 0.8) * 1.9, 21), w = Math.min(len - 0.8, h * 0.62), pick = Math.floor(k * (fine ? 4 : 2));
      picture(w, h, y0 + (room - h) * 0.6, pick < 2 ? X.mural : X.mural2, [(pick % 2) / 2, 0, 0.5, 1]);
    } else if (roller && q < 0.84) {
      roller(P, b, i, len, room, [n[0], 0, n[1]], (w, h) => {
        const u = (len - w) / 2, y = b.eave - 0.7 - h, at = (a, v) => [B[0] + r[0] * a + n[0] * 0.05, v, B[1] + r[1] * a + n[1] * 0.05];
        return [at(u, y), at(u + w, y), at(u + w, y + h), at(u, y + h)];
      }, fine);
    } else if (q < 0.36) {
      const s = Math.min(room, len - 1, 9), pick = Math.floor(k * 4);
      picture(s, s, y0 + (room - s) * 0.8, X.advert, [(pick % 2) / 2, (pick >> 1) / 2, 0.5, 0.5]);
    } else if (fine) {
      const w = Math.min(len - 0.6, 9.5), h = Math.min(room, w * 1.5);
      picture(w, h, y0 - 0.2, X.ghost, [k < 0.5 ? 0 : 0.5, 0, 0.5, h / (w * 1.5)]);
    }
  });
}

/** Tubes, planks and a net before a wall. room(u): how far it is to the kerb there; where the outer row would stand in the road it hangs from the inner one. */
export function scaffold(P, at, len, foot, top, N3, R3, net, room) {
  const O = 1.45, y = foot + 2.3, rows = Math.max(1, Math.round((top - y) / 2)), high = rows * 2;
  P.quad(at(-0.2, O, y), at(len + 0.2, O, y), at(len + 0.2, O, y + high), at(-0.2, O, y + high), N3, X.scaffold, net, Math.max(1, Math.round(len / 2.5)), rows);
  for (const [u, s] of [[-0.2, -1], [len + 0.2, 1]]) P.quad(at(u, 0.4, y), at(u, O, y), at(u, O, y + high), at(u, 0.4, y + high), [R3[0] * s, 0, R3[2] * s], X.scaffold, net, 0.4, rows);
  for (let k = 0; k <= rows; k++) P.quad(at(-0.2, 0.35, y + k * 2), at(len + 0.2, 0.35, y + k * 2), at(len + 0.2, O, y + k * 2), at(-0.2, O, y + k * 2), [0, -1, 0], 13, 0xc9b08a, len / 2, 1);
  for (let u = 0; u <= len + 0.01; u += len / Math.max(1, Math.round(len / 2.5))) {
    P.thin(at(u, 0.45, foot), at(u, 0.45, y + high), 0.03, N3, R3, 0x9aa0a2);
    P.thin(room(u) < O + 0.12 ? at(u, 0.45, y - 0.95) : at(u, O, foot), at(u, O, y), 0.03, N3, R3, 0x9aa0a2);
  }
}

const DEEP = { stoa: 2.9, open: 4.6 };
/** An arcade before the shops of a big street, or a house on columns in a quiet one: which bays of wall i are open, and how deep. Only on flat ground, only where the house is deep enough.
    The wall that stops a car stays where it was. */
export function recess(b, i, w, len, H, ox, oz) {
  if (b.levels < 4 || b.rings.length > 1 || w.flag !== 1 || len < 7.5 || (b.style !== 0 && b.style !== 2)) return null;
  const ring = b.rings[0], A = ring[i], B = ring[(i + 1) % ring.length], busy = A[3], q = rnd(b.seed, 240);
  const kind = busy >= 2 && b.levels >= 6 && q < 0.26 ? 'stoa' : busy === 0 && b.style === 0 && b.levels < 9 && q > (b.homely ? 0.45 : 0.72) && !kept(b) ? 'open' : null;
  if (!kind) return null;
  // the longest front only: two of them would meet at the corner
  for (let k = 0; k < ring.length; k++) if (k !== i && ring[k][2] === 1) { const C = ring[(k + 1) % ring.length], l = Math.hypot(C[0] - ring[k][0], C[1] - ring[k][1]); if (l > len || (l === len && k < i)) return null; }
  const r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], n = [-r[1], r[0]], deep = DEEP[kind], bay = len / w.n;
  // open to the side where the next house begins, closed at a corner
  const next = ring[(i + 1) % ring.length][2], prev = ring[(i + ring.length - 1) % ring.length][2], k0 = next && w.n > 3 ? 1 : 0, k1 = w.n - (prev && w.n > 3 ? 1 : 0);
  for (const u of [k0 * bay + 0.1, len / 2, k1 * bay - 0.1]) {
    const at = (o) => [B[0] + r[0] * u + n[0] * o, B[1] + r[1] * u + n[1] * o], p = at(0.4);
    if (Math.abs(H(ox + p[0], oz + p[1]) + 0.14 - b.y) > 0.3 || !within(at(-deep - 1.5), ring) || !within(at(-deep / 2), ring)) return null;
  }
  return { kind, k0, k1, deep, high: kind === 'stoa' ? 3.05 : 2.75 };
}

const area2 = (r) => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** What makes a church of a parish church: the gabled arms of the cross, a drum with a dome over the middle, a bell tower or two towards the west.
    Drawn on top of the outline from the map. wall(ring, y0, y1, windows): upright all round. tile(points, normals, uvs, tiled): a piece of roof, or the plaster of a gable.
    False if the outline has no room for it. */
export function church(b, wall, tile) {
  const R = b.rings[0];
  let best = 1e18, c, e, hl, hw;
  R.forEach((a, i) => {
    const q = R[(i + 1) % R.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]);
    if (l < 2) return;
    const d = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], u = R.map((p) => p[0] * d[0] + p[1] * d[1]), v = R.map((p) => p[1] * d[0] - p[0] * d[1]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
    if ((u1 - u0) * (v1 - v0) > best - 1e-3) return;
    best = (u1 - u0) * (v1 - v0);
    const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
    (c = [um * d[0] - vm * d[1], um * d[1] + vm * d[0]]), (e = d), (hl = (u1 - u0) / 2), (hw = (v1 - v0) / 2);
  });
  if (!c || hw < 2 || hl < 2.5) return false;
  if (hl < hw) ([hl, hw] = [hw, hl]), (e = [-e[1], e[0]]);
  if (e[0] < 0) e = [-e[0], -e[1]]; // the altar is in the east
  const f = [-e[1], e[0]], at = (u, v) => [c[0] + e[0] * u + f[0] * v, c[1] + e[1] * u + f[1] * v], h = b.top;
  const quad = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], round = (u, v, r, n) => Array.from({ length: n }, (_, k) => at(u + Math.cos(((k + 0.5) / n) * 2 * Math.PI) * r, v + Math.sin(((k + 0.5) / n) * 2 * Math.PI) * r));
  /** How far the arm with this half width can reach in a direction before it leaves the outline. */
  const reach = (most, w, p) => { for (let l = most; l > 0; l -= 0.4) if (within(p(l, w), R) && within(p(l, -w), R)) return l; return 0; };
  /** A body with a ridge along u (or along v), from the roof of the church up. */
  const arm = (a, z, w, y0, y1, rise, turn) => {
    const P = turn ? (u, v) => at(v, u) : at, d = turn ? f : e, s = turn ? e : f, o = 0.35, k = Math.hypot(rise, w), ring = [P(a, -w), P(z, -w), P(z, w), P(a, w)];
    wall(area2(ring) > 0 ? ring : ring.reverse(), y0, y1, 1);
    const [r0, r1] = [P(a - o, 0), P(z + o, 0)];
    for (const v of [-1, 1]) {
      const [p, q] = [P(a - o, v * (w + o)), P(z + o, v * (w + o))], n = [(s[0] * v * rise) / k, w / k, (s[1] * v * rise) / k], y = y1 - (o * rise) / w;
      tile([[p[0], y, p[1]], [q[0], y, q[1]], [r1[0], y1 + rise, r1[1]], [r0[0], y1 + rise, r0[1]]], [n, n, n, n], [[0, 0], [z - a, 0], [z - a, k], [0, k]], true);
    }
    for (const [u, v] of [[a, -1], [z, 1]]) { const [p, q, m] = [P(u, -w), P(u, w), P(u, 0)], n = [d[0] * v, 0, d[1] * v]; tile([[p[0], y1, p[1]], [q[0], y1, q[1]], [m[0], y1 + rise, m[1]]], [n, n, n], [[0, 0], [1, 0], [0.5, 0.5]], false); }
  };
  /** Half a ball of tiles. */
  const dome = (u, v, r, y, high, n, rows) => {
    const p = (k, j) => { const a = ((k + 0.5) / n) * 2 * Math.PI, t = ((j / rows) * Math.PI) / 2, x = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t)], q = at(u + x[0] * r, v + x[1] * r), m = [e[0] * x[0] + f[0] * x[1], e[1] * x[0] + f[1] * x[1]]; return [[q[0], y + Math.sin(t) * high, q[1]], [m[0], Math.sin(t), m[1]], [(k / n) * 6.28 * r, ((j / rows) * 1.57 * (r + high)) / 2]]; };
    for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) { const q = [p(k, j), p(k + 1, j), p(k + 1, j + 1), ...(j < rows - 1 ? [p(k, j + 1)] : [])]; tile(q.map((a) => a[0]), q.map((a) => a[1]), q.map((a) => a[2]), true); }
    const x = at(u, v); // the cross
    for (const [w, y0, y1] of [[0.05, high - 0.05, high + 1.3], [0.38, high + 0.8, high + 0.9]]) for (const s of [1, -1]) { const a = [x[0] - f[0] * w * s, x[1] - f[1] * w * s], z = [x[0] + f[0] * w * s, x[1] + f[1] * w * s], n = [e[0] * s, 0, e[1] * s]; tile([[a[0], y + y0, a[1]], [z[0], y + y0, z[1]], [z[0], y + y1, z[1]], [a[0], y + y1, a[1]]], [n, n, n, n], [[0, 0], [0, 0], [0, 0], [0, 0]], false); }
  };
  const small = b.area < 110, u0 = small ? 0 : hl * 0.1;
  let half = small ? hw * 0.96 : Math.min(5.4, hw * (hw > 7 ? 0.42 : 0.5)), west, east;
  for (let k = 0; ; k++, half *= 0.85) { // the arms may be narrower than one would guess from the whole
    (west = reach(hl - 0.1, half, (l, w) => at(u0 - l, w))), (east = reach(hl - 0.1, half, (l, w) => at(u0 + l, w)));
    if (Math.min(west, east) > half * 0.6) break;
    if (k === 3) return false;
  }
  if (small) {
    // a chapel: one roof, and a bell in the gable
    arm(u0 - west, u0 + east, half, h - 0.05, h + 0.15, half * 0.62);
    const y = h + half * 0.62;
    for (const v of [-0.55, 0.55]) wall(quad(u0 - west - 0.05, u0 - west + 0.35, v - 0.2, v + 0.2), y - 0.5, y + 1.3, 0);
    wall(quad(u0 - west - 0.05, u0 - west + 0.35, -0.75, 0.75), y + 1.3, y + 1.65, 0);
    return true;
  }
  const side = reach(hw - 0.1, half, (l, w) => at(u0 + w, l)), other = reach(hw - 0.1, half, (l, w) => at(u0 + w, -l)), y1 = h + half * 0.75, rise = half * 0.58;
  arm(u0 - west, u0 + east, half, h - 0.05, y1, rise);
  if (Math.min(side, other) > half) arm(-other, side, half, h - 0.05, y1, rise, true);
  const r = half * 0.86, n = r < 2.4 ? 8 : 12, y = y1 + rise * 0.45, tall = r * 0.75 + 0.7;
  wall(round(u0, 0, r, n), y, y + tall, 2), wall(round(u0, 0, r * 1.07, n), y + tall - 0.1, y + tall + 0.12, 0), dome(u0, 0, r * 1.07, y + tall + 0.1, r * 0.86, n, 4);
  // bell towers at the west corners, if the map has a corner there
  const s = Math.min(3.8, 1.6 + hw * 0.16), spots = [-1, 1].map((v) => [-hl + s / 2 + 0.25, v * (hw - s / 2 - 0.25)]).filter(([u, v]) => quad(u - s / 2, u + s / 2, v - s / 2, v + s / 2).every((p) => within(p, R)));
  const many = b.area > 420 && rnd(b.seed, 601) < 0.62 ? 2 : 1, first = rnd(b.seed, 602) < 0.5 ? 0 : 1;
  for (const [u, v] of many === 2 || spots.length < 2 ? spots : [spots[first]]) {
    const q = (d, y0, y2, rows = 0) => wall(quad(u - s / 2 - d, u + s / 2 + d, v - s / 2 - d, v + s / 2 + d), y0, y2, rows), a = y1 + 1.2, z = a + s * 0.95;
    q(0, h - 0.05, a), q(0.15, a, a + 0.25);
    for (const x of [-1, 1]) for (const w of [-1, 1]) { const m = s * 0.38; wall(quad(u + x * m - s * 0.12, u + x * m + s * 0.12, v + w * m - s * 0.12, v + w * m + s * 0.12), a + 0.2, z, 0); }
    q(0.15, z, z + 0.4), tile([at(u - s / 2 - 0.15, v - s / 2 - 0.15), at(u + s / 2 + 0.15, v - s / 2 - 0.15), at(u + s / 2 + 0.15, v + s / 2 + 0.15), at(u - s / 2 - 0.15, v + s / 2 + 0.15)].map(([x, w]) => [x, z, w]), Array(4).fill([0, -1, 0]), Array(4).fill([0, 0]), false);
    dome(u, v, s * 0.52, z + 0.4, s * 0.5, 8, 3);
  }
  return true;
}
