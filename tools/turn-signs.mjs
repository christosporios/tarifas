// The signs that forbid a turn, for the streets as they are:  [CITY_ID=thessaloniki] node tools/turn-signs.mjs [-v]        some seconds. Writes src/cities/<id>/turn-signs.js, which src/world/turn-signs.js reads
// Again after a change of the streets, of bans.js, or of what stands on the pavements: src/world/turn-signs.test.js says when.
// Two sorts. Where a turn is really forbidden (bans.js) there is always a sign, unless another street to that side may be entered, or no post fits. Where a street to one side is one-way against you, OpenStreetMap does not know
// whether there is one: SHARES says how many get it. A driver sees the no-entry sign at the mouth of that street anyway.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GROUND } from '#ground';
import { ROADS } from '#here';
import { liftAt, onStreet } from '../src/game/decks.js';
import { plan } from '../src/game/stations.js';
import { exits } from '../src/game/turns.js';
import { Way } from '../src/game/way.js';
import { read as wooden } from '../src/world/poles.js';
import { bollards } from '../src/world/stairs.js';
import { BACK, LEFT, LIGHT, RIGHT, SHARED } from '../src/world/turn-signs.js';
import { off, within } from './around.mjs';
import { state } from './bans.mjs';
import { everything } from './dividers.mjs';
import { CHUNK, Hash, rnd, X0, Z0 } from './geo.mjs';
import { open } from './halfup.mjs';
import { DOOR, standing } from './poles.mjs';
import { BOARD, NO_ENTRY } from './signs.mjs';
import { PLACE } from './cities/index.mjs';
import { FOLDERS, inCity, inPublic } from './whole.mjs';

const { abs, atan2, cos, floor, hypot, max, min, PI, round, sin } = Math, Q = 50, D = 180 / PI, wrap = (a) => atan2(sin(a), cos(a));
/** By class of the street one comes from: of the turns into a one-way street from its wrong end, how many have a sign, at lights and elsewhere. None on a motorway, where such a street is the end of a slip road. */
export const SHARES = { lights: [0, 0.75, 0.75, 0.5, 0.3, 0], others: [0, 0.35, 0.35, 0.2, 0.03, 0] };
const TURN = [35, 150], SQUARE = [50, 130]; // degrees: from where on a turn is one and not the street itself, and from where on it goes back; and how square to it a one-way street has to come in to need a sign
const APART = 60, SAME = 32; // metres along a street between two signs that only a share has, and between two for the same turn
const INNER = 14; // metres: a shorter street between two junctions has no room for signs of its own
const REACH = 22, KERB = 0.32, OUT = [0, 0.3, 0.6, 1, 1.5, 2.1], POST = 0.2; // metres before the junction, from the kerb to the post, how much further it may stand, and what it needs round it
const SLIM = { 1.6: 0.45, 1.2: 0.5, 0.9: 0.6, 3.2: 2.3, 3.4: 2.8 }; // tools/poles.mjs keeps so far from lamps, lights, trees, kiosks and bus stops, for its cables. A thin post may stand nearer
const TREE = 0.9; // by its number there
const HIDES = 5, LANE = 3; // metres before or behind a sign for the same drivers, and to the left of a post to the eyes that look for it
const EYES = 1.2, PLATE = [1.6, 3], LAMPS = [2.5, 3.45]; // metres above the ground: a driver's eyes, the plates on a post, a traffic light

