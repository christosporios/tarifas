// The real lanes before the lights: which way the arrows on each of them point, from OpenStreetMap (turn:lanes), laid onto our streets. src/game/turns.js reads them for the other cars,
// tools/avenues.mjs for the arrows on the road. And the lights with a direction of PLACE.turns, where whoever turns off has a green of their own: which light belongs to which lane, and new posts for them.
//   [CITY_ID=thessaloniki] node tools/lanes.mjs [folder of the download, data/raw]        writes src/cities/<id>/lanes-map.js. Again after a change of the streets (src/game/turns.test.js says when), then avenues.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY, ROADS } from '#here';
import { AHEAD, BUSES, exits, LEFT, OWN, RIGHT } from '../src/game/turns.js';
import { state } from './bans.mjs';
import { PLACE } from './cities/index.mjs';
import { everything } from './dividers.mjs';
import { Hash, toX, toZ } from './geo.mjs';
import { Pieces, place, standing } from './middles.mjs';

const { abs, atan2, cos, hypot, max, min, round, sin } = Math;
const NEAR = 11, ALIKE = 0.9, BACK = 4; // metres from our street to theirs, and the cosine between the two. BACK: metres before the lights where they are compared
const ROAD = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street)(_link)?$/;
/** What one lane says in OpenStreetMap, such as «through;right». */
const kind = (s) => s.split(';').reduce((v, w) => v | (/merge/.test(w) ? AHEAD : /left/.test(w) ? LEFT : /right/.test(w) ? RIGHT : /reverse/.test(w) ? 0 : AHEAD), 0);

/** The streets of the download, by where they run: { pts, turn: its lanes }, once for each direction. */
export function download(folder) {
  const hash = new Hash(60), seen = new Set();
  for (const f of fs.readdirSync(folder, { recursive: true })) if (/tile.*\.json$/.test(f)) for (const { id, type, tags: t = {}, geometry } of JSON.parse(fs.readFileSync(`${folder}/${f}`, 'utf8')).elements) {
    if (type !== 'way' || !ROAD.test(t.highway || '') || seen.has(id)) continue;
    seen.add(id);
    const pts = geometry.map((p) => [toX(p.lon), toZ(p.lat)]), one = t.oneway === 'yes' || t.junction === 'roundabout' || /^motorway/.test(t.highway);
    for (const dir of one ? [1] : t.oneway === '-1' ? [-1] : [1, -1]) {
      const turn = dir > 0 ? t['turn:lanes:forward'] || (one && t['turn:lanes']) : t['turn:lanes:backward'], way = { id, turn, pts: dir > 0 ? pts : [...pts].reverse() };
      way.pts.forEach((b, k, all) => { const a = all[k - 1]; if (a) hash.insert(min(a[0], b[0]) - NEAR, min(a[1], b[1]) - NEAR, max(a[0], b[0]) + NEAR, max(a[1], b[1]) + NEAR, { way, a, b }); });
    }
  }
  return hash;
}
/** The one that runs through a place in that direction. */
function there(hash, x, z, u, v) {
  let best = null, by = NEAR;
  for (const { way, a, b } of hash.query(x - 1, z - 1, x + 1, z + 1)) {
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, p = (b[0] - a[0]) / l, q = (b[1] - a[1]) / l, s = min(l, max(0, (x - a[0]) * p + (z - a[1]) * q)), d = hypot(a[0] + p * s - x, a[1] + q * s - z);
    if (p * u + q * v > ALIKE && d < by) (by = d), (best = way);
  }
  return best;
}
/** Is that way out of a junction one that a sign forbids? bans: as in bans.js, by where they begin. */
const forbidden = (bans, from, on) => {
  const way = [from, ...on.map(state)];
  return way.some((st, k) => bans.get(st)?.some((ban) => ban.every((s, i) => way[k + i] === s)));
};

