// The turns that are forbidden in the real Athens (no left turn, no U-turn, only straight on), laid onto our streets, for the GPS of the cab: see src/game/gps.js.
//   [CITY_ID=thessaloniki] python tools/fetch-bans.py && [CITY_ID=thessaloniki] node tools/bans.mjs        writes src/cities/<id>/bans.js. Again after a change of the streets: src/game/bans.test.js says when
import fs from 'node:fs';
import { CITY } from '#here';
import { fileURLToPath } from 'node:url';
import { Way } from '../src/game/way.js';
import { everything } from './dividers.mjs';
import { toX, toZ } from './geo.mjs';

const NEAR = 7, OFF = 0.6; // metres from the junction of the download to ours, and radians between a street there and here
const LOOK = 12; // metres: see NEAR in fetch-bans.py
const STEPS = 4, LONG = 90; // how many of our streets one between two junctions may be, and metres
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** A street and the direction in it as one number, as in Way.route. */
export const state = ({ e, dir }) => e.i * 2 + (dir < 0 ? 1 : 0);
/** What stands for a street in bans.js, so that a test sees when its number means another one: its ends, in metres. */
export const mark = (nav, st) => { const e = nav.edges[st >> 1]; return e && [e.a, e.b].map((n) => `${Math.round(nav.nodes[n].x)},${Math.round(nav.nodes[n].z)}`).join(' '); };

/** bans: from fetch-bans.py. As [[from, (over,) into], ...], and how many of them found no place. */
export function lay(nav, bans) {
  const ways = new Way(nav, []), out = new Map(), lost = { junction: 0, street: 0, between: 0, closed: 0 };
  const spots = new Map();
  nav.nodes.forEach((n, i) => { if (n?.all?.some((e) => e.main && e.cls < 6)) { const k = `${Math.floor(n.x / 10)},${Math.floor(n.z / 10)}`; (spots.get(k) ?? spots.set(k, []).get(k)).push(i); } });
  /** Our junctions at a place, the nearest first. */
  const at = ([lon, lat]) => {
    const x = toX(lon), z = toZ(lat), all = [];
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of spots.get(`${Math.floor(x / 10) + i},${Math.floor(z / 10) + j}`) ?? []) { const d = Math.hypot(nav.nodes[n].x - x, nav.nodes[n].z - z); if (d < NEAR) all.push([d, n]); }
    return all.sort((a, b) => a[0] - b[0]).map(([, n]) => n);
  };
  /** The street at a junction that runs to a place next to it. */
  const arm = (n, [lon0, lat0], [lon, lat], open) => {
    const course = Math.atan2(toZ(lat) - toZ(lat0), toX(lon) - toX(lon0)), all = ways.arms(n).filter((o) => o.e.main && o.e.cls < 6 && open(o));
    const off = (o) => { const [x, z] = nav.at(o.e, 0, o.dir), [u, v] = nav.at(o.e, Math.min(LOOK, o.e.len), o.dir); return Math.abs(wrap(Math.atan2(v - z, u - x) - course)); };
    const [best] = all.map((o) => [off(o), o]).sort((a, b) => a[0] - b[0]);
    return best?.[0] < OFF ? best[1] : null;
  };
  /** The streets from one junction to the next, or null. */
  const between = (a, b) => {
    let level = [{ n: a, len: 0, legs: [] }];
    for (let k = 0; k < STEPS && level.length; k++) {
      const next = level.flatMap((p) => ways.arms(p.n).filter((o) => o.open && o.e.main && o.e.cls < 6 && p.len + o.e.len < LONG).map((o) => ({ n: o.dir > 0 ? o.e.b : o.e.a, len: p.len + o.e.len, legs: [...p.legs, o] }))).sort((p, q) => p.len - q.len), hit = next.find((p) => p.n === b);
      if (hit) return hit.legs;
      level = next;
    }
    return null;
  };
  for (const way of bans) {
    const joints = way.slice(1, -1).map(at);
    if (joints.some((l) => !l.length)) { lost.junction++; continue; }
    // the nearest junction that has such a street
    const from = joints[0].map((n) => [n, arm(n, way[1], way[0], (o) => o.dir < 0 || !o.e.one)]).find(([, o]) => o), to = joints.at(-1).map((n) => [n, arm(n, way.at(-2), way.at(-1), (o) => o.open)]).find(([, o]) => o);
    if (!from || !to) { lost.street++; continue; }
    const stops = [from[0], ...joints.slice(1, -1).map(([n]) => n), to[0]], legs = [{ e: from[1].e, dir: -from[1].dir }];
    for (let k = 1; k < stops.length; k++) if (stops[k] !== stops[k - 1]) { const l = between(stops[k - 1], stops[k]); if (!l) { legs.length = 0; break; } legs.push(...l); }
    if (!legs.length) { lost.between++; continue; }
    if (legs.at(-1).e === to[1].e || legs[0].e === to[1].e) continue; // back into the same street: nobody is sent that way
    legs.push(to[1]);
    const key = legs.map(state);
    out.set(key.join(), key);
  }
  // A street that nobody could leave any more is a mistake in the map: of what closes it, the longest rules go
  for (const st of new Set([...out.values()].map((b) => b[0]))) {
    const rules = [...out.values()].filter((b) => b[0] === st), e = nav.edges[st >> 1], onto = (n, but) => ways.arms(n).filter((o) => o.open && o.e.main && o.e !== but).map(state), end = (s) => (s & 1 ? nav.edges[s >> 1].a : nav.edges[s >> 1].b);
    const shut = (way) => out.has(way.join()) || (way.length < 3 && rules.some((b) => b.length > 2) && onto(end(way.at(-1)), nav.edges[way.at(-1) >> 1]).every((to) => out.has([...way, to].join())));
    const exits = onto(end(st), e);
    if (exits.length && exits.every((to) => shut([st, to]))) { const long = Math.max(...rules.map((b) => b.length)); for (const b of rules) if (b.length === long) out.delete(b.join()), lost.closed++; }
  }
  return { bans: [...out.values()].sort((a, b) => a[0] - b[0] || a.at(-1) - b.at(-1)), lost };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = everything(), raw = JSON.parse(fs.readFileSync(new URL(`../data/raw/${CITY.files}bans.json`, import.meta.url), 'utf8')), { bans, lost } = lay(nav, raw);
  const known = [...new Set(bans.map((b) => b[0]))].filter((_, k) => k % 40 === 0).map((st) => [st, mark(nav, st)]);
  fs.writeFileSync(new URL(`../src/cities/${CITY.id}/bans.js`, import.meta.url), `// Written by tools/bans.mjs: turns that are forbidden, from OpenStreetMap (ODbL). Each is a list of streets that may not follow each other: twice the number of the street, and one more against the direction it is drawn in\nexport const BANS = ${JSON.stringify(bans)};\n/** Some of these streets, with where they begin and end: for the test. */\nexport const MARKS = ${JSON.stringify(known)};\n`);
  console.log(bans.length, 'turns of', raw.length, lost);
}