/** What a driver may do at the end of a street and what not: { left, right, back }, each { real, closed, open }: a turn that bans.js forbids, a street that is one-way against him, a turn that he may take. leaves(what): whether signs for all of these leave him a way on. */
export function turns(nav, ways, bans, e, dir) {
  const node = dir > 0 ? e.b : e.a, me = e.i * 2 + (dir < 0 ? 1 : 0), [, course] = ways.heading(e, dir), found = { left: {}, right: {}, back: {} };
  const side = (a) => (abs(a) >= TURN[1] ? found.back : a < 0 ? found.left : found.right), angle = (o) => wrap(ways.heading(o.e, o.dir)[0] - course) * D;
  const forbidden = (path) => path.some((to, k) => bans.get(to)?.some((b) => b.length <= k + 1 && b.every((st, q) => path[k + 1 - b.length + q] === st)));
  const all = exits(nav, e, dir).map((x) => ({ way: x.way, a: angle(x.on.at(-1)), no: forbidden([me, ...x.on.map(state)]) }));
  for (const { a, no } of all) if (no && abs(a) >= TURN[0]) { const s = side(a); s.real = max(s.real || 0, abs(a)); }
  for (const { way, a, no } of all) {
    if (no) continue;
    if (abs(a) >= TURN[1] || way === 0) found.back.open = true;
    // half to the left is still straight on, unless the turn that is forbidden is hardly more than that
    for (const [s, half, whole] of [[found.left, -a, 1], [found.right, a, 4]]) if (way === whole || (half > 25 && half < TURN[1] && s.real < 60)) s.open = true;
  }
  // what is left for whoever obeys: a street that all these signs together would close is a mistake in bans.js
  found.leaves = (what) => all.some(({ way, no }) => !no && !((way === 1 && what & LEFT) || (way === 4 && what & RIGHT) || (way === 0 && what & BACK)));
  // forbidden round a corner further on than a junction is wide: whoever turns off twice
  for (const b of bans.from.get(me) || []) if (b.length > 2) { const to = nav.edges[b.at(-1) >> 1]; if (abs(angle({ e: to, dir: b.at(-1) & 1 ? -1 : 1 })) >= TURN[1]) found.back.real = 180; }
  for (const o of ways.arms(node)) {
    if (o.open || o.e === e || !o.e.main || o.e.cls > 4 || o.e.len < 15 || !o.e.cls) continue;
    const a = angle(o);
    if (abs(a) > SQUARE[0] && abs(a) < SQUARE[1]) side(a).closed = nav.names[o.e.name]?.[0] || true;
  }
  // over the first half of an avenue to the second: there one may turn that way
  for (const s of [found.left, found.right]) if (s.closed && s.closed !== true && !s.open && beyond(nav, node, e, course, s.closed, s === found.left ? -1 : 1)) s.open = true;
  return found;
}
/** Is there, straight on within the width of an avenue, a street of that name that one may take to that side? */
function beyond(nav, node, from, course, name, sgn, far = 0) {
  for (const o of nav.nodes[node].out) {
    if (o.e === from || o.e.cls > 5) continue;
    const [, , u, v] = nav.at(o.e, min(o.e.len / 2, 12), o.dir), a = wrap(atan2(v, u) - course) * D;
    if (far && nav.names[o.e.name]?.[0] === name && a * sgn > 45 && a * sgn < 135) return true;
    if (abs(a) < 35 && far + o.e.len < 50 && beyond(nav, o.to, o.e, course, name, sgn, far + o.e.len)) return true;
  }
  return false;
}
/** bans.js, by the street that they lead into, and by the one where they begin. */
export function sorted(BANS) {
  const by = new Map(), from = new Map(), put = (m, k, b) => (m.get(k) ?? m.set(k, []).get(k)).push(b);
  for (const b of BANS) put(by, b.at(-1), b), put(from, b[0], b);
  return Object.assign(by, { from });
}