/** What each of n lanes leads to where nobody has noted it: those at the edges turn off. ways: where one may go at all. */
export const guess = (n, ways) => Array.from({ length: n }, (_, k) => {
  if (ways & AHEAD) return AHEAD | (k === 0 ? ways & LEFT : 0) | (k === n - 1 ? ways & RIGHT : 0);
  return ways === (LEFT | RIGHT) ? (k < n / 2 ? LEFT : RIGHT) : ways;
});
/** For each stop whose lanes are known, or where a sign forbids a turn that one would expect: { stop, ways: one figure per lane, from the left, as in turns.js }. And how many of them have an arrow to where no street leads. */
export function lanes(nav, hash, bans) {
  const by = new Map(), out = [], lost = { number: 0, nowhere: 0 };
  for (const b of bans) (by.get(b[0]) ?? by.set(b[0], []).get(b[0])).push(b);
  for (const stop of nav.stops) {
    const { e, dir, s } = stop, n = (dir > 0 ? e.fwd : e.bwd).length - (dir > 0 && e.contra !== null ? 1 : 0);
    if (e.cls > 5 || n < 2 || nav.nodes[stop.node].deg < 3) continue;
    const way = there(hash, ...nav.at(e, max(0, s - BACK), dir));
    const all = exits(nav, e, dir, s), any = all.reduce((v, x) => v | x.way, 0), open = all.reduce((v, x) => v | (forbidden(by, e.i * 2 + (dir < 0), x.on) ? 0 : x.way), 0);
    const says = (way?.turn || undefined)?.split('|').map(kind);
    if (says?.length !== n) {
      if (says) lost.number++;
      if (open && open !== any) out.push({ stop, ways: guess(n, open) });
      continue;
    }
    // an arrow to where only buses may turn is painted all the same
    const ways = says.map((w) => (w & open ? w & open : w & any ? (w & any) | BUSES : 0));
    if (!ways.every(Boolean) || ways.every((w) => w & BUSES)) { lost.nowhere++; continue; }
    out.push({ stop, ways });
  }
  return { list: out, lost };
}

/** Do they have a lane that only turns left, while others come towards them on the same green? The real ones have an arrow of their own there. Without it the first one stands in everybody's way, and the whole city waits a third more often for over a minute: so these stay as they were until PLACE.turns names their junction. */
export function faced(nav, { stop, ways }) {
  if (!ways.some((w) => (w & 7) === LEFT) || (PLACE.turns || []).some(({ streets }) => streets.some(([, x, z]) => { const [u, v] = nav.at(stop.e, stop.s, stop.dir); return hypot(u - x, v - z) < 15; }))) return false;
  const [, , u, v] = nav.at(stop.e, stop.s, stop.dir);
  return nav.stops.some((s) => { const [, , p, q] = nav.at(s.e, s.s, s.dir); return s.cl === stop.cl && s.two === stop.two && u * p + v * q < -0.7; });
}

