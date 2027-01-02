// Wooden poles with the electricity and the telephone along the streets, cables from them to houses on both sides, and over the junctions from one row to the next. Where they stand: tools/poles.mjs.
// tools/pieces.mjs cuts its list into squares of eight by eight pieces of the map, so that a page only has those round the cab. The poles go into the props of the piece that they stand in, the cables
// with the wires of the trolleybuses. Slow phones get the poles with three cables and nothing else.
import { X0, Z0 } from '../../tools/geo.mjs';
import { CHUNK, rnd } from '../../tools/grid.mjs';
import { soon } from '../files.js';

export const OUTS = [0.15, 0.45, 0.75, 1.05], WIDER = 100, TIE = 1000; // metres from a pole to its cables, towards the street, and what the file adds to the number of poles in a row for each step of that. And for a cable between two rows
const WOOD = [0x685c50, 0x776e63, 0x827b72, 0x5f554b], CHINA = 0xe9e6dc, IRON = 0x4a4d4e, PAPER = [0xf1eee2, 0xf3e27a, 0xf1eee2];
const TALL = 8.2, HALF = 0.125, LEAN = 0.16, HIGH = 1.7; // metres: a pole, half as thick, how far its top is out of line at most, and how much taller are those that carry the high voltage as well
const LOW = [7.85, 7.55, 7.25, 6.95], PHONE = [5.95, 5.87, 5.7], ARM = [-0.72, 0.1, 0.72]; // metres: where the cables hang, electricity above and telephone below, and along the arm on top
const ARMED = 0.34, CAN = 0.16, NOTE = 0.4; // the share of the rows with an arm on top, and of the poles: of those with a transformer, and with a piece of paper pinned to them
const SAG = 0.45, NEAR = 12, OVER = 23; // metres; how far away a house is that hangs on a pole, on its own side of the street, and beyond it
export const piece = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
/** Which of the files has the poles of piece i, j, and of a place. */
const square = (i, j) => `${i >> 3}_${j >> 3}`;
export const block = (x, z) => square(...piece(x, z));

