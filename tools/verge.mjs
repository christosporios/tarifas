// Roads out of town have no pavement, but dry grass and gravel beside the asphalt. The map gives a pavement to every main road that is not a fast one.
//   CITY_ID=larissa node tools/verge.mjs        works on the map as it is, and may run as often as one likes. `verges` in tools/cities/<id>.mjs says where: { names, box: [west, north, east, south] }. After widen.mjs, before lonely, thinned, railside, poles and pieces
//   graph.json   that nobody walks there
//   c/*.bin      the pavement becomes ground
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { ctDifference, ctIntersection, op, orient, ribbons, SC, toC, tree, triangles } from './clip.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { open, Town, whole, write } from './halfup.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, TO = SC / Q; // stored units per metre, and how many of clipper's go into one of them
const LEFT = 0.6; // metres beside the kerb, as beside the fast roads in tools/build-map.mjs
const REACH = 4.2; // metres from the kerb: the pavement of the map was never wider

/** Is that street one with a bare verge? */
export function bare(nav, e) {
  if (e.one || !PLACE.verges) return false;
  const [x, z] = nav.at(e, e.len / 2);
  return PLACE.verges.some(({ names, box: [w, n, o, s] }) => names.test(nav.names[e.name]?.[0] || '') && x > w && x < o && z > n && z < s);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), file = inPublic('map/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), roads = nav.edges.filter((e) => e && bare(nav, e)), town = new Town(), pieces = new Set();
  for (const e of roads) {
    (graph.edges[e.i][10] = LEFT * 10), (graph.edges[e.i][12] = 0);
    for (let s = 0; s <= e.len; s += 4) { const [x, z] = nav.at(e, s); for (const u of [-12, 12]) for (const v of [-12, 12]) pieces.add(`${Math.floor((x + u - X0) / CHUNK)}_${Math.floor((z + v - Z0) / CHUNK)}`); }
  }
  let m2 = 0;
  for (const name of pieces) for (const f of town.files.get(name) || []) {
    const [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, c = open(f), P = c.s.walkP, I = c.s.walkI;
    if (!I) continue;
    const near = (e) => e.pts.some(([x, z], k) => { const [a, b] = e.pts[Math.max(0, k - 1)]; return Math.max(x, a) > ox - 20 && Math.min(x, a) < ox + CHUNK + 20 && Math.max(z, b) > oz - 20 && Math.min(z, b) < oz + CHUNK + 20; });
    const strip = (list, more) => ribbons(list.map((e) => [toC(e.pts, ox, oz), e.hw + more(e)])), own = strip(roads.filter(near), () => REACH), others = strip(nav.edges.filter((e) => e && e.cls < 6 && !roads.includes(e) && near(e)), (e) => e.walk);
    if (!own.length) continue;
    const zone = others.length ? op(ctDifference, own, others) : own, stay = [], gone = [];
    const cut = (polys, to) => { for (const { outer, holes } of polys) for (const v of triangles(outer.map((p) => [p.X, p.Y]), holes.map((h) => h.map((p) => [p.X, p.Y])))) to.push(v.map((p) => p.map((n) => Math.round(n / TO)))); };
    for (let k = 0; k < I.length; k += 3) {
      const t = [0, 1, 2].map((q) => [P[I[k + q] * 2], P[I[k + q] * 2 + 1]]), T = [orient(t.map(([x, z]) => ({ X: x * TO, Y: z * TO })))];
      if (!op(ctIntersection, T, zone).length) stay.push(t);
      else cut(tree(ctIntersection, T, zone), gone), cut(tree(ctDifference, T, zone), stay);
    }
    const size = gone.reduce((s, [a, b, d]) => s + Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2 / Q / Q, 0);
    if (size < 0.1) continue;
    const put = (layer, list, had = [[], []]) => {
      const pos = [...had[0]], idx = [...had[1]], at = new Map(), vert = ([x, z]) => { const k = x * 65536 + z; if (!at.has(k)) at.set(k, pos.push(x, z) / 2 - 1); return at.get(k); };
      for (const [a, b, d] of list) { const turn = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (turn) idx.push(vert(a), ...(turn > 0 ? [vert(d), vert(b)] : [vert(b), vert(d)])); }
      (c.s[layer + 'P'] = Int16Array.from(pos)), (c.s[layer + 'I'] = pos.length / 2 > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx));
    };
    (m2 += size), put('walk', stay), put('ground', gone, [c.s.groundP || [], c.s.groundI || []]);
    write(f, c);
  }
  fs.writeFileSync(file, JSON.stringify(graph));
  console.log(`${roads.length} streets without a pavement, ${Math.round(m2)} m² of it are bare ground now`);
}
