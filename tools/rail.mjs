// The metro on the street: where the stairs go down, how wide they can be there, where the sign and the lift stand.
//   public/map/rail.json   stations with their entrances, for src/world/metro.js, and the tracks of the railway
// The map says where an entrance is and mostly which way its stairs go, but its pavements are not as wide as the real ones.
// So every entrance is tried in many places round its point, and in smaller and smaller sizes, until it is clear of the road and the houses.
import * as G from './geo.mjs';

export const WALL = 0.3; // the parapet round the stairs, metres
export const APRON = 1.3; // paved floor before the first step
const TURN = Math.PI / 180;
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Lines of every station, for the coloured stripe on its sign. Those not named are on line 2. */
const LINES = {
  'Περισσός': [1], 'Άνω Πατήσια': [1], 'Άγιος Ελευθέριος': [1], 'Κάτω Πατήσια': [1], 'Άγιος Νικόλαος': [1], 'Βικτώρια': [1], 'Θησείο': [1], 'Πετράλωνα': [1],
  'Ταύρος-Ελευθέριος Βενιζέλος': [1], 'Καλλιθέα': [1], 'Αττική': [1, 2], 'Ομόνοια': [1, 2], 'Μοναστηράκι': [1, 3], 'Σύνταγμα': [2, 3], 'Ευαγγελισμός': [3], 'Μέγαρο Μουσικής': [3],
  'Αμπελόκηποι': [3], 'Πανόρμου': [3], 'Κατεχάκη': [3], 'Εθνική Άμυνα': [3], 'Κεραμεικός': [3], 'Ελαιώνας': [3],
  'Μανιάτικα': [3], 'Νίκαια': [3], 'Δημοτικό Θέατρο': [3], 'Πειραιάς': [1, 3], 'Φάληρο': [1], 'Μοσχάτο': [1],
};
const LATIN = { 'Σταθμός Λαρίσης': 'Larissa Station', 'Ταύρος-Ελευθέριος Βενιζέλος': 'Tavros', 'Θησείο': 'Thissio', 'Ομόνοια': 'Omonia', 'Αττική': 'Attiki' };
const SHORT = { 'Ταύρος-Ελευθέριος Βενιζέλος': 'Ταύρος' };
// Under the streets, but from the days of the old line: green iron railings instead of marble.
const OLD = new Set(['Βικτώρια', 'Ομόνοια', 'Αττική']);
// Stations above the ground, or with a house of their own: no stairs in the pavement, only the sign by the door.
const HOUSE = new Set(['Θησείο', 'Πετράλωνα', 'Ταύρος-Ελευθέριος Βενιζέλος', 'Καλλιθέα']);
// What already stands in the modelled squares (src/cities/athens/syntagma.js): lamps at the corners.
const POSTS = [-42, -26, 38, 54].flatMap((x) => [-15, 1].map((z) => [x, z])).concat([-30, -8, 18, 40].flatMap((x) => [-46, 32].map((z) => [x, z])));

