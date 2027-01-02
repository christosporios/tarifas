// The form of the land round the city, in Athens 60 by 60 kilometres: fine where a mountain stands over the houses, and coarse where nobody sees it. tools/hills.mjs writes it, hills.js draws it.
// It starts as four triangles that meet in the middle of the city, one for each side of the sky. Each can be cut in two at the middle of its longest side, and so can its halves. The file says of
// one after the other whether it is cut (a bit), and of each new corner how much higher it lies than the middle of the line that it cuts (a byte, or three).

import { CITY } from '#here';
import { ATTICA, BRIM, CELL, CENTRE, DYTIKA, SOUTH, WEST as CORNER } from '../../tools/geo.mjs';
export { BRIM };

export const { half: HALF, net: NET } = CITY.land; // metres from the middle of the city to each side, and how many steps the finest net has from side to side
const STEP = (2 * HALF) / NET, FAR = -128; // what the byte says when it is not enough
export const place = (i) => i * STEP - HALF;
const SIDES = [[0, 0], [NET, 0], [NET, NET], [0, NET]], MIDDLE = [NET / 2, NET / 2];

/** Goes through all triangles, in the order of the file. cut(a, b, m): whether the one with the long side from a to b is cut there; whole(a, b, c, side): one that is not. */
export function walk(cut, whole) {
  const go = (a, b, c, side) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) < 2 || !cut(a, b, m)) return whole(a, b, c, side);
    go(c, a, m, side);
    go(b, c, m, side);
  };
  SIDES.forEach((a, k) => go(SIDES[(k + 1) % 4], a, MIDDLE, k));
}
const key = ([i, j]) => j * (NET + 1) + i;

/** height: of a point of the net, in metres. cut: as in walk. */
export function fold(height, cut) {
  const bits = [], rest = [], had = new Map();
  const point = (p, guess) => {
    if (had.has(key(p))) return;
    const h = Math.round(height(...p) * 2), d = h - guess;
    had.set(key(p), h);
    Math.abs(d) < 128 ? rest.push(d) : rest.push(FAR, h & 255, h >> 8);
  };
  for (const p of [...SIDES, MIDDLE]) point(p, 0);
  walk((a, b, m) => {
    const yes = cut(a, b, m);
    bits.push(yes);
    if (yes) point(m, (had.get(key(a)) + had.get(key(b))) >> 1);
    return yes;
  }, () => {});
  const out = new Uint8Array(4 + Math.ceil(bits.length / 8) + rest.length);
  new DataView(out.buffer).setUint32(0, bits.length, true);
  bits.forEach((b, i) => b && (out[4 + (i >> 3)] |= 1 << (i & 7)));
  out.set(rest.map((v) => v & 255), 4 + Math.ceil(bits.length / 8));
  return out;
}

/** The corners, x, height and z after each other, and for each side of the sky (north, east, south, west) which of them make its triangles, seen from above. */
export function unfold(file) {
  const view = new DataView(file), n = view.getUint32(0, true), at = [], ids = new Map(), sides = [[], [], [], []];
  let bit = 0, o = 4 + Math.ceil(n / 8);
  const point = (p, guess) => {
    const k = key(p), had = ids.get(k);
    if (had !== undefined) return had;
    let h = view.getInt8(o++);
    h === FAR ? ((h = view.getInt16(o, true)), (o += 2)) : (h += guess);
    ids.set(k, at.length / 3);
    return at.push(place(p[0]), h / 2, place(p[1])) / 3 - 1;
  };
  const twice = (p) => at[ids.get(key(p)) * 3 + 1] * 2;
  for (const p of [...SIDES, MIDDLE]) point(p, 0);
  walk((a, b, m) => {
    const yes = (view.getUint8(4 + (bit >> 3)) >> (bit & 7)) & 1;
    bit++;
    if (yes) point(m, (twice(a) + twice(b)) >> 1);
    return yes;
  }, (a, b, c, side) => sides[side].push(ids.get(key(a)), ids.get(key(b)), ids.get(key(c))));
  return { points: Float32Array.from(at), sides: sides.map((s) => Uint16Array.from(s)) };
}

/** The same triangles, by squares of 12 km and not by the sides of the sky: all of those begin in the city, so none of them is ever out of the picture, and a phone would draw the mountains behind it as well. */
export function squares(points, sides, across = Math.round(HALF / 6000)) {
  const all = Array.from({ length: across * across }, () => []), which = (v) => Math.min(across - 1, Math.floor(((v / 3 + HALF) / (2 * HALF)) * across));
  for (const s of sides) for (let k = 0; k < s.length; k += 3) {
    const [a, b, c] = [s[k] * 3, s[k + 1] * 3, s[k + 2] * 3];
    all[which(points[a + 2] + points[b + 2] + points[c + 2]) * across + which(points[a] + points[b] + points[c])].push(s[k], s[k + 1], s[k + 2]);
  }
  return all.filter((t) => t.length).map((t) => Uint16Array.from(t));
}

