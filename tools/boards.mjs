// The direction signs that really stand along the avenues (tools/cities/<id>-boards.mjs), each at the kerb or over the lanes of our own streets:  node --import tsx tools/boards.mjs
// Writes src/cities/<id>/boards-map.js, which boards.js beside it draws, and says which of the worked-out boards of the map (tools/signs.mjs) they stand in for. Then again tools/avenues.mjs, which has to know them.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { GROUND } from '#ground';
import { liftAt } from '../src/game/decks.js';
import { plan } from '../src/game/stations.js';
import * as works from '../src/world/works.js';
import * as yards from '../src/world/yards.js';
import { around, off, within } from './around.mjs';
import { everything } from './dividers.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { box, solid } from './rail.mjs';
import { BOARD } from './signs.mjs';
import { FOLDERS, inCity, inPublic, RAILS, says } from './whole.mjs';

const { abs, acos, atan2, cos, floor, hypot, max, min, PI, round, sin } = Math;
export const HALF = { p: 1.1, s: 0.7 }; // metres: half as wide as a large one and a small one is
const FAR = 45, SLANT = 34; // metres from where the photograph has it, along the street and beside it, and degrees between our street and the way of its reader
const KERB = 0.3, OUT = [0, 0.4, 0.8, 1.3, 2, 2.8]; // metres from the kerb to the edge of a board, and how much further it may stand if something is in the way
const ROOM = { 1.7: 0.9, 0.9: 0.6, 1.3: 0.9, 3: 2.6, 6: 4, 1: 1.1 }; // metres from a post to the middle of what tools/around.mjs says takes so many: trees that hide a board are taken away, so they count for less here
const STRIPES = 2.2, HIDES = 14, INSTEAD = { p: 150, g: 150, s: 40 }; // metres from a post to a crossing, between two boards for the same drivers, and from a real one to the worked-out one that goes away
const LANE = 3.3, SHARE = 0.88, NARROW = 1.7, LEG = 0.2, WALL = 0.5; // metres; how much of the room over its lanes a panel takes; how wide it is at least; half of a leg; from the lanes to the wall of a bridge
const own = (await says('boards.js')).walls, others = [yards.walls, works.walls, ...GROUND.sites.flatMap((s) => s.walls || [])].filter((f) => f !== own); // the legs of last time are in nobody's way
const dm = (v) => round(v * 10), cm = (v) => round(v * 100);

/** `b l|Κέντρο|Centre; r|...` as ['b', [arrow, Greek, Latin, what is beside it] ...]. latin: names in Latin letters by the Greek one. */
const panel = (text, latin) => [text[0], text.slice(2).split('; ').map((line) => { const [way, greek, other = latin.get(greek) || '', beside] = line.split('|'); return [way === '-' ? '' : way, greek, ...(other || beside ? [other] : []), ...(beside ? [beside] : [])]; })];
/** The Latin that most signs have under a name. */
export function letters(read) {
  const count = new Map();
  for (const [, , , , ...panels] of read) for (const [, lines] of panels.map((p) => panel(p, new Map()))) for (const [, greek, latin] of lines) if (latin) { const n = count.get(greek) || count.set(greek, new Map()).get(greek); n.set(latin, (n.get(latin) || 0) + 1); }
  return new Map([...count].map(([greek, n]) => [greek, [...n].sort((a, b) => b[1] - a[1])[0][0]]));
}
/** The boards that the map was made with: { x, z, u, v, spot }. */
export function workedOut() {
  const out = new Map();
  for (const folder of FOLDERS.toReversed()) for (const f of readdirSync(inPublic(`${folder}/c`))) {
    const b = readFileSync(inPublic(`${folder}/c/${f}`)), [i, j] = f.split('.')[0].split('_').map(Number);
    for (const [sx, sz, a, on] of JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))).traffic || []) if (on[0][0] === BOARD) { const x = X0 + i * CHUNK + sx / 50, z = Z0 + j * CHUNK + sz / 50, spot = `${round(x)} ${round(z)}`; out.set(spot, { x, z, u: cos(a / 1000), v: sin(a / 1000), spot }); }
  }
  return [...out.values()];
}