/** Stations and their entrances. els: what data/raw/rail.json holds. ways: every way of the map, to see which stairs meet at an entrance. */
export function stations(els, ways) {
  const list = [];
  for (const e of els) {
    const t = e.tags || {};
    if (e.type !== 'node' || t.railway !== 'station' || t.station !== 'subway') continue;
    const [x, z] = P(e);
    list.push({ x, z, name: t.name, latin: LATIN[t.name] || t['name:en'] || t.int_name, lines: LINES[t.name] || [2], old: OLD.has(t.name), house: HOUSE.has(t.name), ents: [], lifts: [] });
  }
  const doors = els.filter((e) => e.type === 'node' && (/entrance/.test(e.tags?.railway) || e.tags?.highway === 'elevator')), at = new Map(doors.map((e) => [e.id, []]));
  for (const w of ways) if (w.type === 'way' && w.nodes) for (const n of w.nodes) at.get(n)?.push(w);
  for (const e of doors) {
    const [x, z] = P(e), S = list.map((s) => [Math.hypot(s.x - x, s.z - z), s]).sort((a, b) => a[0] - b[0])[0];
    if (!S || S[0] > 230) continue; // lifts of footbridges
    const way = heading(e, at.get(e.id), x, z), lift = e.tags.highway === 'elevator' || at.get(e.id).some((w) => w.tags?.highway === 'elevator');
    if (lift && at.get(e.id).length && at.get(e.id).every((w) => w.tags?.indoor === 'yes')) continue; // between the platforms
    const known = lift ? S[1].lifts : S[1].ents, o = { id: e.id, x, z, ...way }, twin = known.findIndex((q) => Math.hypot(q.x - o.x, q.z - o.z) < 9); // both sides of one stairwell
    if (twin < 0) known.push(o);
    else if (rank(o) > rank(known[twin])) known[twin] = o;
  }
  return list.filter((s) => s.ents.length || s.lifts.length);
}
const rank = (e) => (e.door ? 3 : e.sure ? 2 : e.a !== undefined ? 1 : 0);
/** Which way the stairs go down, how long they are, and where their first step is. a: undefined if the map does not say. */
function heading(e, ways, x, z) {
  let out = null, best = 0, wide = false, door = false;
  for (const w of ways) {
    const t = w.tags || {}, g = w.geometry.map(P), i = w.nodes.indexOf(e.id), end = i === 0 ? 1 : i === g.length - 1 ? -1 : 0;
    if (t.building && t.building !== 'no') door = true;
    if (!t.highway || !end) continue;
    const far = end > 0 ? g.at(-1) : g[0], way = Math.atan2(far[1] - z, far[0] - x), len = g.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - g[k - 1][0], p[1] - g[k - 1][1]) : 0), 0);
    const under = t.tunnel === 'yes' || +t.layer < 0 || +t.level < 0 || /^-/.test(t.level || '');
    if (t.conveying) wide = true;
    if (t.highway === 'steps' && len < 22) {
      // the entrance lies at one end of the stairs: at the bottom if they go up from there
      const down = t.incline === 'down' ? end > 0 : t.incline === 'up' ? end < 0 : true;
      const score = under ? 3 : 4;
      if (score > best && len > 3) (best = score), (out = down ? { x, z, a: way, len } : { x: far[0], z: far[1], a: way + Math.PI, len });
    } else if (under && best < 2) (best = 2), (out = { x, z, a: way, len: 8 });
    else if (!under && best < 1 && len < 60) (best = 1), (out = { x, z, a: way + Math.PI, len: 8 }); // the path one comes along
  }
  if (door && best < 3) return { door };
  return { ...(out || {}), a: out ? wrap(out.a) : undefined, sure: best >= 3, wide };
}

/** Corners of a box in the frame of an entrance: u along the way down, v to the right of it. */
export const box = ({ x, z, a }, u0, u1, v0, v1) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [x + c * u - s * v, z + s * u + c * v]);
};
/** What of an entrance is cut out of the ground, what is solid, and what must be kept free of trees, posts and people. */
export const hole = (e) => box(e, 0, e.l + 0.1, -e.w / 2 - 0.1, e.w / 2 + 0.1);
export const solid = (e) => box(e, -0.9, e.l + WALL, -e.w / 2 - WALL, e.w / 2 + WALL);
const clear = (e) => box(e, -APRON - 0.9, e.l + WALL + 0.7, -e.w / 2 - WALL - 0.7, e.w / 2 + WALL + 0.7);

/** Finds a place for everything that belongs to one station. Runs in a worker, which knows the kerbs as they are really drawn.
    near: { edges, lights, shut: cuttings, roadDist, inB } of the neighbourhood. */