const EDGE = 3 * STEP, ROUND = [[0, 0], ...[0.5, 1].flatMap((r) => Array.from({ length: 8 }, (_, k) => [r * EDGE * Math.cos((k * Math.PI) / 4), r * EDGE * Math.sin((k * Math.PI) / 4)]))];
/** How high a corner lies in the game: where the city has ground of its own this lies deep under it, and only near the city's edge right under it: with a ditch between them one would see the sea there.
    has(x, z): whether the city has any there. H: how high that is. brimmed(x, z): whether the brim lies there. */
export function settle(x, h, z, has, H, brimmed = () => false) {
  const inn = has(x, z), low = () => Math.min(...ROUND.map(([dx, dz]) => H(x + dx, z + dz))) - 2;
  if (!inn) return h <= 0.5 ? -2 : brimmed(x, z) ? Math.min(h, low()) : h; // the sea
  return ROUND.every(([dx, dz]) => has(x + dx, z + dz)) ? -60 : low();
}

/** Some streets go on for a few hundred metres where the map has ended, as high as they were there. So round the city lies a brim of just that height, and the land begins behind it.
    ENDS: the corners of the city's edge, one after the other with the city on the right: of the first sheet, and of both. One sheet alone has it all round, from the middle of its west side on; the centre of Athens has nothing in the south, for one would see it from the suburbs. BRIM: how wide it is. */
const side = ({ x0, z0, nx, nz }) => [x0, z0, x0 + (nx - 1) * CELL, z0 + (nz - 1) * CELL], [W, N, E, S] = side(CENTRE), [WEST, NORTH, , SOUTHERN] = SOUTH ? side(SOUTH) : [];
const START = CORNER ? [[CORNER.x0, NORTH - 1], [CORNER.x0, CORNER.z0], [W, CORNER.z0]] : [[W, NORTH - 1]]; // round what was added to the centre of Athens in the west
export const ENDS = SOUTH
  ? [[...START, [W, N], [E, N], [E, S]], [...START, [W, N], [E, N], [E, SOUTHERN], [WEST, SOUTHERN], [WEST, NORTH + 1]]]
  : [[[W, (N + S) / 2], [W, N], [E, N], [E, S], [W, S], [W, (N + S) / 2]]];