/** Every end of a street where a sign is wanted: { e, dir, node, what, real }. */
function wanted(nav, BANS) {
  const ways = new Way(nav, []), bans = sorted(BANS), out = [], lost = { open: 0 };
  for (const e of nav.edges) for (const dir of !e?.main || e.cls > 5 ? [] : e.one ? [1] : [1, -1]) {
    const node = dir > 0 ? e.b : e.a, N = nav.nodes[node];
    if (!(N.deg > 2) || e.a === e.b) continue;
    const { left, right, back, leaves } = turns(nav, ways, bans, e, dir), dice = rnd(round(N.x), round(N.z), round(ways.heading(e, dir)[1] * 10)), share = SHARES[N.cl ? 'lights' : 'others'][e.cls];
    lost.open += (!!left.real && !!left.open) + (!!right.real && !!right.open) + (!!back.real && !!back.open);
    const real = (left.real && !left.open ? LEFT : 0) | (right.real && !right.open ? RIGHT : 0) | (back.real && !back.open ? BACK : 0), closed = (left.closed && !left.open ? LEFT : 0) | (right.closed && !right.open ? RIGHT : 0);
    let what = real | (real || dice < share ? closed : 0);
    if (what & LEFT) what &= ~BACK; // who may not turn left does not turn round either
    if (what && leaves(what)) out.push({ e, dir, node, what, real, dice, before: out.length });
  }
  return { all: out, lost };
}

/** What stands in the way of a post, over the whole city. nodes: the junctions that it is asked about, for all the asphalt of Athens does not fit into memory. */
function room(nav, nodes) {
  const AREA = 120, asked = new Set(nodes.flatMap(({ x, z }) => Array.from({ length: 9 }, (_, k) => `${floor(x / AREA) + (k % 3) - 1}_${floor(z / AREA) + floor(k / 3) - 1}`))), about = ([x, z]) => asked.has(`${floor(x / AREA)}_${floor(z / AREA)}`);
  const { things, houses, doors, here } = standing(nav), roads = new Hash(8), kerbs = new Hash(8), zebras = new Hash(8), walls = new Hash(12), posts = new Hash(12), lights = new Hash(30), seen = new Set(), directed = new Set(GROUND.posts?.map((p) => p[3]));
  const box = (hash, pts, v, m = 0) => hash.insert(min(...pts.map((p) => p[0])) - m, min(...pts.map((p) => p[1])) - m, max(...pts.map((p) => p[0])) + m, max(...pts.map((p) => p[1])) + m, v);
  const line = ([ax, az, bx, bz]) => [[ax, az], [bx, bz]];
  for (const [x, z, a, , , bare, arm] of GROUND.posts || []) { const p = { x: x / Q, z: z / Q, u: -cos(a / 1000), v: -sin(a / 1000), arm, bare }; lights.insert(p.x, p.z, p.x, p.z, p), things.insert(p.x - 1, p.z - 1, p.x + 1, p.z + 1, [p.x, p.z, 1]); }
  for (const name of FOLDERS) for (const f of fs.readdirSync(inPublic(`${name}/c`))) {
    if (seen.has(f)) continue;
    seen.add(f);
    const c = open(inPublic(`${name}/c/${f}`)), { s } = c, [i, j] = f.split(/[_.]/).map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, P = s.asphaltP || [], I = s.asphaltI || [], K = s.kerb || [], M = s.mark || [], G = s.signals || [];
    const at = (A, k) => [ox + A[k] / Q, oz + A[k + 1] / Q];
    for (let k = 0; k + 2 < I.length; k += 3) { const t = [0, 1, 2].map((q) => at(P, I[k + q] * 2)); if (t.some(about)) box(roads, t, t); }
    for (let k = 0; k + 3 < K.length; k += 4) { const l = [...at(K, k), ...at(K, k + 2)]; if (about(l)) box(kerbs, line(l), l, 1); }
    for (let k = 0; k + 5 < M.length; k += 6) if (M[k + 4] === 50 && !(M[k + 5] & 1)) { const l = [...at(M, k), ...at(M, k + 2)]; box(zebras, line(l), l, 1.5); }
    for (const w of GROUND.sites.flatMap((site) => site.walls?.(i, j) || [])) box(walls, line(w), w, 0.4);
    for (const [x, z] of bollards(i, j)) things.insert(x - 1, z - 1, x + 1, z + 1, [x, z, 0.3]);
    for (const [x, z, a, on] of c.traffic || []) { const p = { i, j, sx: x, sz: z, a, x: ox + x / Q, z: oz + z / Q, u: cos(a / 1000), v: sin(a / 1000), on: on.map(([kind]) => kind) }; posts.insert(p.x, p.z, p.x, p.z, p); }
    for (let k = 0; k < G.length - (s.signalUp?.length || 0) * 5; k += 5) if (!directed.has(G[k + 3])) { const [x, z] = at(G, k), a = G[k + 2] / 1000, p = { x, z, u: -cos(a), v: -sin(a), arm: G[k + 4] >> 3, bare: G[k + 4] & 4 }; lights.insert(x, z, x, z, p); }
  }
  const wood = inCity('poles.bin');
  if (fs.existsSync(wood)) { const b = fs.readFileSync(wood); for (const p of [...wooden(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).values()].flat()) if (p.r) things.insert(p.x - 1, p.z - 1, p.x + 1, p.z + 1, [p.x, p.z, 0.25]); }
  const pumps = (GROUND.fuel || []).map((row) => plan(row)), near = (hash, x, z, r = 0) => [...hash.query(x - r, z - r, x + r, z + r)];
  const forecourt = (x, z) => pumps.some((s) => { if (hypot(s.x - x, s.z - z) > 60) return false; const [u, v] = s.of(x, z); return abs(u) < s.long / 2 + 0.5 && v > -s.kerb - 1.5 && v < s.back + 0.5; });
  /** Why no post fits there, or ''. */
  const stop = (x, z) => {
    if (!here(x, z)) return 'off the map';
    if (near(roads, x, z).some((t) => within(x, z, t)) || near(kerbs, x, z).some((k) => off(x, z, k) < KERB - 0.06)) return 'road';
    if ([...nav.hash.query(x - 14, z - 14, x + 14, z + 14)].some(({ e }) => e.cls < 6 && onStreet(e, x, z)[0] < e.hw + 0.2)) return 'road';
    if (near(things, x, z, POST).some(([a, b, r]) => hypot(a - x, b - z) < (SLIM[r] ?? r) + POST)) return 'things';
    if (near(doors, x, z).some(([a, b, c, s]) => abs((x - a) * c + (z - b) * s) < DOOR[0] && abs((z - b) * c - (x - a) * s) < DOOR[1])) return 'door';
    if (near(houses, x, z, 0.3).some(({ ring, ledge }) => !ledge && (within(x, z, ring) || ring.some((p, k) => off(x, z, [...p, ...ring[(k + 1) % ring.length]]) < 0.2)))) return 'house';
    if (near(walls, x, z).some((w) => off(x, z, w) < 0.3)) return 'wall';
    if (near(zebras, x, z).some((q) => off(x, z, q) < 1.2)) return 'zebra';
    return forecourt(x, z) ? 'pumps' : '';
  };
  return { stop, posts, lights, near, forecourt, things };
}

