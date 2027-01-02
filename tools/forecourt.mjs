// The two roads before the terminal of Athens' airport, one over the other, as they are: a lane for cabs, lanes to drive in, bays beside them and an island between the inner and the outer road, where OpenStreetMap has two thin streets.
//   node tools/forecourt.mjs     works on the map as it is (public/attica): once, after motorway.mjs and before apron.mjs; then more.mjs and pieces.mjs
//   graph.json, messogia/height.bin, c/*.bin     the streets with their new widths and lanes, the ground under them level from side to side, the bridge built again, and its paint
// Measured along the front (u, metres from its northern corner) and away from it (v). The widths are from photographs of 2018, 2020 and 2025 (docs/airport.md says which), places of barriers and zebras are OpenStreetMap's.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CELL, CHUNK, ATTICA, X0, Z0 } from './geo.mjs';
import { Nav } from '../src/game/nav.js';
import { ctDifference, ctIntersection, op, orient, SC } from './clip.mjs';
import { lay, patcher, piecesOf, write } from './patch.mjs';
import { ground, inPublic, whole } from './whole.mjs';
import { ARRIVALS, CROSSINGS, DEPARTURES, ENDS, place, uv, WORDS } from '../src/cities/athens/forecourt-plan.js';

const Q = 50, FLAT = [-70, 410, -95, 70], FADE = [110, 60], LEVEL = 87.6; // u from, to, v from, to: here all is level, as an airport is (the map's heights fall by five metres along the front), and over so many metres around it goes back to what it was
const smooth = (t) => { const s = Math.max(0, Math.min(1, t)); return s * s * (3 - 2 * s); };
/** The streets along the front: by the name and the class that the map has, where their middle comes to lie, and half of their width. */
const ROADS = [...Object.values(DEPARTURES), ...Object.values(ARRIVALS)];
const roadOf = (nav, e) => { const n = nav.names[e.name]?.[0] || '', up = /Αναχωρήσεις/.test(n), down = /Αφίξεις/.test(n); return up || down ? ROADS.find((r) => r.up === up && (e.cls === 3) === r.outer) : null; };
/** How much of the way to its new place a street has gone: all of it along the front, nothing where it turns away. */
const share = (u) => smooth((ENDS[1] + 40 - u) / 40) * smooth((u - ENDS[0] + 40) / 40);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = inPublic('attica/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (graph.forecourt) console.log('done before'), process.exit();
  // ---- the ground
  const sheet = ATTICA.find((s) => s.id === 'messogia'), hf = inPublic('attica/messogia/height.bin'), buf = fs.readFileSync(hf), grid = new Int16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  for (let j = 0; j < sheet.nz; j++) for (let i = 0; i < sheet.nx; i++) {
    const [u, v] = uv(sheet.x0 + i * CELL, sheet.z0 + j * CELL), away = Math.hypot(Math.max(FLAT[0] - u, 0, u - FLAT[1]) / FADE[0], Math.max(FLAT[2] - v, 0, v - FLAT[3]) / FADE[1]);
    if (away < 1) { const k = j * sheet.nx + i, t = 1 - smooth(away); grid[k] = Math.round(grid[k] * (1 - t) + LEVEL * 10 * t); }
  }
  fs.writeFileSync(hf, Buffer.from(grid.buffer));
  // ---- the streets
  const all = whole(), nav = new Nav().read(all.graph, all.places), from = nav.edges.length - graph.edges.length, first = nav.nodes.length - graph.nodes.length, moved = new Map(), now = new Set(), dm = (p) => p.map((v) => Math.round(v * 10));
  const shift = (road, x, z) => { const [u, v] = uv(x, z), t = Math.abs(v - road.mid) < 7 ? share(u) : 0; return place(u, v + (road.mid - v) * t); };
  const mine = nav.edges.filter((e) => e && e.i >= from && e.pts.some(([x, z]) => { const [u, v] = uv(x, z); return u > -160 && u < 480 && v > 0 && v < 75; }));
  for (const e of mine) {
    const road = roadOf(nav, e), row = graph.edges[e.i - from];
    if (!road) continue;
    const pts = [];
    e.pts.forEach((p, k) => { if (k) { const q = e.pts[k - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.ceil(l / 12); for (let m = 1; m < n; m++) pts.push([q[0] + ((p[0] - q[0]) * m) / n, q[1] + ((p[1] - q[1]) * m) / n]); } pts.push(p); });
    const to = pts.map((p) => shift(road, ...p)), along = e.pts.every(([x, z]) => share(uv(x, z)[0]) > 0.02), thin = [];
    to.forEach((p, k) => { const a = thin.at(-1), b = to[k + 1]; if (!k || !b || Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.04) thin.push(p); });
    row[9] = thin.flatMap(dm), moved.set(e.a, thin[0]), moved.set(e.b, thin.at(-1)), now.add(e.i);
    if (!along) { if (road.before && e.pts.some(([x, z]) => share(uv(x, z)[0]) > 0.9)) (row[5] = Math.round(road.hw * 10)), (row[14] = Math.round((road.before + 10) * 100) * 1000 + Math.round(road.drive[1] * 100)); continue; }
    (row[5] = Math.round(road.hw * 10)), (row[8] = road.lanes), (row[11] = 0), (row[12] = 0), (row[13] = row[13] || 0), (row[14] = Math.round((road.drive[0] + 10) * 100) * 1000 + Math.round(road.drive[1] * 100));
  }
  for (const [n, p] of moved) {
    graph.nodes[n - first] = dm(p);
    for (const e of nav.nodes[n].all) if (!now.has(e.i)) { const r = graph.edges[e.i - from][9]; r.splice(e.a === n ? 0 : r.length - 2, 2, ...dm(p)); now.add(e.i); }
  }
  graph.forecourt = 1, fs.writeFileSync(file, JSON.stringify(graph));
  // ---- the pieces: every bridge over ground that has another height now
  const again = whole(), next = new Nav().read(again.graph, again.places), H = ground(), over = next.edges.filter((e) => e?.up && e.pts.some(([x, z]) => { const [u, v] = uv(x, z); return u > FLAT[0] - FADE[0] && u < FLAT[1] + FADE[0] && v > FLAT[2] - FADE[1] && v < FLAT[3] + FADE[1]; })), set = new Set(over), patch = patcher(next, H, (e) => set.has(e.whole || e) || over.some((o) => o.i === e.i), [{ rings: [[place(ENDS[0] - 90, 12), place(ENDS[1] + 30, 12), place(ENDS[1] + 30, 46), place(ENDS[0] - 90, 46)]] }]), sum = { pieces: 0, 'corners of walls gone': 0, paint: 0 };
  for (const name of piecesOf(next, over)) {
    const f = inPublic(`attica/c/${name}.bin`), r = fs.existsSync(f) && patch(name, f);
    if (!r) continue;
    const { c } = r, [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, at = (a, b) => uv(ox + a / Q, oz + b / Q), D = DEPARTURES, edge = [D.inner.mid - D.inner.hw, D.outer.mid + D.outer.hw];
    // no wall stands between the upper road and its pavements: they go on at the same height (src/cities/athens/forecourt.js)
    const P = c.s.deckP, I = c.s.deckI;
    if (P) { const wall = (k) => { const [u, v] = at(P[k * 4], P[k * 4 + 1]); return u > ENDS[0] && u < ENDS[1] && ((v < edge[0] - 0.2 && v > edge[0] - 1.1) || (v > edge[1] + 0.2 && v < edge[1] + 1.1)); }, left = []; for (let k = 0; k < I.length; k += 3) wall(I[k]) && wall(I[k + 1]) && wall(I[k + 2]) ? sum['corners of walls gone']++ : left.push(I[k], I[k + 1], I[k + 2]); c.s.deckI = I.constructor.from(left); }
    const front = (x, z) => { const [u, v] = at(x, z); return u > ENDS[0] && u < ENDS[1] && v > 12 && v < 45; };
    for (const [n, w] of [['mark', 6], ['markHigh', 8]]) if (c.s[n]) { const a = c.s[n], out = []; for (let k = 0; k < a.length; k += w) if (!front((a[k] + a[k + 2]) / 2, (a[k + 1] + a[k + 3]) / 2)) out.push(...a.subarray(k, k + w)); c.s[n] = Int16Array.from(out); }
    for (const n of ['trees', 'stuff', 'cars', 'lamps']) if (c.s[n]) c.s[n] = c.s[n].filter((_, k, a) => { const q = k - (k % 4), [u, v] = at(a[q], a[q + 1]); return !(u > ENDS[0] - 30 && u < ENDS[1] + 30 && v > -2 && v < 50); });
    const low = [...(c.s.mark || [])], high = [...(c.s.markHigh || [])];
    for (const [a, b, wide, colour, up] of paint()) {
      const p = place(...a), q = place(...b), m = [(p[0] + q[0]) / 2 - ox, (p[1] + q[1]) / 2 - oz];
      if (m[0] < 0 || m[1] < 0 || m[0] >= CHUNK || m[1] >= CHUNK) continue;
      (up ? high : low).push(...[p[0] - ox, p[1] - oz, q[0] - ox, q[1] - oz].map((v) => Math.round(v * Q)), wide, colour, ...(up ? [up * 100, up * 100].map(Math.round) : [])), sum.paint++;
    }
    c.s.mark = Int16Array.from(low), c.s.markHigh = Int16Array.from(high);
    level(c, ox, oz), write(f, c), sum.pieces++;
  }
  console.log(JSON.stringify(sum), 'streets', now.size);
}

/** The ground below: both roads of the arrivals in their real width, with pavements beside and between them from the glass of the terminal to the hedge. Whatever lay there is cut away. */
function level(c, ox, oz) {
  const [u0, u1] = ENDS, I = ARRIVALS.inner, O = ARRIVALS.outer, S = CHUNK * SC, square = [orient([{ X: 0, Y: 0 }, { X: S, Y: 0 }, { X: S, Y: S }, { X: 0, Y: S }])];
  const strip = (v0, v1, m = 0) => { const a = []; for (let u = u0 - m; u < u1 + m; u += 20) a.push(u); a.push(u1 + m); return orient([...a.map((u) => place(u, v0)), ...a.toReversed().map((u) => place(u, v1))].map(([x, z]) => ({ X: Math.round((x - ox) * SC), Y: Math.round((z - oz) * SC) }))); };
  const all = op(ctIntersection, [strip(0.2, O.mid + O.hw + 5.3)], square), cut = (p) => op(ctIntersection, [p], square), roads = [cut(strip(I.mid - I.hw, I.mid + I.hw)), cut(strip(O.mid - O.hw, O.mid + O.hw))].flat();
  if (!all.length) return;
  const B = all.flat().reduce(([a, b, d, e], p) => [Math.min(a, p.X), Math.min(b, p.Y), Math.max(d, p.X), Math.max(e, p.Y)], [1e12, 1e12, -1e12, -1e12]), TO = SC / Q;
  for (const l of Object.keys(c.s).filter((k) => /^[a-z]+I$/.test(k) && k !== 'deckI').map((k) => k.slice(0, -1)).concat('asphalt', 'walk').filter((l, k, a) => a.indexOf(l) === k)) {
    const P = c.s[`${l}P`] || [], T = c.s[`${l}I`] || [], stay = { P: [], I: [] }, to = new Map(), keep = (v) => { if (!to.has(v)) to.set(v, stay.P.push(P[v * 2], P[v * 2 + 1]) / 2 - 1); return to.get(v); }, left = [];
    for (let k = 0; k < T.length; k += 3) {
      const t = [T[k], T[k + 1], T[k + 2]], r = t.map((v) => ({ X: P[v * 2] * TO, Y: P[v * 2 + 1] * TO })), xs = r.map((p) => p.X), ys = r.map((p) => p.Y);
      if (Math.max(...xs) < B[0] || Math.min(...xs) > B[2] || Math.max(...ys) < B[1] || Math.min(...ys) > B[3] || !op(ctIntersection, [orient(r)], all).length) stay.I.push(...t.map(keep));
      else left.push(orient(r));
    }
    const rest = left.length ? op(ctDifference, left, all) : [];
    lay(c, l, [...rest, ...(l === 'asphalt' ? roads : l === 'walk' ? op(ctDifference, all, roads) : [])], stay);
  }
  // kerbs: none that stood there, and new ones along both roads, with the pavement on the same side as tools/patch.mjs has it
  const K = c.s.kerb || [], kerb = [];
  for (let k = 0; k < K.length; k += 4) { const [u, v] = uv(ox + (K[k] + K[k + 2]) / 2 / Q, oz + (K[k + 1] + K[k + 3]) / 2 / Q); if (!(u > u0 && u < u1 && v > 0.2 && v < O.mid + O.hw + 5.3)) kerb.push(K[k], K[k + 1], K[k + 2], K[k + 3]); }
  for (const [v, way] of [[I.mid - I.hw, 1], [I.mid + I.hw, -1], [O.mid - O.hw, 1], [O.mid + O.hw, -1]]) for (let u = u0; u < u1; u += 5) {
    const p = [place(u, v), place(Math.min(u1, u + 5), v)], m = [(p[0][0] + p[1][0]) / 2 - ox, (p[0][1] + p[1][1]) / 2 - oz];
    if (m[0] >= 0 && m[1] >= 0 && m[0] < CHUNK && m[1] < CHUNK) kerb.push(...(way > 0 ? p : p.toReversed()).flatMap(([x, z]) => [Math.round((x - ox) * Q), Math.round((z - oz) * Q)]));
  }
  c.s.kerb = Int16Array.from(kerb);
}

/** What is painted on all four roads: [from, to, how wide in cm, paint, how high]. */
function paint() {
  const out = [], WHITE = 0, YELLOW = 1;
  for (const r of ROADS) {
    const up = r.up ? 5.2 : 0, line = (u0, u1, o, w, c = WHITE) => { for (let u = u0; u < u1 - 0.1; u += 24) out.push([[u, r.mid + o], [Math.min(u1, u + 24), r.mid + o], w, c, up]); }, clear = (u, m = 4.2) => CROSSINGS.every((c) => Math.abs(c - u) > m);
    const runs = []; let a = ENDS[0] + 6; for (const c of CROSSINGS) runs.push([a, c - 4.6]), (a = c + 4.6); runs.push([a, ENDS[1] - 6]);
    for (const [u0, u1] of runs) for (const [o, kind] of r.lines) {
      if (kind === 'solid') line(u0, u1, o, 15);
      else if (kind === 'dash') for (let u = u0 + 2; u + 3 < u1; u += 7.5) out.push([[u, r.mid + o], [u + 3, r.mid + o], 13, WHITE, up]);
      else if (kind === 'thin') line(u0, u1, o, 10);
      else if (kind === 'bays') for (let u = u0 + 1; u < u1; u += 5.6) out.push([[u, r.mid + o], [u, r.mid + Math.sign(o) * (r.hw - 0.15)], 10, WHITE, up]);
    }
    for (const c of CROSSINGS) {
      // the zebra: bars along the road, from kerb to kerb, and a hump of rubber on either side of it
      for (let v = -r.hw + 0.5; v < r.hw - 0.3; v += 1) out.push([[c - 1.9, r.mid + v], [c + 1.9, r.mid + v], 50, WHITE, up]);
      for (const s of [-1, 1]) for (let v = -r.hw + 0.35, k = 0; v < r.hw - 0.2; v += 0.5, k++) if (k % 2) out.push([[c + s * 3.2 - 0.3, r.mid + v], [c + s * 3.2 + 0.3, r.mid + v], 48, YELLOW, up]);
    }
    for (const [u, o, text] of WORDS[r.key] || []) if (clear(u, 8)) for (const [a, b] of letters(text)) out.push([[u - a[1], r.mid + o + a[0]], [u - b[1], r.mid + o + b[0]], 16, WHITE, up]);
  }
  return out;
}
/** Letters as they are painted on a road, tall and thin: strokes in metres, to the right and ahead. */
function letters(text) {
  const S = { Τ: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]], Α: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.4, 0.78, 0.4]], Ξ: [[0, 0, 1, 0], [0.15, 0.5, 0.85, 0.5], [0, 1, 1, 1]], Ι: [[0.5, 0, 0.5, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]] }, W = 0.42, H = 2.4, STEP = 0.66, same = { T: 'Τ', A: 'Α', I: 'Ι' };
  const l = [...text], off = (-(l.length - 1) * STEP - W) / 2;
  return l.flatMap((c, k) => (S[same[c] || c] || []).map(([a, b, d, e]) => [[off + k * STEP + a * W, b * H], [off + k * STEP + d * W, e * H]]));
}