/** What a post must not stand in, round a place. */
function ground(x, z, nav, tracks, holes) {
  const { houses, kerbs, road, things, zebras } = around(x, z, FOLDERS), near = (p, m = 70) => hypot(p[0] - x, p[1] - z) < m, walls = [];
  const i0 = floor((x - X0) / CHUNK), j0 = floor((z - Z0) / CHUNK), pumps = (GROUND.fuel || []).map((row) => plan(row)).filter((s) => near([s.x, s.z], 90));
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) walls.push(...others.flatMap((f) => f(i, j)).filter((w) => near(w)));
  const solids = [...houses.filter((r) => r.some((p) => near(p))), ...holes.filter((r) => r.some((p) => near(p)))], K = kerbs.filter((k) => near(k)), R = road.filter((t) => t.some((p) => near(p, 90))), T = things.filter((t) => near(t)), Z = zebras.filter((q) => near(q)), S = tracks.filter((p) => near(p));
  const decks = nav.edges.filter((e) => e?.up && e.pts.some((p) => near(p, 200)));
  /** feet: where its posts are; ends: what else of it hangs over the pavement. Returns what is in the way, or ''. */
  return (feet, ends, e) => {
    for (const [px, pz] of [...feet, ...ends]) {
      if (R.some((t) => within(px, pz, t)) || K.some((k) => off(px, pz, k) < KERB - 0.05)) return 'road';
      if (solids.some((r) => within(px, pz, r) || r.some((p, k) => off(px, pz, [...p, ...r[(k + 1) % r.length]]) < 0.15))) return 'house';
      if (S.some((q) => off(px, pz, q) < 1.9)) return 'tram';
      if (walls.some((w) => off(px, pz, w) < 0.3)) return 'wall';
      if (pumps.some((s) => { const [u, v] = s.of(px, pz); return abs(u) < s.long / 2 + 0.5 && v > -s.kerb - 1 && v < s.back + 0.5; })) return 'pumps';
    }
    for (const [px, pz] of feet) {
      if (Z.some((q) => off(px, pz, q) < STRIPES)) return 'crossing';
      if (T.some(([tx, tz, r]) => hypot(tx - px, tz - pz) < ROOM[r])) return 'things';
      if (decks.some((o) => o !== e && (({ s } = {}) => s !== undefined && abs(liftAt(o, s)) > 0.3)(nav.nearest(px, pz, o.hw + 2, (q) => q === o) || {}))) return 'bridge';
    }
    return '';
  };
}

/** Every street that somebody may read it in, and where: { e, dir, s, x, z, u, v, cost }, the likeliest first. */
function places(nav, [x, z, bearing, kind]) {
  const u = sin((bearing * PI) / 180), v = -cos((bearing * PI) / 180), found = [], left = kind[1] === 'l';
  for (const e of new Set([...nav.hash.query(x - 2 * FAR, z - 2 * FAR, x + 2 * FAR, z + 2 * FAR)].map((q) => q.e))) for (const dir of e.one ? [1] : [1, -1]) {
    if (e.cls > 4 || (kind[0] === 'g' && (dir > 0 ? e.fwd : e.bwd).length < 2)) continue;
    for (let s = 2; s < e.len - 2; s += 2) {
      const [px, pz, p, q] = nav.at(e, s, dir), turn = (acos(min(1, p * u + q * v)) * 180) / PI, along = (px - x) * p + (pz - z) * q, aside = (px - x) * -q + (pz - z) * p, up = e.up ? liftAt(e, dir > 0 ? s : e.len - s) : 0;
      if (turn > SLANT || abs(along) > FAR || abs(aside) > FAR || up < -0.3 || (up > 0.3 && (up < 1 || kind[0] !== 'g' || !e.one))) continue; // up on a bridge there is only room for legs on its walls
      // reckoned from the far kerb a reader is off by the width of the road, so what is beside it counts for less
      const cost = abs(along) + 0.6 * max(0, abs(aside) - e.hw - 2) + 0.7 * turn + (e.cls > 3 ? 12 : 0) + (kind[0] === 'g' && e.cls > 2 ? 40 : 0);
      for (const side of kind[0] !== 'g' && e.one ? [1, -1] : [1]) found.push({ e, dir, s, x: px, z: pz, u: p, v: q, side, up: max(0, up), cost: cost + (up > 0.3 ? 10 : 0) + (side < 0 !== left ? (left ? 8 : 25) : 0) });
    }
  }
  return found.sort((a, b) => a.cost - b.cost);
}

