// Landmarks that mappers have modelled part by part in OpenStreetMap (Parliament, the University, the Parthenon...).
// Writes landmarks.json; the plain outlines keep only their collision walls (style 6).
import fs from 'node:fs';
import * as G from './geo.mjs';

export const MODELLED = 6;
const SHAPES = ['flat', 'gabled', 'hipped', 'skillion', 'round', 'dome', 'pyramidal', 'round_skillion'];
const COMPASS = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
const NAMED = { white: 'ffffff', black: '101010', grey: '808080', gray: '808080', beige: 'e8dcc0', brown: '8b5a3c', red: 'b04030', yellow: 'e8cf80', orange: 'd89050', green: '4a7a4a', blue: '4a6a9a', silver: 'c0c0c0', lightgrey: 'd3d3d3', lightgray: 'd3d3d3', darkgray: '707070', darkgrey: '707070', tan: 'd2b48c', cream: 'f2e8cf', maroon: '7a3028' };
const colour = (c, fallback) => {
  if (!c) return fallback;
  c = c.trim().toLowerCase().split(';')[0];
  if (NAMED[c]) return parseInt(NAMED[c], 16);
  const m = c.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/);
  if (!m) return fallback;
  return parseInt(m[1].length === 3 ? [...m[1]].map((q) => q + q).join('') : m[1], 16);
};

