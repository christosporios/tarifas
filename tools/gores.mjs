// Where the fast roads round Athens part and meet, and what is painted on them. Seen from above (Esri World Imagery, looked at and measured, nothing copied) the real ones have a field of wide white chevrons between the two roads, as long as they run
// side by side, from where their lines part to where the rail begins; behind it slanted bars for another 50 m, while the emergency lane gets narrow again; and the map had two roads that simply crossed each other's lines, with earth between them.
// This says where that is. motorway.mjs lays the asphalt there and keeps the rails out of it, fastlines.mjs paints.
import { across, onward } from './merges.mjs';
import { liftAt } from '../src/game/decks.js';

export const IN = 0.3; // metres from the edge of the asphalt to the line there
export const NOSE = 4.6; // metres between the two lines where the field ends and a rail or a cushion stands
export const FIRST = 0.5; // metres between the lines at the first chevron
const LONG = 260, WEDGE = 60; // metres looked at, and over how many a road becomes wider
export const turned = (a, b) => a[2] * b[2] + a[3] * b[3], right = ([x, z, dx, dz], o) => [x - dz * o, z + dx * o];

/** Every place where two of these roads part or meet: [{ node, joins, two: [left, right], rows: [[on the line of the left one, on that of the right one, metres between them, way there, metres up]], nose: metres from the node }]. */
export function gores(nav, all) {
  const set = new Set(all), out = [];
  nav.nodes.forEach((N, node) => {
    if (!N || N.all.length < 3) return;
    for (const joins of [false, true]) {
      const arms = N.all.filter((e) => set.has(e) && e.len > 4 && (joins ? e.b : e.a) === node).map((e) => ({ e, way: nav.at(e, joins ? Math.max(0, e.len - 25) : Math.min(e.len, 25)) }));
      if (arms.length < 2) continue;
      const [, , dx, dz] = arms[0].way, side = ({ way: [x, z] }) => (z - N.z) * dx - (x - N.x) * dz;
      arms.sort((a, b) => side(a) - side(b));
      for (let k = 1; k < arms.length; k++) {
        const two = [arms[k - 1].e, arms[k].e];
        if (turned(arms[k - 1].way, arms[k].way) < 0.7) continue;
        const [l, r] = two.map((e) => onward(nav, e, LONG, joins)), rows = [];
        let nose = null;
        for (let d = 0; d < l.length; d++) {
          const p = l[d], q = across(p, r);
          if (!q || Math.abs(p[5] - q[5]) > 0.9) break;
          const a = right(p, p[4] - IN), b = right(q, IN - q[4]), gap = (b[1] - a[1]) * p[2] - (b[0] - a[0]) * p[3], up = (p[5] + q[5]) / 2;
          if (gap < -12) break;
          if (gap > NOSE) { nose = d; break; }
          rows.push([a, b, gap, [p[2], p[3]], up, d]);
        }
        if (rows.some((w) => w[2] > FIRST)) out.push({ node, joins, two, rows, nose });
      }
    }
  });
  return out;
}
/** The asphalt between them where they are on the ground: rings of [x, z]. */
export const fields = (list) => list.flatMap(({ rows }) => {
  const out = [];
  let run = [];
  const end = () => { if (run.length > 1) out.push([...run.map(([a, b, , w]) => right([...a, ...w], -0.8)), ...run.map(([a, b, , w]) => right([...b, ...w], 0.8)).reverse()]); run = []; };
  for (const w of rows) if (w[2] > -0.9 && Math.abs(w[4]) <= 0.25) run.push(w); else end();
  end();
  return out;
});
/** Where a road goes on from a wider one, or into one, its right edge gets there little by little: metres of asphalt beyond its own, so far along it. */
export function beyond(nav, all) {
  const set = new Set(all), by = new Map();
  for (const e of all) for (const end of [0, 1]) {
    const N = nav.nodes[end ? e.b : e.a].all.filter((o) => o.cls < 6);
    const on = N.filter((q) => q !== e && set.has(q) && (end ? q.a : q.b) === (end ? e.b : e.a)), at = end ? e.len : 0;
    if (N.length !== on.length + 1 || N.length < 2 || N.length > 3) continue; // where two join or part, the outer one of them says how wide it is there
    const mine = nav.at(e, at), more = Math.max(...on.map((o) => { const [x, z] = right(nav.at(o, end ? 0 : o.len), o.hw); return (z - mine[1]) * mine[2] - (x - mine[0]) * mine[3] - e.hw; }));
    if (more < 0.5 || more > 9) continue;
    by.has(e) || by.set(e, []), by.get(e).push([at, more, Math.min(WEDGE, e.len)]);
  }
  return (e, s) => (by.get(e) || []).reduce((m, [at, more, long]) => { const t = Math.max(0, 1 - Math.abs(s - at) / long); return Math.max(m, more * t * t * (3 - 2 * t)); }, 0);
}
/** And where they are not: short streets that nobody drives on, for decks.mjs. */
export const slabs = (list, nav, all) => [...wedges(nav, all), ...list.flatMap(({ rows }) => {
  const out = [], STEP = 3, mid = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (let k = 0; k + 1 < rows.length; k += STEP) {
    const a = rows[k], b = rows[Math.min(rows.length - 1, k + STEP)], pts = [mid(a), mid(b)], len = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    if (Math.max(a[2], b[2]) < 0 || Math.max(Math.abs(a[4]), Math.abs(b[4])) < 0.1 || len < 0.5) continue;
    out.push({ a: -1, b: -1, cls: 0, name: 0, one: 1, hw: Math.max(a[2], b[2], 0.4) / 2 + 0.3, walk: 0, main: true, lanes: 1, speed: 50, kerbside: 0, kerbleft: 0, fwd: [0], bwd: [], pts, cum: [0, len], len, up: [a[4], b[4]] });
  }
  return out;
})].map((e, k) => ({ ...e, i: 1e7 + k }));
/** The same beside a road that becomes wider up there: narrow strips beside each other, each in one piece, or its edge has steps. */
function wedges(nav, all) {
  const more = beyond(nav, all), out = [], STEP = 4, HALF = 0.8;
  for (const e of all) if (e.up) {
    const n = Math.max(1, Math.ceil(e.len / STEP)), at = (k) => (k / n) * e.len, runs = [];
    for (let k = 0, run = null; k <= n; k++) { const on = more(e, at(k)) > 0.02 && Math.abs(liftAt(e, at(k))) > 0.1; if (on) run ? run.push(k) : runs.push((run = [k])); else run = null; }
    for (const run of runs) if (run.length > 1) {
      const rows = Math.ceil(Math.max(...run.map((k) => more(e, at(k)))) / 1.4);
      for (let r = 1; r <= rows; r++) {
        const pts = run.map((k) => right(nav.at(e, at(k)), e.hw + (more(e, at(k)) * r) / rows - HALF)), cum = [0];
        for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
        out.push({ a: -1, b: -1, cls: 0, name: 0, one: 1, hw: HALF, walk: 0, main: true, lanes: 1, speed: 50, kerbside: 0, kerbleft: 0, fwd: [0], bwd: [], pts, cum, len: cum.at(-1), up: run.map((k) => liftAt(e, at(k))) });
      }
    }
  }
  return out;
}
