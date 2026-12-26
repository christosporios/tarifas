// Where the traffic lights are. The map data has a point for every light, mostly at the stop line; the game has lit junctions, and lit
// crossings in the middle of a block. Where cars wait for them follows from the streets: see lights() in src/game/nav.js.
import { Nav } from '../src/game/nav.js';

const REACH = 32; // metres: a light this far before a junction belongs to it
const LIT = 45; // and this far before one that has lights anyway
const BEHIND = 14; // a crossing just after a junction belongs to that junction

/** Marks nodes of the graph with lights (sig), what they belong to (cl) and the way of the main road there (axis). May cut streets in two, so
    `edges` and `nodes` can grow. graph: what graph.json will say, as far as it is known. unlit: places [x, z] where a crossing for people says that it
    has lights, and drivers know of none. Returns the finished street network. */
export function lights({ els, nodes, edges, P, nearestEdge, graph, unlit = [], log }) {
  const count = { signals: 0, paths: 0, junction: 0, near: 0, crossing: 0, service: 0, nowhere: 0 };
  const lit = (n) => (n.sig = 1);
  /** The next real junction down the street, however many bits it comes in. against: one-way signs do not matter. */
  const ahead = (e, dir, d, against) => {
    for (let k = 0; k < 8 && d < 60; k++) {
      const id = dir > 0 ? e.b : e.a, n = nodes[id];
      if (n.deg > 2) return { n, d };
      const o = n.deg === 2 && n.e.find((q) => q !== e && q.cls < 6);
      if (!o || (!against && o.one && o.a !== id)) return null;
      (e = o), (dir = o.a === id ? 1 : -1), (d += o.len);
    }
    return null;
  };
  const cut = (e, k, t) => { // metres from the start
    let s = 0;
    for (let q = 1; q <= k; q++) s += Math.hypot(e.pts[q][0] - e.pts[q - 1][0], e.pts[q][1] - e.pts[q - 1][1]) * (q < k ? 1 : t);
    return s;
  };

  const loose = [], found = [];
  for (const el of els.values()) if (el.type === 'node' && el.tags?.highway === 'traffic_signals') found.push({ p: P(el), t: el.tags });
  count.signals = found.length;
  // a crossing with lights for people that has no point for the light: a path across the street, or a point that only says so
  for (const el of els.values()) {
    const t = el.tags || {};
    if (t.highway === 'traffic_signals' || (t.crossing !== 'traffic_signals' && t['crossing:signals'] !== 'yes')) continue;
    for (const p of el.type === 'node' ? [P(el)] : (el.geometry || []).map(P)) {
      if (!nearestEdge(...p, 0.6, (e) => e.cls < 6) || found.some((f) => Math.hypot(f.p[0] - p[0], f.p[1] - p[1]) < 25) || unlit.some(([x, z]) => Math.hypot(x - p[0], z - p[1]) < 10)) continue;
      found.push({ p, t: {} });
      count.paths++;
    }
  }
  for (const { p: [x, z], t } of found) {
    const any = nearestEdge(x, z, 6), hit = any && (any.e.cls < 6 ? any : nearestEdge(x, z, 6, (e) => e.cls < 6 && !e.priv));
    if (!hit) {
      count[any ? 'service' : 'nowhere']++;
      continue;
    }
    const { e } = hit, s = cut(e, hit.k, hit.t), way = e.one ? 'forward' : t['traffic_signals:direction'], dirs = way === 'forward' ? [1] : way === 'backward' ? [-1] : [1, -1];
    let best = null;
    const offer = (h, cost) => h && (!best || cost < best.cost) && (best = { n: h.n, cost });
    for (const dir of dirs) {
      const to = dir > 0 ? e.len - s : s, h = ahead(e, dir, to);
      if (h && h.d <= REACH) offer(h, h.d);
      if (dirs.length > 1) continue;
      const b = ahead(e, -dir, e.len - to, true);
      if (b && b.d <= BEHIND) offer(b, 8 + b.d * 1.5);
    }
    if (best) lit(best.n), count.junction++;
    else loose.push({ e, s, dirs });
  }

  // what is left stands in the middle of a block, unless the junction further on has turned out to have lights
  const cuts = new Map();
  for (const { e, s, dirs } of loose) {
    if (dirs.some((dir) => { const h = ahead(e, dir, dir > 0 ? e.len - s : s); return h && h.d <= LIT && h.n.sig; })) { count.near++; continue; }
    if (!e.main || e.a === e.b) { count.service++; continue; }
    count.crossing++;
    cuts.has(e) ? cuts.get(e).push(s) : cuts.set(e, [s]);
  }
  let crossings = 0;
  for (const [e, list] of cuts) {
    // the two directions often have a light each: one crossing
    const spots = [];
    for (const s of list.sort((a, b) => a - b)) spots.length && s - spots.at(-1).at(-1) < 25 ? spots.at(-1).push(s) : spots.push([s]);
    for (const spot of spots.reverse()) { // from the far end, so that the first bit keeps its number
      const s = spot.reduce((a, b) => a + b, 0) / spot.length, end = s < 14 ? nodes[e.a] : e.len - s < 14 ? nodes[e.b] : null;
      crossings++;
      if (end && end.deg === 2) lit(end);
      else split(e, s);
    }
  }
  function split(e, s) {
    let k = 1, d = s;
    for (; k < e.pts.length - 1; k++) {
      const l = Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][1] - e.pts[k - 1][1]);
      if (d <= l) break;
      d -= l;
    }
    const a = e.pts[k - 1], b = e.pts[k], t = d / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const id = nodes.length, rest = { ...e, i: edges.length, a: id, pts: [p, ...e.pts.slice(k)], len: e.len - s }, far = nodes[e.b];
    far.e[far.e.indexOf(e)] = rest;
    Object.assign(e, { b: id, pts: [...e.pts.slice(0, k), p], len: s });
    nodes.push({ x: p[0], z: p[1], e: [e, rest], deg: 2, sig: 1 });
    edges.push(rest);
  }

  // an avenue with a strip down the middle is two streets, and the lights are for both
  const heading = (e) => { const a = e.pts[0], b = e.pts.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  let twins = 0;
  nodes.forEach((U, i) => {
    if (U.sig || U.deg < 3) return;
    for (const link of U.e) {
      const N = nodes[link.a === i ? link.b : link.a];
      if (link.cls > 5 || link.len > 26 || N.sig !== 1 || N.deg < 3) continue;
      const sides = (n) => n.e.filter((e) => e !== link && e.one && e.cls < 5 && e.name && e.name !== link.name).map((e) => [e, ...heading(e)]);
      if (sides(U).some(([e, x, z]) => e.b === i && sides(N).some(([o, u, w]) => o.name === e.name && x * u + z * w < -0.5))) {
        (U.sig = 2), twins++; // not 1: this does not go on down the side street
        break;
      }
    }
  });
  for (const n of nodes) if (n.sig) n.sig = 1;

  const group = () => {
    const all = nodes.filter((n) => n.sig);
    for (const n of all) n.cl = 0;
    let cluster = 0;
    for (const n of all) {
      if (n.cl) continue;
      n.cl = ++cluster;
      const st = [n], mine = [n];
      while (st.length) {
        const a = st.pop();
        for (const b of all) if (!b.cl && Math.hypot(a.x - b.x, a.z - b.z) < 38) (b.cl = cluster), st.push(b), mine.push(b);
      }
      // Main axis = direction of the most important road through the cluster.
      let top = null;
      for (const a of mine) for (const e of a.e) if (!top || e.cls < top.cls || (e.cls === top.cls && e.len > top.len)) top = e;
      const p = top.pts, axis = Math.atan2(p.at(-1)[1] - p[0][1], p.at(-1)[0] - p[0][0]);
      for (const a of mine) a.axis = axis;
    }
    return [all.length, cluster];
  };
  // where nobody can wait between a side street and the lights, the light has to be before the side street: that is lit as well
  let close = 0, sizes, nav;
  for (let k = 0; ; k++) {
    sizes = group();
    nav = new Nav().read(graph());
    const more = [...nav.tight].filter((i) => !nodes[i].sig);
    if (k === 2 || !more.length) break;
    for (const i of more) lit(nodes[i]), close++;
  }
  log(`signals in the map data ${count.signals}, and ${count.paths} on crossings only: ${count.junction} at junctions, ${count.near} before one with lights anyway, ${count.crossing} on ${crossings} crossings; left out ${count.service} on service roads, ${count.nowhere} nowhere near a road`);
  log(`lit nodes ${sizes[0]} (${twins} for the other side of an avenue, ${close} right before the lights) in ${sizes[1]} groups; cars wait in ${nav.stops.length} places, too short a street to wait in ${nav.tight.size}`);
  return nav;
}
