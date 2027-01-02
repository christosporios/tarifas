// The terraces of London, built from about 1780 to 1890: houses in a row, four or five floors high and as wide as two or three windows, with a parapet that hides the roof, stacks of chimney pots between one and the next,
// and iron railings round the area before the basement. White stucco with a porch on columns (Bayswater, Belgravia), yellow stock brick over a white ground floor, or the red brick of Marylebone and Mayfair.
// Which kind goes by the place, so that a row is one row; no map says it. Called by chunk.worker.js as GROUND.folk; the windows are in terrace-look.js. Shapes and sizes are those of the kind and not of single houses.
import { plan } from '../../game/stations.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';
import { CHUNK } from '../../../tools/geo.mjs';
import { rnd } from '../../../tools/grid.mjs';
import { painted } from './painted.js';
import { ERAS, told, USES } from './told.js';

export const LOW = 3.7, BAY = 2.5, PARAPET = 0.75;
export const STUCCO = 4, STOCK = 5, RED = 6, PORTLAND = 7, SHOPS = 4;
// and those that came later, or that are no terrace of the West End: a slab of council flats, flats of today, an office, a house of the thirties with its bay, a shed or garage, and the small brick house with a bay window of the suburbs
export const COUNCIL = 12, MODERN = 13, OFFICE = 14, SEMI = 15, SHED = 20, VILLA = 21; // // what stands in vBal.w for the wall shader; four more where the ground floor is shops
const WHITE = [0xf6f3ea, 0xf4efe2, 0xf8f6f0, 0xf3ecdc], YELLOW = [0x9c7d58, 0x8f7050, 0xa88a63, 0x86694c], REDS = [0x8e4630, 0x9a4f36, 0x823f2d], PALE = [0xdedacd, 0xd6d1c3, 0xe4e0d5, 0xcfcabd];
const BROWNS = [0x7d5a44, 0x8a6a50, 0x6f4a3a, 0x94765a, 0x9a5a44], NEWER = [0xa98d6c, 0x8d6f58, 0x6a5a50, 0xb7a287, 0x94503e], GLASSY = [0x5e6a70, 0x7a7f80, 0xbdb9ae, 0x46505a, 0x8f8a80], HARL = [0xd9d2c0, 0xe4ded0, 0xcfc6b2], TILES = 0x74433a, CONCRETE = 0xb4afa3, DOORS = [0x23324d, 0x5b1f22, 0x1f4030, 0xd8d5cc, 0x2b2b2e];
const BLOCK = 420; // square metres: from here on it is no house in a row but a hotel, a department store or a block of flats
const PLAIN = 0, BARS = 1, ORNATE = 2, IRON = 0x17181a, STONE = 0xefe9da, SLATE = 0x4d525b, POT = 0xb5653f;
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];
/** The same for some ninety metres round: rows were built by one man at a time. */
function patch(x, z, size, k) {
  const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), at = (p, q) => rnd(i + p + 5000, j + q + 5000, k);
  return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
}

