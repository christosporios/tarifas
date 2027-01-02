// The signs that forbid a turn, of the city in CITY_ID: each is held against the street network, never trusting the tool that chose it, and against what stands on the pavements. src/cities/<id>/turn-signs.test.js are the other cities.
// If a change of the map or of bans.js breaks this:  [CITY_ID=thessaloniki] node tools/turn-signs.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

const [{ GROUND }, { ROADS }, { everything }, { open, Town }, { CHUNK, X0, Z0 }, { liftAt, onStreet }, { exits, LEFT: TO_LEFT, RIGHT: TO_RIGHT }, { BACK, LEFT, LIGHT, plates, RIGHT, SHARED, turnSigns }, { lift, PLATES }] = await Promise.all(['#ground', '#here', '../../tools/dividers.mjs', '../../tools/halfup.mjs', '../../tools/geo.mjs', '../game/decks.js', '../game/turns.js', './turn-signs.js', './signs.js'].map((f) => import(f)));
const Q = 50, { abs, cos, hypot, sin } = Math, nav = everything(), town = new Town(), { BANS } = await ROADS.bans(), state = ({ e, dir }) => e.i * 2 + (dir < 0 ? 1 : 0);
const signs = Object.entries(GROUND.turnSigns).flatMap(([key, l]) => { const [i, j] = key.split('_').map(Number); return Array.from({ length: l.length / 4 }, (_, k) => { const [sx, sz, a, what] = l.slice(k * 4, k * 4 + 4); return { key, sx, sz, a, what, x: X0 + i * CHUNK + sx / Q, z: Z0 + j * CHUNK + sz / Q, u: cos(a / 1000), v: sin(a / 1000) }; }); });
const say = (s) => `${s.x.toFixed(1)}, ${s.z.toFixed(1)}: ${s.what}`;

const last = new Map();
for (const b of BANS) (last.get(b.at(-1)) ?? last.set(b.at(-1), []).get(b.at(-1))).push(b);
const forbidden = (path) => path.some((to, k) => last.get(to)?.some((b) => b.length <= k + 1 && b.every((st, q) => path[k + 1 - b.length + q] === st)));
/** Whom a sign is for: the end of the street beside it, for those who see its face. */
function reader({ x, z, u, v }) {
  let best = null, least = 9;
  for (const { e } of nav.hash.query(x - 25, z - 25, x + 25, z + 25)) {
    if (e.cls > 5 || !e.main) continue;
    const [d, s] = onStreet(e, x, z), [a, b, p, q] = nav.at(e, s, 1), dir = p * u + q * v > 0 ? 1 : -1;
    if ((e.one && dir < 0) || abs(p * u + q * v) < 0.85 || abs((x - a) * p + (z - b) * q) > 0.8 || d - e.hw >= least) continue;
    (least = d - e.hw), (best = { e, dir });
  }
  for (let k = 0; best && k < 4; k++) {
    const n = best.dir > 0 ? best.e.b : best.e.a, N = nav.nodes[n];
    if (N.deg > 2) return best;
    const on = N.out.find((o) => o.e !== best.e && o.e.cls < 6);
    if (!on) return null;
    best = { e: on.e, dir: on.dir };
  }
  return best;
}
const all = signs.map((s) => { const to = reader(s); return { ...s, to, ways: to ? exits(nav, to.e, to.dir).map((x) => ({ way: x.way, no: forbidden([state(to), ...x.on.map(state)]) })) : [] }; });

test('none forbids a turn that one may take, and each has a street that one may not', () => {
  const wrong = [], idle = [];
  for (const s of all) {
    if (!s.to) { idle.push(say(s)); continue; }
    for (const [bit, way] of [[LEFT, TO_LEFT], [RIGHT, TO_RIGHT], [BACK, 0]]) if (s.what & bit && s.ways.some((w) => w.way === way && !w.no)) wrong.push(say(s));
    const n = s.to.dir > 0 ? s.to.e.b : s.to.e.a;
    if (!s.ways.some((w) => w.no) && !nav.nodes[n].all.some((o) => o !== s.to.e && o.one && o.b === n) && !BANS.some((b) => b[0] === state(s.to))) idle.push(say(s));
  }
  assert.deepEqual([wrong.slice(0, 9), wrong.length], [[], 0]);
  assert.deepEqual([idle.slice(0, 9), idle.length], [[], 0]);
});

