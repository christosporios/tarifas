// The southern suburbs, Piraeus to Glyfada: a second sheet of the map, in public/south/, that joins on to the centre in public/map/ without
// changing it. Built with `node tools/build-map.mjs --south`, from the raw data of both and the street network of the centre as it is.
// Whoever knows only the centre loses nothing: every street, junction, name and group of lights there keeps its number, and new ones follow.
import fs from 'node:fs';
import path from 'node:path';
import * as G from './geo.mjs';

/** What one build looks at. */
export const { WHOLE } = G;
// The centre was made from data that ends here (see fetch-osm.mjs): its last row of chunks in the south, and the first column in the west, are half empty.
const LAST = { x: G.toX(23.6855), z: G.toZ(37.9475) };
/** The chunks this sheet has: all that the centre lacks, and those it has only half of. */
export const ours = (i, j) => i >= G.SOUTH.i0 && i < G.SOUTH.i0 + G.SOUTH.ni && j >= G.SOUTH.j0 && j < G.SOUTH.j0 + G.SOUTH.nj && (i <= 0 || j >= G.NCZ - 1);
export const chunkOf = (x, z) => [Math.floor((x - G.X0) / G.CHUNK), Math.floor((z - G.Z0) / G.CHUNK)];
export const isOurs = (x, z) => ours(...chunkOf(x, z));
/** Whether there is any map at a place: the data reaches further out than the chunks. */
export function drawn(x, z) {
  const [i, j] = chunkOf(x, z);
  return (i >= 0 && i < G.CENTRE.ni && j >= 0 && j < G.CENTRE.nj) || ours(i, j);
}
/** Is that a place the centre's data knew about. */
export const known = (x, z) => x > LAST.x && z < LAST.z;

const dm = (v) => Math.round(v * 10);
const at = (p) => dm(p[0]) + ',' + dm(p[1]);