/** The street before a junction, also where it comes in several bits: at(metres before the junction, metres to the right of its middle) is [x, z, dx, dz, the street], or null. */
function approach(nav, e, dir) {
  const bits = [{ e, dir, from: 0 }];
  for (let k = 0; k < 4; k++) {
    const { e: o, dir: d, from } = bits.at(-1), n = nav.nodes[d > 0 ? o.a : o.b], more = n.deg === 2 && !n.cl && n.all.find((q) => q !== o && q.cls < 6);
    if (!more || from + o.len > REACH + 20) break;
    const way = (d > 0 ? o.a : o.b) === more.b ? 1 : -1;
    if (more.one && way < 0) break;
    bits.push({ e: more, dir: way, from: from + o.len });
  }
  return {
    len: bits.at(-1).from + bits.at(-1).e.len,
    at(d, m) {
      const b = bits.findLast((q) => q.from <= d);
      if (!b || d - b.from > b.e.len) return null;
      const s = b.e.len - (d - b.from), [x, z, u, v] = nav.at(b.e, s, b.dir), w = m(b.e);
      const px = x - v * w, pz = z + u * w;
      // neither its own street nor the one it is for may be raised there
      return liftAt(b.e, b.dir > 0 ? s : b.e.len - s) || liftAt(e, onStreet(e, px, pz)[1]) ? null : [px, pz, u, v, b.e];
    },
  };
}