/** { BOARDS, GANTRIES, AWAY, lost }: see src/world/wayside.js and tools/delta-signs.mjs for the numbers. */
export function boards(nav, read) {
  const latin = letters(read), old = workedOut(), away = new Set(), out = { BOARDS: [], GANTRIES: [], AWAY: [], lost: [] }, set = [], ends = GROUND.ends.map(([x, z]) => [x / 10, z / 10]);
  const tracks = (nav.trams?.lines || []).flatMap(({ rail: { pts } }) => pts.slice(1).map((p, k) => [...pts[k], ...p])), holes = RAILS.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).stations || []).flatMap((s) => [...s.ents.map(([x, z, a, w, l]) => solid({ x, z, a, w, l })), ...s.lifts.map(([x, z, a]) => box({ x, z, a }, -1.6, 1.6, -1.6, 1.6))]);
  for (const row of read) {
    const [X, Z, , kind, ...texts] = row, panels = texts.map((t) => panel(t, latin)), sort = kind[0], stop = ground(X, Z, nav, tracks, holes), why = {}, all = places(nav, row);
    const taken = (x, z, u, v) => ends.some((p) => hypot(p[0] - x, p[1] - z) < 4) || set.some((o) => { const along = (x - o.x) * u + (z - o.z) * v, far = hypot(x - o.x, z - o.z); return far < 3 || (o.u * u + o.v * v > 0.7 && abs(along) < HIDES && far < HIDES + 8 && (sort === 'g') === (o.sort === 'g')); });
    let best = null;
    for (const p of all) {
      if (best && p.cost >= best.cost) break;
      const { e, u, v, up } = p, at = (m) => [p.x - v * m, p.z + u * m], fits = (...how) => { const no = stop(...how, e); if (no) why[no] = (why[no] || 0) + 1; return !no; };
      if (sort === 'g') {
        const lanes = p.dir > 0 ? (e.contra === null ? e.fwd : e.fwd.slice(1)) : e.bwd, leg = (side) => (up > 0.3 ? side * (e.hw + WALL) : OUT.map((o) => side * (e.hw + KERB + LEG + o)).find((m) => fits([at(m)], [at(m - LEG), at(m + LEG)])));
        if (lanes.length < 2 || taken(p.x, p.z, u, v)) continue;
        const right = leg(1), left = e.one ? leg(-1) : undefined, cost = p.cost + (right === undefined ? 30 : 0) + (left === undefined ? 15 : 0);
        if ((right ?? left) !== undefined && (!best || cost < best.cost)) best = { ...p, cost, right, left, lanes };
      } else for (const o of OUT) {
        const half = HALF[sort], m = p.side * (e.hw + KERB + half + o), cost = p.cost + 2 * o;
        if (best && cost >= best.cost) break;
        const feet = sort === 'p' ? [at(m - half * 0.73), at(m + half * 0.73)] : [at(m)], [x, z] = at(m);
        if (!taken(x, z, u, v) && fits(feet, [at(m - half), at(m), at(m + half)])) best = { ...p, cost, x, z };
      }
    }
    if (!best) { out.lost.push([X, Z, texts[0], all.length ? JSON.stringify(why) : 'no such street']); continue; }
    const { x, z, u, v } = best, a = round(atan2(v, u) * 1000);
    set.push({ x, z, u, v, sort }), out.log?.(best);
    if (sort === 'g') {
      const { lanes, left, right, e, up } = best, from = lanes[0] - LANE / 2, wide = (lanes.at(-1) + LANE / 2 - from) / panels.length;
      const hung = panels.map(([, lines], k) => {
        const mid = from + (k + 0.5) * wide, over = lanes.map((l) => cm(l - mid)).filter((l) => abs(l) < 50 * wide - 40);
        return [cm(mid), cm(max(NARROW, min(wide * SHARE, 4.6))), lines.map(([, greek, other]) => (other ? [greek, other] : [greek])), lines[0][0] === 'u' ? -1 : over.length > 1 ? over : [0]];
      });
      const reach = (k, s) => round(s * hung[k][0] + hung[k][1] / 2 - 30);
      out.GANTRIES.push([dm(x), dm(z), a, up > 0.3 ? cm(up) : 0, left === undefined ? reach(0, -1) : cm(-left), right === undefined ? reach(hung.length - 1, 1) : cm(right), hung, ...(left === undefined || right === undefined ? [left === undefined ? 2 : 1] : [])]);
    } else out.BOARDS.push([dm(x), dm(z), a, cm(HALF[sort]), panels]);
    for (const o of old) if (o.u * u + o.v * v > 0.7) { const dx = o.x - x, dz = o.z - z; if (abs(dx * u + dz * v) < INSTEAD[sort] && abs(dx * -v + dz * u) < 30) away.add(o.spot); }
    set.at(-1).e = best.e, set.at(-1).row = row, set.at(-1).cost = best.cost;
  }
  out.AWAY = [...away].sort();
  return Object.assign(out, { set, old: old.length });
}
const list = (rows) => `[\n${rows.map((r) => `  ${JSON.stringify(r)},\n`).join('')}]`;
export const text = ({ BOARDS, GANTRIES, AWAY }) => `// Written by tools/boards.mjs. What the numbers mean: src/world/wayside.js, and for those over the lanes tools/delta-signs.mjs.
export const BOARDS = ${list(BOARDS)};
export const GANTRIES = ${list(GANTRIES)};
/** Boards of the map that these stand in for: where they are, in metres. */
export const AWAY = ${JSON.stringify(AWAY)};
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { READ } = await import(`./cities/${CITY.id}-boards.mjs`), nav = everything(), all = boards(nav, READ);
  writeFileSync(inCity('boards-map.js'), text(all));
  if (process.argv.includes('-v')) for (const { row, x, z, e, cost } of all.set) console.log(row[3], row.slice(0, 3).join(), '->', round(x), round(z), nav.names[e.name][0], cost.toFixed(0), row[4]);
  for (const l of all.lost) console.log('no room for', ...l);
  console.log(all.BOARDS.length, 'beside the road,', all.GANTRIES.length, 'over it, in place of', all.AWAY.length, 'of the', all.old, 'that were worked out');
}
