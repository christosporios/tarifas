// What stands on the streets of London, where OpenStreetMap has it: bollards, stands for bicycles and the rows of those for hire, litter bins, cameras, hydrants, islands to wait on half way across. And what stands at every
// junction with lights and is in no map: the slabs with knobs where people cross, and the guard rails at the corners. For tools/build-map.mjs (`things`) and tools/chunk-worker.mjs (`furnish`); src/cities/london/posts.js draws it.
//   CITY_ID=london node tools/cities/london-street.mjs /tmp/london.jsonl      writes data/raw/london/street.json, out of what scan.cpp found (tools/planet)
import * as G from '../geo.mjs';

const { abs, atan2, cos, hypot, max, min, sin } = Math;
/** What posts.js draws, by number. 0 is the beacon of a zebra (london-marks.mjs). */
export const HYDRANT = 1, BOLLARD = 2, STAND = 3, DOCK = 4, BIN = 6, CAMERA = 8, ISLE = 13, RED_SLABS = 14, BUFF_SLABS = 15, LOCKED = 16, NARROW = 17, PLATE = 18; // PLATE: and the three after it, by the kind of bay (london-bays.mjs)
/** An island: half its width, and where the lanes leave no room for that; half its length, and how far its near end is from the middle of the crossing. */
export const ISLAND = { wide: 0.72, narrow: 0.5, long: 1.5, off: 1.75 };
const GUARD = 5; // the kind of fence, beside those of london-park.mjs
const CLEAR = [0.95 + 0.45, 0.95 + 0.2]; // half a car and some room, from the middle of a lane to an island, and to a narrow one

const KIND = (t) => (t.emergency === 'fire_hydrant' ? HYDRANT : t.barrier === 'bollard' ? BOLLARD : t.amenity === 'bicycle_parking' && !/shed|building|lockers|two-tier/.test(t.bicycle_parking || '') ? STAND : t.amenity === 'bicycle_rental' ? DOCK
  : t.amenity === 'waste_basket' ? BIN : t.man_made === 'surveillance' && !/indoor/.test(t.surveillance || '') ? CAMERA : t['crossing:island'] === 'yes' ? ISLE : t.amenity === 'post_box' || t.amenity === 'telephone' || t.man_made === 'telephone_box' ? 99 : 0);

/** All of them for the whole map: { list: [{ x, z, kind, n }], isles: [{ x, z, a, i: street, s: metres from its start, dir: which way from the crossing the island lies }] }. nav: with its lanes, for no island may stand in one. */
/** Where a lane of ours leans out over what stands at the kerb. */
const LEANS = [[-4201, -1008], [-2339, -5328]];
export function things({ elements, nav, nodes, P, log }) {
  const list = [], isles = [], had = new Set();
  for (const el of elements) {
    const t = el.tags, kind = KIND(t), [x, z] = P(el);
    if (!kind || kind === 99 || LEANS.some(([a, b]) => Math.hypot(x - a, z - b) < 2.5)) continue;
    if (kind !== ISLE) { list.push({ x, z, kind, n: parseInt(t.capacity) || 0 }); continue; }
    const hit = nav.nearest(x, z, 7, (e) => e.cls < 5 && !e.one && !e.up && e.main);
    if (!hit) continue;
    const { e } = hit, ends = [nodes[e.a], nodes[e.b]].map((n) => (n.deg < 3 ? 0 : max(0, ...n.e.filter((o) => o.i !== e.i).map((o) => o.hw)) + 1.6));
    // at a junction with lights people cross in one place of ours, wherever the map has them; the side towards the junction stays free for those who turn
    const atA = nodes[e.a].sig && ends[0] && hit.s < ends[0] + 9, atB = nodes[e.b].sig && ends[1] && hit.s > e.len - ends[1] - 9;
    const sides = atA ? [[ends[0] + 1.6, 1]] : atB ? [[e.len - ends[1] - 1.6, -1]] : [[hit.s, 1], [hit.s, -1]], lanes = [...(e.fwd || []), ...(e.bwd || []).map((v) => -v)];
    for (const [at, dir] of sides) {
      const s = at + dir * (ISLAND.off + ISLAND.long), key = e.i + '_' + Math.round(s / 5);
      if (had.has(key) || s < ends[0] + ISLAND.long + 0.5 || s > e.len - ends[1] - ISLAND.long - 0.5) continue;
      // between the lanes of the two directions, wherever that is
      const right = lanes.filter((v) => v > 0), left = lanes.filter((v) => v <= 0), o = right.length && left.length ? (min(...right) + max(...left)) / 2 : 0;
      if (!right.length || !left.length || e.hw - abs(o) < 3.4) continue;
      const room = min(min(...right) - o, o - max(...left)), kind = room >= ISLAND.wide + CLEAR[0] ? ISLE : room >= ISLAND.narrow + CLEAR[1] ? NARROW : 0;
      if (!kind) continue;
      const [px, pz, dx, dz] = nav.at(e, s, 1);
      had.add(key), isles.push({ x: px - dz * o, z: pz + dx * o, a: atan2(-dz * dir, -dx * dir), i: e.i, s, dir, o, kind });
    }
  }
  log('street furniture', list.length, 'islands', isles.length);
  return { list, isles };
}

