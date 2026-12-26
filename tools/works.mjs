// The building sites of metro line 4, from Άλσος Βεΐκου to Γουδή: where their hoardings stand, what is printed on them and what looks over them. The outlines are those of OpenStreetMap
// in December 2026 (ODbL, as the map). Works the rest out from the pieces in public/map, so nobody has to load the map again, and writes src/cities/athens/works-map.js for src/world/works.js.
//   usage: node tools/works.mjs        some seconds. Again when the streets of the centre change (works.test.js says so); the cranes are drawn by tools/more.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import { CLOSED, SC, clean, ctDifference, ctUnion, offset, op, orient, toC } from './clip.mjs';
import { YELLOW, crane } from './elliniko.mjs';
import { inside } from '../src/cities/athens/airfield-plan.js';
import { BIG_HEAP, GANTRY, HUTS, RIG, SILOS, SIZE } from '../src/world/works.js';

/** Station, and the outline of the site. One without a name is a shaft. */
const SITES = [
  ['ΑΛΣΟΣ ΒΕΪΚΟΥ', 2252.9, -5471.8, 2223.8, -5424.6, 2173.7, -5349, 2121.9, -5264, 2059.7, -5147.8, 2033.3, -5105.2, 2016.6, -5073.6, 2030.5, -5064.6, 2286.6, -5451.5, 2277.9, -5456.6, 2316.6, -5524, 2305.1, -5529.2, 2277.4, -5503.4],
  ['ΑΛΣΟΣ ΒΕΪΚΟΥ', 1853.4, -4885.3, 1831.2, -4846.4, 1847.6, -4842.3, 1854, -4841.5, 1858.3, -4845.1, 1872.4, -4876.9],
  ['ΑΛΣΟΣ ΒΕΪΚΟΥ', 1899.5, -4856.4, 1887.5, -4832.7, 1920.8, -4815.9, 1932.9, -4839.6],
  ['ΓΑΛΑΤΣΙ', 1746.8, -4068.4, 1699.5, -4099.3, 1616.6, -4136.3, 1607.8, -4115.2, 1612.9, -4113, 1615.5, -4118.6, 1706, -4083.4, 1717.1, -4076.9, 1723, -4070.6, 1728, -4058.4, 1727.9, -4048.3],
  ['ΓΑΛΑΤΣΙ', 1516.4, -4174.9, 1490.3, -4129.6, 1541.6, -4105, 1535, -4092.7, 1562.3, -4079.5, 1558.6, -4072.2, 1566.7, -4068.3, 1577.7, -4090.4, 1554.5, -4102.6, 1567.4, -4127.2, 1587.2, -4117.1, 1596.4, -4138.8],
  ['ΕΛΙΚΩΝΟΣ', 934.5, -3717.9, 946.7, -3679.9, 949.8, -3665, 954.2, -3616.8, 959.7, -3616.5, 980.8, -3658.5, 965.6, -3665.7, 964.2, -3701.3, 967.2, -3707.1, 969.6, -3722.4, 964.1, -3730.7],
  ['ΚΥΨΕΛΗ', 595, -3069.5, 581.7, -3073.8, 579, -3073.5, 573.1, -3070.3, 558.7, -3053.6, 548.3, -3039.9, 547.2, -3035.3, 549.4, -3028.5, 554, -3022.3, 574.8, -3002, 592.5, -2987.8, 600.4, -2979.8, 609.7, -2972.9, 621.8, -2977.3, 623.7, -2978.6, 622.7, -2983.6, 629, -2991.1, 633.7, -2991.7, 642.6, -3004.5, 644.6, -3009.7, 644.7, -3017.7, 643.6, -3026.5, 640.4, -3033, 630.7, -3044.5, 619.5, -3053.8],
  ['ΚΥΨΕΛΗ', 658.2, -3052, 657, -3052.1, 649.6, -3049.7, 643.8, -3046.9, 642.5, -3043.5, 645.7, -3039.4, 652.3, -3034.9, 656.1, -3033.7, 659.7, -3034.2, 662.7, -3037.5, 663.2, -3040.1],
  ['ΔΙΚΑΣΤΗΡΙΑ', 576.3, -2279.3, 520.3, -2267, 521.8, -2226.4, 526.4, -2196.5, 532.9, -2198.7, 549.8, -2154.6, 585.1, -2168.3, 568.1, -2213.2, 595.6, -2223.6],
  ['ΑΛΕΞΑΝΔΡΑΣ', 496.3, -1661.7, 601, -1636.6, 606.1, -1653.8, 492.1, -1678.2, 490.4, -1667.4],
  ['ΕΞΑΡΧΕΙΑ', -25.1, -1196.2, 51.6, -1248.3, -12.2, -1260.9],
  ['ΑΚΑΔΗΜΙΑ', -25.9, -652.2, 19.9, -583.4, 85.1, -624.9, 74.3, -641.5, 40.2, -619.7, 7.4, -672.5],
  ['ΑΚΑΔΗΜΙΑ', 29.3, -517.6, 44.6, -527, 8.7, -586.7, -10.9, -575.4],
  ['ΚΟΛΩΝΑΚΙ', 488.5, -160.2, 509.9, -126.1, 521.4, -123.1, 570.5, -153.7, 544.7, -196.1, 534.9, -193.2, 497.2, -169.3],
  ['ΕΥΑΓΓΕΛΙΣΜΟΣ', 1086.3, 105.3, 1104.6, 128.4, 1146.8, 95, 1127.6, 69.3],
  ['', 1337, 384.7, 1333.6, 412.3, 1334.8, 417.4, 1348.8, 419.6, 1357.3, 420, 1360.6, 419.3, 1363.6, 415.2, 1364.4, 412.6, 1343.2, 383.8, 1339.2, 383.1],
  ['ΚΑΙΣΑΡΙΑΝΗ', 1787.2, 675, 1746, 614.4, 1727.3, 626.9, 1764.5, 678.9, 1761.2, 680.5, 1746.4, 700.3, 1803.7, 712.6, 1807.3, 691.1, 1793.4, 673.7],
  ['ΙΛΙΣΙΑ', 2906.9, 369.9, 2891, 338.1, 2874.1, 370.3, 2889.5, 370.1],
  ['ΙΛΙΣΙΑ', 2980.7, 204.2, 2968.7, 240.3, 3013.4, 256.9, 3025.7, 219.1],
  ['ΖΩΓΡΑΦΟΥ', 3172.6, -170.2, 3189, -218.7, 3123.4, -240.7, 3118.8, -241, 3116.3, -239, 3116.8, -234.7],
  ['ΓΟΥΔΗ', 3020.3, -736.2, 3024.1, -705.2, 3071, -711.8, 3067.3, -741.5],
];
const SQUARES = ['ΚΥΨΕΛΗ', 'ΕΞΑΡΧΕΙΑ', 'ΚΟΛΩΝΑΚΙ', 'ΙΛΙΣΙΑ', 'ΖΩΓΡΑΦΟΥ', 'ΓΟΥΔΗ'];
/** Tower cranes: where, how high, how long the jib is and which way it points. Each stands in one of the sites, and the other things keep clear of it. */
export const CRANES = [[[530, -146], 38, 34, 2.5], [[588, -3032], 40, 42, 0.7], [[556, -2246], 42, 42, 5.3], [[2190, -5352], 40, 46, 2.2], [[2075, -5160], 36, 44, 4.1]];
/** As in tools/more.mjs, which has them in its list. */
export const METRO = CRANES.map(([p, ...how]) => ['Γερανός του μετρό', p, [], (S) => (S.settle([p]), crane(S, p, ...how, YELLOW)), 2600]);