export function place(S, near) {
  const { roadDist, inB } = near;
  const taken = [], out = { ents: [], lifts: [], signs: [] };
  const inside = (ring, x, z, r) => {
    let d = -1e9;
    for (let i = 0; i < 4; i++) {
      const p = ring[i], q = ring[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      d = Math.max(d, ((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / l);
    }
    return d < r;
  };
  const clash = (ring, r) => taken.some((t) => ring.some((p) => inside(t, ...p, r)) || t.some((p) => inside(ring, ...p, r)));
  const wall = (x, z, r) => {
    if (inB(x, z)) return true;
    for (let k = 0; k < 8; k++) if (inB(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r)) return true;
    return false;
  };
  /** Is the ground free under a box? kerb: metres to the road, gap: to the houses. */
  const free = (ring, kerb, gap) => {
    const [a, b, , d] = ring, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8), m = Math.ceil(Math.hypot(d[0] - a[0], d[1] - a[1]) / 0.8);
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const x = a[0] + ((b[0] - a[0]) * i) / n + ((d[0] - a[0]) * j) / m, z = a[1] + ((b[1] - a[1]) * i) / n + ((d[1] - a[1]) * j) / m, rim = i === 0 || j === 0 || i === n || j === m;
        if (roadDist(x, z, 2) < kerb || (rim ? wall(x, z, gap) : inB(x, z)) || (near.shut || []).some((r) => G.pointInRing(x, z, r))) return false;
      }
    return near.lights.every((l) => !inside(ring, l[0], l[1], 0.35));
  };
  /** The way the nearest street runs. */
  const street = (x, z) => {
    let bd = 40, a = null;
    for (const e of near.edges) {
      if (e.cls >= 6) continue;
      for (let k = 1; k < e.pts.length; k++) {
        const p = e.pts[k - 1], q = e.pts[k], dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / l2));
        const d = Math.hypot(p[0] + dx * t - x, p[1] + dz * t - z) - e.hw;
        if (d < bd) (bd = d), (a = Math.atan2(dz, dx));
      }
    }
    return a;
  };
  /** A sign near an entrance, broadside to the street so that drivers can read it. */
  const sign = (spots, x, z) => {
    const face = street(x, z) ?? 0;
    let best = null;
    const grid = [];
    for (let r = 1; r < 9; r += 1) for (let k = 0; k < 12; k++) grid.push([x + Math.cos(k * 0.524) * r, z + Math.sin(k * 0.524) * r, 1 + r * 0.6]);
    for (const [sx, sz, cost] of [...spots, ...grid]) {
      if (best && cost >= best.cost) continue;
      const ring = box({ x: sx, z: sz, a: face }, -0.25, 0.25, -0.85, 0.85);
      if (free(ring, 0.35, 0.35) && !clash(ring, 0.15)) best = { x: sx, z: sz, a: face, cost };
    }
    if (!best) return;
    taken.push(box(best, -0.4, 0.4, -0.95, 0.95));
    out.signs.push({ x: best.x, z: best.z, a: wrap(best.a) });
  };

  for (const e of S.ents.slice().sort((a, b) => !!b.sure - !!a.sure)) {
    if (e.door || S.house) {
      if (!out.signs.some((o) => Math.hypot(o.x - e.x, o.z - e.z) < 45)) sign([], e.x, e.z);
      continue;
    }
    const along = street(e.x, e.z), len = Math.min(10.5, Math.max(7, (e.len || 8) + 1.5)), W = S.old ? 3.4 : e.wide ? 4.8 : 4.4, ways = [];
    if (e.a !== undefined) {
      // stairs that nearly follow the kerb do follow it
      const near = along === null ? [] : [along, along + Math.PI].filter((a) => Math.abs(wrap(a - e.a)) < 0.45);
      ways.push([near[0] ?? e.a, 0]);
      if (near.length) ways.push([e.a, 0.4]);
      if (!e.sure) ways.push([e.a + Math.PI, 2.5]);
      if (along !== null) ways.push(...[along, along + Math.PI].map((a) => [a, e.sure ? 3 + Math.abs(wrap(a - e.a)) * 0.3 : 1.5])); // on a narrow pavement there is only this way
    } else {
      // the map says nothing: along the street, going down towards the station
      const to = Math.atan2(S.z - e.z, S.x - e.x);
      for (const a of along === null ? [to] : [along, along + Math.PI]) ways.push([a, 0.8 * (1 - Math.cos(a - to))]);
      if (along !== null) ways.push([along + Math.PI / 2, 2.2], [along - Math.PI / 2, 2.2]);
    }
    let best = null;
    for (const [a, turn] of ways)
      for (const w of [W, W - 0.8, W - 1.6, 1.9])
        for (const l of [len, len * 0.85, 6]) {
          const size = (W - w) * 1.7 + (len - l) * 0.45 + turn;
          if ((best && size >= best.cost) || w < 1.8) continue;
          for (let du = -5; du <= 5; du += 0.5)
            for (let dv = -6; dv <= 6; dv += 0.5) {
              // the point is the first step if the map has the stairs, and somewhere near their middle otherwise
              const back = e.a === undefined ? -l / 2 : 0, cost = size + Math.abs(du) * 0.3 + Math.abs(dv) * 0.42;
              if (best && cost >= best.cost) continue;
              const c = Math.cos(a), s = Math.sin(a), at = { x: e.x + c * (du + back) - s * dv, z: e.z + s * (du + back) + c * dv, a, w, l }, ring = box(at, -APRON, l + WALL, -w / 2 - WALL, w / 2 + WALL);
              if (POSTS.some((p) => inside(ring, ...p, 0.5)) || clash(ring, 1.2) || !free(ring, 0.45, w > 2.8 ? 1.7 : 1.45)) continue;
              best = { ...at, cost };
            }
        }
    if (!best) {
      sign([], e.x, e.z);
      continue;
    }
    taken.push(clear(best));
    out.ents.push({ x: best.x, z: best.z, a: wrap(best.a), w: best.w, l: best.l, moved: Math.hypot(best.x - e.x, best.z - e.z) });
    taken.pop(), taken.push(box(best, -APRON - 0.6, best.l + WALL, -best.w / 2 - WALL, best.w / 2 + WALL));
    const c = Math.cos(best.a), s = Math.sin(best.a), rel = (u, v) => [best.x + c * u - s * v, best.z + s * u + c * v], side = best.w / 2 + WALL + 1.1;
    sign([[...rel(best.l + 1.1, 0), 0], [...rel(-0.6, side), 0.5], [...rel(-0.6, -side), 0.5], [...rel(best.l + 0.4, side), 0.8], [...rel(best.l + 0.4, -side), 0.8]], best.x + c * best.l * 0.5, best.z + s * best.l * 0.5);
  }
  for (const e of S.lifts) {
    let best = null;
    const along = street(e.x, e.z) ?? 0;
    for (let q = 0; q < 4; q++) {
      const a = along + q * Math.PI / 2, off = e.a === undefined ? 0 : Math.abs(wrap(a - e.a - Math.PI)) * 0.15; // the door towards the path
      for (let r = 0; r < 6; r += 0.5) for (let k = 0; k < (r ? 12 : 1); k++) {
        const x = e.x + Math.cos(k * 0.524) * r, z = e.z + Math.sin(k * 0.524) * r, cost = r + off, ring = box({ x, z, a }, -1.15, 1.15, -1.1, 1.1);
        if ((best && cost >= best.cost) || clash(ring, 0.8) || POSTS.some((p) => inside(ring, ...p, 0.5)) || !free(ring, 0.5, 0.9)) continue;
        const door = [x + Math.cos(a) * 2.1, z + Math.sin(a) * 2.1];
        if (roadDist(...door, 2) < 0.4 || inB(...door)) continue;
        best = { x, z, a: wrap(a), cost };
      }
    }
    if (best) taken.push(box(best, -1.2, 1.9, -1.2, 1.2)), out.lifts.push({ x: best.x, z: best.z, a: best.a });
  }
  return out;
}

