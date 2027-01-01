// What the map does not know about the quays of the passenger port (port.js): asphalt with painted lanes instead of the slabs of a square, the edge with its
// bollards, floodlights, and the lanes in which cars and lorries wait for the ship. The worker lays it over the pieces of the map, as grounds.js does.
import { CHUNK, rnd } from '../../../tools/grid.mjs';
import { lay } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { BANDSTAND, FELLED, square, STATUE } from './korai.js';
import { APRON, ENDS, LANES, LION, MASTS, onQuay, PAVED, SQUARE, TO, YARDS } from './port.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot;
const PLAIN = 0, GLOBE = 14;
const WALK = 1, PED = 2, GROUND = 8, WHITE = 0, YELLOW = 1; // layers of the ground, and paints
const FLOOD = [24, 13, 10.6, 7.4]; // how far a mast throws its light, and its colour
const EVERY = 22; // metres between two bollards

const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
const near = (ox, oz) => ox < -8171 && ox + CHUNK > -8651 && oz < 3216 && oz + CHUNK > 2921;

/** Changes a piece of the map as it comes in: asphalt from the street to the water, lines where the kerbs were, and the cars that wait. */
export function pave(c, ox, oz, fine) {
  for (const poly of YARDS) lay(c, ox, oz, PED, [GROUND], poly);
  // The map puts trees inside the Pasalimani clock and the conning tower of the Papanikolis, one before the columns of the Municipal Theatre, and some where the bandstand of πλατεία Κοραή is.
  for (const [x, z, r] of [LION, [-7552.6, 4034.8, 1], [-7809.2, 4770.1, 1], SQUARE, [...BANDSTAND, 6.4], [...STATUE, 2.5], FELLED]) {
    const T = c.s.trees;
    if (!T || !here(x, z, ox, oz)) continue;
    c.s.trees = T.filter((_, k) => {
      const i = k - k % 4;
      return hyp(ox + T[i] * Q - x, oz + T[i + 1] * Q - z) > r;
    });
  }
  square(c, ox, oz);
  if (!near(ox, oz)) return;
  for (const poly of APRON) lay(c, ox, oz, 0, [WALK, PED, GROUND], poly);
  for (const poly of PAVED) lay(c, ox, oz, PED, [GROUND], poly);
  const { s } = c, kerb = [], mark = [...(s.mark || [])], cars = [...(s.cars || [])], put = (...v) => v.map((x, k) => Math.round((x - (k % 2 ? oz : ox)) / Q));
  const line = (ax, az, bx, bz, wide, paint = WHITE) => { if (here((ax + bx) / 2, (az + bz) / 2, ox, oz)) mark.push(...put(ax, az, bx, bz), wide, paint); };
  for (let k = 0, K = s.kerb || []; k < K.length; k += 4) {
    const a = [ox + K[k] * Q, oz + K[k + 1] * Q], b = [ox + K[k + 2] * Q, oz + K[k + 3] * Q], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], first = onQuay(...a);
    let cut = 1;
    if (first !== onQuay(...b)) for (let lo = 0, hi = 1, n = 0; n < 9; n++) (cut = (lo + hi) / 2), onQuay(...at(cut)) === first ? (lo = cut) : (hi = cut);
    for (const [p, q, asphalt] of cut < 1 ? [[a, at(cut), first], [at(cut), b, !first]] : [[a, b, onQuay(...at(0.5))]]) asphalt ? line(...p, ...q, 14) : kerb.push(...put(...p, ...q));
  }
  ends(c, ox, oz, (a, b) => kerb.push(...put(...a, ...b)));
  // three lanes, where they stop, and before the doors of the ship room to turn
  const { x: X, wide, from, to } = LANES;
  for (let k = 0; k <= X.length; k++) for (let z = from; z < to; z += 4.7) line(X[0] + wide * (k - 0.5), z, X[0] + wide * (k - 0.5), Math.min(z + 4.7, to), 15, YELLOW);
  for (const x of X) line(x - 1.5, from - 0.6, x + 1.5, from - 0.6, 40);
  for (let x = -8580; x < -8546; x += 2.4) line(x, 2952, x + 5, 2963, 22, YELLOW);
  X.slice(0, 2).forEach((x, lane) => {
    for (let z = from + 3.3, n = 0; z < (fine ? 3066 - lane * 9 : 3024); z += 5.7 + 0.8 * rnd(n, lane, 3), n++) {
      if (!here(x, z, ox, oz) || (lane && n === 5)) continue; // somebody is late
      cars.push(...put(x + 0.2 * (rnd(n, lane, 5) - 0.5), z), -1571, 10 * (3 + Math.floor(70 * rnd(n, lane, 9))) + [0, 2, 7, 4, 1, 8, 5, 3][Math.floor(8 * rnd(n, lane, 7))]);
    }
  });
  (s.kerb = Int16Array.from(kerb)), (s.mark = Int16Array.from(mark)), (s.cars = Int32Array.from(cars));
  // the benches, bins and little lamps of a promenade have no place there
  for (const name of ['stuff', 'trees']) if (s[name]) s[name] = s[name].filter((_, k, S) => !onQuay(ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q));
}
/** Every stretch of paving along the ends of the asphalt, the paving on the left of who walks from the first point to the second. */
function ends(c, ox, oz, f) {
  for (const l of ['walk', 'ped', 'ground']) {
    const P = c.s[l + 'P'], I = c.s[l + 'I'];
    if (P) for (let k = 0; k < I.length; k += 3) for (let e = 0; e < 3; e++) {
      const [a, b, o] = [0, 1, 2].map((n) => I[k + ((e + n) % 3)] * 2).map((v) => [ox + P[v] * Q, oz + P[v + 1] * Q]);
      if (!ENDS.some(([ax, az, bx, bz]) => [a, b].every(([x, z]) => Math.abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) / hyp(bx - ax, bz - az) < 0.03 && (x - ax) * (x - bx) + (z - az) * (z - bz) < 0.1))) continue;
      const side = (b[0] - a[0]) * (o[1] - a[1]) - (b[1] - a[1]) * (o[0] - a[0]);
      if (Math.abs(side) > 1e-3) side < 0 ? f(a, b) : f(b, a);
    }
  }
}

