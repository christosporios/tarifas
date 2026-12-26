// What stands on the roads of «Δέλτα Φαλήρου» (tools/delta.mjs), where Συγγρού comes down to the coast road: boards over the lanes, a sign, a cushion and rails at every nose, and arrows on the lanes.
// Where each road goes to is what OpenStreetMap says (destination=*) and what lies at its end; the rest is worked out from the map as it is:  node tools/delta-signs.mjs
// Writes src/cities/athens/delta-map.js, which delta.js beside it draws. The rails go with those of the avenues (tools/dividers.mjs), the arrows with the others (tools/avenues.mjs): run these two as well.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';
import { between, roadsAt } from './delta.mjs';
import { resample, side } from './ways.mjs';
import { inCity, whole } from './whole.mjs';

const { abs, atan2, hypot, max, min, round } = Math;
const PIRAEUS = ['Πειραιάς', 'Pireas'], SEF = ['Σ.Ε.Φ.', 'S.E.F.'], GLYFADA = ['Γλυφάδα', 'Glyfada'], FALIRO = ['Π. Φάληρο', 'P. Faliro'], ATHENS = ['Αθήνα', 'Athina'], SMYRNI = ['Ν. Σμύρνη', 'N. Smyrni'], KALLITHEA = ['Καλλιθέα', 'Kallithea'];
const NIARCHOS = ['ΚΠΙΣΝ', 'SNFCC', 1], PARK = ['Χώρος Ανάπλασης', 'Choros Anaplasis']; // 1: brown, as for all places worth a visit
/** Every fork: about where it is, what lies to the left and to the right, how many metres before it a board hangs over the road, and how many before it there are arrows on the lanes. */
export const FORKS = [
  { at: [-3429, 3877], left: [PIRAEUS, SEF, NIARCHOS], right: [GLYFADA, FALIRO], boards: [165, 12], arrows: [120, 50] }, // Συγγρού
  { at: [-3494, 3967], left: [PIRAEUS, SEF], right: [NIARCHOS], boards: [55], arrows: [] },
  { at: [-3570, 4093], left: [GLYFADA, FALIRO], right: [PARK], boards: [80, 6], arrows: [] }, // up on the bridge
  { at: [-3482, 4349], left: [PIRAEUS, SEF], right: [ATHENS, SMYRNI], boards: [150, 10], arrows: [75, 30] }, // from Glyfada
  { at: [-3846, 4088], left: [PIRAEUS], right: [KALLITHEA], boards: [60], arrows: [] },
  { at: [-4194, 3921], left: [ATHENS, SMYRNI], right: [GLYFADA, FALIRO], boards: [130, 8], arrows: [90, 40] }, // from Piraeus
  { at: [-4129, 3961], left: [GLYFADA, FALIRO], right: [PARK], boards: [30], arrows: [] },
];
const BESIDE = 0.9, WALL = 0.5, FURTHER = 11, CLEAR = 0.7; // metres from the lanes to a post of a board, on the wall of a bridge, how far out one looks for a place at most, and from there to any other road
const SHARE = 0.86, EXIT = 3.4, AHEAD = 4.6; // of the width of its lanes a board takes; metres wide where it is for an exit, and beside one
const RAIL = 22, OFF = 0.6; // metres of guard rail on both sides of a nose, and from the kerb
export const SLIGHT = [8, 9]; // arrows that lean to the left and to the right, by the figures of src/world/avenues.js

export const everything = () => { const w = whole(); return new Nav().read(w.graph, w.places); };
/** The forks as they are on this map: { ...one of FORKS, node, stem, L, R, nose, rows }. */
export function forks(nav) {
  if (CITY.id !== 'athens') return [];
  const roads = nav.edges.filter((e) => e && e.cls === 0 && e.one), at = roadsAt(roads);
  return FORKS.map((f) => {
    const [node] = [...at].filter(([, v]) => v.in.length === 1 && v.out.length === 2).map(([n]) => n).sort((a, b) => far(a) - far(b));
    function far(n) { return hypot(nav.nodes[n].x - f.at[0], nav.nodes[n].z - f.at[1]); }
    if (far(node) > 25) throw new Error(`no fork at ${f.at}`);
    const { in: [stem], out } = at.get(node), [ex, ez, dx, dz] = nav.at(stem, stem.len), right = (e) => { const [x, z] = nav.at(e, min(30, e.len)); return (z - ez) * dx - (x - ex) * dz; };
    const [L, R] = [...out].sort((a, b) => right(a) - right(b));
    return { ...f, node, stem, L, R, before: back, ...between(L, R, node, at) };
    /** The place so many metres before the fork. */
    function back(m) {
      let e = stem;
      for (; m > e.len && at.get(e.a).in.length === 1 && at.get(e.a).out.length === 1; e = at.get(e.a).in[0]) m -= e.len;
      return { e, s: max(1, e.len - m) };
    }
  });
}
const dm = (v) => round(v * 10), cm = (v) => round(v * 100);

