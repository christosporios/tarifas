// What is painted and hung for whoever drives along a wide street: arrows on the lanes before the lights, which of the blue boards hang over the lanes and not beside them, and what else they say. And where the cinemas are.
// All of it is worked out from the map as it is, so public/map and public/south stay as they are, or everybody would download them again:  node tools/avenues.mjs
// Writes src/cities/athens/avenues-map.js; src/world/avenues.js and cinema.js put it into the pieces of the map as they come in.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, toX, toZ, X0, Z0 } from './geo.mjs';
import { liftAt } from '../src/game/decks.js';
import { arrows as leaning } from './delta-signs.mjs';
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
  return [...rows, ...leaning(nav)]; // and those before the forks at the end of Συγγρού, 8 and 9: keep left, keep right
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
// Where districts of the south have their middle: Greek, Latin, longitude, latitude. The boards of the map (tools/signs.mjs) are older than the south and send everybody to Piraeus and Glyfada, past all of these.
const DISTRICTS = [
  ['Ν. Σμύρνη', 'N. Smyrni', 23.7147, 37.9447], ['Π. Φάληρο', 'P. Faliro', 23.701, 37.931], ['Καλλιθέα', 'Kallithea', 23.702, 37.956], ['Μοσχάτο', 'Moschato', 23.681, 37.954], ['Ταύρος', 'Tavros', 23.696, 37.965], ['Δάφνη', 'Dafni', 23.737, 37.95],
  ['Αγ. Δημήτριος', 'Ag. Dimitrios', 23.734, 37.934], ['Ηλιούπολη', 'Ilioupoli', 23.76, 37.9315], ['Άλιμος', 'Alimos', 23.7237, 37.9105], ['Αργυρούπολη', 'Argyroupoli', 23.75, 37.904], ['Ελληνικό', 'Elliniko', 23.746, 37.893], ['Γλυφάδα', 'Glyfada', 23.753, 37.865],
  ['Πειραιάς', 'Pireas', 23.6465, 37.943], ['Νίκαια', 'Nikea', 23.646, 37.966], ['Κερατσίνι', 'Keratsini', 23.62, 37.963], ['Δραπετσώνα', 'Drapetsona', 23.625, 37.948], ['Ρέντης', 'Rentis', 23.668, 37.962],
].map(([greek, latin, lon, lat]) => ({ greek, latin, x: toX(lon), z: toZ(lat) }));
const SOON = [40, 380], CLOSE = [500, 2700], LINES = 3, ROUND = [1.7, 400], BEHIND = -0.1; // metres: from the board to where one turns off, and to the district. How many lines a board has room for. And no longer a way there than so many times the straight line, and so much. BEHIND: the cosine from which on it lies behind the driver, where a board would only puzzle
// The board on Syngrou before the last way across to the other side: it goes under the avenue and round, too far for the rule above, but there is no other.
const ACROSS = { '-2800 3248': 'Ν. Σμύρνη' };
/** What else a board has to say: the districts for which one leaves the avenue to the right soon after it, by the shortest way. By where its post is, lines as in tools/signs.mjs. */
export function ways(nav) {
  const out = {}, goals = DISTRICTS.map((d) => ({ ...d, to: nav.nearest(d.x, d.z, 250, (e) => e.main) }));
  for (const [head, i, j] of pieces()) for (const [sx, sz, a, on] of head.traffic || []) {
    if (on[0][0] !== 10 || on[0][1].length >= LINES || on[0][1].some(([way]) => way === 'r')) continue;
    const x = X0 + i * CHUNK + sx / 50, z = Z0 + j * CHUNK + sz / 50, u = cos(a / 1000), v = sin(a / 1000), from = nav.nearest(x, z, 14, (e) => e.cls <= 2 && abs(((q) => q[2] * u + q[3] * v)(nav.at(e, e.len / 2, 1))) > 0.8);
    if (!from) continue;
    const near = goals.filter((d) => d.to && !on[0][1].some((l) => l[1] === d.greek)).flatMap((d) => {
      const far = hypot(d.x - x, d.z - z), only = ACROSS[spot(x, z)] === d.greek, way = far > CLOSE[0] && far < CLOSE[1] && ((d.x - x) * u + (d.z - z) * v) / far > (only ? -1 : BEHIND) && nav.route(from, a / 1000, d.to);
      if (!way || (!only && way.dist > far * ROUND[0] + ROUND[1])) return [];
      let gone = 0;
      for (const [k, { e, dir }] of way.legs.entries()) {
        if (k) {
          const [, , p, q] = nav.at(e, Math.min(e.len / 2, 12), dir), turn = (atan2(u * q - v * p, u * p + v * q) * 180) / Math.PI;
          if (abs(turn) > 30 || e.cls > from.e.cls + 2) return turn > 8 && turn < 150 && gone > SOON[0] && gone < SOON[1] ? [{ d, far: only ? 0 : far }] : [];
        }
        gone += k ? e.len : dir > 0 ? e.len - from.s : from.s;
        if (gone > SOON[1]) return [];
      }
      return [];
    }).sort((p, q) => p.far - q.far).slice(0, LINES - on[0][1].length);
    if (near.length) out[spot(x, z)] = near.map(({ d }) => ['r', d.greek, d.latin]);
  }
  return out;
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
  const nav = everything(), rows = arrows(nav), { out, boards } = over(nav), films = cinemas(), more = ways(nav);
  fs.writeFileSync(at('src/cities/athens/avenues-map.js'), `// Written by tools/avenues.mjs, which says what the numbers mean.
export const ARROWS = ${JSON.stringify(rows)};
export const OVER = ${JSON.stringify(out)};
export const CINEMAS = ${JSON.stringify(films)};
export const WAYS = ${JSON.stringify(more)};
`);
  console.log(rows.reduce((s, r) => s + r[4].length * (r[5] ? 2 : 1), 0), 'arrows in', rows.length, 'rows;', Object.keys(out).length, 'of', boards, 'boards hang over the lanes;', films.length, 'cinemas;', Object.keys(more).length, 'boards name a district');
}