/** { signs: [{ x, z, a, what, real, at: the end of the street it is for }], lost: why others are missing, why: what was in the way of a post, however often one was tried }. */
export function turnSigns(nav, BANS) {
  const { all, lost } = wanted(nav, BANS), site = room(nav, all.map((w) => nav.nodes[w.node])), signs = [], ours = new Hash(20), why = {}, used = new Set();
  const facing = (p, u, v) => p.u * u + p.v * v;
  const inner = (w) => w.e.len < INNER && nav.nodes[w.dir > 0 ? w.e.a : w.e.b].deg > 2;
  // the real ones first, and those nearest to a junction before those that are for the same one from further off
  all.sort((p, q) => !!q.real - !!p.real || inner(p) - inner(q) || p.e.cls - q.e.cls || p.dice - q.dice || p.before - q.before);
  for (const w of all) {
    const { e, dir, node, real } = w, N = nav.nodes[node], way = approach(nav, e, dir), [X, Z, U, V] = nav.at(e, max(0, e.len - 1), dir), told = [...ours.query(X - APART, Z - APART, X + APART, Z + APART)].filter((o) => o.u * U + o.v * V > 0.8 && abs((o.x - X) * -V + (o.z - Z) * U) < 16);
    const along = (o) => abs((o.x - X) * U + (o.z - Z) * V);
    let what = w.what;
    for (const o of told) if (along(o) < SAME) what &= ~(o.what & 7);
    if (told.some((o) => o.what & LEFT && along(o) < SAME)) what &= ~BACK;
    if (!real && told.some((o) => along(o) < APART)) continue;
    if (!what) { if (real) lost.told = (lost.told || 0) + 1; continue; }
    const wide = max(...N.all.filter((o) => o !== e && o.cls < 6).map((o) => o.hw)) + 1.2, stop = e.stop?.[dir], line = stop ? e.len - stop.s : 0, best = max(wide + 1.5, line - 1), n = !!(what & LEFT) + !!(what & RIGHT) + !!(what & BACK);
    const [mx, mz] = nav.at(e, max(0, e.len - best), dir), here = (hash, r = 60) => [...hash.query(mx - r, mz - r, mx + r, mz + r)], lamps = here(site.lights).filter((p) => facing(p, U, V) > 0.6), boards = here(site.posts, 40).filter((p) => facing(p, U, V) > 0.8);
    const left = what & (LEFT | BACK) && !(what & RIGHT) && e.one && e.cls < 3 && e.fwd.length > 1;
    let hit = null;
    const offer = (o) => { if (!hit || o.cost < hit.cost) hit = o; };
    /** Metres before the junction, and to the right of the middle of the street. */
    const place = (p) => { const s = onStreet(e, p.x, p.z)[1], [x, z, u, v] = nav.at(e, s, 1), d = dir > 0 ? e.len - s : s; return { d, m: ((p.x - x) * -v + (p.z - z) * u) * dir, on: abs((p.x - x) * u + (p.z - z) * v) < 0.7 && (X - p.x) * U + (Z - p.z) * V > 0 && (p.u * u + p.v * v) * dir > 0.9 && !liftAt(e, s) }; };
    const theirs = (p, u, v) => others(nav, p, u, v, w).length > 0;
    /** What stands between a plate and those who come along, as a cost: crowns of trees and, for a plate no higher than theirs, other signs. */
    const hidden = (p, u, v, high) => {
      const seen = (x, z, far, wide) => { const d = (x - p.x) * u + (z - p.z) * v; return d < 0.5 && d > -far && abs((x - p.x) * -v + (z - p.z) * u) < wide; };
      const trees = site.near(site.things, p.x - u * 6, p.z - v * 6, 9).filter(([x, z, r]) => r === TREE && seen(x, z, 13, high ? 0.9 : 1.6)).length;
      return 1.5 * min(trees, 3) + (!high && boards.some((q) => q !== p.post && seen(q.x, q.z, 2 * HIDES, 1)) ? 1 : 0);
    };
    // above the light at the line where one waits
    if (stop) for (const p of lamps) {
      const { d, m, on } = place(p), key = `${p.x.toFixed(1)} ${p.z.toFixed(1)}`;
      if (!on || used.has(key) || d < wide - 1 || d > REACH + line || abs(m) < e.hw || abs(m) > e.hw + 5 || (m < 0 && !left && !e.one) || theirs(p, p.u, p.v)) continue;
      offer({ x: p.x, z: p.z, a: atan2(p.v, p.u), flag: LIGHT, key, cost: 0.1 * abs(d - line) + (m < 0 !== !!left ? 1.2 : 0) + (n > 1 && !p.arm ? 0.5 : 0) + hidden(p, p.u, p.v, true) });
    }
    // under another sign, where there is one alone
    if (n === 1) for (const p of boards) {
      const { d, m, on } = place(p);
      if (!on || p.shared || p.on.length > 1 || p.on[0] === BOARD || p.on[0] === NO_ENTRY || p.on[0] > 11 || d < wide - 1 || d > REACH || abs(m) < e.hw || abs(m) > e.hw + 3 || (m < 0 && !e.one) || site.forecourt(p.x, p.z) || theirs(p, p.u, p.v)) continue;
      offer({ x: p.x, z: p.z, a: p.a / 1000, flag: SHARED, post: p, cost: 0.5 + 0.12 * abs(d - best) + (m < 0 !== !!left ? 1.2 : 0) + hidden({ x: p.x, z: p.z, post: p }, p.u, p.v) });
    }
    // or on a post of its own
    for (const side of left ? [-1, 1] : e.one && e.cls < 4 ? [1, -1] : [1]) for (let d = wide + 0.6; d < min(wide + REACH, way.len - 1); d += 0.8) for (const o of OUT) {
      const cost = 1 + 0.16 * abs(d - best) + 0.8 * o + (side < 0 !== !!left ? 2 : 0);
      if (hit && cost >= hit.cost) break;
      const at = way.at(d, (q) => side * (q.hw + KERB + o));
      if (!at) break;
      const [x, z, u, v] = at, back = way.at(d + 8, () => 0), ahead = (p) => (p.x - x) * u + (p.z - z) * v, aside = (p) => (p.x - x) * -v + (p.z - z) * u;
      const no = (((X - x) * U + (Z - z) * V < 0 || u * U + v * V < 0.85 || (back && u * back[2] + v * back[3] < 0.85)) && 'bend') || site.stop(x, z) || (boards.some((p) => abs(ahead(p)) < HIDES && abs(aside(p)) < 1) && 'sign') || (here(ours, 40).some((p) => hypot(p.x - x, p.z - z) < 1 || (p.u * u + p.v * v > 0.8 && abs(ahead(p)) < HIDES && abs(aside(p)) < 1)) && 'ours') || (lamps.some((p) => hides(ahead(p), aside(p), side)) && 'lights') || (theirs({ x, z }, u, v) && 'theirs');
      if (no) { why[no] = (why[no] || 0) + 1; continue; }
      offer({ x, z, a: atan2(v, u), flag: 0, cost: cost + hidden({ x, z }, u, v) });
    }
    if (!hit) { lost[real ? 'room' : 'sharedRoom'] = (lost[real ? 'room' : 'sharedRoom'] || 0) + 1; continue; }
    if (hit.key) used.add(hit.key);
    if (hit.post) hit.post.shared = true;
    const { x, z, a, flag, post } = hit, sign = { x, z, a, u: cos(a), v: sin(a), what: what | flag, real: real & what, at: { e, dir }, post };
    signs.push(sign), ours.insert(x, z, x, z, sign);
  }
  return { signs: signs.filter((s) => !(PLACE.unsigned || []).some(([x, z]) => hypot(s.x - x, s.z - z) < 1)), lost, why };
}
/** The streets that a post stands beside as much as beside the one it is for, and on which one drives the same way: whoever comes along there would think that it is for him. */
export function others(nav, { x, z }, u, v, own) {
  const beside = (e) => { const [d, s] = onStreet(e, x, z), [px, pz, p, q] = nav.at(e, s, 1), way = p * u + q * v; return { e, dir: way > 0 ? 1 : -1, far: d - e.hw, same: abs(way) > 0.85 && !(e.one && way < 0) && abs((x - px) * p + (z - pz) * q) < 0.7 }; };
  const mine = own ? beside(own.e).far : 0, next = own && nav.nodes[own.dir > 0 ? own.e.a : own.e.b];
  return [...new Set([...nav.hash.query(x - 14, z - 14, x + 14, z + 14)].map((q) => q.e))].filter((e) => e.main && e.cls < 6 && e !== own?.e && !(next?.deg === 2 && next.all.includes(e))).map(beside).filter((o) => o.same && o.far < mine + 0.5);
}
/** Does a post stand between a traffic light and a driver who comes up to it? ahead, aside: metres from the post to the light. */
function hides(ahead, aside, side) {
  if (ahead < 0.3) return false;
  for (let back = 4; back < 40; back += 2) for (const eye of [LANE, LANE + 3]) {
    const t = back / (back + ahead), at = -side * eye * (1 - t) + aside * t; // where the line from his eyes to the light passes the post
    if (abs(at) < 0.42 && LAMPS.some((h) => { const y = EYES + (h - EYES) * t; return y > PLATE[0] && y < PLATE[1]; })) return true;
  }
  return false;
}

