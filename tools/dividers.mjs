// The guard rails down the middle of the wide avenues of the south. There the two directions are two one-way streets, side by side, and the map lays one sheet of asphalt under both
// where they are close together: anybody could turn round on Συγγρού. The real one has a rail from one junction to the next, so one goes on to where a street crosses.
// This finds the line between the two sides and where it has to stay open, for the map as it is:  node tools/dividers.mjs
//   src/cities/<id>/dividers.js the rails, by piece of the map. The map itself stays as it is, or everybody would download it again
//   src/cities/<id>/narrow.js streets where the sides overlap in the map, so that the cars by the rail keep off it, and those beside the ramp of an underpass: for the page and the city server
import fs from 'node:fs';
import { CHUNK, Hash, X0, Z0, fromSteps } from './geo.mjs';
import { fileURLToPath } from 'node:url';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';
import { PLACE } from './cities/index.mjs';
import { rails } from './delta-signs.mjs';
import { rails as motorway } from './kifisos.mjs';
import { inCity, whole } from './whole.mjs';

const STEP = 2, APART = 46; // metres: from one place that we look at to the next, and between the middles of the two sides at most
const MERGED = -3.6; // metres between the kerbs: where they overlap more than this, the two sides are about to be one street
const WIDE = 0.35; // half the island, metres
const SPARE = 0.1; // metres that a side can lose without its lanes moving over
const TURN = 2.2, WALK = 4.6; // metres that stay open beside a street that crosses, and along the avenue where people cross
const TRAM = 2.1; // metres from the middle of its tracks
const LONG = 60; // metres: the longest piece of it
const SHORT = 9, OFF = 0.07; // metres: no rail is shorter, and how far a straight piece may be off the line
const BLIND = 8; // steps
const NEAR = 3; // metres: a new map may have moved a street by so much
const IN = 0.25; // metres that the end of a rail may stand in a lane
const LEVEL = 2; // metres up or down: another street that far away passes over or under

