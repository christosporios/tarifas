// The tram on the map: two tracks from the southern edge to Syntagma, their stops, and which traffic lights have to let it pass.
// The map draws the tracks beside or between the lanes; our streets are often a little wider than the real ones, so the tracks move over
// until they are clear of the kerb, and only cross a street where they really do.
import * as G from './geo.mjs';
import { LONG, Rail } from '../src/game/tram.js';

const P = (p) => [G.toX(p.lon), G.toZ(p.lat)];
const STEP = 4, HALF = 1.45; // metres: from one point to the next; from the middle of a track to a lane
const APART = 3.1, EDGE = 1.32; // and from there to the edge of a platform
// between the middles of the two tracks
const TO = { Σύνταγμα: ['ΣΥΝΤΑΓΜΑ', 'SYNTAGMA'], Πικροδάφνη: ['ΠΙΚΡΟΔΑΦΝΗ', 'PIKRODAFNI'] };
const LATIN = { Φίξ: 'Fix', Φιξ: 'Fix', Σύνταγμα: 'Syntagma', Ζάππειο: 'Zappeio', Βουλιαγμένης: 'Leof. Vouliagmenis', Κασομούλη: 'Kasomouli', 'Νέος Κόσμος': 'Neos Kosmos', Μπακνανά: 'Baknana', Αιγαίου: 'Aigaiou' };