/** The same with the western suburbs: beside the centre alone, and beside both. */
const [OUTER] = DYTIKA ? side(DYTIKA) : [];
export const WIDE = DYTIKA && [[[OUTER, NORTH - 1], [OUTER, N], [E, N], [E, S]], [[OUTER, NORTH - 1], [OUTER, N], [E, N], [E, SOUTHERN], [WEST, SOUTHERN], [WEST, NORTH + 1]]];
/** The same for any of the sheets together, with parts of what lies round all of them: every line that runs round them or round a gap between them, each from the middle of a side on, with the city on the right. */
export function outlines(sheets) {
  const boxes = sheets.map(side), cuts = (a, b) => [...new Set(boxes.flatMap((q) => [q[a], q[b]]))].sort((p, q) => p - q), xs = cuts(0, 2), zs = cuts(1, 3);
  const city = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < zs.length - 1 && boxes.some(([w, n, e, s]) => xs[i] >= w && xs[i + 1] <= e && zs[j] >= n && zs[j + 1] <= s), next = new Map(), out = [];
  const edge = (a, b) => { const k = a.join(); next.has(k) ? next.get(k).push(b) : next.set(k, [b]); };
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) if (city(i, j)) {
    const [w, e, n, s] = [xs[i], xs[i + 1], zs[j], zs[j + 1]];
    if (!city(i, j - 1)) edge([w, n], [e, n]);
    if (!city(i + 1, j)) edge([e, n], [e, s]);
    if (!city(i, j + 1)) edge([e, s], [w, s]);
    if (!city(i - 1, j)) edge([w, s], [w, n]);
  }
  for (const k of [...next.keys()]) while (next.get(k)?.length) {
    const from = k.split(',').map(Number), ring = [from];
    for (let at = from; ; ) {
      const ways = next.get(at.join()), was = ring.at(-2), to = ways.length > 1 && was ? ways.splice(ways.findIndex((q) => (at[0] - was[0]) * (q[1] - at[1]) - (at[1] - was[1]) * (q[0] - at[0]) > 0), 1)[0] : ways.pop(); // where two corners touch it stays with its own
      if (to[0] === from[0] && to[1] === from[1]) break;
      ring.push((at = to));
    }
    const corners = ring.filter((p, n) => { const a = ring.at(n - 1), b = ring[(n + 1) % ring.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); });
    const long = corners.map((p, n) => [Math.hypot(p[0] - corners.at(n - 1)[0], p[1] - corners.at(n - 1)[1]), n]).sort((a, b) => b[0] - a[0])[0][1], a = corners.at(long - 1), b = corners[long], middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    out.push(Object.assign([middle, ...corners.slice(long), ...corners.slice(0, long), middle], { round: true }));
  }
  return out;
}
// What was added in the west begins right at the southern suburbs, whose own streets end there a few steps to the north: up to a slant from that corner on the land is theirs (`central` in tools/geo.mjs), so there the brim starts with no width at all.
const BANK = 60, WET = 0.6; // metres: how far and how deep it goes down outside, and what is the sea
/** Whether the brim lies at a place: beside one of these edges, or round a corner of them. */
export const brimmed = (ends) => (x, z) => ends.some(([ax, az], k) => {
  if (!ends[k + 1]) return false;
  const [bx, bz] = ends[k + 1], along = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), t = Math.max(0, Math.min(1, along));
  if ((!k && along < 0) || (k === ends.length - 2 && along > 1)) return false;
  return Math.max(Math.abs(x - ax - (bx - ax) * t), Math.abs(z - az - (bz - az) * t)) <= (CORNER && !k && !ends.round ? Math.min(BRIM, Math.hypot(bx - ax, bz - az) * along) : BRIM);
});
const OVER = 12; // metres: a cab may stick its nose out
const within = (x, z, by) => [CENTRE, SOUTH, CORNER, DYTIKA, ...ATTICA].filter(Boolean).map(side).some(([w, n, e, s]) => x >= w - by && x <= e + by && z >= n - by && z <= s + by), ROUND_ALL = ATTICA.length ? outlines([CENTRE, SOUTH, CORNER, DYTIKA, ...ATTICA.filter((s) => !s.bare)]).map(brimmed) : [brimmed((WIDE || ENDS).at(-1))], flat = (x, z) => ROUND_ALL.some((on) => on(x, z));
/** Is there no ground any more for a cab: neither the city's own nor the brim? North of Nikaia and Korydallos that is right behind the last houses, elsewhere half a kilometre further. */
export const ended = (x, z) => !within(x, z, OVER) && !flat(x, z);
/** Its corners, x, height and z after each other, and its triangles, seen from above. */
export function brim(ends, H, step = 25) {
  const line = []; // where on the edge, which way is out, how high, and how wide it is if not as wide as everywhere
  let inner = false;
  for (let k = 1; k < ends.length; k++) {
    const [a, b] = [ends[k - 1], ends[k]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step), out = [Math.sign(b[1] - a[1]), -Math.sign(b[0] - a[0])], own = [], next = ends[k + 1], into = next && (b[0] - a[0]) * (next[1] - b[1]) - (b[1] - a[1]) * (next[0] - b[0]) < 0; // does the city's edge turn outwards after it?
    for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; own.push([x, z, ...out, H(x + out[0], z + out[1])]); }
    if (k > 1 && !inner) line.push([...a, line.at(-1)[2] + out[0], line.at(-1)[3] + out[1], own[0][4]]);
    const wide = BRIM / step, from = line.length;
    if (CORNER && k === 1 && !ends.round) line.push(...few(own.slice(0, wide + 1)).map((p) => [...p, Math.hypot(p[0] - a[0], p[1] - a[1])]), ...few(own.slice(wide)).slice(1));
    else if (into) { const l = few(own.slice(0, -wide)), [x, z, u, v, h] = l.at(-1); line.push(...l, [x - v * BANK, z + u * BANK, u, v, h - BANK]); } // there the next one's brim takes over, and this one goes down under it
    else line.push(...few(own));
    if (inner) line[from].first = true;
    inner = into;
  }
  const at = [], index = [], wet = (p) => p[4] <= WET;
  line.forEach((p, k) => {
    const [x, z, u, v, h, wide = BRIM] = p, l = line[k - 1];
    at.push(x - u, h - 0.05, z - v, x + u * wide, h - 0.05, z + v * wide, x + u * (wide + BANK), h - BANK, z + v * (wide + BANK));
    if (!l || p.first || (wet(l) && wet(p))) return;
    const [a, b] = [k * 3 - 3, k * 3];
    for (const q of [0, 1]) index.push(a + q, b + q, a + q + 1, a + q + 1, b + q, b + q + 1);
  });
  return { points: Float32Array.from(at), index: Uint16Array.from(index) };
}
/** Where the sea is nearer than the brim is wide it ends at the water: points as brim() made them, wet(x, z): whether that is sea. */
export function ashore(points, wet) {
  for (let k = 0; k < points.length; k += 9) {
    const [x, y, z] = points.subarray(k), dx = points[k + 3] - x, dz = points[k + 5] - z, far = Math.hypot(dx, dz), step = Math.min(1, 10 / far);
    let t = 0;
    while (t < 1 && !wet(x + dx * (t + step), z + dz * (t + step))) t = Math.min(1, t + step);
    if (t === 1) continue;
    const bank = Math.hypot(points[k + 6] - points[k + 3], points[k + 8] - points[k + 5]) / far;
    points.set([x + dx * t, y, z + dz * t, x + dx * (t + bank), y - bank * far - 3, z + dz * (t + bank)], k + 3);
  }
}
/** Only as many of them as it takes to be right to a hand's breadth. */
function few(l) {
  let far = 0, at = 0;
  for (let k = 1; k < l.length - 1; k++) { const d = Math.abs(l[k][4] - l[0][4] - ((l.at(-1)[4] - l[0][4]) * k) / (l.length - 1)); if (d > far) (far = d), (at = k); }
  return far < 0.12 ? [l[0], l.at(-1)] : [...few(l.slice(0, at + 1)).slice(0, -1), ...few(l.slice(at))];
}