/** Boards over the lanes: [x, z, the way one drives there (1/1000), metres above the ground in cm, cm from the middle of the road to the post on the left and on the right,
    and what hangs there: [cm to the right of the middle, cm wide, lines [Greek, Latin, 1 if brown], arrows: cm from the middle of the board to every lane, or -1 straight on, 1 to the right]]. x, z in dm. */
export function gantries(nav) {
  const roads = nav.edges.filter((e) => e && e.cls < 7);
  return forks(nav).flatMap((f) => f.boards.map((m) => {
    const { e, s } = f.before(m), [x, z, dx, dz] = nav.at(e, s), up = liftAt(e, s), lanes = e.fwd, [nl, nr] = [f.L, f.R].map((o) => o.fwd.length), wide = lanes[1] - lanes[0] || 3.4;
    const near = roads.filter((o) => o !== e && o.pts.some(([a, b], k) => k && hypot(a - x, b - z) < 260) && abs((onStreet(o, x, z)[0])) < 40);
    const post = (way) => {
      if (up > 1) return e.hw + WALL;
      for (let o = e.hw + BESIDE; o < e.hw + FURTHER; o += 0.2) { const [px, pz] = side({ x, z, dx, dz }, way * o); if (near.every((r) => { const [d, t] = onStreet(r, px, pz); return d > r.hw + CLEAR || liftAt(r, t) > 5; })) return o; }
      throw new Error(`no room for a post at ${round(x)}, ${round(z)}`);
    };
    const over = (all) => { const mid = (all[0] + all.at(-1)) / 2; return [cm(mid), cm(((all.at(-1) - all[0]) + wide) * SHARE), all.map((l) => cm(l - mid))]; }, panels = [];
    if (lanes.length === nl + nr) for (const [all, lines] of [[lanes.slice(0, nl), f.left], [lanes.slice(nl), f.right]]) { const [mid, w, on] = over(all); panels.push([mid, w, lines, on]); }
    else panels.push([cm(-e.hw + AHEAD / 2), cm(AHEAD), f.left, -1], [cm(e.hw - EXIT / 2 + 0.9), cm(EXIT), f.right, 1]);
    return [dm(x), dm(z), round(atan2(dz, dx) * 1000), cm(up), cm(post(-1)), cm(post(1)), panels];
  }));
}
/** At every nose: [x, z in dm, the way one drives there (1/1000), cm above the ground, 1 if there is room for a cushion, the first line of what lies to the left and to the right]. Not where one of the two roads has gone up by then. */
export const noses = (nav) => forks(nav).flatMap(({ nose: { x, z, dx, dz, gap }, L, R, left, right }) => {
  const [up, other] = [L, R].map((e) => liftAt(e, onStreet(e, x, z)[1]));
  return abs(up - other) > 1 ? [] : [[dm(x), dm(z), round(atan2(dz, dx) * 1000), cm(up), gap > 2 ? 1 : 0, left[0], right[0]]];
});
/** Guard rails behind the noses, along both roads: runs as in dividers.mjs. Not where a road is on its way up: it has a wall there. */
export const rails = (nav) => forks(nav).flatMap(({ L, R, node, nose }) => (nose.gap < 2 ? [] : [[L, 1], [R, -1]].map(([e, way]) => {
  const line = resample(e.pts, 1, e.len).filter((p) => p.s > nose.k + 2 && p.s < nose.k + 2 + RAIL);
  return { kind: 0, pts: line.some((p) => abs(liftAt(e, p.s)) > 0.3) ? [] : line.filter((_, k) => k % 3 === 0).map((p) => [...side(p, way * (e.hw + OFF)), 0]) };
}))).filter((r) => r.pts.length > 3);
/** Rows of arrows on the lanes, as in avenues.mjs. */
export const arrows = (nav) => forks(nav).flatMap((f) => f.arrows.map((m) => {
  const { e, s } = f.before(m), [x, z, dx, dz] = nav.at(e, s), lanes = e.fwd, nl = f.L.fwd.length;
  return [dm(x - dz * lanes[0]), dm(z + dx * lanes[0]), round(atan2(dz, dx) * 1000), cm(lanes[1] - lanes[0]), lanes.map((_, k) => SLIGHT[k < nl ? 0 : 1]).join('')];
}));

/** What delta-map.js says. */
export function write(nav) {
  const text = (rows) => `[\n${rows.map((r) => `  ${JSON.stringify(r)},\n`).join('')}]`;
  return `// Written by tools/delta-signs.mjs, which says what the numbers mean.\nexport const GANTRIES = ${text(gantries(nav))};\nexport const NOSES = ${text(noses(nav))};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = everything();
  writeFileSync(inCity('delta-map.js'), write(nav));
  console.log(gantries(nav).length, 'boards over the lanes,', noses(nav).length, 'noses,', rails(nav).length, 'rails,', arrows(nav).length, 'rows of arrows');
}
