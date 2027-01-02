// The toll stations open up: where OpenStreetMap has a booth the road gets as many lanes as it has in reality, or as there is room for, each as wide as one between two islands is, and closes again behind them.
// Two of the widest, after the airport and on Υμηττός, have 15 and 11 lanes there. Ours were two metres wide, so they had no booths at all.
//   node tools/plazas.mjs        after merges.mjs, before motorway.mjs, which lays the asphalt; may run again, and does nothing then
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { far, Town, whole } from './halfup.mjs';
import { houses } from './lonely.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';
import { spread } from '../src/game/tolls.js';

const Q = 50, WIDE = 4.3, NARROW = 3.1, FEWEST = 3, SPEED = 40; // metres from lane to lane at most and at least, lanes, km/h
const BEFORE = 62, BEHIND = 34, LAST = 20, NEXT = 8, FREE = 1.6; // metres of it before the booth and behind it (a wide one opens more slowly: 11 and 8 m for every lane, as on the photographs from the air), how long it has its full width before it and behind it, and what stays free beside it
const COUNTED = [[9442, -3721, 4], [-4948, -11600, 3, true]]; // x, z, lanes: where the map does not say how many there are, and the photograph from the air shows more than three. true: the only house beside it is the office of the station itself, which cleared.mjs takes away where it stands in a lane
const file = () => inPublic('attica/graph.json'), read = () => JSON.parse(fs.readFileSync(file(), 'utf8'));
let had = null;
/** All there are: { edges: [{ e, from: metres into it }], long, booth: metres to it, n, apart, fin, fout, g0, g1 }, see `spread`. */
export function plazas(nav, graph = (had ??= read())) {
  const from = nav.edges.length - graph.edges.length;
  return (graph.plazas || []).map((p) => ({ ...p, edges: p.edges.map(([i, s]) => ({ e: nav.edges[i + from], from: s })) }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { booths } = JSON.parse(fs.readFileSync(new URL('./attica-ways.json', import.meta.url), 'utf8')), nav = whole(), graph = read(), from = nav.edges.length - graph.edges.length, H = houses(new Town()), first = nav.nodes.length - graph.nodes.length;
  if (graph.plazas) console.log('done before'), process.exit();
  const out = [], clears = [], ink = [], spot = (e, s, o) => { const [x, z, dx, dz] = nav.at(e, Math.min(Math.max(s, 0), e.len)); return [x - dz * o, z + dx * o]; };
  const row = (e) => graph.edges[e.i - from], lone = (e, end) => { const n = end ? e.b : e.a, all = nav.nodes[n].all.filter((o) => o !== e && o.cls < 6); return all.length === 1 && all[0].one && (end ? all[0].a : all[0].b) === n && all[0].i >= from ? all[0] : null; };
  const relay = (e, pts) => { (e.pts = pts), (e.cum = [0]); for (let k = 1; k < pts.length; k++) e.cum.push(e.cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); e.len = e.cum.at(-1); row(e)[9] = pts.flatMap((p) => p.map((v) => Math.round(v * 10))); };
  const part = (e, a, b) => { const mid = e.pts.filter((_, k) => e.cum[k] > a + 0.5 && e.cum[k] < b - 0.5); return [nav.at(e, a).slice(0, 2), ...mid, nav.at(e, b).slice(0, 2)]; };
  /** The node between e and the one beside it moves so many metres into that one. */
  const take = (e, o, end, d) => {
    const n = end ? e.b : e.a, N = nav.nodes[n], more = end ? part(o, 0, d) : part(o, o.len - d, o.len), rest = end ? part(o, d, o.len) : part(o, 0, o.len - d);
    relay(e, end ? [...e.pts, ...more.slice(1)] : [...more.slice(0, -1), ...e.pts]), relay(o, rest);
    const [x, z] = end ? e.pts.at(-1) : e.pts[0];
    (N.x = x), (N.z = z), (graph.nodes[n - first] = [Math.round(x * 10), Math.round(z * 10)]);
  };
  for (const [x, z] of booths) {
    let e = null, d = 3;
    for (const { e: o, k } of nav.hash.query(x - 4, z - 4, x + 4, z + 4)) { const r = far(x, z, o.pts[k - 1], o.pts[k]); if (o.i >= from && o.one && o.cls < 5 && r < d) (d = r), (e = o); }
    if (!e || out.some((p) => p.edges.some((q) => q.e === e))) continue;
    const at = nav.nearest(x, z, 8, (o) => o === e).s, [, , counted, office] = COUNTED.find(([a, b]) => Math.hypot(a - x, b - z) < 9) || [], N = counted ?? Math.max(FEWEST, e.fwd.length);
    if (Math.abs(liftAt(e, at)) > 0.5) { console.log('on a bridge', x, z); continue; }
    const known = e.fwd.length;
    let edges = [e], before = at, behind = e.len - at;
    // the same road on both sides, and what is missing of it from the next street
    for (const end of [0, 1]) for (let f = e, want = end ? Math.max(BEHIND, N * 8) : Math.max(BEFORE, N * 11); (end ? behind : before) < want; ) {
      const o = lone(f, end), lack = want - (end ? behind : before);
      if (!o) break;
      if ((o.fwd.length === known || (o.cls === 0 && o.name === e.name && !o.up && f.len < want)) && o.len < lack + 25) { end ? (edges.push(o), (behind += o.len)) : (edges.unshift(o), (before += o.len)), (f = o); continue; }
      const d = Math.min(lack, o.len - 25);
      if (d > 3 && nav.nodes[end ? f.b : f.a].all.length === 2) { const was = f.len; take(f, o, end, d); end ? (behind += f.len - was) : (before += f.len - was); }
      break;
    }
    const long = edges.reduce((s, o) => s + o.len, 0), on = (s) => { let k = 0; while (k < edges.length - 1 && s > edges[k].len) s -= edges[k++].len; return [edges[k], s]; }, mine = new Set(edges);
    const next = [lone(edges[0], 0), lone(edges.at(-1), 1)];
    // how far it can open
    let room = 40;
    const others = [...new Set([...nav.hash.query(x - 90, z - 90, x + 90, z + 90)].map(({ e: q }) => q))].filter((q) => q.cls < 6 && !mine.has(q) && !next.includes(q));
    for (let s = Math.max(0, before - LAST); s <= Math.min(long, before + NEXT); s += 3) for (const side of [-1, 1]) for (let o = 3; o < room; o += 0.4) {
      const [a, b] = spot(...on(s), o * side);
      if (others.some((q) => q.pts.some((v, k) => k && far(a, b, q.pts[k - 1], v) < q.hw + 0.4)) || (!office && [...H.query(a - 1, b - 1, a + 1, b + 1)].some(([p, q]) => far(a, b, p, q) < 1))) room = o;
    }
    const half = room - FREE, most = Math.floor((2 * half) / NARROW), n = Math.min(most, N);
    if (n < 2) { console.log('no room', x, z, room); continue; }
    const apart = Math.round(Math.min(WIDE, (2 * half) / n) * 100) / 100, hw = Math.round((n * apart * 10) / 2) / 10;
    const near = (end) => { const all = nav.nodes[end ? edges.at(-1).b : edges[0].a].all.filter((o) => !mine.has(o)); return Math.min(1, Math.max(0.2, all.reduce((m, o) => Math.max(m, o.hw), 2.9) / hw)); };
    const p = { long: +long.toFixed(1), booth: +before.toFixed(1), n, apart, g0: +near(0).toFixed(3), g1: +near(1).toFixed(3), fin: +Math.max(8, before - (N > 8 ? 2 * LAST : LAST)).toFixed(1), fout: +Math.max(6, long - before - NEXT).toFixed(1) };
    let sum = 0;
    const list = edges.map((o) => { const s = sum; sum += o.len; return { e: o, from: +s.toFixed(1) }; });
    for (const o of edges) {
      clears.push(...o.pts.slice(1).map((v, k) => [o.pts[k], v, Math.max(hw, o.hw) + 0.3]));
      const r = row(o);
      (r[2] = 0), (r[5] = Math.round(hw * 10)), (r[6] = SPEED), (r[8] = n), (r[14] = 1e6 + Math.round(apart * 100)), (r[11] = r[12] = 0);
      (o.hw = hw), (o.fwd = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * apart));
    }
    // a road that has many lanes before it already is as wide as these
    for (const end of [0, 1]) for (let f = lone(edges[end ? edges.length - 1 : 0], end), q = 0; f && q < 5 && f.fwd.length > 4 && f.hw < f.fwd.length * 1.65; f = lone(f, end), q++) (f.hw = f.fwd.length * 1.7), (row(f)[5] = Math.round(f.hw * 10));
    out.push({ ...p, edges: list });
    // the paint: lines at the edges, short ones between the lanes, and whole ones right before the booths
    const put = (a, b, o, w = 12) => { const [u, v] = [a, b].map((s) => spot(...on(s), o * spread(p, s))); ink.push([u, v, w]); };
    for (let s = 0; s < long - 0.5; s += 4) for (const side of [-1, 1]) put(s, Math.min(long, s + 4), side * (hw - 0.3));
    for (let k = 1; k < n; k++) {
      const o = (k - n / 2) * apart;
      for (let s = before - 26; s < before - 6; s += 4) if (s > 0) put(s, s + 4, o, 15);
      for (let s = before - 26 - 7.5; s > p.fin * 0.45; s -= 7.5) put(s, s + 3, o);
      for (let s = before + 7; s + 3 < long - p.fout * 0.6; s += 7.5) put(s, s + 3, o);
    }
  }
  graph.plazas = out.map((p) => ({ ...p, edges: p.edges.map(({ e, from: s }) => [e.i - from, s]) }));
  const at = ([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`, mine = Map.groupBy(ink, ([a, b]) => at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])), names = new Set(mine.keys());
  for (const [a, b, r] of clears) for (const q of [a, b]) for (const u of [-r, 0, r]) for (const v of [-r, 0, r]) names.add(at([q[0] + u, q[1] + v]));
  for (const name of names) {
    const f = inPublic(`attica/c/${name}.bin`);
    if (!fs.existsSync(f)) continue;
    const c = open(f), [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, M = c.s.mark || [], keep = [];
    for (let k = 0; k < M.length; k += 6) { const x = ox + (M[k] + M[k + 2]) / 2 / Q, z = oz + (M[k + 1] + M[k + 3]) / 2 / Q; if (!clears.some(([a, b, r]) => far(x, z, a, b) < r)) keep.push(...M.slice(k, k + 6)); }
    for (const [a, b, w] of mine.get(name) || []) keep.push(...[a[0] - ox, a[1] - oz, b[0] - ox, b[1] - oz].map((v) => Math.round(v * Q)), w, 0);
    (c.s.mark = Int16Array.from(keep)), write(f, c);
  }
  fs.writeFileSync(file(), JSON.stringify(graph));
  for (const p of out) console.log(nav.at(p.edges[0].e, 0).slice(0, 2).map(Math.round).join(), p.n, 'lanes', p.apart, 'm; long', p.long, 'booth', p.booth, 'opens', p.g0, p.g1, 'streets', p.edges.length);
  console.log(out.length, 'stations,', out.reduce((s, p) => s + p.n, 0), 'booths');
}