const rows = new Map(), asked = new Map();
/** By piece: { x, z, r: towards the street in x and z, out: how far that way the cables hang, next: the pole they go to, row: a number of its own }. Those with no r are cables alone. See `packed` in tools/poles.mjs. */
export function read(buf) {
  const B = new Int16Array(buf), all = new Map();
  for (let p = 0; p < B.length; ) {
    const n = Math.abs(B[p + 2]), side = Math.sign(B[p + 2]), number = rnd(B[p], B[p + 1], 17), out = OUTS[Math.floor(n / WIDER)], row = [];
    let x = B[p] * 10, z = B[p + 1] * 10;
    for (p += 3; row.length < n % WIDER; p += 2) row.push([(x += B[p]) / 10, (z += B[p + 1]) / 10]);
    row.forEach((at, k) => {
      const a = row[Math.max(0, k - 1)], b = row[Math.min(row.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, on = piece(...at).join('_'), r = n < TIE ? [((b[1] - a[1]) / l) * side, (-(b[0] - a[0]) / l) * side] : null;
      if (r || !k) (all.get(on) ?? all.set(on, []).get(on)).push({ x: at[0], z: at[1], r, out, next: row[k + 1], row: number });
    });
  }
  return all;
}
/** Asks for those of piece i, j and round it. Without them, or if they do not come in time, the streets have no poles. get: load() of files.js. */
export function ready(get, i, j) {
  const of = square(i, j);
  if (!asked.has(of)) asked.set(of, get(`pieces/poles/${of}.bin`, 'arrayBuffer', read).then((all) => { for (const [k, own] of all) if (square(...k.split('_')) === of) rows.set(k, own); }, () => {}));
  return soon(asked.get(of));
}
const own = (ox, oz) => rows.get(piece(ox + 1, oz + 1).join('_')) || [];
export const polesIn = (ox, oz) => own(ox, oz).filter((p) => p.r && !p.gone);
/** Takes away the poles that gone(x, z) says. The cables of their row stay: they come from the street next to it and go on into the one after. */
export const fell = (ox, oz, gone) => { for (const p of own(ox, oz)) if (gone(p.x, p.z)) p.gone = true; };
const NOTHING = { thin() {}, box() {}, quad() {} };

/** No pole is quite straight: how far off its top is, in x and z. */
const lean = (x, z) => [LEAN * (rnd(Math.round(x * 10), Math.round(z * 10), 5) * 2 - 1), LEAN * (rnd(Math.round(x * 10), Math.round(z * 10), 6) * 2 - 1)];
const armed = (row) => row < ARMED;

/** Draws those of the piece whose corner is ox, oz, houses: those of the piece, already laid out. fine: a machine with room for more shapes. few: one with room for hardly any. Gives the cables: from x, y, z to x, y, z, and so on. */
export function poles(props, houses, ox, oz, ground, fine, few) {
  const W = [], low = few ? [LOW[0], LOW[2]] : fine ? LOW : LOW.slice(0, 3), phone = few ? PHONE.slice(0, 1) : fine ? PHONE : PHONE.slice(0, 2), steps = few ? 3 : 5;
  const hang = (a, b, sag, n) => {
    for (let k = 0, p = a; k < n; k++) {
      const t = (k + 1) / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      W.push(...p, ...q), (p = q);
    }
  };
  /** Where a cable hangs: h metres up the pole at x, z, and o from it along r. */
  const hook = (x, z, r, h, o) => { const [lx, lz] = lean(x, z), t = h / TALL; return [x - ox + lx * t + r[0] * o, ground(x, z) + h, z - oz + lz * t + r[1] * o]; };
  for (const { x, z, r, out, next, row, gone } of own(ox, oz)) {
    const P = gone ? NOTHING : props;
    if (!r) { // over a junction: what both have
      for (const h of few ? [LOW[0]] : [LOW[0], LOW[2], PHONE[0]]) hang(hook(x, z, [0, 0], h, 0), hook(...next, [0, 0], h, 0), SAG, steps);
      continue;
    }
    const y = ground(x, z), at = [x - ox, y, z - oz], n = [-r[1], r[0]], R = [r[0], 0, r[1]], N = [n[0], 0, n[1]], seed = Math.round(x * 3 + z * 7), high = armed(row), tall = TALL + (high ? HIGH : 0), [lx, lz] = lean(x, z), top = tall / TALL;
    P.thin([at[0], y - 0.2, at[2]], [at[0] + lx * top, y + tall, at[2] + lz * top], HALF, N, R, WOOD[Math.floor(rnd(seed, 1) * WOOD.length)]);
    if (high) {
      const [ax, ay, az] = hook(x, z, r, tall - 0.25, 0);
      P.box([ax + n[0] * HALF, ay, az + n[1] * HALF], r, n, 0.85, 0.05, 0.12, 0, WOOD[3]);
      if (fine) for (const o of ARM) P.box([ax + n[0] * HALF + r[0] * o, ay + 0.12, az + n[1] * HALF + r[1] * o], r, n, 0.045, 0.045, 0.2, 0, CHINA);
      if (next && !few) for (const o of ARM) hang(hook(x, z, r, tall + 0.05, o), hook(...next, r, tall + 0.05, o), SAG * 1.2, steps);
      if (!few && rnd(seed, 3) < CAN) { const [cx, cy, cz] = hook(x, z, r, 7.95, 0); P.box([cx + n[0] * 0.42, cy, cz + n[1] * 0.42], r, n, 0.36, 0.28, 0.95, 0, 0x8b9192); }
    }
    if (out > OUTS[0]) P.box([at[0] + r[0] * (out / 2), y + low.at(-1) - 0.14, at[2] + r[1] * (out / 2)], r, n, out / 2 + 0.05, 0.035, 0.07, 0, IRON), P.box([at[0] + r[0] * (out / 2), y + low[0] + 0.05, at[2] + r[1] * (out / 2)], r, n, out / 2 + 0.05, 0.035, 0.07, 0, IRON);
    if (fine) {
      for (const h of low) { const [bx, by, bz] = hook(x, z, r, h - 0.05, out - 0.02); P.box([bx, by, bz], r, n, 0.05, 0.035, 0.09, 0, CHINA); }
      if (rnd(seed, 4) < NOTE) { // a flat to let, a cat that is missed
        const h = 1.45 + 0.3 * rnd(seed, 6), o = HALF + 0.012, u = [r[0] * o, r[1] * o], w = 0.105;
        P.quad([at[0] + u[0] + n[0] * w, y + h, at[2] + u[1] + n[1] * w], [at[0] + u[0] - n[0] * w, y + h, at[2] + u[1] - n[1] * w], [at[0] + u[0] - n[0] * w, y + h + 0.297, at[2] + u[1] - n[1] * w], [at[0] + u[0] + n[0] * w, y + h + 0.297, at[2] + u[1] + n[1] * w], R, 0, PAPER[seed % 3 < 0 ? 0 : seed % 3]);
      }
    }
    if (next) for (const h of [...low, ...phone]) hang(hook(x, z, r, h, out), hook(...next, r, h, out), h < 6.5 ? SAG * 1.5 : SAG, steps);
    if (few || gone) continue;
    const near = [];
    for (const b of houses) {
      if (b.style > 1 || b.top === undefined || rnd(b.seed, 920) < 0.35) continue;
      const ring = b.rings[0];
      ring.forEach((a, i) => {
        if (a[2] !== 1) return;
        const e = ring[(i + 1) % ring.length], dx = e[0] - a[0], dz = e[1] - a[1], t = Math.max(0.12, Math.min(0.88, ((at[0] - a[0]) * dx + (at[2] - a[1]) * dz) / (dx * dx + dz * dz || 1) + 0.5 * (rnd(b.seed, i, 921) - 0.5)));
        const p = [a[0] + dx * t, Math.min(b.top - 0.4, b.y + 5.4), a[1] + dz * t], d = Math.hypot(p[0] - at[0], p[2] - at[2]), far = (p[0] - at[0]) * r[0] + (p[2] - at[2]) * r[1] > 3; // beyond the street
        if (d < (far ? OVER : NEAR) && p[1] < y + 7.8 && p[1] > Math.max(y, ground(p[0] + ox, p[2] + oz)) + 4.4 - (far ? 0 : 1) && (dz * (at[0] - a[0]) - dx * (at[2] - a[1])) > 0) near.push({ b, p, d, far });
      });
    }
    // to one house on this side, and over the street to two, or to one on phones
    const done = new Set(), left = [1, fine ? 2 : 1];
    for (const { b, p, far } of near.sort((a, b) => a.d - b.d)) if (!done.has(b) && left[+far]) done.add(b), left[+far]--, hang(hook(x, z, r, far ? low[1] : low.at(-1), out), p, far ? 0.35 : 0.2, fine ? 5 : 3);
  }
  return W;
}
