// What is painted and hung for whoever drives along a wide street: arrows on the lanes before the lights, and which of the blue boards hang over the lanes and not beside them. And where the cinemas are.
// All of it is worked out from the map as it is, so public/map and public/south stay as they are, or everybody would download them again:  node tools/avenues.mjs
// Writes src/cities/athens/avenues-map.js; src/world/avenues.js and cinema.js put it into the pieces of the map as they come in.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { liftAt } from '../src/game/decks.js';
import { everything } from './dividers.mjs';

const at = (f) => new URL(`../${f}`, import.meta.url), { abs, atan2, cos, hypot, round, sin } = Math;
const ROWS = [3.5, 27]; // metres from the front of the first car that waits back to the middle of an arrow: one just before the lights, one where people choose their lane
const JUNCTION = 26; // metres: a shorter street between two junctions belongs to them, as between the two sides of an avenue
export const LEFT = 1, AHEAD = 2, RIGHT = 4;

/** Which ways [x, z] lead out of the junction at a node for whoever comes from the street `from`. */
function exits(nav, node, from, seen = new Set()) {
  if (seen.has(node) || seen.size > 6) return [];
  seen.add(node);
  return nav.nodes[node].out.filter(({ e }) => e !== from && e.cls <= 5).flatMap(({ e, dir, to }) => {
    if (e.len < JUNCTION && nav.nodes[to].deg > 2) return exits(nav, to, e, seen);
    return [nav.at(e, Math.min(e.len / 2, 12), dir).slice(2, 4)];
  });
}
/** Rows of arrows: [x, z of the one on the left in dm, the way they point in thousandths of a radian, cm from one lane to the next, one figure per lane,
    and if the same row is painted a second time straight behind, how many dm further back]. */
export function arrows(nav) {
  const rows = [];
  for (const { e, dir, s, node, way } of nav.stops) {
    let lanes = dir > 0 ? e.fwd : e.bwd;
    if (dir > 0 && e.contra !== null) lanes = lanes.slice(1); // buses come the other way there
    if (e.cls > 2 || lanes.length < 2 || nav.nodes[node].deg < 3) continue;
    const [, , dx, dz] = nav.at(e, s, dir), n = lanes.length;
    let ways = 0;
    for (const [x, z] of exits(nav, node, way.at(-1)?.[0] || e)) {
      const a = (atan2(dx * z - dz * x, dx * x + dz * z) * 180) / Math.PI;
      ways |= abs(a) <= 45 ? AHEAD : abs(a) < 150 ? (a > 0 ? RIGHT : LEFT) : 0;
    }
    if (!(ways & (LEFT | RIGHT))) continue; // where all go straight on nobody paints any
    const kinds = lanes.map((_, k) => {
      if (ways & AHEAD) return AHEAD | (k === 0 ? ways & LEFT : 0) | (k === n - 1 ? ways & RIGHT : 0);
      return ways === (LEFT | RIGHT) ? (k < n / 2 ? LEFT : RIGHT) : ways;
    });
    const first = rows.length;
    for (const back of ROWS) {
      const d = s + 3 - back;
      if (d < 8 || (e.up && [d - 3, d + 3].some((q) => abs(liftAt(e, dir > 0 ? q : e.len - q)) > 0.05))) continue; // not on bridges
      const [x, z, u, v] = nav.at(e, d, dir);
      for (let k = 0; k < n; ) {
        const gap = k + 1 < n ? round((lanes[k + 1] - lanes[k]) * 100) : 0;
        let m = k + 1;
        while (m < n && round((lanes[m] - lanes[m - 1]) * 100) === gap) m++;
        rows.push([round((x - v * lanes[k]) * 10), round((z + u * lanes[k]) * 10), round(atan2(v, u) * 1000), gap, kinds.slice(k, m).join('')]);
        k = m;
      }
    }
    // mostly the street is straight, and one row says where both are
    const [one, two, more] = rows.slice(first), far = round((ROWS[1] - ROWS[0]) * 10);
    if (two && !more && hypot(one[0] - far * cos(one[2] / 1000) - two[0], one[1] - far * sin(one[2] / 1000) - two[1]) < 3 && abs(one[2] - two[2]) < 30) rows.pop(), one.push(far);
  }
  return rows;
}
/** Boards that stand beside three lanes and more: by where their post is, dm from there to the middle of the road, and half its width. */
export function over(nav) {
  const out = {};
  let boards = 0;
  for (const [head, i, j] of pieces()) {
    for (const [sx, sz, a, on] of head.traffic || []) {
      if (on[0][0] !== 10) continue;
      const x = X0 + i * CHUNK + sx / 50, z = Z0 + j * CHUNK + sz / 50, near = nav.nearest(x, z, 14, (e) => e.cls <= 2 && e.fwd.length > 2);
      boards++;
      if (!near) continue;
      const [px, pz, dx, dz] = nav.at(near.e, near.s, 1);
      if (abs(dx * cos(a / 1000) + dz * sin(a / 1000)) < 0.9 || (near.e.up && abs(liftAt(near.e, near.s)) > 0.3)) continue;
      out[spot(x, z)] = [round(hypot(px - x, pz - z) * 10), round(near.e.hw * 10)];
    }
  }
  return { out, boards };
}
// Cinemas under the open sky: they play in summer only. The map does not say which ones these are.
const OPEN_AIR = ['Σινέ Παρί', 'Ζέφυρος', 'ΒΟΞ', 'Παναθήναια', 'Cine Αθηναία', 'Σινέ Άνεσις (Θερινός)', 'Ελληνίς Cinemax', 'Όασις', 'Αλέκα', 'Cine Αργυρούπολη'];
/** Every cinema of the map: [x, z in dm, name, 1 if it is an open-air one]. Many are among the shops too, and those stand at the right wall. */
export function cinemas() {
  const shops = [];
  for (const [head, i, j] of pieces()) for (const [sx, sz, , , name] of head.shops || []) shops.push([X0 + i * CHUNK + sx / 50, Z0 + j * CHUNK + sz / 50, name]);
  return ['map', 'south'].flatMap((sheet) => JSON.parse(fs.readFileSync(at(`public/${sheet}/places.json`), 'utf8')).landmarks.filter((l) => l[2] === 'cinema').map(([name, , , , x, z]) => {
    const [px, pz] = shops.filter((s) => s[2] === name && hypot(s[0] - x / 10, s[1] - z / 10) < 25)[0] || [x / 10, z / 10];
    return [round(px * 10), round(pz * 10), name, OPEN_AIR.includes(name) ? 1 : 0];
  }));
}
/** What the pieces of the map say about themselves, and where they are. */
function* pieces() {
  for (const sheet of ['map', 'south']) for (const f of fs.readdirSync(at(`public/${sheet}/c`))) {
    const b = fs.readFileSync(at(`public/${sheet}/c/${f}`));
    yield [JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))), ...f.split('.')[0].split('_').map(Number)];
  }
}
export const spot = (x, z) => `${round(x)} ${round(z)}`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = everything(), rows = arrows(nav), { out, boards } = over(nav), films = cinemas();
  fs.writeFileSync(at('src/cities/athens/avenues-map.js'), `// Written by tools/avenues.mjs, which says what the numbers mean.
export const ARROWS = ${JSON.stringify(rows)};
export const OVER = ${JSON.stringify(out)};
export const CINEMAS = ${JSON.stringify(films)};
`);
  console.log(rows.reduce((s, r) => s + r[4].length * (r[5] ? 2 : 1), 0), 'arrows in', rows.length, 'rows;', Object.keys(out).length, 'of', boards, 'boards hang over the lanes;', films.length, 'cinemas');
}