/** The line between the sides of each avenue: runs of [x, z, metres above the ground], and how far it reaches into the asphalt of which street. */
export function dividers(nav) {
  const runs = [], into = new Map(), tracks = new Hash(20);
  for (const { pts } of [...(nav.tram?.lines ?? []), ...(nav.tram?.south?.lines ?? [])]) {
    const p = [...pts];
    fromSteps(p); // whole centimetres, a place every few metres
    for (let k = 0; k < p.length; k += 2) tracks.insert(p[k] / 100, p[k + 1] / 100, p[k] / 100, p[k + 1] / 100, [p[k] / 100, p[k + 1] / 100]);
  }
  const opening = openings(nav);
  for (const { name, kind, ramps, fits, bare, links } of PLACE.divided) {
    const side = (e) => e.one && (ramps ? e.cls === 0 && e.walk === 0.3 : (e.main || (links && e.cls === 0)) && e.cls <= 2) && name.test(nav.names[e.name]?.[0] || ''), all = nav.edges.filter(side), done = [];
    /** The other side beside x, z, to the left of who drives along dx, dz. */
    const across = (x, z, dx, dz) => {
      let best = null, d = APART;
      for (const { e } of nav.hash.query(x - APART, z - APART, x + APART, z + APART)) {
        if (!side(e) || e === best?.e) continue;
        const [far, s] = onStreet(e, x, z);
        if (far >= d) continue;
        const [qx, qz, ux, uz] = nav.at(e, s);
        if (ux * dx + uz * dz > -0.8 || ((qx - x) * dz - (qz - z) * dx) < 0.85 * far) continue;
        (d = far), (best = { e, s, d: far, x: qx, z: qz, dx: ux, dz: uz });
      }
      return best;
    };
    for (const way of chains(nav, all).sort((a, b) => b.len - a.len)) {
      const line = []; // for every step along it: where the rail runs, or why not
      for (let d = STEP / 2, k = 0, gone = 0; d < way.len; d += STEP) {
        while (d - gone > way.edges[k].len) gone += way.edges[k++].len;
        line.push(between(way.edges[k], d - gone));
      }
      /** The place between the two sides at s metres on street e. */
      function between(e, s) {
        const [x, z, dx, dz] = nav.at(e, s), o = across(x, z, dx, dz), back = o && across(o.x, o.z, o.dx, o.dz), gap = o && o.d - e.hw - o.e.hw, up = [liftAt(e, s), o ? liftAt(o.e, o.s) : 0];
        if (!o || gap < MERGED || Math.abs(up[0] - up[1]) > 1) return null;
        if (!back || Math.hypot(back.x - x, back.z - z) > 6) return null; // the other side has to see this one too, or there is a third street between them
        const t = (e.hw + gap / 2) / (o.d || 1);
        return { at: [x + (o.x - x) * t, z + (o.z - z) * t, (up[0] + up[1]) / 2], dx, dz, sides: [e, o.e], room: gap / 2 };
      }
      // where a side gets wider all at once the two may lose sight of each other for a few metres
      for (let k = 1; k < line.length; k++) {
        if (line[k] || !line[k - 1]) continue;
        const to = line.findIndex((p, q) => p && q > k), a = line[k - 1], b = line[to];
        if (to < 0 || to - k > BLIND || Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]) > (to - k + 3) * STEP * 1.3) continue;
        for (let q = k; q < to; q++) line[q] = { ...a, at: a.at.map((v, n) => v + ((b.at[n] - v) * (q - k + 1)) / (to - k + 1)) };
      }
      let run = [];
      const finish = () => {
        if (run.length * STEP >= SHORT) runs.push({ kind, pts: thin(clearEnds(nav, smooth(run), into)) }), done.push(...run);
        run = [];
      };
      for (const p of line) {
        const [x, z, up] = p?.at || [], last = run.at(-1);
        if (!p || (fits && WIDE - p.room > (fits === true ? SPARE : fits)) || bare?.(x, z) || opening(x, z) || !free(nav, p.sides, x, z, p.dx, p.dz, up, tracks) || done.some((q) => Math.abs(q[0] - x) < 2.5 * STEP && Math.hypot(q[0] - x, q[1] - z) < 2.5 * STEP && Math.abs(q[2] - up) < LEVEL)) { finish(); continue; }
        if (last && Math.hypot(last[0] - x, last[1] - z) > 3 * STEP) finish();
        run.push(p.at);
        for (const e of p.sides) into.set(e.i, Math.max(into.get(e.i) || 0, WIDE - p.room));
      }
      finish();
    }
  }
  for (const e of besides(nav)) into.set(e.i, Math.max(into.get(e.i) || 0, e.taken));
  runs.push(...rails(nav)); // and behind the noses where Συγγρού meets the coast road
  runs.push(...motorway(nav)); // and along the motorway beside the Kifisos
  return { runs, into };
}
/** The streets that the wall of an underpass takes room from, on the left (`besides` in tools/cities): each gets `taken`, how many metres. some: this map may lack some of them. */
export const besides = (nav, some) => (PLACE.besides || []).flatMap(([x, z, taken]) => {
  const e = nav.nearest(x, z, NEAR + 3, (o) => { const [mx, mz] = nav.at(o, o.len / 2); return o.main && Math.hypot(mx - x, mz - z) < NEAR; })?.e;
  if (!e && some) return [];
  if (!e) throw new Error(`no street any more at ${x}, ${z}: see \`besides\` in tools/cities`);
  return Object.assign(e, { taken });
});
/** The sides of an avenue from one end to the other: streets that go on in one another. */
export function chains(nav, all) {
  const left = new Set(all), out = [], turn = (a, b) => { const [, , ax, az] = nav.at(a, a.len), [, , bx, bz] = nav.at(b, 0); return ax * bx + az * bz; };
  while (left.size) {
    let [e] = left;
    const edges = [e];
    left.delete(e);
    const next = (list) => list.filter((o) => left.has(o));
    for (;;) {
      const b = edges.at(-1), n = next(nav.nodes[b.b].all).filter((o) => o.a === b.b && turn(b, o) > 0.7).sort((p, q) => turn(b, q) - turn(b, p))[0];
      if (!n) break;
      edges.push(n), left.delete(n);
    }
    for (;;) {
      const a = edges[0], n = next(nav.nodes[a.a].all).filter((o) => o.b === a.a && turn(o, a) > 0.7).sort((p, q) => turn(q, a) - turn(p, a))[0];
      if (!n) break;
      edges.unshift(n), left.delete(n);
    }
    out.push({ edges, len: edges.reduce((s, e) => s + e.len, 0) });
  }
  return out;
}
/** Is there room for a rail: no street that crosses, or that comes in between, and no tram? */
function free(nav, sides, x, z, dx, dz, up, tracks) {
  for (const { e, k } of nav.hash.query(x - 20, z - 20, x + 20, z + 20)) {
    if (e.cls > 5) continue;
    const [, s] = onStreet(e, x, z), [cx, cz, ux, uz] = nav.at(e, s), along = ux * dx + uz * dz;
    if (Math.abs(liftAt(e, s) - up) > LEVEL) continue;
    // the lanes of the two sides move over for the rail (narrow.js), and so do those of the streets that they go on in. Others do not
    const theirs = sides.some((o) => o === e || o.b === e.a || o.a === e.b), off = (x - cx) * uz - (z - cz) * ux;
    if (!theirs && Math.abs(along) > 0.9 && Math.abs((cx - x) * dx + (cz - z) * dz) < STEP && Math.abs(off) < e.hw + 0.1) return false;
    // one that only comes in from the side leaves the rail as it is: it has to get to the other side
    const [p, q] = [e.pts[k - 1], e.pts[k]].map(([a, b]) => [(a - x) * dx + (b - z) * dz, (b - z) * dx - (a - x) * dz]), t = p[1] === q[1] ? 0 : Math.min(Math.max(p[1] / (p[1] - q[1]), 0), 1);
    if (Math.abs(p[1] + (q[1] - p[1]) * t) < 0.6 && Math.abs(p[0] + (q[0] - p[0]) * t) < Math.min(e.hw / Math.max(Math.abs(q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1]), 0.5), 12) + TURN) return false;
  }
  return ![...tracks.query(x - 5, z - 5, x + 5, z + 5)].some(([a, b]) => Math.hypot(a - x, b - z) < 5 && Math.abs((a - x) * dz - (b - z) * dx) < TRAM);
}
/** Where people cross at lights: said of a place whether it is on their way. */
function openings(nav) {
  const at = nav.stops.filter((s) => s.zebra && Math.abs(liftAt(s.e, s.s)) < 0.3).map((s) => {
    const [x, z, dx, dz] = nav.at(s.e, s.s, s.dir), n = nav.nodes[s.node];
    return { ...(n.cross ? { x: n.x, z: n.z, r: WALK / 2 } : { x: x + dx * 3, z: z + dz * 3, r: 3.2 }), dx, dz, hw: s.e.hw }; // where there is nothing but the crossing, or in front of a junction
  });
  return (x, z) => at.some((q) => Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz) < q.r && Math.abs((x - q.x) * q.dz - (z - q.z) * q.dx) < q.hw + 3);
}
/** Without the corners that it has where a street gets wider from one junction to the next. */
function smooth(run) {
  const R = 4;
  return run.map((p, k) => {
    const r = Math.min(R, k, run.length - 1 - k), l = run.slice(k - r, k + r + 1);
    return [0, 1, 2].map((a) => l.reduce((s, q) => s + q[a], 0) / l.length);
  });
}
/** Without its first and last metres where they stand in a lane: beside a slip road that comes in or leaves there, the line between the two sides is not yet, or no longer, where they part. */
function clearEnds(nav, run, into) {
  const stands = ([x, z, up]) => [...new Set([...nav.hash.query(x - 12, z - 12, x + 12, z + 12)].map(({ e }) => e))].some((e) => {
    if (e.cls > 5) return false;
    const [d, s] = onStreet(e, x, z), [cx, cz, ux, uz] = nav.at(e, s), [ax, az] = run[0], [bx, bz] = run.at(-1), l = Math.hypot(bx - ax, bz - az) || 1;
    return Math.abs(ux * (bx - ax) + uz * (bz - az)) / l > 0.9 && e.hw - d - (into.get(e.i) || 0) > IN && Math.abs(liftAt(e, s) - up) < LEVEL;
  });
  let from = 0, to = run.length;
  while (to - from > SHORT / STEP && stands(run[from])) from++;
  while (to - from > SHORT / STEP && stands(run[to - 1])) to--;
  return run.slice(from, to);
}
/** Only the points that it needs. */
function thin(run) {
  const keep = new Set([0, run.length - 1]), cut = (a, b) => {
    const [ax, az, ay] = run[a], [bx, bz, by] = run[b], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
    let worst = 1, at = 0;
    for (let k = a + 1; k < b; k++) {
      const t = (k - a) / (b - a), off = Math.max(Math.abs((run[k][0] - ax) * dz - (run[k][1] - az) * dx) / l / OFF, Math.abs(run[k][2] - ay - (by - ay) * t) / 0.05);
      if (off > worst) (worst = off), (at = k);
    }
    if (at) keep.add(at), cut(a, at), cut(at, b);
  };
  cut(0, run.length - 1);
  return [...keep].sort((a, b) => a - b).map((k) => run[k]);
}
export const everything = () => { const w = whole(); return new Nav().read(w.graph, w.places); };