/** Streets of the whole area, renumbered so that the centre's are the ones in its graph.json. `edges` and `nodes` as in build-map.mjs. */
export function join({ base, names, nodes, edges, log }) {
  const count = { same: 0, cut: 0, kept: 0, older: 0, added: 0 };
  const line = (e) => e.pts.map(at).join(' ');
  const free = new Map();
  for (const e of edges) { const k = line(e); free.has(k) ? free.get(k).push(e) : free.set(k, [e]); }
  const old = base.edges.map(([a, b, cls, name, one, hw, speed, main, lanes, flat, walk, park, sides, own = 0], i) => {
    const pts = [];
    for (let k = 0; k < flat.length; k += 2) pts.push([flat[k] / 10, flat[k + 1] / 10]);
    return { i, a, b, pts, cls, name, one, hw: hw / 10, speed, main, lanes, walk: walk / 10, park: park / 10, sides, bus: own & 3, wire: own >> 2, priv: !main, tags: {}, gap: (hw + walk) / 10, len: pts.reduce((l, p, k) => (k ? l + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0) };
  });
  const place = new Map(), result = old.map((o) => { // which junction of ours is which of the centre's
    const e = free.get(line(o))?.shift();
    if (!e) return null;
    count.same++;
    place.set(e.a, o.a), place.set(e.b, o.b);
    return e;
  });
  const left = new Set([...free.values()].flat()), begins = new Map();
  for (const e of left) { const k = at(e.pts[0]); begins.has(k) ? begins.get(k).push(e) : begins.set(k, [e]); }
  // a street that ran on past the data without a junction, because the side streets out there were not in it: it keeps its number for the end that was known
  const onto = (p, o) => o.pts.some((q, k) => {
    if (!k) return false;
    const r = o.pts[k - 1], dx = q[0] - r[0], dz = q[1] - r[1], t = Math.min(1, Math.max(0, ((p[0] - r[0]) * dx + (p[1] - r[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(r[0] + dx * t - p[0], r[1] + dz * t - p[1]) < 0.2;
  });
  for (const o of old) {
    if (result[o.i] || o.pts.every((p) => known(...p))) continue;
    const chain = [], end = at(o.pts.at(-1));
    for (let p = at(o.pts[0]); chain.length < 40; ) {
      const e = (begins.get(p) || []).find((e) => left.has(e) && !chain.includes(e) && e.pts.every((q) => onto(q, o)));
      if (!e) break;
      chain.push(e), (p = at(e.pts.at(-1)));
      if (p === end) break;
    }
    if (!chain.length || at(chain.at(-1).pts.at(-1)) !== end) continue;
    const first = known(...o.pts[0]), keep = first || !known(...o.pts.at(-1)) ? chain[0] : chain.at(-1);
    result[o.i] = keep;
    left.delete(keep);
    count.cut++;
    // where people and parked cars fit was measured on the whole street: what is left of it has the same width
    Object.assign(keep, { cutFrom: o });
    if (keep === chain[0]) place.set(keep.a, o.a);
    if (keep === chain.at(-1)) place.set(keep.b, o.b);
  }
  // junctions: those of the centre first
  const spots = new Map(base.nodes.map(([x, z], i) => [x + ',' + z, i])), all = base.nodes.map(([x, z, cl, axis]) => ({ x: x / 10, z: z / 10, e: [], ...(cl && { sig: 1, cl, axis }) }));
  const extra = new Map(), group = new Map(); // of lights
  nodes.forEach((n, i) => { const o = all[place.get(i) ?? spots.get(at([n.x, n.z]))]; if (n.sig && o?.sig && !group.has(n.cl)) group.set(n.cl, o.cl); });
  let last = Math.max(...base.nodes.map((n) => n[2] || 0));
  const light = (n, from) => { if (!group.has(from.cl)) group.set(from.cl, ++last); Object.assign(n, { sig: 1, cl: group.get(from.cl), axis: from.axis }); };
  const node = (i) => {
    const n = nodes[i];
    let id = place.get(i) ?? extra.get(i) ?? spots.get(at([n.x, n.z]));
    if (id === undefined) (id = all.length), all.push({ x: n.x, z: n.z, e: [] });
    extra.set(i, id);
    const o = all[id];
    if (n.sig && !o.sig && (id >= base.nodes.length || isOurs(n.x, n.z))) light(o, n);
    return id;
  };
  const words = base.names.map((n) => n.slice()), index = new Map(words.map((n, i) => [n[0], i]));
  const called = (i) => { const n = names[i]; if (!index.has(n[0])) index.set(n[0], words.length), words.push(n); return index.get(n[0]); };
  const mine = (e) => e.pts.every((p) => isOurs(...p));
  const out = old.map((o) => {
    const e = result[o.i];
    if (!e) { count.kept++; return Object.assign(o, { keeps: o.sides, wasMain: o.main }); } // the centre's data was a little older or newer
    const whole = !e.cutFrom && !mine(e);
    // a street that chunks of the centre have drawn stays as wide as they drew it
    Object.assign(e, { i: o.i, name: o.name, a: node(e.a), b: node(e.b) }, !mine(e) && { hw: o.hw, walk: o.walk, park: o.park, gap: o.gap }, whole && { cls: o.cls, one: o.one, speed: o.speed, lanes: o.lanes, bus: o.bus, wire: o.wire });
    e.keeps = whole ? o.sides : undefined;
    e.wasMain = o.main;
    return e;
  });
  for (const e of edges) {
    if (!left.has(e)) continue;
    if (e.pts.every((p) => known(...p))) { count.older++; continue; }
    Object.assign(e, { i: out.length, name: called(e.name), a: node(e.a), b: node(e.b) });
    out.push(e);
    count.added++;
  }
  for (const e of out) all[e.a].e.push(e), all[e.b].e.push(e);
  for (const n of all) n.deg = n.e.filter((e) => e.cls < 6).length;
  log(`joined to the centre: ${count.same} of its ${old.length} streets as they are, ${count.cut} cut at a new junction, ${count.kept} kept without a match, ${count.older} left out for being only in the newer data, ${count.added} added; junctions ${base.nodes.length} + ${all.length - base.nodes.length}, names ${base.names.length} + ${words.length - base.names.length}`);
  return { names: words, nodes: all, edges: out };
}

/** The pieces of the map know streets by their number, and so do the dice for the cars and trees along them. So what the last map had keeps the number that it had there, and what is new comes
    after it, or where something is gone. last: graph.json of this sheet as it is now. Changes nodes and edges, and the numbers in them. */
export function steady({ base, last, names, nodes, edges, log }) {
  /** list in the order of the last map: from `n` on each one goes to where its key stood. Says where each has come from. */
  const settle = (list, n, was, key) => {
    const free = new Map(), out = list.slice(0, n), left = [];
    was.forEach((k, i) => (free.has(k) ? free.get(k).push(n + i) : free.set(k, [n + i])));
    out.length = list.length;
    for (const v of list.slice(n)) { const i = free.get(key(v))?.shift(); i < list.length ? (out[i] = v) : left.push(v); }
    for (let i = n; i < out.length; i++) out[i] ??= left.shift();
    return out;
  };
  const words = settle(names, base.names.length, last.names.map((w) => w[0]), (w) => w[0]), spots = settle(nodes, base.nodes.length, last.nodes.map(([x, z]) => x + ',' + z), (n) => at([n.x, n.z]));
  const streets = settle(edges, base.edges.length, last.edges.map((e) => e[9].join()), (e) => e.pts.flatMap((p) => p.map(dm)).join()), word = new Map(words.map((w, i) => [w, i])), spot = new Map(spots.map((n, i) => [n, i]));
  // and the groups of lights
  const most = Math.max(...base.nodes.map((n) => n[2] || 0)), lit = new Map(), taken = new Set();
  spots.forEach((n, i) => { const [x, z, cl] = last.nodes[i - base.nodes.length] || []; if (n.sig && n.cl > most && cl > most && at([n.x, n.z]) === x + ',' + z && !lit.has(n.cl) && !taken.has(cl)) lit.set(n.cl, cl), taken.add(cl); });
  let next = most;
  for (const n of spots) if (n.sig && n.cl > most && !lit.has(n.cl)) { do next++; while (taken.has(next)); lit.set(n.cl, next); }
  for (const n of spots) if (lit.has(n.cl)) n.cl = lit.get(n.cl);
  const moved = streets.filter((e, i) => e.i !== i).length;
  for (const [i, e] of streets.entries()) Object.assign(e, { i, a: spot.get(nodes[e.a]), b: spot.get(nodes[e.b]), name: word.get(names[e.name]) });
  log('streets that got back the number of the last map', moved);
  return { names: words, nodes: spots, edges: streets };
}

/** What graph.json of this sheet says: what comes after the centre's own, and what is different there now that streets go on. */
export function sheetOf(full, base) {
  const differ = (list, was) => list.slice(0, was.length).flatMap((v, i) => (JSON.stringify(v) === JSON.stringify(was[i]) ? [] : [[i, v]]));
  return {
    after: [base.names.length, base.nodes.length, base.edges.length],
    names: full.names.slice(base.names.length), nodes: full.nodes.slice(base.nodes.length), edges: full.edges.slice(base.edges.length),
    now: { nodes: differ(full.nodes, base.nodes), edges: differ(full.edges, base.edges) },
    ...(full.tram && { tram: full.tram }),
  };
}

/** Those of the stops that the centre does not have already. Its streets that are different now have their own here. */
export function newStops(all, base, { now }) {
  const at = ([e, side, d]) => [e, side, d].join(), had = new Set(base.map(at)), fresh = new Set(now.edges.map(([i]) => i));
  return all.filter((s) => fresh.has(s[0]) || !had.has(at(s)));
}

/** Which points of a grid the centre says the height of. */
export function ofCentre({ x0, z0, nx }) {
  const C = G.CENTRE, a = (C.x0 - x0) / G.CELL, b = (C.z0 - z0) / G.CELL;
  return (k) => { const i = k % nx - a, j = Math.floor(k / nx) - b; return i >= 0 && j >= 0 && i < C.nx && j < C.nz; };
}

/** Where the two sheets meet: the centre's heights are what they are, and the south's run into them. Changes `h`. */
export function meet(h, grid, centre) {
  const { x0, z0, nx, nz } = grid, C = G.CENTRE, o = [(C.x0 - x0) / G.CELL, (C.z0 - z0) / G.CELL], on = ofCentre(grid);
  const old = (i, j) => centre[(j - o[1]) * C.nx + i - o[0]] / 10, was = h.slice(), REACH = 14; // cells
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      if (on(k)) { h[k] = old(i, j); continue; }
      const a = Math.min(Math.max(i, o[0]), o[0] + C.nx - 1), b = Math.min(Math.max(j, o[1]), o[1] + C.nz - 1), t = 1 - Math.hypot(a - i, b - j) / REACH;
      if (t > 0) h[k] += (old(a, b) - was[b * nx + a]) * t * t * (3 - 2 * t);
      h[k] = Math.round(h[k] * 10) / 10;
    }
}
/** What the southern sheet covers, out of a grid over both. */
export function part(v, { i0, j0, nx }) {
  const { nx: w, nz: d } = G.SOUTH, a = ((G.SOUTH.i0 - i0) * G.CHUNK) / G.CELL, b = ((G.SOUTH.j0 - j0) * G.CHUNK) / G.CELL, out = new v.constructor(w * d);
  for (let j = 0; j < d; j++) out.set(v.subarray((b + j) * nx + a, (b + j) * nx + a + w), j * w);
  return out;
}

export const ATHENS = 1370736;
/** The municipalities, without Athens if this is its south: its addresses are in the centre's sheet. */
export const towns = (raw, stitch) => JSON.parse(fs.readFileSync(path.join(raw, 'boundary.json'), 'utf8')).elements.filter((e) => e.type === 'relation' && e.id !== ATHENS)
  .map((e) => ({ name: (e.tags.name || '').replace(/^Δήμος /, ''), en: (e.tags['name:en'] || '').replace(/^Municipality of /, ''), rings: stitch(e.members.filter((m) => m.type === 'way' && m.role === 'outer' && m.geometry).map((m) => m.geometry)) }));

/** The houses the centre was made with. */
export const idsOf = (raw) => fs.readdirSync(raw).filter((f) => /^tile_\d_\d\.json$/.test(f)).flatMap((f) => JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8')).elements.filter((e) => e.tags?.building).map((e) => e.type[0] + e.id));

/** Leaves only the landmarks that the centre does not have. */
export function others(file, base, log) {
  const all = JSON.parse(fs.readFileSync(file, 'utf8')), list = all.filter((m) => !base.some((b) => Math.hypot(b.x - m.x, b.z - m.z) < 5));
  fs.writeFileSync(file, JSON.stringify(list));
  log('landmarks of this sheet', list.length, 'of', all.length);
}
/** And only the stations and tracks. centre: how many of the tracks lie on its sheet. */
export function newRails(all, base, centre) {
  const fresh = (o, list) => !list.some((b) => (o.mid ? Math.hypot(b.mid[0] - o.mid[0], b.mid[1] - o.mid[1]) < 250 : Math.hypot(b.x - o.x, b.z - o.z) < 60));
  all.stations = all.stations.filter((o) => isOurs(o.x, o.z) && fresh(o, base.stations));
  all.open = all.open.filter((o) => fresh(o, base.open));
  all.tracks = all.tracks.slice(centre);
}
export const SHELTERS = 4000;
/** The posters in a shelter go by its number, and the pieces know it: so one that stands where it did in the last map keeps its number, and new ones get those that are free. folder: the pieces of that map. */
export function sameShelters(halts, folder) {
  const were = new Map(), corner = (v, from) => Math.floor((v - from) / G.CHUNK), roofs = halts.filter((s) => s.roof), taken = new Set();
  for (const f of fs.readdirSync(folder)) {
    const b = fs.readFileSync(path.join(folder, f)), [i, j] = f.split(/[_.]/).map(Number), { halts: list } = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString());
    for (const [x, z, , n] of list || []) if (n >= SHELTERS) were.set([G.X0 + i * G.CHUNK + x / 50, G.Z0 + j * G.CHUNK + z / 50].map((v) => v.toFixed(1)).join(), n);
  }
  const key = (s) => [[s.x, G.X0], [s.z, G.Z0]].map(([v, from]) => { const o = from + corner(v, from) * G.CHUNK; return (o + Math.round((v - o) * 50) / 50).toFixed(1); }).join();
  for (const s of roofs) { const n = were.get(key(s)); if (n !== undefined && n < SHELTERS + roofs.length && !taken.has(n)) taken.add((s.n = n)), (s.kept = true); }
  let next = SHELTERS;
  for (const s of roofs) if (!s.kept) { while (taken.has(next)) next++; taken.add((s.n = next)); }
  return roofs.filter((s) => s.kept).length;
}