/** What of it finds room in a piece of the map. put(x, z, r, far): whether a thing that reaches r metres is free to stand there. Returns [[x, z, a, kind]] and fences [[x, z, x, z, kind, ends]]. */
export function furnish({ c, streets, along, stones, roadDist, inB, mine, put }) {
  const own = [], iron = [], dist = (e, x, z) => { let best = [1e9, 0, 0, 1, 0]; for (let k = 1, s = 0; k < e.pts.length; k++) { const [ax, az] = e.pts[k - 1], dx = e.pts[k][0] - ax, dz = e.pts[k][1] - az, l = hypot(dx, dz) || 1e-6, t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) / (l * l))), px = x - ax - dx * t, pz = z - az - dz * t, d = hypot(px, pz); if (d < best[0]) best = [d, s + t * l, Math.sign(dx * pz - dz * px) || 1, dx / l, dz / l]; s += l; } return best; };
  const streetAt = (x, z, far = 9) => { let hit = null; for (const e of streets) { if (e.cls >= 6 || e.high) continue; const [d, s, side, dx, dz] = dist(e, x, z); if (d < e.hw + far && (!hit || d - e.hw < hit.d - hit.e.hw)) hit = { e, d, s, side, dx, dz }; } return hit; };
  /** The place o metres from the kerb of a street, s metres along it. */
  const beside = (e, s, side, o) => { const [x, z, dx, dz] = along(e.pts, s); return [x - dz * side * (e.hw + o), z + dx * side * (e.hw + o), atan2(dz, dx)]; };
  // ---- islands, and at every crossing the slabs that one feels through one's shoes
  for (const q of c.isles) if (mine(q.x, q.z)) own.push([q.x, q.z, q.a, q.kind]);
  const slabs = (x, z, a, kind) => { if (mine(x, z) && !inB(x, z) && roadDist(x, z) > 0.45 && !inB(x - sin(a) * 0.5, z + cos(a) * 0.5)) own.push([x, z, a, kind]); };
  for (const e of streets) if (e.cls < 6 && !e.high && e.len > c.zebra) for (const [there, s] of [[e.sa, e.ta + 1.6], [e.sb, e.len - e.tb - 1.6]]) if (there) for (const side of [1, -1]) { const [x, z, a] = beside(e, s, side, 0.62); slabs(x, z, a + (side > 0 ? 0 : Math.PI), e.cls <= 2 ? RED_SLABS : BUFF_SLABS); }
  for (const q of c.crossings) for (const side of [1, -1]) { const o = side * (q.hw + 0.62); slabs(q.x - q.dz * o, q.z + q.dx * o, atan2(q.dz, q.dx) + (side > 0 ? 0 : Math.PI), q.lit ? RED_SLABS : BUFF_SLABS); }

  // ---- what the map has
  for (const q of c.things) {
    const at = streetAt(q.x, q.z);
    if (!at) continue;
    const { e, s, side, d } = at, out = max(0.45, d - e.hw), from = (o, ds = 0) => beside(e, s + ds, side, o), turn = side > 0 ? 0 : Math.PI;
    if (s < 1.5 || s > e.len - 1.5) continue;
    if (q.kind === STAND) {
      const n = min(8, max(2, Math.round((q.n || 6) / 2))), cross = e.walk > 3.2, apart = cross ? 1 : 1.95, o = cross ? 1.15 : 0.5;
      for (let k = 0; k < n; k++) { const [x, z, a] = from(o, (k - (n - 1) / 2) * apart); if (roadDist(x, z) > 0.1 && put(x, z, cross ? 0.45 : 0.3, 0.2)) own.push([x, z, a + (cross ? Math.PI / 2 : 0) + turn, G.rnd(Math.round(x * 9), Math.round(z * 9), 420) < 0.55 ? LOCKED : STAND]); }
    } else if (q.kind === DOCK) {
      if (e.walk < 3) continue;
      const n = min(16, q.n || 14);
      for (let k = 0; k < n; k++) { const [x, z, a] = from(1.1, (k - (n - 1) / 2) * 0.78); if (put(x, z, 0.38, 0.5)) own.push([x, z, a + side * Math.PI / 2, DOCK]); }
    } else if (q.kind === HYDRANT) hydrant(e, s, side);
    else {
      const r = q.kind === BIN ? 0.3 : 0.14, [x, z, a] = from(q.kind === BOLLARD ? min(out, 0.5) : min(out, max(0.45, e.walk - 0.4)));
      if (roadDist(x, z) > 0.1 && !LEANS.some(([a, b]) => hypot(x - a, z - b) < 1.5) && put(x, z, r, r)) own.push([x, z, a + turn, q.kind]);
    }
  }
  /** A yellow plate on a small post at the back of the pavement, and somewhere before it the lid, near the kerb. Both are one thing: see posts.js. */
  function hydrant(e, s, side) {
    for (let o = max(1.2, e.walk - 0.16); o > 0.9; o -= 0.15) { const [x, z, a] = beside(e, s, side, o); if (inB(x, z) || roadDist(x, z) < 0.8) continue; if (put(x, z, 0.08, 0.5)) own.push([x, z, a + (side > 0 ? 0 : Math.PI), HYDRANT]); return; }
  }
  // hardly any of the hydrants are in the map; they are about a hundred metres apart
  for (const e of streets) if (e.cls < 5 && !e.high && e.walk >= 1.5) for (let s = 14 + G.rnd(e.i, 421) * 50, k = 0; s < e.len - 8; s += 95, k++) hydrant(e, s, G.rnd(e.i, k, 422) < 0.5 ? 1 : -1);

  // ---- guard rails round the corners of the large junctions, from one crossing to the next
  const corner = (x, z) => c.nodes.find((n) => n.sig && n.arms.filter((a) => a.cls <= 2).length > 1 && n.arms.length > 2 && G.rnd(n.id, 423) < 0.55 && hypot(n.x - x, n.z - z) < max(...n.arms.map((a) => a.hw)) + 9);
  const open = streets.filter((e) => e.cls < 6 && !e.high);
  const fits = ({ ax, az, bx, bz }) => {
    const x = (ax + bx) / 2, z = (az + bz) / 2;
    if (!corner(x, z)) return false;
    for (const e of open) { const [d, s] = dist(e, x, z); if (d < e.hw + 1) for (const [there, t] of [[e.sa, s - e.ta], [e.sb, e.len - s - e.tb]]) if (there && t > -0.5 && t < 30) return false; if (e.cls > 4 && d < e.hw + 1.5) return false; }
    return true;
  };
  let row = [];
  const lay = () => {
    const l = row.reduce((v, s) => v + hypot(s.bx - s.ax, s.bz - s.az), 0);
    if (l > 2.4) {
      const pts = [], add = (s, x, z) => { const p = [x - s.nx * 0.38, z - s.nz * 0.38], q = pts.at(-1); if (!q || hypot(p[0] - q[0], p[1] - q[1]) > 0.9) pts.push(p); };
      for (const s of row) add(s, s.ax, s.az);
      add(row.at(-1), row.at(-1).bx, row.at(-1).bz);
      for (let k = 1; k < pts.length; k++) { const [a, b] = [pts[k - 1], pts[k]]; if ([a, b].every((p) => roadDist(...p) > 0.15 && !inB(...p))) iron.push([...a, ...b, GUARD, 0]); }
    }
    row = [];
  };
  for (const s of stones) { const last = row.at(-1); if (last && hypot(last.bx - s.ax, last.bz - s.az) > 0.05) lay(); if (fits(s)) row.push(s); else lay(); }
  lay();
  return { own, iron };
}

if (process.argv[1]?.endsWith('london-street.mjs')) {
  const { createReadStream, writeFileSync } = await import('node:fs'), { createInterface } = await import('node:readline'), out = new Map(), { x0, z0, nx, nz } = G.WHOLE;
  for await (const line of createInterface({ input: createReadStream(process.argv[2]) })) {
    if (!line.includes('"t"') || !line.startsWith('{"n"')) continue;
    const o = JSON.parse(line), x = G.toX(o.at[1]), z = G.toZ(o.at[0]);
    if (KIND(o.t) && x > x0 - 50 && z > z0 - 50 && x < x0 + (nx - 1) * G.CELL + 50 && z < z0 + (nz - 1) * G.CELL + 50) out.set(o.n, { type: 'node', id: o.n, lat: o.at[0], lon: o.at[1], tags: o.t });
  }
  writeFileSync('data/raw/london/street.json', JSON.stringify({ generator: 'tools/cities/london-street.mjs, © OpenStreetMap contributors, ODbL', elements: [...out.values()] }));
  console.log(out.size, 'things');
}