// ---- Line 1 comes out of the ground: stations with platforms on both sides of two tracks, in a cutting, or up on a wall.
// up: metres from the street to the rails. t: the ways of the two tracks, p: of the platforms, gone: outlines on the map that these stand
// for, hall: houses beside the tracks, ways or corners.
const OPEN = {
  'Θησείο': { t: [[23200036, 23200035], [219293727, 219484466]], p: [194191467, 194191468], gone: ['w219293729'], hall: [[[-1241.5, -144.1], [-1240.4, -151.7], [-1226.2, -149.4], [-1227.4, -142.1]]], look: 'iron' },
  'Πετράλωνα': { t: [[23200029], [88213225]], p: [218656699, 218656700], gone: ['w218656682'], hall: [218656682] },
  'Ταύρος-Ελευθέριος Βενιζέλος': { t: [[23180531], [88213227]], p: [218656698], up: 4.6, island: true, gone: ['w218656683'] },
  'Καλλιθέα': { t: [[23180531], [217199194]], p: [217199198, 217199199], gone: ['w217199202', 'w217199205', 'w217199206', 'w217199207', 'w217199208'], look: 'towers' },
  'Αττική': { t: [[32225904, 1051862652], [82572005, 1051862651]], p: [82572013, 82572015], gone: ['w82572006', 'w292998816'], hall: [82572004, 292998816], look: 'arch' },
  'Άγιος Νικόλαος': { t: [[41804466], [82215212]], p: [82572008, 82572014], gone: ['r7388168', 'r7388169'] },
  'Κάτω Πατήσια': { t: [[82215218], [993478200]], look: 'vault' },
  'Άγιος Ελευθέριος': { t: [[42163734], [82213946]], p: [82215210, 82215217] },
  'Άνω Πατήσια': { t: [[42137749, 1051706431], [82214022, 1108033622]], p: [82215209, 82215215], up: 5.4 },
  'Περισσός': { t: [[41958161], [82213956]], p: [82215211, 82215219] },
};
export const GONE = new Set(Object.values(OPEN).flatMap((o) => o.gone || []));
const DEEP = -3.9, EDGE = 3.55, STEP = 4; // where the platform begins, from the middle between the tracks
/** The middle line between the tracks of every open station, as far as its platforms go. */
export function open(els, ways) {
  const way = new Map([...ways, ...els].filter((e) => e.type === 'way' && e.geometry).map((e) => [e.id, e.geometry.map(P)])), out = [];
  const join = (ids) => ids.map((i) => way.get(i)).filter(Boolean).reduce((a, b) => {
    if (!a) return b.slice();
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (Math.min(d(a[0], b[0]), d(a[0], b.at(-1))) < Math.min(d(a.at(-1), b[0]), d(a.at(-1), b.at(-1)))) a.reverse();
    return a.concat(d(a.at(-1), b[0]) < d(a.at(-1), b.at(-1)) ? b : b.slice().reverse());
  }, null);
  const near = (line, x, z) => {
    let best = [1e9];
    for (let k = 1, s = 0; k < line.length; k++) {
      const p = line[k - 1], q = line[k], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1e-6, t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / l / l)), d = Math.hypot(p[0] + dx * t - x, p[1] + dz * t - z);
      if (d < best[0]) best = [d, p[0] + dx * t, p[1] + dz * t, s + l * t];
      s += l;
    }
    return best;
  };
  for (const e of els) {
    const o = OPEN[e.tags?.name];
    if (!o || e.type !== 'node' || e.tags.railway !== 'station') continue;
    const [T, T2] = o.t.map(join), [sx, sz] = P(e);
    if (!T || !T2) continue;
    const at = (o.p || []).flatMap((i) => way.get(i) || []).map((p) => near(T, ...p)[3]), c = near(T, sx, sz)[3], [a, b] = at.length ? [Math.min(...at), Math.max(...at)] : [c - 52, c + 52], mid = [];
    for (let k = 1, s = 0, next = a; k < T.length; k++) {
      const p = T[k - 1], q = T[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (; next <= Math.min(s + l, b); next += STEP) {
        const x = p[0] + ((q[0] - p[0]) * (next - s)) / l, z = p[1] + ((q[1] - p[1]) * (next - s)) / l, n = near(T2, x, z);
        mid.push([(x + n[1]) / 2, (z + n[2]) / 2]);
      }
      s += l;
    }
    for (let k = 0; k < 3; k++) mid.forEach((p, i) => i && i < mid.length - 1 && mid.splice(i, 1, [0, 1].map((q) => (mid[i - 1][q] + 2 * p[q] + mid[i + 1][q]) / 4)));
    out.push({ x: sx, z: sz, name: e.tags.name, latin: LATIN[e.tags.name] || e.tags['name:en'] || e.tags.int_name, open: true, mid, look: o.look || '', up: o.up || DEEP, island: !!o.island, hall: (o.hall || []).map((i) => (i.length ? i : way.get(i)?.slice(0, -1))).filter(Boolean) });
  }
  return out;
}
/** Which way a line runs at its k-th point. */
const course = (L, k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(L.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** How wide the platforms can be, and where streets pass over the cutting (or under the bridge). Runs in a worker, like `place`. */
export function fitted(S, { roadDist, inB }) {
  const widest = S.island ? 8.6 : EDGE + 4.6, least = S.island ? 7.6 : EDGE + 1.8;
  const room = S.mid.map((p, k) => {
    const [dx, dz] = course(S.mid, k), out = [];
    for (const s of [-1, 1]) {
      let w = 0;
      for (let v = 0; v <= widest + 0.01; v += 0.3) {
        const x = p[0] - dz * s * v, z = p[1] + dx * s * v;
        if (roadDist(x, z, 2) < 0.75 || inB(x, z) || S.hall.some((r) => G.pointInRing(x, z, r))) break;
        w = v;
      }
      out.push(w);
    }
    return out;
  });
  const runs = [];
  let run = null;
  room.forEach(([l, r], k) => {
    const ok = l >= least && r >= least;
    if (ok && !run) runs.push((run = { from: k, l, r }));
    if (ok) (run.to = k), (run.l = Math.min(run.l, l)), (run.r = Math.min(run.r, r));
    else run = null;
  });
  // the towers of Kallithea stand beside the cutting, where there is room
  const towers = [], k = room.length >> 1, [dx, dz] = course(S.mid, k), F = { x: S.mid[k][0], z: S.mid[k][1], a: Math.atan2(dz, dx) };
  if (S.look === 'towers') for (const s of [-1, 1]) for (let v = EDGE + 4.6 + 2.1; v < 14; v += 0.5) {
    const [[x, z]] = box(F, 0, 0, s * v, s * v);
    if (box({ x, z, a: F.a }, -1.8, 1.8, -1.8, 1.8).concat([[x, z]]).some((p) => roadDist(...p, 2) < 0.5 || inB(...p))) continue;
    towers.push({ x, z, a: s > 0 ? F.a : F.a + Math.PI });
    break;
  }
  return { runs: runs.filter((r) => r.to - r.from >= 3), towers };
}
/** Everything on the ground that belongs to such a station. */
export const covered = (S, at, more = 0) => [...at.runs.map((r) => outline(S.mid, r, more)), ...S.hall, ...at.towers.map((t) => box(t, -1.7 - more, 1.7 + more, -1.7 - more, 1.7 + more))];
/** Signs for those stations of which the map knows no way in: one on each side of the cutting. */
export function unnamed(known, cuttings) {
  return cuttings.filter(([S]) => !known.some((s) => s.name === S.name)).map(([S, at]) => {
    const r = at.runs.slice().sort((a, b) => b.to - b.from - (a.to - a.from))[0], k = r ? (r.from + r.to) >> 1 : S.mid.length >> 1, [x, z] = S.mid[k], [dx, dz] = course(S.mid, k);
    return { x, z, name: S.name, latin: S.latin, lines: [1], house: true, ents: [-1, 1].map((s) => ({ door: true, x: x - dz * s * ((s < 0 ? r?.l : r?.r) + 3 || 12), z: z + dx * s * ((s < 0 ? r?.l : r?.r) + 3 || 12) })), lifts: [] };
  });
}
/** The outline of a stretch, `more` metres wider all round. */
export function outline(mid, run, more = 0) {
  const L = mid.slice(run.from, run.to + 1), side = (s, w) => L.map((p, k) => {
    const [dx, dz] = course(L, k), e = k === 0 ? -more : k === L.length - 1 ? more : 0;
    return [p[0] - dz * s * (w + more) + dx * e, p[1] + dx * s * (w + more) + dz * e];
  });
  return [...side(-1, run.l), ...side(1, run.r).reverse()];
}

/** The tracks of the railway where they lie on the ground, in pieces: not through houses, and through a street only straight across.
    near(x, z, R): the pieces { e, k } of streets round a place. on(x, z): is that on the map. */
export function railway(els, { near, inB, on = (x, z) => x > G.X0 + 10 && z > G.Z0 + 10 && x < G.X0 + G.NCX * G.CHUNK - 10 && z < G.Z0 + G.NCZ * G.CHUNK - 10 }) {
  const out = [];
  for (const w of els) {
    const t = w.tags || {};
    if (w.type !== 'way' || t.railway !== 'rail' || t.tunnel || t.covered || +t.layer || t.bridge || !w.geometry) continue;
    const pts = w.geometry.map(P), long = pts.reduce((l, p, i) => (i ? l + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), n = Math.max(1, Math.round(long / 8));
    let run = [];
    const stop = () => { if (run.length > 2) out.push(run); run = []; };
    for (let k = 0, i = 1, gone = 0; k <= n; k++) {
      const s = (long * k) / n;
      let l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      while (i < pts.length - 1 && gone + l < s) (gone += l), i++, (l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const u = Math.min(1, (s - gone) / (l || 1)), x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, z = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, tx = (pts[i][0] - pts[i - 1][0]) / (l || 1), tz = (pts[i][1] - pts[i - 1][1]) / (l || 1);
      const free = on(x, z) && ![-2.2, 0, 2.2].some((v) => inB(x - tz * v, z + tx * v)) && ![...near(x, z, 14)].some(({ e, k: q }) => {
        const a = e.pts[q - 1], b = e.pts[q], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, m = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
        return e.cls < 6 && Math.hypot(a[0] + dx * m - x, a[1] + dz * m - z) < e.hw + 1.6 && Math.abs(dx * tx + dz * tz) / Math.sqrt(l2) > 0.8;
      });
      if (free) run.push([x, z]);
      else stop();
    }
    stop();
  }
  return out;
}
/** What has to stay free along such a piece. */
export const along = (run) => run.slice(1).map((b, i) => { const a = run[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * 1.9, z = ((b[0] - a[0]) / l) * 1.9; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; });

const near2 = (v) => Math.round(v * 100) / 100, near3 = (v) => Math.round(v * 1000) / 1000;
/** What the page gets to know, public/map/rail.json; and for the chunks: `holes` in the ground, and what has to stay `clear`. */
export function finish(list, bin, tracks = []) {
  const bb = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
  const put = (field, ring) => bin(...bb(ring), field, field === 'clear' ? { rings: [ring], bb: bb(ring) } : ring);
  const spot = (o) => [near2(o.x), near2(o.z), near3(o.a)];
  const out = [], open = [];
  for (const [S, at] of list) {
    if (S.open) {
      if (!at.runs.length) continue; // no room for a platform anywhere along it
      if (S.up < 0) for (const r of at.runs) put('holes', outline(S.mid, r));
      for (const r of covered(S, at, 1.3)) put('clear', r);
      const flat = (L) => L.flatMap((p) => p.map(near2));
      open.push({ name: SHORT[S.name] || S.name, latin: S.latin, look: S.look, up: S.up, island: +S.island, mid: flat(S.mid), runs: at.runs.map((r) => [r.from, r.to, near2(r.l), near2(r.r)]), hall: S.hall.map(flat), towers: at.towers.map(spot) });
      continue;
    }
    for (const e of at.ents) put('holes', hole(e)), put('clear', clear(e));
    for (const l of at.lifts) put('clear', box(l, -1.7, 2.4, -1.7, 1.7));
    for (const s of at.signs) put('clear', box(s, -0.8, 0.8, -1.3, 1.3));
    out.push({
      name: SHORT[S.name] || S.name, latin: S.latin, lines: S.lines, old: +S.old, x: Math.round(S.x), z: Math.round(S.z),
      ents: at.ents.map((e) => [...spot(e), near2(e.w), near2(e.l)]), signs: at.signs.map(spot), lifts: at.lifts.map(spot),
    });
  }
  for (const run of tracks) for (const r of along(run)) put('clear', r);
  // in dm, and every point from the one before it
  const pack = (run) => run.flatMap((p, i) => p.map((v, k) => Math.round(v * 10) - (i ? Math.round(run[i - 1][k] * 10) : 0)));
  return { stations: out, open, tracks: tracks.map(pack) };
}
