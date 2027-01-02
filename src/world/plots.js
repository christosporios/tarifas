// Front yards: a low wall with a railing on it, a hedge, trees that hang over it, and a gate before the door. The map knows none of them, and all that ground was bare slabs up to the houses.
// Most of Athens has none. They belong to the suburbs where every house stands by itself; where houses stand wall to wall only those have one that are well back from the pavement, and where they are high, as
// in the centre, nobody has. In 81 photos of random streets a quarter of what one sees along the pavement is a yard: two thirds in quiet streets of such suburbs, a sixth between rows of houses, next to nothing in the centre.
// Everything follows from the shapes of the piece itself, as it comes in: where its pavement ends, bare ground begins and such a home stands further back, there is a wall. A shop has none before it, nor
// does a kiosk, a bus stop or the way down to the metro, and nobody who walks or waits on the pavement loses any of it: the wall stands behind its edge.
// It goes into the ground, the props and the trees of the piece: no material, no picture and no draw call of its own.
import { GROUND } from '#ground';
import { CHUNK, rnd } from '../../tools/grid.mjs';
import { EKALI, EXARCHIA, GARDEN, KIFISIA, PERAMA, PLAKA, PORT } from './quarters.js';
import { HEDGE, lay, layer, PIC } from './grounds.js';

const Q = 1 / 50, hyp = Math.hypot, PLAIN = 0, BARS = 1, PLANT = 7;
const [MULBERRY, PINE, CYPRESS, BUSH, THICKET] = [1, 2, 3, 6, 7], orange = () => (GROUND.abroad ? 1 : 0); // sorts of trees: props.js
const LEAST = 1.1, DEEP = 14; // metres: a yard is at least so deep, and what stands further back than this has something else before it
const STEP = 1.2, SHORT = 4; // metres between two looks at what is behind; shorter than this no wall is built
const LOT = 45; // an empty plot is fenced in when it is no longer than this
const GROUNDS = 40; // in the garden suburbs (GARDEN in quarters.js) a villa stands as far back as this, and every plot has its wall, however long
const NEAR = 70, OPEN = 0.4, FAR = 3, HIGH = 5, LARGE = 500; // the houses so near say what sort of area it is: with this share of them standing by themselves it is one of yards; elsewhere a yard is at least so deep, and with more floors or square metres than this on average (the centre, works and warehouses) there is none
const BACK = 0.12; // how far behind the edge of the pavement the wall stands
const GATE = 1.25, DRIVE = 2.9, SPAN = 9, LONG = 36; // how wide the gate before a door is, and the one for a car; how long a stretch of wall is at most, or it would not lie on the ground, and on level ground
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];