/** As the page reads them. */
export function packed(signs) {
  const by = {};
  for (const { x, z, a, what, post } of signs) {
    const i = post?.i ?? floor((x - X0) / CHUNK), j = post?.j ?? floor((z - Z0) / CHUNK);
    (by[`${i}_${j}`] ??= []).push(post ? [post.sx, post.sz, post.a, what] : [round((x - X0 - i * CHUNK) * Q), round((z - Z0 - j * CHUNK) * Q), round(a * 1000), what]);
  }
  return Object.fromEntries(Object.entries(by).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, l]) => [k, l.sort((a, b) => a[0] - b[0] || a[1] - b[1]).flat()]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = everything(), { BANS } = await ROADS.bans(), { signs, lost, why } = turnSigns(nav, BANS), n = (f) => signs.filter(f).length;
  fs.writeFileSync(inCity('turn-signs.js'), `// Written by tools/turn-signs.mjs: the signs that forbid a turn, by piece of the map. How to read them: src/world/turn-signs.js\nexport const TURN_SIGNS = ${JSON.stringify(packed(signs))};\n`);
  console.log(signs.length, 'posts,', JSON.stringify(Object.fromEntries([['real', true], ['share', false]].map(([k, real]) => [k, Object.fromEntries([['left', LEFT], ['right', RIGHT], ['back', BACK]].map(([name, bit]) => [name, n((s) => s.what & bit && !!s.real === real)]))]))), 'above a light', n((s) => s.what & LIGHT), 'with another sign', n((s) => s.what & SHARED), 'missing', JSON.stringify(lost));
  if (process.argv.includes('-v')) { console.log(JSON.stringify(why)); for (const { x, z, what, real, at: { e, dir } } of signs) if (real && e.cls < 4) console.log(round(x), round(z), what, nav.names[e.name]?.[0], dir, 'lights', !!nav.nodes[dir > 0 ? e.b : e.a].cl); }
}