test('whoever obeys them can still drive on', () => {
  for (const s of all) assert.ok(s.ways.some((w) => !w.no && !(w.way === TO_LEFT && s.what & LEFT) && !(w.way === TO_RIGHT && s.what & RIGHT) && !(w.way === 0 && s.what & BACK)), say(s));
});

test('they stand before the junction and beside the road, clear of houses, trees, lamps and each other', () => {
  const bad = [];
  all.forEach((s, k) => {
    for (const { e } of nav.hash.query(s.x - 14, s.z - 14, s.x + 14, s.z + 14)) if (e.cls < 6 && !(s.what & (SHARED | LIGHT)) && !e.up && onStreet(e, s.x, s.z)[0] < e.hw + 0.1) bad.push(`road ${say(s)}`);
    if (s.to && !(s.what & SHARED)) { const { e, dir } = s.to, [x, z, u, v] = nav.at(e, e.len - 1, dir); if ((x - s.x) * u + (z - s.z) * v < 0) bad.push(`past the junction ${say(s)}`); }
    if (s.to && liftAt(s.to.e, onStreet(s.to.e, s.x, s.z)[1])) bad.push(`beside a bridge ${say(s)}`);
    if (!(s.what & (SHARED | LIGHT)) && town.gap(s.x, s.z) < 0.1) bad.push(`in something ${say(s)}`);
    for (const o of all.slice(k + 1)) if (hypot(o.x - s.x, o.z - s.z) < 0.6) bad.push(`two at ${say(s)}`);
  });
  assert.deepEqual([bad.slice(0, 9), bad.length], [[], 0]);
});

test('those that share a post find it there, and it carries two plates at most', () => {
  const by = Map.groupBy(signs, (s) => s.key);
  for (const [key, own] of by) {
    const [i, j] = key.split('_').map(Number), c = open(town.files.get(key)[0]), had = c.traffic?.length || 0, taken = new Set((c.traffic || []).map((p) => `${p[0]} ${p[1]} ${p[2]}`));
    for (const s of own) if (s.what & SHARED) assert.ok(taken.has(`${s.sx} ${s.sz} ${s.a}`), say(s));
    turnSigns(c, i, j);
    assert.equal(c.traffic.length, had + own.filter((s) => !(s.what & SHARED)).length);
    for (const s of own) { const [, , , on, above] = c.traffic.find((p) => p[0] === s.sx && p[1] === s.sz && p[3].some(([kind]) => kind > 11)); assert.ok(on.length < 3 && on.every(([kind]) => PLATES[kind]) && !!above === !!(s.what & LIGHT), say(s)); }
  }
});

test('nearly every turn that is really forbidden has one, and the rest are few', () => {
  const told = new Set(all.flatMap((s) => (s.to ? [state(s.to)] : []))), near = (st) => { const e = nav.edges[st >> 1], [x, z, u, v] = nav.at(e, Math.max(0, e.len - 1), st & 1 ? -1 : 1); return all.some((s) => hypot(s.x - x, s.z - z) < 45 && s.u * u + s.v * v > 0.75); };
  const some = BANS.filter((b) => told.has(b[0]) || near(b[0])).length / BANS.length, boards = [...town.files.values()].reduce((n, [f]) => n + (open(f).traffic?.length || 0), 0);
  assert.ok(some > 0.89, `${some}`);
  assert.ok(signs.length < boards * 0.12, `${signs.length} of ${boards}`);
});

test('a sign with a post of its own, one on the post of another and one above a light', () => {
  const was = GROUND.turnSigns, c = { traffic: [[100, 100, 0, [[1]]], [100, 900, 3000, [[1]]]] };
  GROUND.turnSigns = { '1_1': [100, 130, 20, LEFT | SHARED, 500, 500, 0, LEFT | RIGHT, 700, 700, 0, BACK | LIGHT] };
  turnSigns(c, 1, 1), turnSigns(c, 0, 0);
  GROUND.turnSigns = was;
  assert.deepEqual(c.traffic, [[100, 100, 0, [[1], [12]]], [100, 900, 3000, [[1]]], [500, 500, 0, [[12], [13]]], [700, 700, 0, [[14]], true]]);
  assert.deepEqual(plates(LEFT | BACK), [[12], [14]]);
  const corner = [0, 0, 0, 'ΕΔΩ', 'Edo', 1571, 'ΕΚΕΙ', 'Ekei'], at = [40, 50, 1571, plates(LEFT)];
  assert.ok(lift(corner, [at]) > 1), assert.equal(lift(corner, [[...at, true]]), 0, 'above a light it is higher than the names');
});