/** The triangles of one sort of ground, to be asked whether a place (in the units of the piece) is on it. */
function ground(P, I) {
  const W = 250, by = new Map(); // squares of five metres
  if (P) for (let k = 0; k < I.length; k += 3) {
    const t = [0, 1, 2].flatMap((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), x1 = Math.max(t[0], t[2], t[4]) / W, z1 = Math.max(t[1], t[3], t[5]) / W;
    for (let i = Math.floor(Math.min(t[0], t[2], t[4]) / W); i <= x1; i++) for (let j = Math.floor(Math.min(t[1], t[3], t[5]) / W); j <= z1; j++) { const n = i * 1000 + j, l = by.get(n); l ? l.push(t) : by.set(n, [t]); }
  }
  return (x, z) => !!by.get(Math.floor(x / W) * 1000 + Math.floor(z / W))?.some((t) => {
    const u = (t[2] - t[0]) * (z - t[1]) - (t[3] - t[1]) * (x - t[0]), v = (t[4] - t[2]) * (z - t[3]) - (t[5] - t[3]) * (x - t[2]), w = (t[0] - t[4]) * (z - t[5]) - (t[1] - t[5]) * (x - t[4]);
    return (u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0);
  });
}

/** Where the pavements of a piece end and bare ground begins: lines of [x, z] in metres. That ground lies towards (dz, -dx) of who walks along them. */
export function edges({ walkP: P, walkI: I, groundP: GP, groundI: GI }) {
  if (!P || !GP) return [];
  const bare = ground(GP, GI), key = (i) => P[i * 2] * 65536 + P[i * 2 + 1], sides = new Map(), next = new Map();
  for (let k = 0; k < I.length; k += 3) {
    const [a, b, d] = [I[k], I[k + 1], I[k + 2]], left = (P[b * 2] - P[a * 2]) * (P[d * 2 + 1] - P[a * 2 + 1]) - (P[b * 2 + 1] - P[a * 2 + 1]) * (P[d * 2] - P[a * 2]) > 0;
    // a side that two triangles have is no edge
    for (const [s, e] of left ? [[a, b], [b, d], [d, a]] : [[b, a], [d, b], [a, d]]) if (!sides.delete(`${key(e)} ${key(s)}`)) sides.set(`${key(s)} ${key(e)}`, [s, e]);
  }
  for (const [a, b] of sides.values()) {
    const ax = P[a * 2], az = P[a * 2 + 1], bx = P[b * 2], bz = P[b * 2 + 1], l = hyp(bx - ax, bz - az);
    if (l >= 1 && bare((ax + bx) / 2 + ((bz - az) / l) * 6, (az + bz) / 2 - ((bx - ax) / l) * 6)) next.set(key(a), [ax, az, bx, bz, key(b)]);
  }
  const heads = new Set(next.keys()), out = [];
  for (const e of next.values()) heads.delete(e[4]);
  for (const from of [...heads, ...next.keys()]) {
    const line = [];
    for (let k = from, e; (e = next.get(k)); k = e[4]) (line.length ? line : (line.push([e[0] * Q, e[1] * Q]), line)).push([e[2] * Q, e[3] * Q]), next.delete(k);
    if (line.length) out.push(line);
  }
  return out;
}

/** Whether nobody sells anything in a house: then it may have a yard. */
const home = (b) => !b.kept && !b.own && !b.folk && (b.homely || b.style === 1 || b.style === 3 || (b.style === 0 && b.levels < 2));
/** Whether a block that would have had shops for its busy street may have flats and a yard instead, in an area of yards: three in four, where the map knows no shop in it. */
const settles = (b) => b.style === 0 && b.levels > 1 && !b.homely && !b.kept && !b.own && !b.quiet && !b.folk && ![PORT, EXARCHIA, PLAKA].includes(b.q) && rnd(b.seed, 955) < 0.75;
/** How far back a house has to stand to have a yard, by what is around it. */
export function depths(houses) {
  const far = ([x, z], [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return hyp(ax + dx * t - x, az + dz * t - z); };
  const all = houses.map((b) => { const r = b.rings[0], x = r.map((p) => p[0]), z = r.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; return { b, r, x0, x1, z0, z1, x: (x0 + x1) / 2, z: (z0 + z1) / 2, joined: false }; });
  const touch = (r, q) => r.some((p) => q.some((a, k) => far(p, a, q[(k + 1) % q.length]) < 0.7));
  all.forEach((h, k) => { for (let m = k + 1; m < all.length; m++) { const o = all[m]; if (!(h.joined && o.joined) && o.x0 < h.x1 + 0.7 && o.x1 > h.x0 - 0.7 && o.z0 < h.z1 + 0.7 && o.z1 > h.z0 - 0.7 && (touch(h.r, o.r) || touch(o.r, h.r))) h.joined = o.joined = true; } });
  return new Map(all.map((h) => {
    const by = all.filter((o) => (o.x - h.x) ** 2 + (o.z - h.z) ** 2 < NEAR * NEAR), share = (f) => by.reduce((n, o) => n + f(o), 0) / by.length;
    return [h.b, share((o) => o.b.area) > LARGE ? Infinity : share((o) => +!o.joined) >= OPEN ? LEAST : share((o) => o.b.levels) <= HIGH ? FAR : Infinity];
  }));
}

/** Whether there may be any such block among these houses. */
export function settled(houses) {
  if (!houses.some(settles)) return false;
  const least = depths(houses);
  return houses.some((b) => settles(b) && least.get(b) === LEAST);
}

/**
 * The yards of a piece. s: the ground of the piece as it came in; houses: those in it; door(b, len): how far along a front of that length the door is; level(a, z): whether the ground is straight between two places; others: [ax, az, bx, bz] of walls and
 * fences that stand there already, blocks: [x, z, r] of what needs room. town: the middle of a suburb with gardens, where they are as in any other town. All in metres from the corner of the piece.
 * out.homes: the numbers of the houses that got flats instead of shops for it.
 * Each is a stretch of wall before one house, or before the gap beside it: { a, z: its ends, a on the left as seen from the street, n: towards the house, deep: how far away that is at either end, house: its number, wall: which of its walls that is, gate: 0, 1 for people, 2 for cars, ends: whether the row begins or ends there, with nothing beside it }
 */
export function plots(s, houses, { door, level = () => false, others = [], blocks = [], town = false }) {
  const W = 12, by = new Map(), out = [], lines = [], near = new Map(), least = depths(houses);
  out.homes = new Set();
  for (const b of houses) b.rings[0].forEach((A, i, ring) => {
    const B = ring[(i + 1) % ring.length], one = { b, i, A, B, len: hyp(B[0] - A[0], B[1] - A[1]) };
    for (let u = Math.floor(Math.min(A[0], B[0]) / W); u <= Math.max(A[0], B[0]) / W; u++) for (let v = Math.floor(Math.min(A[1], B[1]) / W); v <= Math.max(A[1], B[1]) / W; v++) { const n = u * 100 + v; by.get(n)?.push(one) ?? by.set(n, [one]); }
  });
  const garden = houses.some((b) => GARDEN[b.q]) && !town, DEEPEST = garden ? GROUNDS : DEEP, q0 = houses.find((b) => b.q)?.q;
  const earth = ground(s.groundP, s.groundI), walk = ground(s.walkP, s.walkI), bare = (x, z) => earth(x, z) && !walk(x, z);
  /** What is behind the edge there: the nearest wall, how far it is and how far along it. */
  const look = (x, z, nx, nz) => {
    let best = null;
    const seen = new Set();
    for (let o = 0; o <= DEEPEST + W / 2; o += W / 2) for (const w of by.get(Math.floor((x + nx * Math.min(o, DEEPEST)) / W) * 100 + Math.floor((z + nz * Math.min(o, DEEPEST)) / W)) || []) {
      if (seen.has(w)) continue;
      seen.add(w);
      const { A, B, len } = w, ex = B[0] - A[0], ez = B[1] - A[1], d = nx * ez - nz * ex;
      if (Math.abs(d) < len * 0.05) continue;
      const g = ((A[0] - x) * ez - (A[1] - z) * ex) / d, u = ((A[0] - x) * nz - (A[1] - z) * nx) / d;
      if (g > -1.5 && g < DEEPEST && u >= 0 && u <= 1 && (!best || g < best.g)) best = { g, w, u: (1 - u) * len };
    }
    return best;
  };
  const beside = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return hyp(ax + dx * t - x, az + dz * t - z); };
  for (const line of edges(s)) {
    // a look at every metre or so
    const at = [];
    for (let k = 1, run = 0; k < line.length; k++) {
      const a = line[k - 1], b = line[k], l = hyp(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], many = Math.max(1, Math.round(l / STEP));
      for (let q = 0; q < many; q++) {
        const t = (q + 0.5) / many, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, hit = look(x, z, ...n), half = l / many / 2;
        let free = !!hit;
        let is = !hit ? 'gap' : hit.g < LEAST ? 'near' : home(hit.w.b) && hit.g >= least.get(hit.w.b) ? 'yard' : 'shop';
        for (let o = 0.2; o < (hit ? Math.min(hit.g, DEEP) - 0.3 : 3) && is !== 'near'; o += o < 1.5 ? 0.4 : 1.2) if (!bare((x + n[0] * o) / Q, (z + n[1] * o) / Q)) (is = 'shop'), (free = false); // grass, another street and its pavement, a square
        if (others.some((w) => beside(x, z, w) < 2) || blocks.some(([bx, bz, r]) => hyp(bx - x, bz - z) < r)) (is = 'shop'), (free = false);
        if (hit) near.set(hit.w.b, Math.min(near.get(hit.w.b) ?? DEEP, hit.g));
        at.push({ x, z, n, d: [-n[1], n[0]], s: run + l * t, half, is, hit, free });
      }
      run += l;
    }
    lines.push(at);
  }
  for (const [b, g] of near) if (g >= FAR && least.get(b) === LEAST && settles(b)) out.homes.add(b.seed), (b.homely = true);
  for (const at of lines) {
    for (const p of at) if (p.is === 'shop' && p.free && p.hit.g >= least.get(p.hit.w.b) && home(p.hit.w.b)) p.is = 'yard';
    // empty plots: those between two yards, and in an area of yards all beside a house
    for (let i = 0; i < at.length; i++) {
      if (at[i].is !== 'gap') continue;
      let j = i;
      while (at[j + 1]?.is === 'gap') j++;
      const sides = [at[i - 1], at[j + 1]], open = sides.some((p) => (p?.is === 'yard' || p?.is === 'near') && least.get(p.hit.w.b) === LEAST);
      if ((garden && GARDEN[q0]) || (at[j].s - at[i].s < LOT && (open || sides.every((p) => p?.is === 'yard')))) for (let k = i; k <= j; k++) at[k].is = 'lot';
      i = j;
    }
    for (let i = 0; i < at.length; i++) {
      const in_ = (p) => p?.is === 'yard' || p?.is === 'lot';
      if (!in_(at[i])) continue;
      let j = i;
      while (in_(at[j + 1])) j++;
      if (at[j].s - at[i].s + at[i].half + at[j].half >= SHORT) out.push(...row(at.slice(i, j + 1), door, level, q0, [at[i - 1], at[j + 1]].map((p) => p?.is !== 'near')));
      i = j;
    }
  }
  return out;
}

/** The piece ends there, and in the next one the wall goes on. */
const rim = ([x, z]) => x < 1 || z < 1 || x > CHUNK - 1 || z > CHUNK - 1;
/** One row of yards as stretches of wall: each before one house, straight, and with its gates cut out. */
function row(at, door, level, q0, open) {
  let had = at.find((p) => p.is === 'yard')?.hit;
  const lot = { seed: Math.round(at[0].x * 7 + at[0].z * 131), q: q0 }; // nobody's
  const all = at.map((p) => { if (p.is === 'yard') had = p.hit; return { ...p, b: had?.w.b || lot, g: p.is === 'yard' ? p.hit.g : Math.min(had?.g ?? 6, 6) }; }), out = [], first = all[0], last = all.at(-1);
  const place = (p, o) => [p.x + p.d[0] * o + p.n[0] * BACK, p.z + p.d[1] * o + p.n[1] * BACK];
  for (let i = 0; i < all.length; ) {
    // as long as it goes straight on, before the same house
    let j = i;
    const p = all[i], from = p.s - p.half;
    while (j + 1 < all.length && all[j + 1].b === p.b && all[j + 1].n[0] * p.n[0] + all[j + 1].n[1] * p.n[1] > 0.995) j++;
    const q = all[j], till = q.s + q.half, len = till - from, a = place(p, -p.half), z = place(q, q.half), mid = (t) => [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t];
    const deep = (t) => { const s = from + len * t, k = Math.min(j, Math.max(i, all.findIndex((o) => o.s + o.half >= s - 1e-6))); return all[k < 0 ? j : k].g; };
    // the gate stands where one looks straight at the door
    const cuts = [];
    for (let k = i + 1; k <= j; k++) {
      const [e, f] = [all[k - 1], all[k]];
      if (e.is !== 'yard' || f.is !== 'yard' || e.hit.w !== f.hit.w || e.hit.w.A[2] !== 1) continue;
      const want = door(p.b, e.hit.w.len), t = (want - e.hit.u) / (f.hit.u - e.hit.u);
      if (want > 0 && t >= 0 && t < 1) { cuts.push([e.s + (f.s - e.s) * t, GATE, 1]); break; }
    }
    const r = (k) => rnd(p.b.seed, 960 + k);
    if (len > 9 && Math.min(p.g, q.g) > 4 && r(0) < 0.4) { const s = !cuts.length || cuts[0][0] > from + len / 2 ? from + 0.6 + DRIVE / 2 : till - 0.6 - DRIVE / 2; if (!cuts.length || Math.abs(cuts[0][0] - s) > (GATE + DRIVE) / 2 + 0.4) cuts.push([s, DRIVE, 2]); }
    cuts.sort((a, b) => a[0] - b[0]);
    const parts = [];
    let s = from;
    for (const [m, w, gate] of cuts) {
      const u = Math.max(from, m - w / 2), v = Math.min(till, m + w / 2);
      if (u - s > 0.35) parts.push([s, u, 0]);
      parts.push([u - s > 0.35 ? u : s, v, gate]), (s = v);
    }
    if (till - s > 0.35 || !parts.length) parts.push([s, till, 0]);
    else parts.at(-1)[1] = till;
    for (const [u, v, gate] of parts) for (let k = 0, n = gate ? 1 : Math.ceil((v - u) / (level(mid((u - from) / len), mid((v - from) / len)) ? LONG : SPAN)); k < n; k++) {
      const t0 = (u + ((v - u) * k) / n - from) / len, t1 = (u + ((v - u) * (k + 1)) / n - from) / len;
      out.push({ a: mid(t0), z: mid(t1), n: p.n, deep: [deep(t0), deep(t1)], house: p.b.seed, q: p.b.q, wall: p.is === 'yard' && q.is === 'yard' ? p.hit.w.i : -1, gate, ends: [open[0] && p === first && !out.length && !rim(a), open[1] && q === last && v === till && k === n - 1 && !rim(z)] });
    }
    i = j + 1;
  }
  return out;
}

/** How the wall before a house looks, by the number of the house. */
const PLASTER = [0xe9e4d8, 0xf0ece2, 0xdcd5c6, 0xe6d9bf, 0xcfcac0, 0xf3f1ea], STONE = [0xb9ab90, 0xc4b79d, 0xa89c86], IRON = [0x2b2f31, 0x27402f, 0x2b2f31, 0x3d4a52, 0xd9d6cc, 0x4a2f28], CAP = 0xddd8cc;
const [CLIPPED, WILD, NONE] = [1, 2, 0];
/** And in the suburbs of villas: in Εκάλη one sees a wall, a hedge over it and a shut gate, in Κηφισιά stone with iron and green behind it, in Πέραμα a low wall in the colour of the house. */
const GATES = [0x23282a, 0x2c3a30, 0x5a4330, 0x3b3f42, 0xe7e3d8], LIME = [0xf3efe4, 0xe9dfc8, 0xdfe7ea, 0xe8c9a0, 0xcfdde3, 0xf0e3bf];
export function look(seed, quarter) {
  const s = (k) => rnd(seed, 970 + k), some = { iron: pick(IRON, s(1)), wall: s(2) < 0.5 ? pick(STONE, s(3)) : pick(PLASTER, s(3)), pic: s(2) < 0.5 ? PIC.ashlar : PLAIN };
  if (quarter === EKALI) return s(0) < 0.5 ? { ...some, base: 1.75 + 0.55 * s(5), rail: 0, green: CLIPPED, tall: 0.35, solid: pick(GATES, s(7)) } : s(0) < 0.85 ? { ...some, base: 0.8 + 0.5 * s(5), rail: 1 + 0.3 * s(6), green: s(4) < 0.6 ? CLIPPED : WILD, tall: 0.35, solid: pick(GATES, s(7)) } : { ...some, base: 0.4, rail: 1.2, green: CLIPPED, tall: 0.9, solid: pick(GATES, s(7)) };
  if (quarter === KIFISIA) return s(0) < 0.62 ? { ...some, base: 0.65 + 0.35 * s(5), rail: 0.85 + 0.35 * s(6), green: s(4) < 0.45 ? CLIPPED : s(4) < 0.85 ? WILD : NONE, tall: 0.25 } : s(0) < 0.85 ? { ...some, base: 1.3 + 0.5 * s(5), rail: 0, green: s(4) < 0.7 ? CLIPPED : WILD, solid: pick(GATES, s(7)) } : { ...some, base: 0.3, rail: 1, green: CLIPPED, tall: 0.6 };
  if (quarter === PERAMA) return { iron: pick(IRON, s(1)), wall: pick(LIME, s(3)), pic: PLAIN, base: 0.7 + 0.5 * s(5), rail: s(0) < 0.7 ? 0.55 + 0.3 * s(6) : 0, green: s(4) < 0.12 ? CLIPPED : s(4) < 0.3 ? WILD : NONE };
  const r = (k) => rnd(seed, 970 + k), q = r(0), iron = pick(IRON, r(1)), stone = r(2) < 0.2, wall = stone ? pick(STONE, r(3)) : pick(PLASTER, r(3)), pic = stone ? PIC.ashlar : PLAIN, more = { iron, wall, pic, green: r(4) < 0.42 ? CLIPPED : r(4) < 0.8 ? WILD : NONE };
  if (q < 0.6) return { base: 0.45 + 0.35 * r(5), rail: 0.7 + 0.35 * r(6), ...more }; // what most have: a low wall with railings on it
  if (q < 0.8) return { base: 0.95 + 0.45 * r(5), rail: 0, ...more };
  if (q < 0.9) return { base: 0.25, rail: 1.15 + 0.3 * r(6), ...more };
  return { base: 0.35, rail: 0, ...more, green: CLIPPED };
}

/** The earth behind the walls where one can see it, between the bars, instead of slabs; before a gate the slabs stay, as the way to the door. And the trees that hang over the wall. Changes the piece as it comes in: ox, oz is its corner. */
export function tend(c, ox, oz, fine) {
  if (!fine) return; // there one hardly sees over the wall
  const T = [];
  for (const { a, z, n, deep, house, gate, q: part } of c.plots) {
    if (gate) continue;
    const far = deep.map((g) => Math.max(1, g - BACK)), [A, Z] = [[a, far[0]], [z, far[1]]].map(([p, g]) => [p[0] + n[0] * g, p[1] + n[1] * g]), len = hyp(z[0] - a[0], z[1] - a[1]);
    const K = look(house, part);
    if (GARDEN[part]) continue; // the real trees are there, and the ground is a garden already
    if (len > 0.3 && K.rail && !K.green) lay(c, ox, oz, rnd(house, 980) < 0.4 ? 'grass' : 'forest', ['ground'], [...a, ...z, ...Z, ...A].map((v, k) => v + (k % 2 ? oz : ox)));
    for (let u = 0.8 + 7 * rnd(house, a[0] * 9, 981); u < len - 0.6; u += 8 + 8 * rnd(house, u * 9 + a[0], 982)) {
      const g = far[0] + ((far[1] - far[0]) * u) / len, q = rnd(house, u * 11 + a[1], 983), s = rnd(house, u * 13, 984);
      // kind, metres behind the wall, size: the larger they get the further back they stand. Few oranges and oleanders, each of them costs as much as five others
      const [kind, o, size] = q < 0.03 && g > 1.8 ? [orange(), 1.3, 0.75 + 0.35 * s] : q < 0.09 ? [BUSH, Math.min(1, g / 2), 0.9 + 0.35 * s] : q < 0.4 && g > 1.6 ? [CYPRESS, 1.1, 0.45 + 0.45 * s] : q < 0.56 && g > 3 ? [MULBERRY, 1.6, 0.65 + 0.3 * s] : q < 0.76 && g > 5 ? [PINE, 2.8, 0.7 + 0.35 * s] : q >= 0.78 && g > 4 ? [THICKET, 2.2, 0.42 + 0.2 * s] : [-1];
      if (kind < 0) continue;
      const x = a[0] + ((z[0] - a[0]) * u) / len + n[0] * o, y = a[1] + ((z[1] - a[1]) * u) / len + n[1] * o;
      if (x > 0 && y > 0 && x < CHUNK && y < CHUNK) T.push(Math.round(x / Q), Math.round(y / Q), kind, Math.round(100 * size));
    }
  }
  if (T.length) c.s.trees = Int16Array.from([...(c.s.trees || []), ...T]);
}

/** Whether a place is in one of the yards or before its gate: nobody has laid slabs up to the house there. */
export const yarded = (list) => (x, z) => list.some(({ a, z: b, n, deep }) => { const o = (x - a[0]) * n[0] + (z - a[1]) * n[1], u = (x - a[0]) * -n[1] + (z - a[1]) * n[0]; return o > -0.6 && o < Math.max(...deep) && u > 0 && u < hyp(b[0] - a[0], b[1] - a[1]); });

/** What stops a cab: [ax, az, bx, bz, metres over the ground]. A gate is shut. */
export const walls = (list) => list.map(({ a, z, house, q }) => { const K = look(house, q); return [...a, ...z, Math.max(1, K.base + K.rail)]; });

/** The walls themselves, into the props. H: how high the pavement is. fine: a machine with room for more shapes. poor: one that hardly has room for any. */
export function build(P, list, H, fine, poor) {
  const UP = [0, 1, 0], pic = (p) => layer(p, fine);
  for (const { a, z, n, deep, house, gate, ends, q: part } of list) {
    const K = look(house, part), len = hyp(z[0] - a[0], z[1] - a[1]), ya = H(...a), yz = H(...z), out = [-n[0], 0, -n[1]], d = [-n[1], n[0]];
    /** Upright along the line, o behind it, from one height to another. */
    const up = (o, h0, h1, layer, col, u = 1, v = 1) => P.quad([a[0] + n[0] * o, ya + h0, a[1] + n[1] * o], [z[0] + n[0] * o, yz + h0, z[1] + n[1] * o], [z[0] + n[0] * o, yz + h1, z[1] + n[1] * o], [a[0] + n[0] * o, ya + h1, a[1] + n[1] * o], out, layer, col, u, v);
    if (gate) {
      const high = Math.max(1.15, K.base + K.rail);
      if (K.solid !== undefined) up(0.05, 0.04, Math.min(high, 2.1), PLAIN, K.solid);
      else up(0.05, 0.04, high, BARS, K.iron, len / 1.4);
      if (K.solid === undefined) if (gate === 2 || rnd(house, 971) < 0.4) up(0.03, 0.06, high * 0.55, PLAIN, K.iron);
      if (fine) for (const p of [a, z]) P.box([p[0] + n[0] * 0.05, H(...p) - 0.2, p[1] + n[1] * 0.05], d, [out[0], out[2]], 0.17, 0.17, high + 0.4, pic(K.pic), K.wall);
      continue;
    }
    if (len < 0.05) continue;
    const T = K.base + (K.rail ? K.rail + 0.15 : 0.45) + 0.45 * rnd(house, 972) + (K.tall || 0), stone = K.pic === PLAIN ? [1, 1] : [len / 1.1, (K.base + 0.25) / 0.9];
    up(0, -0.25, K.base, pic(K.pic), K.wall, ...stone);
    if (fine || (!poor && !K.green)) P.quad([a[0] - n[0] * 0.03, ya + K.base, a[1] - n[1] * 0.03], [z[0] - n[0] * 0.03, yz + K.base, z[1] - n[1] * 0.03], [z[0] + n[0] * 0.2, yz + K.base, z[1] + n[1] * 0.2], [a[0] + n[0] * 0.2, ya + K.base, a[1] + n[1] * 0.2], UP, PLAIN, CAP);
    if (fine) up(-0.03, K.base - 0.07, K.base, PLAIN, CAP);
    if (K.rail && !(poor && K.green)) up(0.08, K.base, K.base + K.rail, BARS, K.iron, len / 1.55);
    if (K.green) up(0.34, K.base - 0.25, T, pic(HEDGE), K.green === WILD ? 0xe3ecd2 : 0xffffff, len / 1.5);
    if (K.green === WILD && fine && Math.min(...deep) > 1.5) up(0.85, K.base, T + 0.5, pic(HEDGE), 0xb9c4a6, len / 2.1);
    if (poor) continue;
    if (K.green !== CLIPPED && Math.min(...deep) > 1.3) for (let u = 1 + 3 * rnd(house, a[0] * 9, 973); u < len - 0.8; u += 5 + 4 * rnd(house, u * 9, 974)) {
      // shrubs, two flat pictures each
      const s = 0.8 + 0.5 * rnd(house, u * 7, 975), o = 0.95, x = a[0] + d[0] * u + n[0] * o, y = ya + ((yz - ya) * u) / len + 0.35, w = a[1] + d[1] * u + n[1] * o;
      for (const t of [0.5, 2.1]) { const dx = Math.cos(t + u) * s, dz = Math.sin(t + u) * s; P.quad([x - dx, y, w - dz], [x + dx, y, w + dz], [x + dx, y + 2.1 * s, w + dz], [x - dx, y + 2.1 * s, w - dz], UP, PLANT, t < 1 ? 0xbccbaa : 0x9db08a); }
    }
    // where the row ends the wall goes back to the house
    ends.forEach((is, k) => {
      if (!is) return;
      const p = k ? z : a, g = Math.min(deep[k], 9), q = [p[0] + n[0] * g, p[1] + n[1] * g], [y0, y1] = [H(...p), H(...q)], s = k ? 1 : -1, N = [d[0] * s, 0, d[1] * s], [e, f, ye, yf] = k ? [p, q, y0, y1] : [q, p, y1, y0];
      const side = (o, h0, h1, layer, col, u = 1) => P.quad([e[0] - N[0] * o, ye + h0, e[1] - N[2] * o], [f[0] - N[0] * o, yf + h0, f[1] - N[2] * o], [f[0] - N[0] * o, yf + h1, f[1] - N[2] * o], [e[0] - N[0] * o, ye + h1, e[1] - N[2] * o], N, layer, col, u);
      side(0, -0.25, K.base, PLAIN, K.wall);
      if (K.green) side(0.3, K.base - 0.2, T, pic(HEDGE), 0xffffff, g / 1.5);
      else if (K.rail) side(0.05, K.base, K.base + K.rail, BARS, K.iron, g / 1.55);
    });
  }
}