/** The masts in this piece: x and z in the piece, y of the ground, and their light. */
export const masts = (ox, oz, H) => MASTS.filter(([x, z]) => here(x, z, ox, oz)).map(([x, z]) => [x - ox, H(x, z), z - oz, ...FLOOD]);
export const MAST = 24; // metres

/** Everything that is built. P, frame: as in seafront.js; edge: where the land ends, as the map has it. */
export function furnish(P, ox, oz, H, frame, fine, edge, glows, spots) {
  if (!near(ox, oz)) return;
  for (const [x, z] of MASTS) if (here(x, z, ox, oz)) {
    const { f, r, at } = frame(x, z, 0), grey = 0xa9aeb0;
    P.box(at(0, 0, 0), r, f, 0.55, 0.55, 0.9, PLAIN, 0xe0b32a), P.box(at(0, 0, 0.9), r, f, 0.2, 0.2, 11, PLAIN, grey), P.box(at(0, 0, 11.9), r, f, 0.14, 0.14, 12.1, PLAIN, grey), P.box(at(0, 0, MAST), r, f, 0.5, 1.9, 0.18, PLAIN, 0x8a9092);
    for (const s of [-1, 1]) for (const u of fine ? [-1.45, -0.5, 0.5, 1.45] : [-1, 1]) {
      const w = fine ? 0.33 : 0.7;
      if (fine) P.box(at(u, s * 0.62, MAST - 0.55), r, f, 0.13, 0.36, 0.62, PLAIN, 0x4d5456);
      P.quad(at(u - w * s, s * 0.8, MAST - 0.6), at(u + w * s, s * 0.8, MAST - 0.6), at(u + w * s, s * 0.76, MAST + 0.05), at(u - w * s, s * 0.76, MAST + 0.05), [0, -0.5, s], GLOBE, 0xffffff);
      P.quad(at(u - w, 0.45 * s, MAST - 0.58), at(u + w, 0.45 * s, MAST - 0.58), at(u + w, 0.78 * s, MAST - 0.58), at(u - w, 0.78 * s, MAST - 0.58), [0, -1, 0], GLOBE, 0xffffff);
    }
    spots.push(x, z, 0.9);
  }
  for (const m of masts(ox, oz, H)) glows.push(...m);
  const { x: X, gantry: z } = LANES;
  if (here(X[1], z, ox, oz)) {
    const ends = [X[0] - 2, X[2] + 2], y = Math.max(...ends.map((x) => H(x, z)));
    for (const x of ends) P.box([x - ox, H(x, z), z - oz], [1, 0], [0, 1], 0.12, 0.12, 6.4, PLAIN, 0x8a9092), P.box([x - ox, H(x, z), z - oz], [1, 0], [0, 1], 0.24, 0.24, 0.7, PLAIN, 0xe0b32a), spots.push(x, z, 0.4);
    P.box([(ends[0] + ends[1]) / 2 - ox, y + 5.9, z - oz], [1, 0], [0, 1], (ends[1] - ends[0]) / 2, 0.1, 0.22, PLAIN, 0x8a9092);
  }
  // the edge: a lip of concrete, a yellow line before it, and what ships are made fast to
  let run = EVERY / 2;
  for (let k = 0; k < edge.length; k += 4) {
    const [ax, az, bx, bz] = [edge[k] * Q, edge[k + 1] * Q, edge[k + 2] * Q, edge[k + 3] * Q], l = hyp(bx - ax, bz - az);
    if (l < 0.3) continue;
    const d = [(bx - ax) / l, (bz - az) / l], n = [d[1], -d[0]]; // n: to the land, the map draws all its edges that way round
    if (!onQuay(ox + (ax + bx) / 2 + n[0] * 1.5, oz + (az + bz) / 2 + n[1] * 1.5)) continue;
    const top = KERB + 0.03, at = (x, z, out, up) => [x + n[0] * out, H(ox + x, oz + z) + up, z + n[1] * out], A = (out, up) => at(ax, az, out, up), B = (out, up) => at(bx, bz, out, up);
    P.quad(A(-0.06, top), B(-0.06, top), B(1.1, top), A(1.1, top), [0, 1, 0], PLAIN, 0xa9a59a), P.quad(B(1.1, -0.2), A(1.1, -0.2), A(1.1, top), B(1.1, top), [n[0], 0, n[1]], PLAIN, 0x8d897f);
    if (fine) P.quad(A(0.8, top + 0.015), B(0.8, top + 0.015), B(1.05, top + 0.015), A(1.05, top + 0.015), [0, 1, 0], PLAIN, 0xd8a51c);
    for (let t = (EVERY - (run % EVERY)) % EVERY; t < l; t += EVERY) for (const [half, up, high] of [[0.24, 0, 0.4], [0.34, 0.4, 0.15]]) P.box(at(ax + d[0] * t, az + d[1] * t, 0.42, KERB + up), d, n, half, half, high, PLAIN, 0x23272a);
    run += l;
  }
}

/** The signs over the lanes, as `boards` in seafront.js. */
export function lanes(ox, oz, H) {
  const { x: X, gantry } = LANES, z = gantry + 0.14;
  if (!here(X[1], z, ox, oz)) return [];
  const y = Math.max(H(X[0] - 2, gantry), H(X[2] + 2, gantry)) + 5.15;
  return TO.map(([no, to, en], k) => ({ key: `lane${no}`, w: 256, h: 128, x: X[k] - ox, y, z: z - oz, r: [1, 0], hw: 1.6, hh: 0.8, lit: 0.8, gap: 0, draw: (g) => paint(g, no, to, en) }));
}
function paint(g, no, to, en) {
  (g.fillStyle = '#12407c'), g.fillRect(0, 0, 256, 128), (g.strokeStyle = '#ffffff'), (g.lineWidth = 4), g.strokeRect(6, 6, 244, 116);
  (g.fillStyle = '#ffffff'), (g.textAlign = 'left');
  (g.font = type('plain', 84)), g.fillText(no, 20, 94);
  (g.font = type('plain', 32)), g.fillText(to, 76, 62, 168);
  (g.font = type('plain', 24, 500)), g.fillText(en, 76, 96, 168);
}
