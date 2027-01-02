// Where boats go on the Thames: two lanes from one end of the map to the other, through arches with room on both sides, the way of the tall ship to Tower Bridge, and who lies at the banks.
// Reads the finished map (the outline of the river, and every pillar, pier and house in it) and writes src/cities/london/river-map.js, which boats.js beside it reads.
//   CITY_ID=london node tools/cities/london-boats.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { ROADS } from '#here';
import { solids } from '../clear-way.mjs';
import { inCity, inPublic } from '../whole.mjs';
import * as G from '../geo.mjs';

const S = 5, ROOM = 6.5, [X0, Z0, X1, Z1] = [-11240, -3000, 5760, 5760], NX = Math.ceil((X1 - X0) / S), NZ = Math.ceil((Z1 - Z0) / S), N = NX * NZ; // metres from one point of the chart to the next, and what a boat needs on either side
const at = (x, z) => Math.round((x - X0) / S) + Math.round((z - Z0) / S) * NX, X = (k) => X0 + (k % NX) * S, Z = (k) => Z0 + Math.floor(k / NX) * S;
const map = inPublic('map/'), { sqrt, hypot, min, max, round, abs } = Math;

// water: inside an odd number of outlines
const wet = new Uint8Array(N), rings = JSON.parse(readFileSync(map + 'river.json'));
for (let j = 0; j < NZ; j++) {
  const z = Z0 + j * S + 0.01, cross = [];
  for (const r of rings) for (let a = 0, b = r.length - 2; a < r.length; b = a, a += 2) if (r[a + 1] > z !== r[b + 1] > z) cross.push(r[a] + ((z - r[a + 1]) * (r[b] - r[a])) / (r[b + 1] - r[a + 1]));
  cross.sort((a, b) => a - b);
  for (let k = 0; k + 1 < cross.length; k += 2) for (let i = max(0, Math.ceil((cross[k] - X0) / S)); i <= min(NX - 1, (cross[k + 1] - X0) / S); i++) wet[i + j * NX] = 1;
}
// what stands in it: everything that begins lower than a boat is high
for (const [ax, az, bx, bz, from] of solids(map)) {
  if (from !== null && from > 4) continue;
  const n = Math.ceil(hypot(bx - ax, bz - az) / 2) + 1;
  for (let k = 0; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n; if (x > X0 && x < X1 && z > Z0 && z < Z1) wet[at(x, z)] = 0; }
}
/** How far it is from every point to the nearest of these (two sweeps, a few per cent too long). */
const far = (from) => {
  const d = Float32Array.from(from, (v) => (v ? 0 : 1e6)), D = S * Math.SQRT2;
  for (let k = NX + 1; k < N; k++) d[k] = min(d[k], d[k - 1] + S, d[k - NX] + S, d[k - NX - 1] + D, d[k - NX + 1] + D);
  for (let k = N - NX - 2; k >= 0; k--) d[k] = min(d[k], d[k + 1] + S, d[k + NX] + S, d[k + NX + 1] + D, d[k + NX - 1] + D);
  return d;
};
const clear = far(wet.map((v) => !v));
// the river and not a dock: the largest piece that a boat gets round in
const piece = new Int32Array(N);
let best = [0, 0];
for (let k = 0, n = 0; k < N; k++) if (!piece[k] && clear[k] >= ROOM) {
  const list = [k]; piece[k] = ++n;
  for (let q = 0; q < list.length; q++) for (const d of [1, -1, NX, -NX]) { const o = list[q] + d; if (!piece[o] && clear[o] >= ROOM) (piece[o] = n), list.push(o); }
  if (list.length > best[0]) best = [list.length, n];
}
const open = (k) => piece[k] === best[1];
function path(from, to, cost) {
  const g = new Float64Array(N).fill(Infinity), back = new Int32Array(N).fill(-1), heap = [], up = (v) => { let i = heap.push(v) - 1; for (; i; ) { const p = (i - 1) >> 1; if (heap[p][0] <= v[0]) break; (heap[i] = heap[p]), (i = p); } heap[i] = v; };
  const down = () => { const top = heap[0], v = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= v[0]) break; (heap[i] = heap[c]), (i = c); } heap[i] = v; } return top; };
  g[from] = 0, up([0, from]);
  while (heap.length) {
    const [d, k] = down();
    if (k === to) break;
    if (d > g[k]) continue;
    for (const [o, l] of [[1, 1], [-1, 1], [NX, 1], [-NX, 1], [NX + 1, 1.414], [NX - 1, 1.414], [1 - NX, 1.414], [-1 - NX, 1.414]]) { const q = k + o; if (!open(q)) continue; const w = d + l * cost(q); if (w < g[q]) (g[q] = w), (back[q] = k), up([w, q]); }
  }
  const out = [];
  for (let k = to; k >= 0; k = back[k]) out.push(k);
  return out.reverse();
}
/** Without the corners of the chart, and with no more points than it takes. */
function smooth(ks) {
  let p = ks.map((k) => [X(k), Z(k)]);
  for (let n = 0; n < 60; n++) p = p.map((q, i) => { if (!i || i === p.length - 1) return q; const m = [0, 1].map((c) => (p[i - 1][c] + 2 * q[c] + p[i + 1][c]) / 4); return clear[at(...m)] >= ROOM + 1 || clear[at(...m)] >= clear[at(...q)] ? m : q; });
  const keep = new Set([0, p.length - 1]), part = (a, b) => { let w = 0.8, m = 0; const [ax, az] = p[a], [bx, bz] = p[b], l = hypot(bx - ax, bz - az) || 1; for (let i = a + 1; i < b; i++) { const d = abs((p[i][0] - ax) * (bz - az) - (p[i][1] - az) * (bx - ax)) / l; if (d > w) (w = d), (m = i); } if (m) keep.add(m), part(a, m), part(m, b); };
  part(0, p.length - 1);
  return [...keep].sort((a, b) => a - b).map((i) => p[i]);
}
let west = -1, east = -1;
for (let k = 0; k < N; k++) if (open(k) && clear[k] > 25) { if (west < 0 || X(k) > X(west)) west = k; if (east < 0 || X(k) < X(east)) east = k; }
const middle = path(west, east, (k) => 1 + (70 / clear[k]) ** 2), on = smooth(middle);
// every point by the nearest of the middle: on which side of it, and how far
const near = new Int32Array(N).fill(-1);
{ const q = [...middle]; middle.forEach((k, i) => (near[k] = i)); for (let h = 0; h < q.length; h++) for (const d of [1, -1, NX, -NX]) { const o = q[h] + d; if (open(o) && near[o] < 0) (near[o] = near[q[h]]), q.push(o); } }
const side = (k) => { const i = near[k], a = middle[max(0, i - 12)], b = middle[min(middle.length - 1, i + 12)], dx = X(b) - X(a), dz = Z(b) - Z(a), l = hypot(dx, dz) || 1; return ((X(k) - X(middle[i])) * dz - (Z(k) - Z(middle[i])) * dx) / l; };
/** Boats keep to the right, and this map is the wrong way round (CITY.left). down: with the middle, which goes east. */
const lane = (down) => path(west, east, (k) => { const want = min(26, clear[middle[near[k]]] * 0.42) * (down ? 1 : -1); return 1 + (14 / clear[k]) ** 2 + ((side(k) - want) / 12) ** 2; });
const WAYS = [smooth(lane(true)), smooth(lane(false)).reverse()];
// the ship lies above Tower Bridge and comes and goes through the middle of it
const { span: [[ax, az], [bx, bz]] } = ROADS.bascule, mid = [(ax + bx) / 2, (az + bz) / 2], length = (p) => p.reduce((s, q, i) => s + (i ? hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
const hit = on.reduce((b, q, i) => { if (!i) return b; const p = on[i - 1], l = hypot(q[0] - p[0], q[1] - p[1]), t = min(1, max(0, ((mid[0] - p[0]) * (q[0] - p[0]) + (mid[1] - p[1]) * (q[1] - p[1])) / l ** 2)), d = hypot(p[0] + (q[0] - p[0]) * t - mid[0], p[1] + (q[1] - p[1]) * t - mid[1]); return d < b[0] ? [d, length(on.slice(0, i)) + l * t] : b; }, [1e9, 0]);
const cut = (p, a, b) => { const out = []; let s = 0; p.forEach((q, i) => { s += i ? hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0; if (s >= a && s <= b) out.push(q); }); return out; };
const ABOVE = 330, way = cut(on, hit[1] - ABOVE, hit[1] + 1900), first = way.reduce((b, q, i) => (hypot(q[0] - mid[0], q[1] - mid[1]) < b[0] ? [hypot(q[0] - mid[0], q[1] - mid[1]), i] : b), [1e9, 0])[1];
// through the very middle of the bridge, whatever the chart says: the last points before and after it are led there
const straight = [...way.filter((q, i) => i < first && hypot(q[0] - mid[0], q[1] - mid[1]) > 90), mid, ...way.filter((q, i) => i >= first && hypot(q[0] - mid[0], q[1] - mid[1]) > 90)], bridge = length(straight.slice(0, straight.indexOf(mid) + 1));
// who lies at the banks: along the river, two or three side by side, where no lane is near and no bridge
const lanes = new Uint8Array(N), LYING = [];
for (const w of [...WAYS, straight]) for (let i = 1; i < w.length; i++) { const n = Math.ceil(hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]) / 3); for (let k = 0; k <= n; k++) lanes[at(w[i - 1][0] + ((w[i][0] - w[i - 1][0]) * k) / n, w[i - 1][1] + ((w[i][1] - w[i - 1][1]) * k) / n)] = 1; }
const busy = far(lanes);
for (let i = 30; i < middle.length - 30; i += 46) for (const s of [1, -1]) {
  if (G.rnd(i, s, 31) > 0.5) continue;
  const a = middle[i - 12], b = middle[i + 12], l = hypot(X(b) - X(a), Z(b) - Z(a)), dx = (X(b) - X(a)) / l, dz = (Z(b) - Z(a)) / l, kind = [2, 4, 1, 4, 0][Math.floor(G.rnd(i, s, 32) * 5)], half = [19, 16, 16, 0, 10][kind];
  for (let d = 160; d > 20; d -= 2) {
    const x = X(middle[i]) + s * dz * d, z = Z(middle[i]) - s * dx * d, all = [-1, -0.5, 0, 0.5, 1].map((t) => at(x + dx * half * t, z + dz * half * t));
    if (all.some((k) => !open(k) || clear[k] < 9 || clear[k] > 22 || busy[k] < 24)) continue;
    LYING.push([round(x), round(z), +(Math.atan2(dz, dx) + (G.rnd(i, s, 33) < 0.5 ? Math.PI : 0)).toFixed(2), kind]);
    break;
  }
}
const flat = (w) => w.flatMap((p) => p.map(round));
writeFileSync(inCity('river-map.js'), `// Written by tools/cities/london-boats.mjs: two lanes on the Thames, x and z by turns, each in the direction of those who keep to it; the way of the tall ship, and how far along it Tower Bridge is; boats at the banks: [x, z, heading, kind (boats.js)]
export const WATER = 0;
export const WAYS = ${JSON.stringify(WAYS.map(flat))};
export const SHIP = { way: ${JSON.stringify(flat(straight))}, bridge: ${Math.round(bridge)} };
export const LYING = ${JSON.stringify(LYING)};
`);
const tight = (w) => { let m = 1e9, s = ''; for (let i = 1; i < w.length; i++) for (let t = 0; t <= 1; t += 0.05) { const x = w[i - 1][0] + (w[i][0] - w[i - 1][0]) * t, z = w[i - 1][1] + (w[i][1] - w[i - 1][1]) * t, c = clear[at(x, z)]; if (c < m) (m = c), (s = `${round(x)},${round(z)}`); } return `${round(length(w))} m, ${w.length} points, ${m.toFixed(1)} m clear at ${s}`; };
console.log('down', tight(WAYS[0]), '| up', tight(WAYS[1]), '| ship', tight(straight), 'bridge', round(bridge), '|', LYING.length, 'lie at the banks');