/** How many of its rows are white, how many of them or of stock brick, and its large buildings: white, red, and the rest of Portland stone. The estates of the west and of Belgravia had to be painted; whoever built for clerks and dockers, north, east and south, left the brick as it came out of the ground. */
const inside = (x, z, [x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1;
/** The first that fits counts. */
const AREAS = [
  [[-60, 420, 1150, 2050], [0.1, 0.22, 0.05, 0.9]], // Sloane Street and Pont Street: red brick with gables, all of it
  [[-1750, 0, 820, 2700], [0.86, 0.95, 0.62, 0.8]], // Belgravia and Pimlico, painted white from one end to the other
  [[0, 1000, 1700, 3000], [0.22, 0.48, 0.1, 0.85]], // Chelsea
  [[900, 3600, 0, 3000], [0.66, 0.84, 0.46, 0.8]], [[500, 3600, -1500, 0], [0.64, 0.84, 0.5, 0.8]], [[3600, 4050, -700, 1100], [0.72, 0.9, 0.5, 0.8]], // Kensington; Bayswater and Notting Hill; Holland Park, whose villas are white
  [[-1400, 0, -420, 700], [0.2, 0.4, 0.06, 0.5]], [[-1300, 300, -1700, -420], [0.14, 0.74, 0.05, 0.45]], // Mayfair, red and stone; Marylebone, brown brick
  [[-2020, -1400, -680, 20], [0.3, 0.72, 0.1, 0.5]], // Soho, where every house has been painted once
  [[-2900, -1400, 20, 1700], [0.3, 0.52, 0.03, 0.14]], [[-3200, -1300, -2300, -680], [0.1, 0.84, 0.05, 0.4]], // Westminster, offices of Portland stone; Bloomsbury
  [[-5500, -3250, -900, 200], [0.1, 0.4, 0.02, 0.12]], // the City
  [[-7000, -4900, -2600, -900], [0.03, 0.9, 0.02, 0.92]], [[-3700, -2300, 4300, 6300], [0.08, 0.76, 0.06, 0.88]], // Shoreditch and Brick Lane; Brixton
];
const manner = (x, z) => AREAS.find(([box]) => inside(x, z, box))?.[1] || [0.12, 0.84, 0.12, 0.84];

/** Oxford Street has shops from one end to the other, in large houses without a front door between them. */
const HIGH = [[-20, -380], [-430, -445], [-600, -474], [-840, -517], [-1180, -586], [-1420, -628], [-1990, -714]];
const onHigh = (x, z) => { const k = HIGH.findIndex((p) => p[0] < x); if (k < 1) return false; const [a, b] = [HIGH[k - 1], HIGH[k]]; return Math.abs(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) - z) < 34; };

/** Makes a house one of them, by what is known of it (told.js) and by the place. x, z: where it stands. */
export function mark(b, works, x, z) {
  if (b.style === 4 || b.style === 6) return;
  const T = told(b.known), ring = b.rings[0], n = patch(x, z, 95, 861), [white, stock, pale, red] = manner(x, z), big = b.area >= BLOCK, q = rnd(b.seed, 865), west = white > 0.13, home = T.use === USES.house || T.use === USES.semi;
  const busy = ring.reduce((m, p) => Math.max(m, p[3] || 0), 0), high = onHigh(x, z), era = T.era || (big && b.height > 24 ? ERAS.modern : ERAS.victorian), F = {};
  const city = inside(x, z, [-5500, -3250, -900, 200]) && !home && big; // nobody but the Barbican lives in the City: what is large and new there is an office, and what is old is of stone
  let kind;
  if (T.use === USES.garage || (T.use === USES.works && b.height < 14) || (b.height < 3.4 && !busy)) kind = SHED;
  else if (era === ERAS.modern) kind = T.use === USES.office || T.use === USES.hotel || T.use === USES.civic || b.height > 48 || (big && T.use === USES.shop) || (big && !T.use && west) || city ? OFFICE : MODERN;
  else if (era === ERAS.postwar) kind = ((T.use === USES.office || T.use === USES.shop) && big) || city ? OFFICE : COUNCIL;
  else if (era === ERAS.between && !west) kind = !big && b.height < 11 ? SEMI : COUNCIL;
  else if (b.height > 36 || (city && b.height > 20)) kind = PORTLAND;
  else if (big) kind = q < pale ? STUCCO : q < red ? RED : PORTLAND;
  else if (!west && b.height < 12.5 && era !== ERAS.georgian) kind = VILLA;
  else kind = n < white ? STUCCO : n < stock ? STOCK : RED;
  if (high && (kind === STUCCO || kind === COUNCIL || kind === SHED || kind === MODERN)) kind = b.height < 5 ? kind : kind === MODERN || kind === COUNCIL ? OFFICE : PORTLAND;
  const coat = !big && (kind < PORTLAND || kind === VILLA) ? painted(x, z, b.seed) : undefined;
  if (coat) kind = STUCCO;
  const old = kind < COUNCIL || kind === VILLA, small = kind === VILLA || kind === SEMI;
  F.w = kind, F.old = old, F.big = big, F.shops = kind !== SHED && !(home && !old) && (high || (big ? busy > 1 : busy > 0));
  // the survey gives the middle of the roof: behind a parapet that is the roof itself, and the walls of a pitched one end somewhat lower
  F.pitched = kind === SEMI || kind === VILLA ? T.pitched || rnd(b.seed, 866) < 0.85 : old && !big && (T.pitched || rnd(b.seed, 866) < (white > 0.3 ? 0.5 : 0.93));
  F.pitched &&= ring.length <= 10 && b.rings.length === 1;
  b.height = Math.max(kind === SHED ? 2.4 : 3, b.height - (F.pitched ? 1.3 : old ? 0.6 : 0.3));
  const each = kind === OFFICE ? 3.7 : kind === COUNCIL || kind === SEMI ? 2.7 : kind === MODERN ? 2.95 : small ? 2.95 : 3.15;
  F.low = F.shops ? 3.9 : small ? 3.05 : kind === COUNCIL ? 2.9 : kind === MODERN ? 3.3 : kind === OFFICE ? 4.4 : LOW;
  b.levels = kind === SHED || b.height < F.low + 2.1 ? 1 : 1 + Math.max(1, Math.round((b.height - F.low) / each));
  if (b.levels < 2) F.low = b.height;
  F.attic = kind < COUNCIL && !F.pitched && b.rings.length === 1 && b.levels > 2 && b.levels < 9 && (big ? ring.length <= 10 && q < 0.75 : ring.length === 4 && b.area < 230 && patch(x, z, 60, 862) < 0.5);
  F.edge = small && F.pitched ? 0.02 : kind === SHED ? 0.1 : kind === OFFICE ? 1 : PARAPET;
  F.roof = kind === SEMI ? TILES : SLATE, F.homes = T.use !== USES.civic && T.use !== USES.works && T.use !== USES.office, F.door = DOORS[Math.floor(rnd(b.seed, 868) * DOORS.length)];
  b.style = 1, b.folk = F, b.tiled = {}, (b.kept = true);
  const of = { [STUCCO]: WHITE, [PORTLAND]: PALE, [STOCK]: YELLOW, [RED]: REDS, [COUNCIL]: era === ERAS.between ? REDS : BROWNS, [MODERN]: NEWER, [OFFICE]: GLASSY, [SEMI]: q < 0.5 ? REDS : BROWNS, [SHED]: BROWNS, [VILLA]: n < stock ? YELLOW : REDS }[kind];
  b.paint = coat ?? pick(of, old ? patch(x, z, 40, 863) * 0.7 + rnd(b.seed, 864) * 0.3 : patch(x, z, 130, 863) * 0.6 + rnd(b.seed, 864) * 0.4);
}
/** No roof of red tiles on what is flat. */
export const flat = true;
/** What tells the shader the kind of house, with shops or without. */
export const ware = (b) => b.folk.w + (b.folk.shops ? SHOPS : 0);
/** The windows of a wall. The door is at one end, as it is in a terrace. */
export const wall = (b, flag, n) => ({ flag, n, b0: 0, b1: 0, door: flag === 1 ? 1 : 0 });
/** What is in bay k of a ground floor: bayOf in src/world/signs.js. The same sums as in `choose` in terrace-look.js. */
export function bay(b, w, k) {
  if (!b.folk.shops || w.flag !== 1 || (k === 0 && w.n > 2 && b.folk.w !== PORTLAND && b.folk.w !== OFFICE)) return k === 0 ? 'd' : '';
  return ((k * 29 + (b.seed & 255) * 17) % 100) / 100 < 0.62 ? 't' : 'w';
}

/** How much pavement there is before each wall, before anything is drawn. */
/** Where cars drive in, or somebody is served on the pavement: the doors of garages and nail salons, and the fronts behind the pumps. x, z, half as wide as what is kept free before it. */
const GATES = [...GARAGES, ...SALONS, ...FUEL.filter((row) => row[5] === 1)].map((row) => { const s = plan(row); return [...s.at(0, s.back), 4.2]; });
/** What is left of a stretch of a wall, from u0 to u1, beside the gates in it. */
export const beside = (u0, u1, gates = []) => gates.reduce((all, [a, c]) => all.flatMap(([p, q]) => (c <= p || a >= q ? [[p, q]] : [[p, a], [c, q]].filter(([v, w]) => w - v > 0.3))), [[u0, u1]]);

export function ready(b, c, toKerb) {
  if (!b.folk || b.folk.room) return;
  const R = b.rings[0];
  const yard = b.folk.homes && !b.folk.shops && (!b.folk.big || b.folk.w === COUNCIL || b.folk.w === MODERN) && b.folk.w !== SHED;
  // the kerbs of the next piece are not known here: near the edge the street may be as near as that edge is
  const sure = ([x, , z]) => Math.min(x, z, CHUNK - x, CHUNK - z), free = (p) => Math.min(toKerb(p), sure(p));
  const gates = !c ? [] : GATES.filter(([x, z]) => R.some((A) => Math.hypot(A[0] + c.ox - x, A[1] + c.oz - z) < 90));
  b.folk.gates = R.map((A, i) => { // from where to where along each wall
    const B = R[(i + 1) % R.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, dx = (B[0] - A[0]) / l, dz = (B[1] - A[1]) / l;
    return gates.flatMap(([x, z, half]) => { const p = x - c.ox - A[0], q = z - c.oz - A[1], u = p * dx + q * dz; return Math.abs(q * dx - p * dz) < 1.5 && u > -half && u < l + half ? [[u - half, u + half]] : []; });
  });
  b.folk.yard = [], (b.folk.verge = []); // how deep the garden before each wall can be, where the house stands back from the street: by whichever end of it is nearer to the kerb
  b.folk.room = R.map((A, i) => {
    const B = R[(i + 1) % R.length], at = (t) => [A[0] + (B[0] - A[0]) * t, 0, A[1] + (B[1] - A[1]) * t], room = A[2] === 1 ? toKerb(at(0.5)) : 0;
    b.folk.yard[i] = yard && room > 3.9 && room < 40 ? Math.min(6.5, Math.min(...[0, 0.25, 0.5, 0.75, 1].map((t) => free(at(t)))) - 2.3) : 0;
    if (room) b.folk.verge[i] = Math.min(sure(at(0)), sure(at(1))) - 1.45;
    return room;
  });
}

const LAWN = 0x4c5a37, BED = 0x54493a, PATH = 0x9d968a, HEDGES = [0x33452a, 0x3b4d2c, 0x2c3d28];
/** The garden before a house that stands back from the street: grass or gravel, a path to the door, and towards the pavement a low wall, a hedge or a railing. True if there is one. O: how deep. */
function garden(P, b, S, O, door, half, gates) {
  const { len, at, N3, R3, LL, UP: TOP, fine, ground } = S, kind = rnd(b.seed, 879), grass = kind < 0.6, wall = b.folk.w === STUCCO ? 0xe2ddd0 : b.folk.w >= COUNCIL && b.folk.w !== VILLA && b.folk.w !== SEMI ? 0x8a7a6a : 0x84604a;
  if (!(O > 1.5) || len < 4) return false;
  for (const [u0, u1] of [...beside(0.05, door - half, gates), ...beside(door + half, len - 0.05, gates)]) {
    if (u1 - u0 < 0.5) continue;
    const some = Math.max(1, Math.round((u1 - u0) / 5)), step = (u1 - u0) / some;
    for (let k = 0; k < some; k++) {
      const a = u0 + k * step, c = a + step, lie = (u, o) => at(u, o, ground(u, o) + 0.035);
      P.quad(lie(a, O), lie(c, O), lie(c, 0.02), lie(a, 0.02), TOP, PLAIN, grass ? LAWN : b.seed % 2 ? BED : PATH);
      const m = (a + c) / 2, y = Math.min(ground(a, O), ground(c, O));
      if (kind < 0.72) { // a wall, and behind most of them a hedge
        P.box(at(m, O, y), S.R, S.F, step / 2, 0.11, 0.66, PLAIN, wall), P.box(at(m, O, y + 0.66), S.R, S.F, step / 2, 0.15, 0.06, PLAIN, 0xbab3a4);
        if (kind > 0.25) P.box(at(m, O - 0.45, y), S.R, S.F, step / 2 - 0.02, 0.3, 1.15 + kind * 0.5, PLAIN, HEDGES[b.seed % 3]);
      } else { // a railing, and bushes behind it
        P.quad(at(a, O, ground(a, O)), at(c, O, ground(c, O)), at(c, O, ground(c, O) + 1.12), at(a, O, ground(a, O) + 1.12), N3, BARS, IRON, step / 1.5, 1);
        if (fine && rnd(b.seed, k, 880) < 0.7) P.box(at(m, O - 0.7, y), S.R, S.F, 0.5 + step * 0.15, 0.4, 0.9 + rnd(b.seed, k, 881) * 0.7, PLAIN, HEDGES[(b.seed + k) % 3]);
      }
    }
    if (kind < 0.72) for (const u of fine ? [u0, u1] : []) P.box(at(u, O, ground(u, O)), S.R, S.F, 0.17, 0.17, 0.95, PLAIN, wall); // the posts of the gate
  }
  for (const u of [0.05, len - 0.05]) P.box(at(u, O / 2, Math.min(ground(u, O), ground(u, 0.1))), S.R, S.F, 0.07, O / 2, 0.75, PLAIN, wall); // between one garden and the next
  const lie = (u, o) => at(u, o, ground(u, o) + 0.03);
  for (const [a, c] of gates) { const u0 = Math.max(0.05, a), u1 = Math.min(len - 0.05, c); if (u1 > u0) P.quad(lie(u0, O + 0.1), lie(u1, O + 0.1), lie(u1, 0.02), lie(u0, 0.02), TOP, PLAIN, PATH); }
  P.quad(lie(door - half, O + 0.1), lie(door + half, O + 0.1), lie(door + half, 0.02), lie(door - half, 0.02), TOP, PLAIN, 0xa9a294);
  return true;
}

const inner = (b) => {
  // the outline of the attic: the street side and the back lean in, and the walls to the neighbours go straight up
  const R = b.rings[0], n = R.length, mid = [0, 1].map((k) => R.reduce((s, q) => s + q[k], 0) / n);
  const lines = R.map((A, i) => { const B = R[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; let nx = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l; if ((mid[0] - A[0]) * nx + (mid[1] - A[1]) * nz > 0) (nx = -nx), (nz = -nz); return { nx, nz, c: A[0] * nx + A[1] * nz - (A[2] ? 1.05 : 0) }; });
  return R.map((_, i) => { const p = lines[(i + n - 1) % n], q = lines[i], d = p.nx * q.nz - p.nz * q.nx; return Math.abs(d) < 0.2 ? null : [(p.c * q.nz - q.c * p.nz) / d, (q.c * p.nx - p.c * q.nx) / d, R[i][2]]; });
};
const UP = 2.35, PITCH = 0.66, DEEP = 10.5; // how steep slates lie, and no house is deeper than that: what sticks out behind is a kitchen with a flat roof
/** The roof along the street: its four corners, the ends of its ridge and how high that is. Null where the front has no square corners. */
function ridge(R) {
  const n = R.length;
  let i = -1, best = 3.2;
  R.forEach((A, k) => { const B = R[(k + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (A[2] === 1 && l > best) (best = l), (i = k); });
  if (i < 0) return null;
  const A = R[i], B = R[(i + 1) % n], Z = R[(i + n - 1) % n], C = R[(i + 2) % n], d = [(B[0] - A[0]) / best, (B[1] - A[1]) / best], a = [Z[0] - A[0], Z[1] - A[1]], b = [C[0] - B[0], C[1] - B[1]], la = Math.hypot(...a), lb = Math.hypot(...b), deep = Math.min(la, lb, DEEP);
  if (deep < 4.5 || Math.abs(a[0] * d[0] + a[1] * d[1]) > la * 0.25 || Math.abs(b[0] * d[0] + b[1] * d[1]) > lb * 0.25) return null;
  const on = (p, v, l, k) => [p[0] + (v[0] / l) * k, p[1] + (v[1] / l) * k];
  return { i, A, B, A2: on(A, a, la, deep), B2: on(B, b, lb, deep), P: on(A, a, la, deep / 2), Q: on(B, b, lb, deep / 2), rise: (deep / 2) * PITCH, n: [d[1], -d[0]], d, deep, la, lb };
}
/** What is seen from afar as well: the attic under its slates. True if there is a roof now; the flat one behind the parapet is that of every house. */
export function build(b, G) {
  const F = b.folk;
  const SLATE = F?.roof;
  if (F?.pitched) {
    const q = ridge(b.rings[0]), y = b.top, at = (p, h) => [p[0], y + h, p[1]];
    if (!q) return (F.pitched = false);
    F.over = null, (F.ridge = q);
    const k = 1 / Math.hypot(1, PITCH), mid = [(q.A2[0] + q.B2[0]) / 2 - (q.A[0] + q.B[0]) / 2, (q.A2[1] + q.B2[1]) / 2 - (q.A[1] + q.B[1]) / 2], s = mid[0] * q.n[0] + mid[1] * q.n[1] > 0 ? -1 : 1, N = [q.n[0] * s, q.n[1] * s];
    G.poly([at(q.A, 0), at(q.B, 0), at(q.Q, q.rise), at(q.P, q.rise)], [N[0] * PITCH * k, k, N[1] * PITCH * k], null, SLATE), G.poly([at(q.B2, 0), at(q.A2, 0), at(q.P, q.rise), at(q.Q, q.rise)], [-N[0] * PITCH * k, k, -N[1] * PITCH * k], null, SLATE);
    G.poly([at(q.B, 0), at(q.B2, 0), at(q.Q, q.rise)], [q.d[0], 0, q.d[1]], null, b.tint, F.w), G.poly([at(q.A2, 0), at(q.A, 0), at(q.P, q.rise)], [-q.d[0], 0, -q.d[1]], null, b.tint, F.w);
    return b.rings[0].length === 4 && q.deep > Math.max(q.la, q.lb) - 0.3; // what it does not cover gets the flat one
  }
  if (!F?.attic) return false;
  const R = b.rings[0], T = inner(b), y0 = b.top, y1 = b.top + UP;
  if (T.some((q, i) => !q || Math.hypot(q[0] - R[i][0], q[1] - R[i][1]) > 3)) return (F.attic = false);
  for (let i = 0; i < R.length; i++) {
    const A = R[i], B = R[(i + 1) % R.length], C = T[(i + 1) % R.length], D = T[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l], k = A[2] ? 0.41 : 0, m = Math.hypot(1, k);
    G.poly([[A[0], y0, A[1]], [B[0], y0, B[1]], [C[0], y1, C[1]], [D[0], y1, D[1]]], [n[0] / m, k / m, n[1] / m], null, A[2] ? SLATE : b.tint, A[2] ? null : F.w);
  }
  G.poly(T.map((q) => [q[0], y1, q[1]]), [0, 1, 0], null, 0x5a5d61);
  F.over = T;
  return true;
}

/** The stone and the iron of one wall on the street. S: the wall, as facadeProps in chunk.worker.js knows it. */
export function timber(P, b, S) {
  const F = b.folk, { i, len, at, N3, R3, LL, UP: TOP, DN, fine, ground } = S, y0 = b.y + F.low, room = F.room?.[i] || 0, n = Math.max(1, Math.round(len / BAY)), w = len / n, trim = F.w === STUCCO || F.w === PORTLAND ? b.tint : STONE;
  if (S.flag !== 1 || len < 2) return;
  const belt = (y, h, out, u0 = 0, u1 = len) => {
    P.quad(at(u0, out, y), at(u1, out, y), at(u1, out, y + h), at(u0, out, y + h), N3, PLAIN, trim);
    P.quad(at(u0, out, y + h), at(u1, out, y + h), at(u1, 0, y + h), at(u0, 0, y + h), TOP, PLAIN, trim);
    P.quad(at(u0, 0, y), at(u1, 0, y), at(u1, out, y), at(u0, out, y), DN, PLAIN, trim);
    if (fine) for (const [u, s] of [[u0, LL], [u1, R3]]) P.quad(at(u, s === LL ? 0 : out, y), at(u, s === LL ? out : 0, y), at(u, s === LL ? out : 0, y + h), at(u, s === LL ? 0 : out, y + h), s, PLAIN, trim);
  };
  if (F.w >= COUNCIL) return later(P, b, S, { belt, n, w, room, y0 });
  belt(b.top - 0.32, 0.34, 0.34), belt(b.top + PARAPET - 0.02, 0.09, 0.09), belt(y0 - 0.16, 0.2, F.shops ? 0.22 : 0.12);
  if (b.levels > 3) belt(b.top - b.fh - 0.08, F.big ? 0.24 : 0.14, F.big ? 0.32 : 0.1);
  if (F.big && len > 9) {
    // flat columns through the floors between the shops and the cornice, in pairs of windows; red ones have bays that stand out instead
    const top = b.top - (b.levels > 3 ? b.fh + 0.1 : 0.34), h = top - y0 - 0.1;
    if (h > 3 && F.w !== STUCCO) for (let k = 0; k <= n; k += 2) { const u = Math.min(len - 0.32, Math.max(0.32, k * w)); P.box(at(u, 0.02, y0 + 0.05), S.R, S.F, F.w === RED ? 0.2 : 0.3, 0.13, h, PLAIN, trim); if (fine && F.w === PORTLAND) P.box(at(u, 0.03, top - 0.42), S.R, S.F, 0.4, 0.2, 0.36, PLAIN, trim); }
    if (h > 3 && F.w === RED) for (let k = 2; k + 1 < n; k += 5) bow(P, b, S, k * w + w * 0.02, (k + 1) * w - w * 0.02, y0 + 0.05, top, trim);
  }
  if (F.shops) return;
  // the balcony of the first floor, all along, for standing on and not for sitting
  if (F.w !== RED && F.w !== PORTLAND && len > 3.5) {
    const D = 0.62, y = y0 + 0.02;
    P.quad(at(0, D, y - 0.1), at(len, D, y - 0.1), at(len, D, y + 0.04), at(0, D, y + 0.04), N3, PLAIN, trim), P.quad(at(0, 0, y - 0.1), at(len, 0, y - 0.1), at(len, D, y - 0.1), at(0, D, y - 0.1), DN, PLAIN, trim), P.quad(at(0, D, y + 0.04), at(len, D, y + 0.04), at(len, 0, y + 0.04), at(0, 0, y + 0.04), TOP, PLAIN, trim);
    P.quad(at(0, D - 0.04, y + 0.04), at(len, D - 0.04, y + 0.04), at(len, D - 0.04, y + 0.88), at(0, D - 0.04, y + 0.88), N3, ORNATE, IRON, len / 1.3, 1);
  }
  const door = w / 2, deep = Math.min(1.5, room - 1.5), gates = F.gates?.[i] || [], green = garden(P, b, S, F.yard?.[i], door, 0.85, gates);
  if (gates.some(([a, c]) => door > a - 1.2 && door < c + 1.2)) return;
  if (deep > 0.7) {
    // the porch: a slab on two columns, and the steps up to the door
    if (F.w === STUCCO) {
      const c = at(door, deep / 2, y0 - 0.75);
      P.box(c, S.R, S.F, 1.12, deep / 2, 0.42, PLAIN, trim), P.box(at(door, deep / 2, y0 - 0.33), S.R, S.F, 1.22, deep / 2 + 0.08, 0.1, PLAIN, trim);
      for (const s of [-1, 1]) { const u = door + s * 0.92, g = ground(u, deep - 0.2); P.box(at(u, deep - 0.2, g), S.R, S.F, 0.17, 0.17, y0 - 0.75 - g, PLAIN, trim), fine && (P.box(at(u, deep - 0.2, g), S.R, S.F, 0.23, 0.23, 0.22, PLAIN, trim), P.box(at(u, deep - 0.2, y0 - 0.93), S.R, S.F, 0.23, 0.23, 0.18, PLAIN, trim)); }
    }
    P.box(at(door, deep / 2, ground(door, 0.2)), S.R, S.F, 0.8, deep / 2, 0.14, PLAIN, 0xcfc9bc);
    if (green) return;
    // the railings of the area
    const O = Math.min(1.3, deep), from = w + 0.05;
    for (const [u0, u1] of beside(from, len - 0.05, gates)) {
      if (u1 - u0 < 0.8) continue;
      const a = ground(u0, O), z = ground(u1, O);
      P.quad(at(u0, O, a), at(u1, O, z), at(u1, O, z + 1.12), at(u0, O, a + 1.12), N3, BARS, IRON, (u1 - u0) / 1.5, 1);
      P.quad(at(u0, 0, a), at(u0, O, a), at(u0, O, a + 1.12), at(u0, 0, a + 1.12), LL, BARS, IRON, 0.9, 1);
      if (fine) for (const u of [u0, u1]) P.thin(at(u, O, u === u0 ? a : z), at(u, O, (u === u0 ? a : z) + 1.3), 0.035, N3, R3, IRON);
    }
  }
}

const PANES = [0x46525a, 0x46525a, 0x5d686d, 0x8f8f88, 0xa9a69b]; // the sky in the glass, and net curtains behind some of it, as in the flat windows (terrace-look.js)
/** A bay window through several floors, as the mansion blocks of red brick have them: white frames, and bands of brick between the floors. */
function bow(P, b, { at, N3, R3, LL, UP: TOP, DN }, u0, u1, y0, y1, trim) {
  const D = 0.75, s = 0.5, floors = Math.max(1, Math.round((y1 - y0) / b.fh)), h = (y1 - y0) / floors, sides = [[u0, 0, u0 + s, D, LL], [u0 + s, D, u1 - s, D, N3], [u1 - s, D, u1, 0, R3]];
  if (u1 - u0 < 1.6) return;
  const clay = [16, 8, 0].reduce((s, k) => s | (Math.round(((b.tint >> k) & 255) * 0.62) << k), 0); // the bricks of the wall have dark ones and joints among them (terrace-look.js), a plain colour has not
  for (let k = 0; k < floors; k++) for (const [a, p, c, q, n] of sides) {
    const y = y0 + k * h, mix = (t, f) => at(a + (c - a) * t + 0, p + (q - p) * t, f), N = n === N3 ? N3 : [N3[0] + n[0], 0, N3[2] + n[2]].map((v) => v * 0.7071);
    P.quad(mix(0, y), mix(1, y), mix(1, y + h * 0.3), mix(0, y + h * 0.3), N, PLAIN, clay), P.quad(mix(0, y + h * 0.3), mix(1, y + h * 0.3), mix(1, y + h * 0.92), mix(0, y + h * 0.92), N, PLAIN, 0xf1eee6), P.quad(mix(0, y + h * 0.92), mix(1, y + h * 0.92), mix(1, y + h), mix(0, y + h), N, PLAIN, trim);
    const l = Math.hypot(c - a, q - p), m = l > 1 ? 2 : 1, out = [N[0] * 0.012, N[2] * 0.012];
    for (let g = 0; g < m; g++) for (const [v0, v1] of [[0.34, 0.6], [0.625, 0.885]]) { const t0 = (g + 0.09 / (l / m)) / m, t1 = (g + 1 - 0.09 / (l / m)) / m, pane = [mix(t0, y + h * v0), mix(t1, y + h * v0), mix(t1, y + h * v1), mix(t0, y + h * v1)].map(([x, y_, z]) => [x + out[0], y_, z + out[1]]); P.quad(...pane, N, PLAIN, PANES[Math.floor(rnd(b.seed, k, 882) * PANES.length)]); }
  }
  P.quad(at(u0, 0, y1), at(u0 + s, D, y1), at(u1 - s, D, y1), at(u1, 0, y1), TOP, PLAIN, trim), P.quad(at(u1, 0, y0), at(u1 - s, D, y0), at(u0 + s, D, y0), at(u0, 0, y0), DN, PLAIN, trim);
}

/** The chimneys, on the walls between the houses, and the windows of the attic. */
export function above(P, b, fine) {
  const F = b.folk, R = b.rings[0], n = R.length;
  if (!F || !(F.old || F.w === SEMI) || b.levels < 2) return;
  const col = F.w === STUCCO ? 0xa88a63 : b.tint, foot = b.top + (F.attic ? UP - 0.3 : F.ridge ? F.ridge.rise - 0.7 : 0);
  let many = 0;
  const q = F.ridge, ends = q && [q.i - 1, q.i + 1].map((k) => (k + n) % n); // with a ridge the stacks stand astride it, at its two ends
  R.forEach((A, i) => {
    const B = R[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (A[2] || l < (q ? 4.5 : 5) || many > 1 || (q && !ends.includes(i))) return;
    many++;
    const r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], f = [-r[1], r[0]];
    for (const t of q ? [i === ends[1] ? 1 - q.deep / 2 / l : q.deep / 2 / l] : l > 9 ? [0.3, 0.72] : [0.5]) {
      const x = B[0] + r[0] * l * t - f[0] * 0.3, z = B[1] + r[1] * l * t - f[1] * 0.3, h = 1.5 + 0.4 * rnd(b.seed, i, 871) + (F.attic ? 0 : 0.7);
      P.box([x, foot, z], r, f, 0.95, 0.28, h, PLAIN, col);
      if (fine) P.box([x, foot + h, z], r, f, 1.02, 0.35, 0.1, PLAIN, 0xb8aa90);
      if (fine) for (const u of [-0.66, -0.22, 0.22, 0.66]) P.box([x + r[0] * u, foot + h + 0.1, z + r[1] * u], r, f, 0.1, 0.1, 0.42 + 0.14 * rnd(b.seed, u * 100 + i * 7, 872), PLAIN, POT);
    }
  });
  if (!F.attic) return;
  R.forEach((A, i) => {
    const B = R[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]), some = Math.max(1, Math.round(l / BAY) - (l > 6 ? 1 : 0));
    if (A[2] !== 1 || l < 3) return;
    const r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], f = [-r[1], r[0]];
    for (let k = 0; k < some; k++) {
      const u = (l * (k + 0.5)) / some, at = (o, y) => [B[0] + r[0] * u + f[0] * o, b.top + y, B[1] + r[1] * u + f[1] * o];
      P.box(at(-0.75, 0.45), r, f, 0.56, 0.45, 1.45, PLAIN, 0x62676f, PLAIN, 0xf1eee6);
      const g = at(-0.285, 0.62), s = (v, y) => [g[0] + r[0] * v, g[1] + y, g[2] + r[1] * v];
      for (const [v0, v1] of [[-0.42, -0.03], [0.03, 0.42]]) P.quad(s(v0, 0), s(v1, 0), s(v1, 1.08), s(v0, 1.08), [f[0], 0, f[1]], PLAIN, 0x3d484f);
    }
  });
}

/** What was built since, and the small houses: balconies, fins, bays, garden walls. belt: a band along the wall. n, w: how many bays, and how wide. room: metres of pavement or garden before it. y0: where the ground floor ends. */
function later(P, b, S, { belt, n, w, room, y0 }) {
  const F = b.folk, { len, at, N3, R3, LL, UP: TOP, DN, fine, ground } = S, panel = (u0, u1, o, y, h, col, n3 = N3) => P.quad(at(u0, o, y), at(u1, o, y), at(u1, o, y + h), at(u0, o, y + h), n3, PLAIN, col);
  /** A balcony: its slab, and something to lean on. */
  const balcony = (u0, u1, D, y, rail, col) => {
    P.quad(at(u0, 0, y), at(u1, 0, y), at(u1, D, y), at(u0, D, y), DN, PLAIN, CONCRETE), P.quad(at(u0, D, y + 0.18), at(u1, D, y + 0.18), at(u1, 0, y + 0.18), at(u0, 0, y + 0.18), TOP, PLAIN, CONCRETE), panel(u0, u1, D, y, 0.18, CONCRETE);
    P.quad(at(u0, D - 0.03, y + 0.18), at(u1, D - 0.03, y + 0.18), at(u1, D - 0.03, y + 1.2), at(u0, D - 0.03, y + 1.2), N3, rail, col, (u1 - u0) / 1.5, 1);
    for (const [u, s] of [[u0, LL], [u1, R3]]) P.quad(at(u, s === LL ? 0 : D, y + 0.18), at(u, s === LL ? D : 0, y + 0.18), at(u, s === LL ? D : 0, y + 1.2), at(u, s === LL ? 0 : D, y + 1.2), s, rail, col, D / 1.5, 1);
  };
  if (F.w === COUNCIL || F.w === MODERN) garden(P, b, S, F.yard?.[S.i], w / 2, 1, F.gates?.[S.i] || []);
  const upper = b.levels - 1, floor = (k) => y0 + (k - 1) * b.fh; // of storey k, from 1
  if (F.w === COUNCIL) {
    belt(b.top + F.edge - 0.14, 0.16, 0.06);
    for (let k = 1; k <= upper; k++) panel(0, len, 0.025, floor(k) - 0.12, 0.24, CONCRETE);
    const type = rnd(b.seed, 873), D = 1.25;
    if (F.homes && upper > 1 && len > 7) {
      // galleries along the whole front, from which each flat has its own door, or balconies in pairs
      if (type < 0.35) for (let k = 1; k <= upper; k++) balcony(0.15, len - 0.15, D, floor(k) - 0.1, PLAIN, type < 0.12 ? 0xd9d5c8 : b.tint);
      else for (let u = 1; u + 1 < n; u += 4) for (let k = 1; k <= upper; k++) balcony(u * w + 0.1, (u + 2) * w - 0.1, D, floor(k) - 0.1, type < 0.7 ? BARS : PLAIN, type < 0.7 ? 0x2b2e31 : [0x4f6f86, 0xd9d5c8, 0x8a3b34][Math.floor(type * 97) % 3]);
    }
  } else if (F.w === MODERN) {
    belt(b.top + F.edge - 0.1, 0.12, 0.05);
    if (F.homes && upper > 1 && len > 6) for (let u = rnd(b.seed, 874) < 0.5 ? 0 : 1; u + 1 <= n; u += 3) for (let k = 1; k <= upper; k++) balcony(u * w + 0.12, (u + 1) * w + Math.min(0.9, len - (u + 1) * w - 0.05), 1.35, floor(k) - 0.1, rnd(b.seed, 875) < 0.5 ? BARS : PLAIN, rnd(b.seed, 875) < 0.5 ? 0x2b2e31 : 0x9db3b8);
  } else if (F.w === OFFICE) {
    const light = rnd(b.seed, 876) < 0.5 ? 0xcfcbc0 : 0x2c3135;
    belt(b.top + F.edge - 0.3, 0.3, 0.14), belt(y0 - 0.2, 0.34, 0.16);
    if (len > 4 && upper > 1) for (let u = 0; u <= n; u++) P.box(at(Math.min(len - 0.1, Math.max(0.1, u * w)), 0.02, y0 + 0.14), S.R, S.F, 0.09, 0.22, b.top - y0 - 0.1, PLAIN, light);
    if (len > 9 && !F.shops) P.box(at(w / 2 + 0.4, 0.9, y0 - 0.9), S.R, S.F, 1.9, 0.9, 0.16, PLAIN, 0x2c3135);
  } else if (F.w === SHED) belt(b.top + F.edge - 0.06, 0.1, 0.05);
  else {
    // a house with a bay: to the eaves in the thirties, for the front room alone in the suburbs of 1880
    const semi = F.w === SEMI, two = semi || (b.levels > 2 && rnd(b.seed, 877) < 0.5), street = room > 1.1 && !F.shops && len < 11, trim = semi ? 0xe9e4d6 : 0xe6dfcd;
    if (F.pitched) P.box(at(len / 2, 0.16, b.top - 0.14), S.R, S.F, len / 2, 0.16, 0.14, PLAIN, 0xe8e4d8); // the gutter
    if (!semi) belt(y0 - 0.1, 0.14, 0.06);
    const green = garden(P, b, S, F.yard?.[S.i], w / 2, 0.6, F.gates?.[S.i] || []);
    if (!street || len < 3.8 || F.gates?.[S.i]?.length) return;
    const from = Math.min(len - 2, Math.max(1.5, w + 0.1)), to = Math.min(len - 0.35, from + 2.7), g = ground((from + to) / 2, 0.4) + 0.05;
    if (to - from > 1.6) {
      bow(P, { ...b, fh: y0 - g }, S, from, to, g, y0 - 0.05, trim), two && b.levels > 1 && bow(P, b, S, from, to, y0 - 0.05, Math.min(b.top - 0.25, y0 + b.fh * (semi ? 9 : 1) - 0.1), trim);
      // the lean-to over it
      if (!two) P.quad(at(from - 0.1, 0.85, y0 - 0.06), at(to + 0.1, 0.85, y0 - 0.06), at(to - 0.1, 0.02, y0 + 0.5), at(from + 0.1, 0.02, y0 + 0.5), TOP, PLAIN, F.roof);
    }
    const door = w / 2; // a hood over the door, and the step
    P.box(at(door, 0.35, y0 - 0.38), S.R, S.F, 0.75, 0.35, 0.12, PLAIN, trim), P.box(at(door, 0.4, ground(door, 0.3)), S.R, S.F, 0.6, 0.4, 0.13, PLAIN, 0xb9b2a3);
    const O = Math.min(3.2, room - 1.45, F.verge?.[S.i] ?? 9);
    if (green || O < 1.05) return;
    // the front garden, as deep as the pavement allows: a low wall, a gap for the path, a hedge behind some of them
    const hedge = rnd(b.seed, 878) < 0.45;
    for (const [u0, u1] of [[0.05, door - 0.55], [door + 0.55, len - 0.05]]) if (u1 - u0 > 0.35) {
      const m = (u0 + u1) / 2, y = Math.min(ground(u0, O), ground(u1, O));
      P.box(at(m, O, y), S.R, S.F, (u1 - u0) / 2, 0.11, 0.72, PLAIN, 0x84604a), P.box(at(m, O, y + 0.72), S.R, S.F, (u1 - u0) / 2, 0.15, 0.06, PLAIN, 0xbab3a4);
      if (hedge && u1 - u0 > 1.2) P.box(at(m, O - 0.42, y), S.R, S.F, (u1 - u0) / 2 - 0.05, 0.28, 1.25, PLAIN, 0x33452a);
    }
    if (fine) for (const u of [0.05, len - 0.05]) P.box(at(u, O / 2, ground(u, O / 2)), S.R, S.F, 0.08, O / 2, 0.7, PLAIN, 0x84604a);
  }
}
