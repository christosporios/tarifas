// What lies on the ground of the old airport at Ελληνικό: which streets are only tracks for lorries, where hoardings stand along the others, trees that were just planted, and the heaps, huts and
// machines of the works. Worked out from the pieces of the map in public/south, so nobody has to load the map again, and from the buildings of tools/elliniko.mjs, which stand among all this.
// Writes src/cities/athens/airfield-map.js, which src/cities/athens/airfield.js lays over the pieces.
//   usage: node tools/airfield.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import { CLOSED, OPEN, SC, clean, ctDifference, ctUnion, offset, op, orient, ribbons, toC } from './clip.mjs';
import { both } from '../src/game/sheets.js';
import { Nav } from '../src/game/nav.js';
import { HOARDED, KEPT, LAWNS, RUNWAY, SITE, WALLED, inside } from '../src/cities/athens/airfield-plan.js';

const root = new URL('../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, root))), { rnd, CHUNK, X0, Z0 } = G;
const pairs = (l) => Array.from({ length: l.length / 2 }, (_, k) => [l[k * 2], l[k * 2 + 1]]), hyp = Math.hypot;
const BOX = [-1300, 7800, 1050, 11400], within = ([x, z]) => SITE.some((r) => inside(r, x, z));

/** The streets of the map: tracks, which are earth, and all others. */
export function streets() {
  const sheet = (m) => ({ graph: read(`public/${m}/graph.json`), places: read(`public/${m}/places.json`), stops: read(`public/${m}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places), tracks = [], paved = [];
  for (const e of nav.edges) {
    const [x, z] = nav.at(e, e.len / 2);
    if (e.pts.every((p) => p[0] < BOX[0] || p[0] > BOX[2] || p[1] < BOX[1] || p[1] > BOX[3])) continue;
    const name = nav.names[e.name]?.[0] || '', track = /site road/i.test(name) && e.hw < 3 && !KEPT.some((r) => inside(r, x, z));
    (track ? tracks : paved).push({ hw: e.hw, walk: e.walk, cls: e.cls, len: e.len, pts: e.pts.map((p) => [p[0], p[1]]) });
  }
  return { tracks, paved };
}
const off = ([x, z], [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return hyp(x - a - vx * t, z - b - vz * t); };
/** How far a place is from the nearest of these streets, measured from where its paving ends. */
function distance(list, reach) {
  const hash = new Map(), W = 40, key = (i, j) => i * 1e4 + j;
  for (const s of list) for (let k = 1; k < s.pts.length; k++) {
    const [a, b] = [s.pts[k - 1], s.pts[k]], m = reach + s.hw + s.walk;
    for (let i = Math.floor((Math.min(a[0], b[0]) - m) / W); i <= (Math.max(a[0], b[0]) + m) / W; i++) for (let j = Math.floor((Math.min(a[1], b[1]) - m) / W); j <= (Math.max(a[1], b[1]) + m) / W; j++) { const n = key(i, j); hash.has(n) ? hash.get(n).push([s, a, b]) : hash.set(n, [[s, a, b]]); }
  }
  return (p) => (hash.get(key(Math.floor(p[0] / W), Math.floor(p[1] / W))) || []).reduce((d, [s, a, b]) => Math.min(d, off(p, a, b) - s.hw - s.walk), 1e9);
}
/** A line in points that are a step apart. */
function* steps(line, step) {
  for (let k = 1; k < line.length; k++) { const [a, b] = [line[k - 1], line[k]], n = Math.max(1, Math.round(hyp(b[0] - a[0], b[1] - a[1]) / step)); for (let q = k > 1 ? 1 : 0; q <= n; q++) yield [a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]; }
}
/** The parts of a line where `ok` holds. */
function runs(line, step, ok) {
  const out = [];
  let run = null;
  for (const p of steps(line, step)) ok(p) ? (run ??= (out.push([]), out.at(-1))).push(p) : (run = null);
  return out.filter((r) => r.length > 1);
}
/** With as few points as do for `most` metres of error. */
function plain(line, most) {
  if (line.length < 3) return line;
  let far = 0, at = 0;
  for (let k = 1; k < line.length - 1; k++) { const d = off(line[k], line[0], line.at(-1)); if (d > far) (far = d), (at = k); }
  return far < most ? [line[0], line.at(-1)] : [...plain(line.slice(0, at + 1), most).slice(0, -1), ...plain(line.slice(at), most)];
}
const tenth = (r) => r.map((p) => p.map((v) => Math.round(v * 10) / 10));

/** Everything in the pieces of the map round here, as rings by layer. */
function pieces() {
  const all = {}, trees = [];
  for (let i = Math.floor((BOX[0] - X0) / CHUNK); i <= (BOX[2] - X0) / CHUNK; i++) for (let j = Math.floor((BOX[1] - Z0) / CHUNK); j <= (BOX[3] - Z0) / CHUNK; j++) {
    const f = new URL(`public/south/c/${i}_${j}.bin`, root);
    if (!fs.existsSync(f)) continue;
    const b = fs.readFileSync(f), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
    const s = (name) => { if (!head.s[name]) return []; const [t, o, l] = head.s[name], at = b.byteOffset + 4 + n + o; return new T[t](b.buffer.slice(at, at + l * T[t].BYTES_PER_ELEMENT)); };
    for (const l of ['forest', 'grass', 'ground', 'walk', 'ped', 'asphalt', 'pitch', 'water', 'sand']) { const P = s(`${l}P`), I = s(`${l}I`); for (let k = 0; k < I.length; k += 3) (all[l] ??= []).push([0, 1, 2].map((e) => [ox + P[I[k + e] * 2] / 50, oz + P[I[k + e] * 2 + 1] / 50])); }
    const B = s('bld');
    for (let p = 0; p < B.length; ) { const m = B[p + 5]; p += 6; for (let r = 0; r < m; r++) { const c = B[p++], ring = []; for (let k = 0; k < c; k++, p += 3) ring.push([ox + B[p] / 50, oz + B[p + 1] / 50]); (all.houses ??= []).push(ring); } }
    const t = s('trees');
    for (let k = 0; k < t.length; k += 4) trees.push([ox + t[k] / 50, oz + t[k + 1] / 50]);
  }
  return { ...all, trees };
}
/** Joined square by square: all at once takes minutes. */
function union(rings) {
  const by = new Map();
  for (const r of rings) { const k = `${Math.floor(r[0][0] / 125)}_${Math.floor(r[0][1] / 125)}`; by.has(k) ? by.get(k).push(r) : by.set(k, [r]); }
  return op(ctUnion, [...by.values()].flatMap((l) => op(ctUnion, l.map((r) => orient(toC(r, 0, 0))))));
}
const back = (r) => r.map((p) => [p.X / SC, p.Y / SC]);

export function survey() {
  const { tracks, paved } = streets(), map = pieces(), mid = (t) => [0, 1].map((k) => t.reduce((s, p) => s + p[k], 0) / t.length), lawn = (p) => LAWNS.some((r) => inside(r, ...p));
  const famous = read('src/cities/athens/more-south.json').filter((l) => { const [x, z] = [l.x, l.z]; return x > BOX[0] && x < BOX[2] && z > BOX[1] && z < BOX[3]; }), solid = famous.flatMap((l) => l.solid.map(([a, b, c, d]) => ({ hw: 0, walk: 0, pts: [[a, b], [c, d]] })));
  const isPaved = distance(paved, 60), isTrack = distance(tracks, 60), isBuilt = distance(solid, 60), isHouse = distance(map.houses.map((r) => ({ hw: 0, walk: 0, pts: [...r, r[0]] })), 60);
  // earth from the edge of one street to the edge of the next, tracks and all
  const wild = [...map.forest, ...map.grass, ...map.ground].filter((t) => within(mid(t)) && !lawn(mid(t))), ways = ribbons(tracks.map((t) => [toC(t.pts, 0, 0), t.hw + t.walk + 0.1]), OPEN);
  const earth = op(ctUnion, [...union(wild), ...ways]);
  // ------------------------------------------------ tracks: up to where the paving of another street begins
  const roads = tracks.flatMap((t) => runs(t.pts, 1, (p) => isPaved(p) > 0.4).map((r) => [t.hw, ...tenth(plain(r, 0.12)).flat()]));
  // ------------------------------------------------ hoardings, behind the pavements of the others, open where a track comes out
  const lines = [];
  for (const ring of clean(offset(earth, -1.4, CLOSED))) {
    const r = back(ring), round = r.reduce((t, a, k) => t + hyp(a[0] - r[(k + 1) % r.length][0], a[1] - r[(k + 1) % r.length][1]), 0);
    if (Math.abs(G.ringArea(r)) < Math.max(4000, 7 * round)) continue; // the middle of a roundabout, or of an avenue
    for (const run of runs([...r, r[0]], 1, (p) => isPaved(p) < 7 && isTrack(p) > 2.2 && isHouse(p) > 3 && isBuilt(p) > 2 && within(p))) {
      // which sort it is, where it changes; and the street on the left of who walks along it
      const sort = (p) => (HOARDED.some((r) => inside(r, ...p)) ? 0 : WALLED.some((r) => inside(r, ...p)) ? 1 : -1);
      for (const kind of [0, 1]) for (const part of runs(run, 1, (p) => sort(p) === kind)) if (part.length > 14) {
        const l = plain(part, 0.3), side = l.slice(1).reduce((t, b, k) => { const a = l[k], n = hyp(b[0] - a[0], b[1] - a[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = [((b[1] - a[1]) / n) * 1.5, (-(b[0] - a[0]) / n) * 1.5]; return t + n * Math.sign(isPaved([m[0] - o[0], m[1] - o[1]]) - isPaved([m[0] + o[0], m[1] + o[1]])); }, 0);
        lines.push([kind, ...tenth(side < 0 ? l.reverse() : l).flat()]);
      }
    }
  }
  return { tracks, paved, map, earth, roads, lines, isPaved, isTrack, isBuilt, isHouse, famous, lawn };
}

const PINE = 2, CYPRESS = 3, PLANE = 5, BUSH = 6, THICKET = 7, MULBERRY = 1;
/** What is built, planted and left lying about. */
export function furnish({ tracks, map, lines, isPaved, isTrack, isBuilt, isHouse, famous, lawn }) {
  const boards = [], things = [], trees = new Map();
  const line = lines.map(([kind, ...l]) => ({ hw: 0, walk: 0, kind, pts: pairs(l) })), isLine = distance(line, 30), inn = (p) => within(p) && !lawn(p) && !map.lost(p), tar = (p) => RUNWAY.some((r) => inside(r, ...p));
  // a board every thirty metres or so, where the hoarding is straight for as long as the board is; a warning where it ends beside a track
  let last = 0;
  for (const { kind, pts } of line) if (!kind) {
    let since = 30;
    for (const [e, p, q] of [[0, pts[0], pts[1]], [1, pts.at(-1), pts.at(-2)]]) if (isTrack(p) < 6 && hyp(q[0] - p[0], q[1] - p[1]) > 4) { const l = hyp(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], s = e ? -1 : 1; boards.push([0, p[0] + d[0] * 2.2, p[1] + d[1] * 2.2, Math.round(Math.atan2(-d[0] * s, d[1] * s) * 1000)]); }
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1], pts[k]], l = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let u = 5; u < l - 5; u++) if (since + u > 55) { boards.push([(last = 1 + ((last + 2) % 7)), a[0] + d[0] * u, a[1] + d[1] * u, Math.round(Math.atan2(-d[0], d[1]) * 1000)]), (since = -u); }
      since += l;
    }
  }
  const spots = [], clear = (p, m) => spots.every(([x, z, r]) => hyp(p[0] - x, p[1] - z) > r + m), free = (p, m) => inn(p) && isPaved(p) > m + 1 && isTrack(p) > m - 0.4 && isBuilt(p) > m && isHouse(p) > m && isLine(p) > m && clear(p, m) && !famous.some((l) => l.solid.length && round(l, p));
  const put = (sort, p, h, r) => (free(p, r) ? (things.push([sort, ...p, Math.round(h * 100)]), spots.push([...p, r]), true) : false);
  /** Inside one of the outlines that stop a cab? They come as walls, several outlines to a building. */
  const round = (l, [x, z]) => { let odd = false; for (const [ax, az, bx, bz] of l.solid) if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd; return odd; };
  // beside what is being built
  for (const l of famous) if (/Στρογγυλά|Κατοικίες|καζίνο$|Καμπύλη|Εμπορικό/.test(l.name) && l.solid.length > 1) for (const [ax, az, bx, bz] of l.solid) {
    const n = hyp(bx - ax, bz - az), many = Math.max(1, Math.round(n / 34)), d = [(bx - ax) / n, (bz - az) / n];
    if (n > 9) for (let k = 0; k < many; k++) {
      const u = (n * (k + 0.5)) / many, x = ax + d[0] * u, z = az + d[1] * u, q = rnd(x, z, 1), sort = [0, 1, 2, 3, 4, 5, 6, 8, 8, 3][Math.floor(rnd(x, z, 2) * 10)], o = 6 + 5 * rnd(x, z, 3);
      if (rnd(x, z, 4) < (n > 40 ? 0.9 : 0.4)) for (const s of [1, -1]) if (put(sort, [x + d[1] * o * s, z - d[0] * o * s], Math.atan2(d[1], d[0]) + (sort === 4 || sort === 5 ? q : 0), sort === 0 ? 4.4 : 3.6)) break;
    }
  }
  // along the tracks
  for (const t of tracks) for (const [k, p] of [...steps(t.pts, 60)].entries()) {
    const q = rnd(p[0] * 3, p[1] * 3, 1), w = rnd(p[0] * 3, p[1] * 3, 2), h = w * 6.28;
    if (q > 0.6 || k === 0) continue;
    const sort = [9, 0, 0, 0, 1, 1, 6, 7, 8, 4, 5, 2, 9][Math.floor(w * 13)], r = [4.4, 2.8, 3.4, 3.4, 4, 4.4, 3.2, 2.6, 2, 6.6][sort], a = q * 40;
    for (let e = 0; e < 6; e++) { const g = r + (sort > 1 && sort < 6 ? 4.5 : 2.2) + 7 * rnd(p[0], e, 3), v = a + e * 1.05; if (put(sort, [p[0] + Math.cos(v) * (g + 4), p[1] + Math.sin(v) * (g + 4)], h, r)) break; }
  }
  // ------------------------------------------------ trees
  const plant = (kind, size, [x, z], m = 2.5) => {
    if (!free([x, z], m) || tar([x, z])) return;
    const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), at = `${i}_${j}`, [u, v] = [x - X0 - i * CHUNK, z - Z0 - j * CHUNK].map((d) => Math.floor((d / CHUNK) * 80)), set = trees.get(at) || trees.set(at, new Map()).get(at);
    set.set(u * 100 + v, String.fromCharCode(40 + u, 40 + v, 40 + kind + 10 * Math.max(0, Math.min(7, Math.round((size - 0.4) / 0.12)))));
  };
  // young ones on both sides of the tracks through what will be the park
  for (const t of tracks) for (const s of [-1, 1]) for (let k = 1; k < t.pts.length; k++) {
    const [a, b] = [t.pts[k - 1], t.pts[k]], l = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let u = 4; u < l; u += 14) { const x = a[0] + d[0] * u - d[1] * s * 8, z = a[1] + d[1] * u + d[0] * s * 8; if (z > 9080 && rnd(x, z, 5) < 0.85) plant([PLANE, MULBERRY, MULBERRY][Math.floor(rnd(Math.floor(t.pts[0][0]), 3) * 3)], 0.42 + 0.16 * rnd(x, z, 6), [x, z]); }
  }
  // small woods, and what grows by itself where nobody has been for twenty years
  for (let x = BOX[0]; x < BOX[2]; x += 11) for (let z = BOX[1]; z < BOX[3]; z += 11) {
    const p = [x + 9 * rnd(x, z, 11), z + 9 * rnd(x, z, 12)], wood = G.noise(p[0], p[1], 170, 5), dense = G.noise(p[0], p[1], 60, 9), q = rnd(x, z, 13), works = z < 8960 || x > 640;
    if (!works && wood > 0.7 && q < 0.55) plant(rnd(x, z, 14) < 0.12 ? CYPRESS : PINE, 0.55 + 0.4 * rnd(x, z, 15), p, 3);
    else if (dense > 0.64 && q < (works ? 0.16 : 0.2)) plant(rnd(x, z, 16) < 0.6 ? THICKET : BUSH, 0.6 + 0.5 * rnd(x, z, 17), p);
  }
  return { boards: boards.map(([k, ...p]) => [k, ...p.map((v) => Math.round(v * 10) / 10)]), things: things.map(([k, x, z, h]) => [k, Math.round(x * 10) / 10, Math.round(z * 10) / 10, h]), trees: Object.fromEntries([...trees].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, m]) => [k, [...m.values()].join('')])) };
}

/** The whole of src/cities/athens/airfield-map.js, and what it was made of. */
export function write() {
  const s = survey();
  // where the map has something else than earth: the sea, pitches, paving
  const hash = new Map();
  for (const t of [...s.map.forest, ...s.map.grass, ...s.map.ground]) { const b = [0, 1].flatMap((k) => { const v = t.map((p) => p[k]); return [Math.floor(Math.min(...v) / 20), Math.floor(Math.max(...v) / 20)]; }); for (let i = b[0]; i <= b[1]; i++) for (let j = b[2]; j <= b[3]; j++) { const k = i * 1e5 + j; hash.has(k) ? hash.get(k).push(t.flat()) : hash.set(k, [t.flat()]); } }
  s.map.lost = (p) => !(hash.get(Math.floor(p[0] / 20) * 1e5 + Math.floor(p[1] / 20)) || []).some((t) => inside(t, ...p));
  const f = furnish(s);
  const text = `// Written by tools/airfield.mjs. ROADS: tracks, [half their width, x, z, ...]. LINES: [0 a hoarding, 1 the old wall, x, z, ...], the street on the left. BOARDS: [what is printed there, x, z, which way it
// looks in thousandths]. THINGS: [number, x, z, which way in hundredths]. TREES: by piece of the map, see airfield.js.
export const ROADS = ${JSON.stringify(s.roads)};
export const LINES = ${JSON.stringify(s.lines)};
export const BOARDS = ${JSON.stringify(f.boards)};
export const THINGS = ${JSON.stringify(f.things)};
export const TREES = ${JSON.stringify(f.trees)};
`;
  return { s, f, text };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { s, f, text } = write(), long = (l) => pairs(l).reduce((t, a, k, p) => t + (k ? hyp(a[0] - p[k - 1][0], a[1] - p[k - 1][1]) : 0), 0);
  fs.writeFileSync(new URL('src/cities/athens/airfield-map.js', root), text);
  console.log('tracks', s.roads.length, Math.round(s.roads.reduce((t, r) => t + long(r.slice(1)), 0)), 'm; hoardings', Math.round(s.lines.filter((l) => !l[0]).reduce((t, r) => t + long(r.slice(1)), 0)), 'm, walls', Math.round(s.lines.filter((l) => l[0]).reduce((t, r) => t + long(r.slice(1)), 0)), 'm;', f.boards.length, 'boards,', f.things.length, 'things,', Object.values(f.trees).reduce((t, v) => t + v.length / 3, 0), 'trees; the file', Math.round(text.length / 1024), 'KB');
  if (process.env.DRAW) fs.writeFileSync(process.env.DRAW, JSON.stringify([...s.roads.map((r) => ['line', [230, 120, 0], 2, ...r.slice(1)]), ...s.lines.map((r) => ['line', r[0] ? [120, 60, 160] : [220, 0, 0], 3, ...r.slice(1)]), ...RUNWAY.map((r) => ['poly', [60, 60, 60], 3, ...r]), ...f.things.map((t) => ['text', [0, 0, 0], String(t[0]), t[1], t[2]]), ...s.famous.flatMap((l) => l.solid.map((w) => ['line', [0, 0, 160], 2, ...w])), ...Object.entries(f.trees).flatMap(([k, v]) => { const [i, j] = k.split('_').map(Number), o = []; for (let e = 0; e < v.length; e += 3) { const x = X0 + i * CHUNK + ((v.charCodeAt(e) - 39.5) / 80) * CHUNK, z = Z0 + j * CHUNK + ((v.charCodeAt(e + 1) - 39.5) / 80) * CHUNK; o.push(['line', [20, 130, 60], 3, x - 2, z, x + 2, z]); } return o; })]));
}