const CHUNK = G.CHUNK, hyp = Math.hypot, tenth = (v) => Math.round(v * 10) / 10;
const area = (r) => Math.abs(G.ringArea(r)), back = (r) => r.map((p) => [p.X / SC, p.Y / SC]);
const BEHIND = 0.35, SMALL = 120, HOARD = 9; // metres behind the pavement, m2 that are worth a hoarding, metres to a street that sees a board

/** Streets, pavements and houses in the pieces round a site, as triangles and rings. */
function around(ring) {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), b = [Math.min(...xs) - 20, Math.min(...zs) - 20, Math.max(...xs) + 20, Math.max(...zs) + 20], out = { street: [], walk: [], house: [] };
  for (let i = Math.floor((b[0] - G.X0) / CHUNK); i <= (b[2] - G.X0) / CHUNK; i++) for (let j = Math.floor((b[1] - G.Z0) / CHUNK); j <= (b[3] - G.Z0) / CHUNK; j++) {
    const f = new URL(`../public/map/c/${i}_${j}.bin`, import.meta.url);
    if (!fs.existsSync(f)) continue;
    const buf = fs.readFileSync(f), n = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + n)), ox = G.X0 + i * CHUNK, oz = G.Z0 + j * CHUNK, T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
    const s = (name) => { if (!head.s[name]) return []; const [t, o, l] = head.s[name], at = buf.byteOffset + 4 + n + o; return new T[t](buf.buffer.slice(at, at + l * T[t].BYTES_PER_ELEMENT)); };
    const add = (to, r) => { if (r.some((p) => p[0] > b[0]) && r.some((p) => p[0] < b[2]) && r.some((p) => p[1] > b[1]) && r.some((p) => p[1] < b[3])) to.push(r); };
    for (const [l, to] of [['asphalt', out.street], ['walk', out.walk]]) { const P = s(`${l}P`), I = s(`${l}I`); for (let k = 0; k < I.length; k += 3) add(to, [0, 1, 2].map((e) => [ox + P[I[k + e] * 2] / 50, oz + P[I[k + e] * 2 + 1] / 50])); }
    const B = s('bld');
    for (let p = 0; p < B.length; ) { let m = B[p + 5]; for (p += 6; m--; ) { const c = B[p++], r = []; for (let k = 0; k < c; k++, p += 3) r.push([ox + B[p] / 50, oz + B[p + 1] / 50]); add(out.house, r); } }
  }
  return out;
}
const off = ([x, z], [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return hyp(x - a - vx * t, z - b - vz * t); };
const edges = (r) => r.map((a, k) => { const b = r[(k + 1) % r.length], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return { a, b, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
const joined = (rings) => op(ctUnion, rings.map((r) => orient(toC(r, 0, 0))));

export function write() {
  const lines = [], boards = [], things = [], rings = [], sprays = [];
  let turn = 0;
  for (const [name, ...flat] of SITES) {
    const site = Array.from({ length: flat.length / 2 }, (_, k) => [flat[k * 2], flat[k * 2 + 1]]), map = around(site), solid = [...joined([...map.street, ...map.walk]), ...joined(map.house)];
    // behind the pavements, without the strips that are too narrow for anything
    const free = op(ctDifference, [orient(toC(site, 0, 0))], offset(solid, BEHIND, CLOSED)), parts = clean(offset(offset(free, -1.6, CLOSED), 1.5, CLOSED)).map((r) => simple(back(orient(r)))).filter((r) => area(r) > SMALL);
    const said = [];
    let main = 0, square = SQUARES.includes(name) ? 1 : 0;
    for (const ring of parts.sort((a, b) => area(b) - area(a))) {
      rings.push(ring.flat().map(tenth));
      const street = (p) => map.street.reduce((d, t) => Math.min(d, off(p, t[0], t[1]), off(p, t[1], t[2]), off(p, t[2], t[0])), 1e9), E = edges(ring).map((e) => ({ ...e, seen: street([(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]) < HOARD }));
      // the gate: six metres of the longest side that a street sees
      const gate = E.filter((e) => e.seen && e.l > 14).sort((p, q) => q.l - p.l)[0], big = area(ring);
      for (const e of E) {
        const P = (u) => [e.a[0] + e.u[0] * u, e.a[1] + e.u[1] * u].map(tenth), n = Math.round(Math.atan2(-e.u[0], e.u[1]) * 1000), put = (k, u) => boards.push([k, ...P(u), n]);
        const busy = [];
        if (e === gate) { const u = e.l * 0.68; lines.push([0, ...P(0), ...P(u - 3)], [1, ...P(u - 3), ...P(u + 3)], [0, ...P(u + 3), ...P(e.l)]), busy.push([u - 3, u + 3]), put(99, u); }
        else lines.push([0, ...P(0), ...P(e.l)]);
        if (!e.seen || e.l < 8) continue;
        // which station, and when it opens; then promises along the rest
        const fits = (u, h) => u - h > 0.4 && u + h < e.l - 0.4 && busy.every(([a, b]) => u + h < a - 0.6 || u - h > b + 0.6);
        if (name && main < 3 && (main < 1 || e.l > 18)) for (const u of [0.3, 0.5, 0.2, 0.42, 0.8].map((q) => q * e.l)) if (fits(u, 2.6)) { put(100 + SITES.findIndex((s) => s[0] === name), u), busy.push([u - 2.6, u + 2.6]), main++; break; }
        if (e.l > 12) for (let u = 4; u < e.l - 4; u += 1) if (fits(u, 3.5) && said.every((p) => hyp(P(u)[0] - p[0], P(u)[1] - p[1]) > (name ? 45 : 20))) put(square-- > 0 ? 0 : 1 + (turn++ % 6), u), busy.push([u - 3.5, u + 3.5]), said.push(P(u));
        // and what others wrote on it, most of all in Εξάρχεια
        for (let u = 3.2; u < e.l - 3; u += 1.5) if (fits(u, 2.9) && G.rnd(...P(u), 5) < (name === 'ΕΞΑΡΧΕΙΑ' ? 0.6 : 0.045)) sprays.push([name === 'ΕΞΑΡΧΕΙΑ' ? sprays.length % 6 : Math.floor(6 * G.rnd(...P(u), 6)), ...P(u), n]), busy.push([u - 2.9, u + 2.9]);
      }
      // what is high enough to be seen over the hoarding: the largest first, each where it fits, turned as one of the sides
      const taken = CRANES.filter(([p]) => inside(ring.flat(), ...p)).map(([[x, z]]) => ({ x, z, h: 0, L: 3.2, W: 3.2 })), wish = big > 3000 ? [GANTRY, RIG, SILOS, HUTS, HUTS, BIG_HEAP] : big > 1300 ? [GANTRY, SILOS, HUTS, RIG] : big > 500 ? [RIG, SILOS, HUTS] : [HUTS];
      const corners = ({ x, z, h, L, W }, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + u * (L + m) * Math.cos(h) - v * (W + m) * Math.sin(h), z + u * (L + m) * Math.sin(h) + v * (W + m) * Math.cos(h)]);
      const apart = (p, q) => [p.h, p.h + Math.PI / 2, q.h, q.h + Math.PI / 2].some((w) => { const s = (o) => corners(o, 0.5).map(([x, z]) => x * Math.cos(w) + z * Math.sin(w)), a = s(p), b = s(q); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); });
      const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), sides = E.filter((e) => e.l > 8).sort((p, q) => q.l - p.l).slice(0, 4), wall = (p) => E.reduce((d, e) => Math.min(d, off(p, e.a, e.b)), 1e9);
      for (const [n, sort] of wish.entries()) {
        let best = null;
        for (const { u } of sides) for (const across of sort === GANTRY ? [Math.PI / 2, 0] : [0, Math.PI / 2]) for (let x = Math.min(...xs) + 1; x < Math.max(...xs); x += 2) for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += 2) {
          if (!inside(ring.flat(), x, z)) continue;
          const o = { x, z, h: Math.atan2(u[1], u[0]) + across, L: SIZE[sort][0], W: SIZE[sort][1] }, c = corners(o, 0.2);
          if (!c.every((p) => inside(ring.flat(), ...p) && wall(p) > 0.7) || !taken.every((t) => apart(o, t))) continue;
          const near = wall([x, z]), score = (sort === HUTS || sort === SILOS ? -near : near) + 3 * G.rnd(x, z, n);
          if (!best || score > best.score) best = { ...o, score };
        }
        if (best) taken.push(best), things.push([sort, tenth(best.x), tenth(best.z), Math.round(best.h * 100)]);
      }
    }
  }
  const long = lines.filter((l) => hyp(l[3] - l[1], l[4] - l[2]) > 0.3);
  return { lines: long, boards, things, rings, text: `// Written by tools/works.mjs. NAMES of stations. RINGS: what is behind hoardings, [x, z, ...]. LINES: [0 a hoarding, 1 a gate, x, z, x, z], the street on the left. BOARDS: [a promise, 99 the warning on a gate, or
// 100 and which of the names, x, z, which way it looks in thousandths]. THINGS: [number, x, z, which way in hundredths]. SPRAYS: [which of the lines in quarters.js, x, z, which way it looks].
export const NAMES = ${JSON.stringify(SITES.map((s) => s[0]))};
export const RINGS = ${JSON.stringify(rings)};
export const LINES = ${JSON.stringify(long)};
export const BOARDS = ${JSON.stringify(boards)};
export const THINGS = ${JSON.stringify(things)};
export const SPRAYS = ${JSON.stringify(sprays)};
` };
}
/** Without corners that are less than 25 cm from the line between their neighbours. */
function simple(r) {
  for (let k = 0; k < r.length && r.length > 3; ) off(r[k], r.at(k - 1), r[(k + 1) % r.length]) < 0.25 ? (r.splice(k, 1), (k = Math.max(0, k - 1))) : k++;
  return r;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const w = write();
  fs.writeFileSync(new URL('../src/cities/athens/works-map.js', import.meta.url), w.text);
  console.log(w.rings.length, 'sites,', Math.round(w.lines.reduce((t, l) => t + hyp(l[3] - l[1], l[4] - l[2]), 0)), 'm of hoardings,', w.boards.length, 'boards,', w.things.length, 'things,', w.text.length, 'letters');
}