const M = 100; // stored units per metre
/** As the page reads them: by piece of the map, [kind + 2 if it runs over a bridge or down a ramp + 4 if it begins here + 8 if it ends here + 16 for a hedge + 32 for a wall, + 128 if it is not painted, + 64 for a yellow kerb under it, x, z(, up), x, z(, up) ...] in cm from the corner of the piece. */
export function pieces(runs) {
  const out = {};
  for (const { kind, pts } of runs) {
    const all = [pts[0]];
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / LONG);
      for (let q = 1; q <= n; q++) all.push(a.map((v, m) => v + ((b[m] - v) * q) / n));
    }
    let now = null, from = 0;
    const put = (to) => {
      const part = all.slice(from, to + 1), [i, j] = now.split('_').map(Number), up = part.some((p) => Math.abs(p[2]) > 0.02);
      (out[now] ??= []).push([kind + (up ? 2 : 0) + (from ? 0 : 4) + (to === all.length - 1 ? 8 : 0), ...part.flatMap(([x, z, y]) => [Math.round((x - X0 - i * CHUNK) * M), Math.round((z - Z0 - j * CHUNK) * M), ...(up ? [Math.round(y * M) + 0] : [])])]);
      from = to;
    };
    for (let k = 1; k < all.length; k++) {
      const [i, j] = [0, 1].map((m) => Math.floor(((all[k][m] + all[k - 1][m]) / 2 - [X0, Z0][m]) / CHUNK)), at = `${i}_${j}`;
      if (now && at !== now) put(k - 1);
      now = at;
    }
    put(all.length - 1);
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { runs, into } = dividers(everything()), far = (p) => p.reduce((s, q, k) => s + (k ? Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0);
  const narrow = [...into].filter(([, m]) => m > SPARE).sort((a, b) => a[0] - b[0]).map(([i, m]) => [i, Math.round(m * M)]);
  fs.writeFileSync(inCity('dividers.js'), `// Written by tools/dividers.mjs: the guard rails between the two directions of the wide avenues, by piece of the map. How to read them: src/world/median.js\nexport const RAILS = ${JSON.stringify(pieces(runs))};\n`);
  fs.writeFileSync(inCity('narrow.js'), `// Written by tools/dividers.mjs: one-way streets that a guard rail or the wall of an underpass takes room from, on the left: [which, how many cm]\nexport const NARROW = ${JSON.stringify(narrow)};\n`);
  console.log(runs.length, 'rails,', Math.round(runs.reduce((s, r) => s + far(r.pts), 0)), 'metres;', narrow.length, 'streets are narrower for them');
}
