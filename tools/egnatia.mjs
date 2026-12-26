// Where things hang and stand along Εγνατία in Thessaloniki: the upright signs on the walls and the steel posts that keep cars off its corners. The words are in src/cities/thessaloniki/egnatia-words.js,
// what is built of it in egnatia.js beside them.
//   usage: CITY_ID=thessaloniki node tools/egnatia.mjs   (after a new map)
import { writeFileSync } from 'node:fs';
import { HOTELS, TRADES } from '../src/cities/thessaloniki/egnatia-words.js';
import { around, off, within } from './around.mjs';
import { rnd } from './grid.mjs';
import { inCity, whole } from './whole.mjs';

const { Nav } = await import('../src/game/nav.js');
const nav = new Nav().read(whole().graph, null), hyp = Math.hypot, cm = (v) => Math.round(v * 100) / 100;
const WEST = -420, EAST = 1040, NORTH = -1000, SOUTH = 300; // from Πλατεία Δημοκρατίας to Σιντριβάνι: beyond that is the university, and a suburb in the north has an Εγνατία of its own
const REACH = 9, APART = 13, LOW = 5.4; // metres: how far behind the kerb a front may stand, between two signs, and their lower end
const near = new Map();
const about = (x, z) => { const key = `${Math.round(x / 60)} ${Math.round(z / 60)}`; if (!near.has(key)) near.set(key, around(x, z)); return near.get(key); };
const street = nav.edges.filter((e) => nav.names[e.name]?.[0] === 'Εγνατία' && e.pts.every(([x, z]) => x > WEST && x < EAST && z > NORTH && z < SOUTH)), ours = new Set(street);

// every front along it: from a to b, n away from the house, high, side (1: on the right for who drives east)
const fronts = new Map();
for (const e of street) for (let d = 0; d < e.len; d += 20) for (const ring of about(...nav.at(e, d)).houses) for (let i = 0; i < ring.length; i++) {
  const a = ring[i], b = ring[(i + 1) % ring.length], len = hyp(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], key = m.map(cm).join();
  if (len < 5 || ring.high < 11 || fronts.has(key)) continue;
  const at = nav.nearest(...m, 24, (o) => ours.has(o));
  if (!at || at.d > at.e.hw + REACH) continue;
  const n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len], s = within(m[0] + n[0] * 0.4, m[1] + n[1] * 0.4, ring) ? -1 : 1, out = n.map((v) => v * s), to = [at.x - m[0], at.z - m[1]];
  if ((to[0] * out[0] + to[1] * out[1]) / at.d < 0.96) continue;
  const [, , dx, dz] = nav.at(at.e, at.s), east = dx > 0 ? 1 : -1;
  fronts.set(key, { a, b, len, n: out, high: ring.high, ring, side: (to[0] * dz - to[1] * dx) * east > 0 ? 1 : -1, walk: at.d - at.e.hw });
}
const all = [...fronts.values()], signs = [];
/** A sign at u metres along a front, if nothing hangs nearby. tall: how high it would like to be. */
function hang(f, u, tall, what) {
  const x = f.a[0] + ((f.b[0] - f.a[0]) * u) / f.len, z = f.a[1] + ((f.b[1] - f.a[1]) * u) / f.len;
  if (signs.some((s) => s.side === f.side && hyp(s.x - x, s.z - z) < APART)) return false;
  // nor does a tree or a lamp stand in it
  const [cx, cz] = [x + f.n[0] * 1.9, z + f.n[1] * 1.9], { things, houses } = about(x, z);
  if (things.some(([tx, tz, r]) => r > 1.4 && r < 2 && hyp(tx - cx, tz - cz) < 1.7) || houses.some((ring) => within(cx, cz, ring))) return false;
  signs.push({ x, z, side: f.side, row: [cm(x), cm(z), Math.round(Math.atan2(f.n[1], f.n[0]) * 1000) / 1000, cm(Math.min(tall, f.high - 1.2 - LOW)), what] });
  return true;
}
const lost = [];
HOTELS.forEach(([name, x, z], k) => {
  const f = all.filter((o) => o.len > 5).map((o) => [Math.min(within(x, z, o.ring) ? 0 : 1e9, off(x, z, [...o.a, ...o.b])), o]).sort((p, q) => p[0] - q[0]).find(([d]) => d < 32)?.[1];
  const t = f && ((x - f.a[0]) * (f.b[0] - f.a[0]) + (z - f.a[1]) * (f.b[1] - f.a[1])) / f.len;
  if (!f || ![t, 0.9, f.len - 0.9, f.len / 2].some((u) => hang(f, Math.max(0.9, Math.min(f.len - 0.9, u)), 8, k))) lost.push(name);
});
for (const f of all) for (const u of f.len > 22 ? [0.8, f.len / 2, f.len - 0.8] : [0.8, f.len - 0.8]) {
  const x = f.a[0] + ((f.b[0] - f.a[0]) * u) / f.len, part = TRADES.findIndex(([from, to]) => x >= from && x < to), dice = (q) => rnd(Math.round(f.a[0] * 10), Math.round(f.a[1] * 10), Math.round(u) + q);
  if (part < 0 || dice(1) > 0.62) continue;
  const words = TRADES[part][2], last = signs.filter((s) => hyp(s.x - x, s.z - f.a[1]) < 90).map((s) => s.row[4]);
  let w = Math.floor(dice(2) * words.length);
  for (let k = 0; k < words.length && last.includes(100 * (part + 1) + w); k++) w = (w + 1) % words.length;
  hang(f, u, 3.4 + 1.6 * dice(3), 100 * (part + 1) + w);
}

// posts of steel along the kerbs, for some metres on both sides of every corner
const posts = [];
for (const e of street) for (const side of [1, -1]) for (const [from, to] of [[0, 9], [e.len - 9, e.len]]) for (let d = Math.max(0, from); d <= Math.min(e.len, to); d += 1.6) {
  const [px, pz, dx, dz] = nav.at(e, d, 1), x = px - dz * side * (e.hw + 0.45), z = pz + dx * side * (e.hw + 0.45), { road, kerbs, things, houses } = about(x, z);
  const kerb = Math.min(...kerbs.map((k) => off(x, z, k)));
  if (kerb < 0.3 || kerb > 0.75 || road.some((t) => within(x, z, t)) || things.some(([tx, tz, r]) => hyp(tx - x, tz - z) < (r > 2 ? r + 1 : 0.9)) || houses.some((r) => within(x, z, r)) || posts.some((p) => hyp(p[0] - x, p[1] - z) < 1.3)) continue;
  posts.push([cm(x), cm(z)]);
}
const list = (rows) => rows.reduce((s, r, k) => s + (k % 6 ? ' ' : '\n  ') + JSON.stringify(r) + ',', '[') + '\n]';
writeFileSync(inCity('egnatia-map.js'), `// Made by tools/egnatia.mjs.\n/** The upright signs: [x, z of the wall, which way it looks, how high, which: a hotel, or 100 times the part of the street (from 1) and the word]. */\nexport const SIGNS = ${list(signs.map((s) => s.row))};\n/** The posts along the kerb: [x, z]. */\nexport const POSTS = ${list(posts)};\n`);
console.log(all.length, 'fronts,', signs.length, 'signs,', signs.filter((s) => s.row[4] < 100).length, 'hotels of', HOTELS.length, 'without a wall:', lost.join(', ') || 'none', '|', posts.length, 'posts');