const KERB = 0.7, WIDE = 90, ISLAND = 11, SEEN = 40, TRAM = 1.75; // metres from the edge of the lanes to a new post, and round a junction where its posts are. ISLAND: from the front of the first car to the end of the one between the two sides of an avenue. SEEN: and from there to one across the junction, at most. TRAM: from the middle of a track
/** The junctions of PLACE.turns: what turns.js calls plans, greens and walks, and all their posts. known: from lanes(), and gets the light of each lane. */
export function lights(nav, known, pieces) {
  const plans = [], greens = [], walks = [], posts = [];
  for (const { round: whole, streets } of PLACE.turns || []) {
    const mine = streets.map(([name, x, z, green, left, led]) => { // led: where each of its lanes leads if OpenStreetMap does not say, from the left
      const far = (s) => { const [u, v] = nav.at(s.e, s.s, s.dir); return hypot(u - x, v - z); };
      const stop = nav.stops.filter((s) => s.two < 2 && nav.names[s.e.name][0] === name && far(s) < 15).sort((a, b) => far(a) - far(b))[0];
      if (!stop) throw new Error(`no light of ${name} near ${x}, ${z}`);
      return { stop, green, left, led };
    }), { cl } = mine[0].stop, others = nav.stops.filter((s) => s.cl === cl && s.two < 2 && !mine.some((m) => m.stop === s));
    if (others.length || mine.some((m) => m.stop.cl !== cl)) throw new Error(`PLACE.turns must name all streets of one junction, and only those: ${others.map((s) => nav.names[s.e.name][0])}`);
    const light = (green) => { const row = [whole, ...green].join(), k = greens.findIndex((g) => g.join() === row); return OWN + (k < 0 ? greens.push([whole, ...green]) - 1 : k); };
    const into = new Map(), all = (e, dir, codes) => { const k = `${e.i} ${dir}`; for (const c of codes) (into.get(k) ?? into.set(k, new Set()).get(k)).add(c); };
    for (const m of mine) {
      const { e, dir, s } = m.stop, n = (dir > 0 ? e.fwd : e.bwd).length;
      if (m.led) {
        const open = exits(nav, e, dir, s).reduce((v, x) => v | x.way, 0);
        if (known.some((l) => l.stop === m.stop) || m.led.length !== n || m.led.some((w) => !w || w & ~open)) throw new Error(`the lanes of ${nav.names[e.name][0]} at ${m.stop.cl} are not those: ${n}, ${open}`);
        known.push({ stop: m.stop, ways: m.led });
      }
      const row = known.find((l) => l.stop === m.stop);
      (m.on = light(m.green)), (m.off = m.left && light(m.left));
      if (m.left && !row?.ways.some((w) => w === LEFT)) throw new Error(`nobody only turns left from ${nav.names[e.name][0]}`);
      m.each = row ? row.ways.map((w) => (m.left && (w & 7) === LEFT ? m.off : m.on)) : Array(n).fill(m.on);
      if (row) row.lights = m.each; else known.push({ stop: m.stop, ways: Array(n).fill(0), lights: m.each });
      all(e, dir, m.each);
      // nobody on foot goes over a street while cars come straight across into it, or by an arrow of their own. Whoever turns off without one looks out for them
      for (const x of exits(nav, e, dir, s)) if (x.way === AHEAD || (x.way === LEFT && m.off)) { const { e: f, dir: d } = x.on.at(-1); all(f, -d, [x.way === LEFT ? m.off : m.on]); }
      m.ways = row ? [m.on, m.off].map((c) => row.ways.reduce((v, w, k) => v | (m.each[k] === c ? w & 7 : 0), 0)) : [0, 0];
    }
    const usual = [0, 1].map((two) => mine.filter((m) => m.stop.two === two).sort((a, b) => b.green[1] - b.green[0] - a.green[1] + a.green[0])[0]?.on ?? mine[0].on);
    plans.push([cl, usual]);
    for (const [k, codes] of into) { const [i, dir] = k.split(' ').map(Number); walks.push([i, +(dir < 0), [...codes]]); }
    // what hangs there already shows an arrow where the others of that street have their own, and those get one at the left kerb
    const [px, pz] = nav.at(mine[0].stop.e, mine[0].stop.s, mine[0].stop.dir), hung = postsOf(pieces, px, pz, cl);
    for (const [x, z, a, , two, bare, arm] of hung) {
      const whose = mine.filter((m) => m.stop.two === two).map((m) => [((([, , u, v]) => -u * cos(a) - v * sin(a))(nav.at(m.stop.e, m.stop.s, m.stop.dir))), m]).sort((p, q) => q[0] - p[0])[0];
      if (!whose) { posts.push([x, z, a, cl, two, bare, arm, 0]); continue; }
      const { on, off, ways } = whose[1];
      posts.push([x, z, a, cl, on, bare, arm, ...(off ? [ways[0], ...(arm ? [off, LEFT] : [])] : [0])]); // the one at the end of an arm hangs nearest to them
    }
    for (const m of mine) if (m.off) for (const [x, z, a] of beside(nav, pieces, m.stop, !posts.some((p) => p[3] === cl && p[4] === m.on && p[6]))) posts.push([x, z, a, cl, m.off, 0, 0, LEFT]);
  }
  return { plans, greens, walks, posts: posts.map(([x, z, a, cl, light, bare, ...more]) => [round(x * 50), round(z * 50), round(a * 1000), cl, light, +!!bare, ...more]) };
}
/** The posts of a junction as the map has them: x, z, where it looks, junction, light, bare, metres of its arm. */
function postsOf(pieces, x, z, cl) {
  const out = new Map();
  for (const { c: { s: { signals: G = [], signalUp } }, ox, oz } of pieces.within(x - WIDE, z - WIDE, x + WIDE, z + WIDE)) for (let k = 0; k < G.length; k += 5) {
    if (G[k + 3] !== cl) continue;
    if (k / 5 >= G.length / 5 - (signalUp?.length || 0)) throw new Error('not on bridges');
    const l = [ox + G[k] / 50, oz + G[k + 1] / 50, G[k + 2] / 1000, cl, G[k + 4] & 3, G[k + 4] & 4, (G[k + 4] >> 3) / 4];
    out.set(l.map((v) => v.toFixed(1)).join(), l); // two sheets of the map may both have a piece
  }
  return [...out.values()];
}
/** Where a light for those who turn left can stand: at the left kerb beside the first car, if they need one there, and across the junction, where that one sees it. */
function beside(nav, pieces, stop, here) {
  const { e, dir, s } = stop, [x, z, u, v] = nav.at(e, s, dir), side = dir > 0 ? e.fwd : e.bwd, w = side[0] - (side[1] - side[0]) / 2 - KERB, lights = standing(x, z, pieces);
  const railed = (p, q) => nav.trams?.lines.some(({ rail: { pts } }) => pts.some(([bx, bz], k) => { const [ax, az] = pts[k - 1] || [bx, bz], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = max(0, min(1, ((p - ax) * (bx - ax) + (q - az) * (bz - az)) / l)); return hypot(ax + (bx - ax) * t - p, az + (bz - az) * t - q) < TRAM; }));
  const at = (d, by, no) => place(nav, pieces, stop, x + d * u - v * w, z + d * v + u * w, 0, lights, (p, q) => no((p - x) * u + (q - z) * v) || -(p - x) * v + (q - z) * u > by || railed(p, q));
  const near = here && at(3, side[0], (d) => d > ISLAND), far = at(26, side[0] / 2, (d) => d < ISLAND + 5 || d > SEEN);
  if (process.env.V) console.log(nav.names[e.name][0], 'left kerb', near, 'across', far);
  return [near && [near.x, near.z, atan2(-v, -u)], far && [far.x, far.z, atan2(z - far.z, x - far.x)]].filter(Boolean);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = everything(), { BANS } = await ROADS.bans(), hash = download(process.argv[2] || fileURLToPath(new URL(`../data/raw/${CITY.files}`, import.meta.url)));
  const { list: all, lost } = lanes(nav, hash, BANS), list = all.filter((l) => !faced(nav, l));
  lost.faced = all.length - list.length;
  const { plans, greens, walks, posts } = lights(nav, list, new Pieces()), says = (name, what, all) => `/** ${what} */\nexport const ${name} = ${JSON.stringify(all)};\n`;
  const rows = list.map(({ stop: { e, dir, s }, ways, lights: own }) => [e.i, +(dir < 0), ways.map((w) => w.toString(16)).join(''), nav.at(e, s, dir).slice(0, 2).map(round), ...(own ? [own] : [])]).sort((a, b) => a[0] - b[0]);
  fs.writeFileSync(new URL(`../src/cities/${CITY.id}/lanes-map.js`, import.meta.url), `// Written by tools/lanes.mjs. The lanes are those of OpenStreetMap (ODbL)\n${says('LANES', 'Which way each lane before the lights leads: [number of the street, 1 against the way it is drawn, one figure per lane as in src/game/turns.js, where that is, which light each has if not all the usual one]', rows)}${says('PLANS', 'Junctions with more than the two usual greens: [their number, which light stands for the first and the second of those]', plans)}${says('GREENS', 'Their greens: seconds of a whole round, from, to', greens)}${says('WALKS', 'Which lights have to be red there before people walk over the end of a street: [street, 1 for its beginning, lights]', walks)}${says('POSTS', 'All their posts, in place of those in the pieces of the map: x, z in 1/50 m, where it looks in 1/1000, junction, light, 1 without a post of its own, metres of its arm, which arrow it shows, and the light and the arrow at the end of the arm if those are others', posts)}`);
  console.log(rows.length, 'rows of lanes are known;', JSON.stringify(lost), 'plans', plans.length, 'posts', posts.length);
}