/** mapped: for a city that takes them together with recipes of its own (`parts` in its PLACE): which ones it takes, and what they look like where the map does not say. */
export function landmarks(els, buildings, { stitch, P, H, file, log, mapped }) {
  const ringsOf = (e) => {
    if (e.type === 'way') return e.geometry?.length > 3 ? [e.geometry.slice(0, -1).map(P)] : [];
    const ways = (e.members || []).filter((m) => m.type === 'way' && m.geometry);
    const outer = stitch(ways.filter((m) => m.role !== 'inner').map((m) => m.geometry)).sort((a, b) => Math.abs(G.ringArea(b)) - Math.abs(G.ringArea(a)));
    return outer.length ? [outer[0], ...stitch(ways.filter((m) => m.role === 'inner').map((m) => m.geometry))] : [];
  };
  const box = (r) => r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
  const hosts = new G.Hash(60), parts = [];
  for (const e of els.values()) {
    const t = e.tags || {}, isPart = t['building:part'] && t['building:part'] !== 'no';
    if (e.type === 'node' || (!isPart && !t.building)) continue;
    const rings = ringsOf(e);
    if (!rings.length) continue;
    const bb = box(rings[0]), o = { e, t, rings, bb, area: Math.abs(G.ringArea(rings[0])), parts: [] };
    if (isPart) parts.push(o);
    else hosts.insert(...bb, o);
  }
  const owners = new Set(), loose = [];
  for (const p of parts) {
    let x = 0, z = 0;
    for (const q of p.rings[0]) (x += q[0] / p.rings[0].length), (z += q[1] / p.rings[0].length);
    const host = [...hosts.query(x, z, x, z)].filter((h) => x > h.bb[0] - 1 && x < h.bb[2] + 1 && z > h.bb[1] - 1 && z < h.bb[3] + 1)
      .sort((a, b) => (b.t['building:part'] === 'no') - (a.t['building:part'] === 'no') || a.area - b.area)[0];
    if (host) host.parts.push(p), owners.add(host);
    else if (mapped) loose.push([p, x, z]);
  }
  // what stands in no outline that is a building, such as the walks between the towers of a bridge: those near each other are one
  while (loose.length) {
    const near = [loose.pop()];
    for (const [, x, z] of near) for (let k = loose.length; k--; ) if (Math.hypot(loose[k][1] - x, loose[k][2] - z) < 45) near.push(...loose.splice(k, 1));
    const all = near.map(([p]) => p), bb = [0, 1, 2, 3].map((k) => Math[k < 2 ? 'min' : 'max'](...all.map((p) => p.bb[k]))), largest = all.toSorted((a, b) => b.area - a.area)[0];
    owners.add({ e: largest.e, t: { ...largest.t, name: all.find((p) => p.t.name)?.t.name || '' }, rings: largest.rings, bb, area: largest.area, parts: all });
  }
  const byId = new Map(buildings.map((b) => [b.id, b]));
  const out = [];
  for (const h of owners) {
    const look = mapped?.take(h.t, h.parts, h.e.type[0] + h.e.id, h.area);
    if (mapped ? !look : h.parts.length < 8) continue;
    const t = h.t, body = byId.get(h.e.type[0] + h.e.id);
    const cover = h.parts.reduce((s, p) => s + ((parseFloat(p.t.min_height) || 0) < 3 ? p.area : 0), 0) / h.area;
    if (body && (cover > 0.45 || look?.whole)) body.style = MODELLED;
    const ring = h.rings[0], base = ring.reduce((s, q) => s + H(q[0], q[1]), 0) / ring.length + 0.14;
    const cx = Math.round((h.bb[0] + h.bb[2]) / 2), cz = Math.round((h.bb[1] + h.bb[3]) / 2);
    const own = colour(t['building:colour'], look?.wall ?? 0xe9dfc8), ownRoof = colour(t['roof:colour'], look?.roof ?? null);
    const old = /archaeological|ruins|monument/.test(t.historic || '') || /Ναός Ηφαίστου|Στοά|Αέρηδες|Παρθενών|Ερέχθ|Προπύλ/.test(t.name || '');
    const church = t.amenity === 'place_of_worship' || /church|cathedral|chapel/.test(t.building);
    // sparsely modelled buildings get windows painted on: 1 rows of tall windows, 2 arched church lights, 3 glass bands
    const win = look ? look.win : h.parts.length > 90 || old ? 0 : church ? 2 : /Μουσείο Ακρόπολης/.test(t.name || '') ? 3 : 1;
    const list = h.parts.map((p) => {
      const q = p.t, top = parseFloat(q.height) || (parseFloat(q['building:levels']) || 1) * 3.3;
      const min = parseFloat(q.min_height) || (parseFloat(q['building:min_level']) || 0) * 3.3;
      const shape = Math.max(0, SHAPES.indexOf(q['roof:shape'] === 'onion' ? 'dome' : q['roof:shape'] || 'flat'));
      const w = Math.min(p.bb[2] - p.bb[0], p.bb[3] - p.bb[1]);
      let rh = shape ? parseFloat(q['roof:height']) || (parseFloat(q['roof:levels']) || 0) * 3 || (shape === 5 ? w / 2 : w * 0.22) : 0;
      rh = Math.min(rh, top - min);
      const d = q['roof:direction'], dir = d === undefined ? -1 : COMPASS[d] ?? (parseFloat(d) || 0);
      let wall = colour(q['building:colour'] || q.colour, own);
      if (old && (wall & 255) > 215) wall = 0xecd8b2; // Pentelic marble goes honey-coloured with age
      return [
        Math.round(min * 100), Math.round(top * 100), shape, Math.round(rh * 100), dir, q['roof:orientation'] === 'across' ? 1 : 0, wall,
        colour(q['roof:colour'], ownRoof ?? (shape && !old ? 0x9a5a40 : wall)),
        p.rings.map((r, i) => {
          r = r.filter((a, k) => Math.hypot(a[0] - r[(k + r.length - 1) % r.length][0], a[1] - r[(k + r.length - 1) % r.length][1]) > 0.012);
          if (G.ringArea(r) > 0 !== (i === 0)) r = r.slice().reverse();
          return r.flatMap((a) => [Math.round((a[0] - cx) * 100), Math.round((a[1] - cz) * 100)]);
        }).filter((r) => r.length >= 6),
        ...(look?.pat ? [look.pat(q, min, top, wall)] : []),
      ];
    }).filter((p) => p[8].length && p[1] > p[0]);
    out.push({ name: t.name || '', x: cx, z: cz, y: +base.toFixed(2), win, ...(look?.seen && { seen: look.seen }), parts: list });
  }
  if (mapped?.tower) { // towers that are one outline and a height: all that stand in one square together
    const squares = new Map(), had = new Set([...owners].map((h) => h.e.type[0] + h.e.id));
    for (const b of buildings) {
      const look = b.style !== MODELLED && mapped.tower(els.get(`${b.id}`.split('+')[0])?.tags || {}, b, had.has(b.id)), k = `${Math.floor(b.cx / 250)}_${Math.floor(b.cz / 250)}`;
      if (look) squares.has(k) ? squares.get(k).push([b, look]) : squares.set(k, [[b, look]]);
    }
    for (const [k, all] of squares) {
      const [x, z] = k.split('_').map((v) => v * 250 + 125), y = Math.min(...all.map(([b]) => H(b.cx, b.cz))), parts = [];
      for (const [b, blocks] of all) {
        const up = H(b.cx, b.cz) - y;
        (b.style = MODELLED), (b.towered = true);
        for (const { ring = b.rings, from = -2, to, wall, roof = wall, pat, shape = 0, rh = 0 } of blocks) parts.push([Math.round((from + up) * 100), Math.round((to + up) * 100), shape, Math.round(rh * 100), -1, 0, wall, roof, ring.map((r) => r.flatMap((a) => [Math.round((a[0] - x) * 100), Math.round((a[1] - z) * 100)])), pat]);
      }
      out.push({ name: `towers ${k}`, x, z, y: +y.toFixed(2), win: 0, parts });
    }
    log('towers of one outline', [...squares.values()].flat().length, 'in', squares.size, 'squares');
  }
  fs.writeFileSync(file, JSON.stringify(out));
  log('modelled landmarks', out.length, 'parts', out.reduce((s, l) => s + l.parts.length, 0), out.map((l) => l.name).filter(Boolean).slice(0, 40).join(', '));
}
