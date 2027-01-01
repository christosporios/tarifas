// Περίπτερα where a map has next to none: on the wide pavements by the corners of main streets, as they stand in every Greek town.
import * as G from './geo.mjs';

const WIDE = 2.8, DEEP = 1.1, FREE = 1; // metres: a cabin, half of how deep it is, and what stays free on both sides of it
const AWNING = 1.3; // that much more of its roof hangs over on each side

/** edges, nodes: the streets. along(pts, d): a point and the way there. inside(x, z): is there a house? kerb(x, z): metres to the nearest one, less than nothing on the asphalt. known: those that the map has, as { x, z }. stops: [x, z] of the bus stops.
    many: how many at most. apart(x, z): metres from one to the next. Returns them as build-map.mjs wants them: { x, z, a, w, name, kind }. */
export function corners({ edges, nodes, along, inside, kerb, known, stops, many, apart, log }) {
  const found = [], set = [...known], near = (list, x, z, r) => list.some((p) => Math.hypot((p.x ?? p[0]) - x, (p.z ?? p[1]) - z) < r);
  for (const e of edges) {
    if (e.cls > 3 || !e.main || e.walk < 2 * DEEP + FREE || e.len < 45 || /^(?!no$)./.test(e.tags?.bridge || e.tags?.tunnel || '')) continue;
    for (const from of [0, 1]) for (const side of [-1, 1]) {
      const n = nodes[from ? e.b : e.a], back = 9 + Math.max(...n.e.map((q) => q.hw)) + 5 * G.rnd(e.i, side, 401 + from);
      if (e.len < back * 2) continue;
      const [x, z, dx, dz] = along(e.pts, from ? e.len - back : back), o = side * (e.hw + 0.15 + DEEP + AWNING), px = x - dz * o, pz = z + dx * o;
      // its front looks at the houses, its back at the cars, and no part of its awning hangs over them. Whether this is an island in the middle of an avenue, kiosks-back.mjs asks
      found.push({ x: px, z: pz, a: Math.atan2(dz, dx) + (side > 0 ? 0 : Math.PI), dx, dz, side, dice: G.rnd(e.i, from * 2 + (side > 0), 409) + 0.35 * (e.cls - 1) });
    }
  }
  found.sort((a, b) => a.dice - b.dice);
  const out = [];
  for (const { x, z, a, dx, dz, side } of found) {
    if (out.length >= many) break;
    if (near(set, x, z, apart(x, z)) || near(stops, x, z, 16)) continue;
    const free = [-1, -0.5, 0, 0.5, 1].every((u) => {
      const w = u * (WIDE / 2 + AWNING), at = (v) => [x + dx * w - dz * side * v, z + dz * w + dx * side * v];
      return !inside(...at(DEEP + FREE)) && !inside(...at(0)) && kerb(...at(-DEEP)) > 0.35 && kerb(...at(DEEP)) > 0.5;
    });
    if (!free) continue;
    const k = { x, z, a, w: WIDE, name: '', kind: 3 };
    out.push(k), set.push(k);
  }
  log('kiosks at corners', out.length, 'besides', known.length);
  return out;
}