/** near(x, z, R): the pieces { e, k } of streets round a place. inB(x, z): is there a house. nodes: of the street network, with their lights. */
export function tram(els, { near, inB, nodes }) {
  const way = new Map(els.filter((e) => e.type === 'way' && e.geometry).map((e) => [e.id, e])), node = new Map(els.filter((e) => e.type === 'node').map((e) => [e.id, e]));
  const routes = els.filter((e) => e.type === 'relation' && e.tags?.route === 'tram' && e.members), up = routes.find((r) => r.tags.to === 'Σύνταγμα'), down = routes.find((r) => r.tags.from === 'Σύνταγμα' && r.tags.to === up?.tags.from);
  if (!up || !down) return null;
  const line = (r) => {
    const pts = [];
    for (const m of r.members) {
      const w = m.type === 'way' && way.get(m.ref);
      if (w?.tags?.railway === 'tram') for (const p of w.geometry.map(P)) if (!pts.length || Math.hypot(p[0] - pts.at(-1)[0], p[1] - pts.at(-1)[1]) > 0.05) pts.push(p);
    }
    return pts;
  };
  const inside = (p) => p[1] < G.Z0 + G.NCZ * G.CHUNK - 8 && p[0] > G.X0 + 8;
  let a = line(up), b = line(down);
  a = a.slice(a.findLastIndex((p) => !inside(p)) + 1);
  const cut = b.findIndex((p) => !inside(p));
  if (cut > 0) b = b.slice(0, cut);
  // it leaves from where it has arrived, and goes over to the other track by the points just after the stop
  const points = els.filter((e) => e.type === 'way' && e.tags?.service === 'crossover').map((e) => e.geometry.map(P)), end = a.at(-1), d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let best = null;
  for (const g of points) for (const c of [g, g.slice().reverse()]) {
    const i = a.findLastIndex((p) => d(p, c[0]) < 0.5), j = b.findIndex((p) => d(p, c.at(-1)) < 0.5);
    if (i > 0 && j > 0 && d(a[i], end) < 150 && (!best || i > best.i)) best = { i, j, c };
  }
  if (best) b = [...a.slice(best.i).reverse(), ...best.c.slice(1), ...b.slice(best.j + 1)];
  const even = (pts) => { const R = new Rail(pts), n = Math.round(R.len / STEP); return Array.from({ length: n + 1 }, (_, k) => R.at((R.len * k) / n).slice(0, 2)); };
  const lines = [a, b].map(even), first = lines.map((L) => L.map((p) => p.slice()));

  // ---- off the lanes, off the walls, apart from each other. What is evened out is how far every point has moved, so that bends stay as they are
  const shift = lines.map((L) => L.map(() => [0, 0])), shared = best ? new Rail(a.slice(best.i)).len : 0, around = [[], []], others = [[], []];
  for (let turn = 0; turn < 260; turn++) lines.forEach((L, l) => {
    const D = shift[l], n = L.length - 1, free = n * STEP - shared, now = L.map((p, k) => {
      const o = L[Math.max(0, k - 1)], q = L[Math.min(n, k + 1)], t = d(o, q) || 1, tx = (q[0] - o[0]) / t, tz = (q[1] - o[1]) / t, ending = l ? k * STEP < shared + 25 : k * STEP > free - 25;
      let v = 0; // sideways: that is the only way it can move
      const push = (x, z, by) => (v += (-x * tz + z * tx) * by);
      if (turn % 6 === 0) around[l][k] = [...near(p[0], p[1], 16)].filter(({ e }) => e.cls < 5);
      for (const { e, k: i } of around[l][k]) {
        const A = e.pts[i - 1], B = e.pts[i], dx = B[0] - A[0], dz = B[1] - A[1], l2 = dx * dx + dz * dz || 1, u = ((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / l2;
        if (u < 0 || u > 1 || Math.abs((dx * tx + dz * tz) / Math.sqrt(l2)) < 0.85) continue;
        const ex = p[0] - A[0] - dx * u, ez = p[1] - A[1] - dz * u, m = Math.hypot(ex, ez), want = e.hw + HALF;
        if (m < want && m > 0.3) push(ex / m, ez / m, (want - m) * 0.3);
      }
      for (let r = 0.6; r < 2.3; r += 0.8) for (const s of [-1, 1]) if (inB(p[0] - tz * s * r, p[1] + tx * s * r)) push(tz * s, -tx * s, 0.4);
      let nb = APART, at = null;
      if (turn % 6 === 0) others[l][k] = lines[1 - l].flatMap((c, i) => (Math.abs(c[0] - p[0]) < 14 && Math.abs(c[1] - p[1]) < 14 ? [i] : []));
      if (!ending) for (const i of others[l][k]) { const c = lines[1 - l][i], m = d(p, c); if (m < nb && m > 0.05) (nb = m), (at = c); }
      if (at) push((p[0] - at[0]) / nb, (p[1] - at[1]) / nb, (APART - nb) * 0.8);
      v = Math.max(-0.6, Math.min(0.6, v));
      return [D[k][0] - tz * v, D[k][1] + tx * v];
    });
    shift[l] = now.map((p, k) => { const o = now[Math.max(0, k - 1)], q = now[Math.min(n, k + 1)]; return [p[0] * 0.5 + (o[0] + q[0]) * 0.25, p[1] * 0.5 + (o[1] + q[1]) * 0.25]; });
    if (l) for (let k = 0; k * STEP < shared; k++) shift[1][k] = shift[0][lines[0].length - 1 - k].slice(); // the same rails
    lines[l] = first[l].map((p, k) => [p[0] + shift[l][k][0], p[1] + shift[l][k][1]]);
  });
  const rails = lines.map((L) => new Rail(L)), moved = Math.max(...lines.flatMap((L, l) => L.map((p, k) => d(p, first[l][k]))));

  // ---- stops, and on which side their platform lies
  const nearest = (R, x, z) => { let m = 1e9, at = 0; for (let s = 0; s <= R.len; s += 1) { const p = R.at(s), q = Math.hypot(p[0] - x, p[1] - z); if (q < m) (m = q), (at = s); } return [at, m]; };
  const areas = els.filter((e) => e.type !== 'node' && e.tags?.railway === 'platform' && (e.tags.tram === 'yes' || !/subway|train/.test(JSON.stringify(e.tags)))).map((e) => (e.geometry || e.members?.flatMap((m) => m.geometry || []) || []).map(P)).filter((r) => r.length > 1);
  const stops = [up, down].map((r, l) => r.members.flatMap((m) => {
    const n = m.type === 'node' && /^stop/.test(m.role) && node.get(m.ref);
    if (!n?.tags?.name || !inside(P(n))) return [];
    const [x, z] = P(n), R = rails[l], end = d([x, z], l ? lines[1][0] : lines[0].at(-1)) < 40, [s] = end ? [l ? LONG / 2 : R.len - LONG / 2] : nearest(R, x, z), [px, pz, tx, tz] = R.at(s);
    let side = 1, m2 = 30;
    for (const ring of areas) for (const q of ring) { const v = -(q[0] - px) * tz + (q[1] - pz) * tx, w = Math.hypot(q[0] - px, q[1] - pz); if (w < m2) (m2 = w), (side = Math.sign(v) || 1); }
    return [[Math.round(s * 10), n.tags.name.replace('Φίξ', 'Φιξ'), LATIN[n.tags.name] || n.tags['name:en'] || '', side]];
  }).sort((p, q) => p[0] - q[0]));

  // a platform by every stop, as long and as deep as there is room between the houses, the lanes and the other track
  const room = (R, l, s, side, long, deep, bold = 0) => {
    for (let u = -long / 2; u <= long / 2; u += 3) {
      if (s + u < 0 || s + u > R.len) continue;
      const [x, z, tx, tz] = R.at(s + u);
      for (const v of [EDGE + deep / 2, EDGE + deep]) {
        const px = x - tz * side * v, pz = z + tx * side * v;
        if (inB(px, pz)) return false;
        for (const { e, k } of near(px, pz, 12)) {
          const A = e.pts[k - 1], B = e.pts[k], dx = B[0] - A[0], dz = B[1] - A[1], w = Math.min(1, Math.max(0, ((px - A[0]) * dx + (pz - A[1]) * dz) / (dx * dx + dz * dz || 1)));
          if (e.cls < 5 && Math.hypot(A[0] + dx * w - px, A[1] + dz * w - pz) < e.hw + 0.2 - bold) return false;
        }
        for (const p of lines[1 - l]) if (d(p, [px, pz]) < EDGE + 0.1 && d(p, [x, z]) > 1) return false;
      }
    }
    return true;
  };
  stops.forEach((list, l) => list.forEach((o) => {
    let fit = null;
    for (const deep of [3, 2.6, 2.2, 1.9]) for (const long of [36, 33, 30, 26]) for (const side of [o[3], -o[3]]) if (!fit && room(rails[l], l, o[0] / 10, side, long, deep)) fit = [side, long * 10, deep * 10];
    if (!fit) for (const [long, bold] of [[22, 0], [30, 0.9], [20, 0.9], [14, 0.9]]) for (const side of [o[3], -o[3]]) if (!fit && room(rails[l], l, o[0] / 10, side, long, 1.5, bold)) fit = [side, long * 10, 15]; // a little of the lane has to go
    o.splice(3, 1, ...(fit || [o[3], 0, 0]));
  }));
  /** What has to be free of everything else, in pieces. */
  const strips = rails.flatMap((R, l) => {
    const out = [], strip = (s0, s1, v0, v1) => {
      const ring = [];
      for (const [a, b, v] of [[s0, s1, v0], [s1, s0, v1]]) for (let k = 0; k <= 3; k++) { const [x, z, tx, tz] = R.at(Math.min(R.len, Math.max(0, a + ((b - a) * k) / 3))); ring.push([x - tz * v, z + tx * v]); }
      out.push(ring);
    };
    for (let s = 0; s < R.len; s += 12) strip(s, Math.min(R.len, s + 12), -1.75, 1.75);
    for (const [s, , , side, long, deep] of stops[l]) for (let u = -long / 20; u < long / 20 - 1; u += 12) strip(s / 10 + u, s / 10 + Math.min(long / 20, u + 12), side * 1.75, side * (EDGE + deep / 10 + 0.2));
    return out;
  });

  // ---- which lights: every junction whose lanes the track touches, from the first metre to the last. And every street it runs over
  const gates = [], over = [];
  rails.forEach((R, l) => {
    const seen = new Map(), note = (list, key, s, at = 0) => {
      const o = seen.get(key);
      if (o && s - o.s1 < 45) (o.s1 = s), o.at.push(at);
      else seen.set(key, { s0: s, s1: s, at: [at] }), list.push([key, l, seen.get(key)]);
    };
    for (let s = 0; s <= R.len; s += 1) {
      const [x, z, tx, tz] = R.at(s);
      for (const { e, k } of near(x, z, 12)) {
        if (e.cls > 4) continue;
        const A = e.pts[k - 1], B = e.pts[k], dx = B[0] - A[0], dz = B[1] - A[1], l2 = dx * dx + dz * dz || 1, u = Math.min(1, Math.max(0, ((x - A[0]) * dx + (z - A[1]) * dz) / l2)), m = Math.hypot(A[0] + dx * u - x, A[1] + dz * u - z);
        if (m > e.hw + 1.2 || (Math.abs((dx * tx + dz * tz) / Math.sqrt(l2)) > 0.85 && m > e.hw * 0.6)) continue;
        const at = e.cum[k - 1] + Math.sqrt(l2) * u;
        note(over, e.i, s, at);
        for (const [n, far] of [[e.a, at], [e.b, e.len - at]]) if (nodes[n].cl && far < 34) note(gates, nodes[n].cl, s);
      }
    }
  });
  const flat = (list) => list.map(([key, l, o]) => [key, l, Math.round(o.s0 * 10), Math.round(o.s1 * 10)]);
  const pack = (L) => { let x = 0, z = 0; return L.flatMap((p) => { const q = p.map((v) => Math.round(v * 100)), o = [q[0] - x, q[1] - z]; [x, z] = q; return o; }); };
  return {
    data: { lines: lines.map((L, l) => ({ pts: pack(L), to: TO[[up, down][l].tags.to]?.[0] || '', latin: TO[[up, down][l].tags.to]?.[1] || '', stops: stops[l] })), gates: flat(gates), over: flat(over).map((g, i) => [...g, ...[Math.min(...over[i][2].at), Math.max(...over[i][2].at)].map((v) => Math.round(v * 10))]) },
    strips, moved,
  };
}
