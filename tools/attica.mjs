// What lies round all the rest of the map of Athens: Χαλάνδρι, Μαρούσι, Κηφισιά, Αχαρνές, Πετρούπολη, Χαϊδάρι, Πέραμα, Γέρακας, Βούλα, and the Αττική Οδός out to the airport. A fourth sheet of
// streets, public/attica/, that joins on to the other three without changing them: its streets, junctions, names and shelters come after all of theirs. Its ground is in parts
// (CITY.attica), each in a folder of its own with its houses far away and its tracks, and a page loads those that are near (src/south.js). All are made at once, so there is no seam between them.
//   data/raw/attica/                          by `node tools/fetch-osm.mjs attica`, tools/fetch-houses.py attica and fetch-ground.py attica; the heights in its dem/ as tools/fetch-dem.mjs has them
//   node tools/build-map.mjs --attica         writes public/attica/. After it what README.md says for any change of streets and houses
// It has to be made again whenever the streets of one of the others change.
import fs from 'node:fs';
import pngjs from 'pngjs';
import * as G from './geo.mjs';
import * as D from './dytika.mjs';
import * as S from './south.mjs';
import * as W from './west.mjs';
import { ground, inPublic, sheet } from './whole.mjs';
import { both } from '../src/game/sheets.js';

export const OUT = 'public/attica';
/** What one build looks at. */
export const WHOLE = G.sheet([-47, -50, 145, 154]);
export const { INLAND, descend, asBefore } = W;
export const { chunkOf } = S;
/** The new pieces of every row: from, to, and which step of the plan they belong to, again and again. By municipality, drawn by a script out of OpenStreetMap. */
export const ROWS = JSON.parse(fs.readFileSync(new URL('./attica.json', import.meta.url), 'utf8'));
const NEW = new Map(Object.entries(ROWS).flatMap(([j, r]) => r.flatMap((from, k) => (k % 3 ? [] : Array.from({ length: r[k + 1] - from + 1 }, (_, n) => [`${from + n}_${j}`, r[k + 2]])))));
/** Which step of the plan a piece belongs to, if it is a new one. */
export const step = (i, j) => NEW.get(`${i}_${j}`);
/** Where the first downloads ended: in the north and in the east the centre has streets and houses in half of a piece only, and so has the south in the east. */
const there = (i, j) => ['map', 'south'].some((f) => fs.existsSync(inPublic(`${f}/c/${i}_${j}.bin`))), seen = new Map();
export const half = (i, j) => {
  if (!((j === 0 && i >= 0 && i < 39) || (i === 38 && j >= 0 && j < 84))) return false;
  const k = `${i}_${j}`;
  if (!seen.has(k)) seen.set(k, there(i, j));
  return seen.get(k);
};
export const ours = (i, j) => NEW.has(`${i}_${j}`) || half(i, j);
export const isOurs = (x, z) => ours(...chunkOf(x, z));
export const drawn = (x, z) => isOurs(x, z) || D.drawn(x, z);
const EAST = G.toX(23.792), NORTH = G.toZ(38.0342);
/** Is that a place that the map had before. */
const known = (x, z) => x < EAST && ((S.known(x, z) && z > NORTH) || (S.isOurs(x, z) && !isOurs(x, z)) || W.isOurs(x, z) || D.isOurs(x, z));

let had;
/** The map as it is without this part. */
export const base = () => (had ??= both(sheet('map'), sheet('south'), sheet('dytika')));
export const join = W.joiner({ WHOLE, known, isOurs });
export const shelters = W.sheltered({ base, ours, isOurs, folders: ['map', 'south', 'dytika'] });
export const standing = () => W.standing([['map', G.CENTRE], ['south', G.SOUTH], ['dytika', G.DYTIKA]]);

/** Is there a piece at a place or right beside it. Mountains lie between them, and nobody has to know what grows there but from afar. */
export const near = (x, z) => { const [i, j] = chunkOf(x, z); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (ours(i + a, j + b)) return true; return false; };

// ---------------------------------------------------------------- the ground
const GROWS = { 10: 2, 20: 9, 30: 9, 40: 8, 60: 5 };
/** What grows where no piece is, as the satellite has seen it. Changes `cover`. */
export function land(cover, { x0, z0, nx }, file) {
  const { width, height, data } = pngjs.PNG.sync.read(fs.readFileSync(file));
  for (let k = 0; k < cover.length; k++) {
    const x = x0 + (k % nx) * G.CELL, z = z0 + Math.floor(k / nx) * G.CELL, i = Math.floor((x + 16500) / 10), j = Math.floor((z + 19500) / 10);
    if (!cover[k] && !ours(...chunkOf(x, z)) && i >= 0 && j >= 0 && i < width && j < height) cover[k] = GROWS[data[(j * width + i) * 4]] || 0;
  }
}
/** Which points of the grid nobody may move: all that the others have. */
export const ofCentre = ({ x0, z0, nx }) => (k) => !free(x0 + (k % nx) * G.CELL, z0 + Math.floor(k / nx) * G.CELL);
const free = (x, z) => G.outside(x, z);
/** Its ground runs into that of the others. Changes `h`. */
export function meet(h, { x0, z0, nx, nz }) {
  const had = ground(true, false), was = h.slice(), REACH = 350, source = (x, z) => was[Math.round((z - z0) / G.CELL) * nx + Math.round((x - x0) / G.CELL)];
  const sheets = [G.CENTRE, G.SOUTH, G.DYTIKA].map((s) => [s.x0, s.z0, s.x0 + (s.nx - 1) * G.CELL, s.z0 + (s.nz - 1) * G.CELL]);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = x0 + i * G.CELL, z = z0 + j * G.CELL;
      if (!free(x, z)) { h[k] = had(x, z); continue; }
      let sum = 0, all = 0, most = 0;
      for (const [w, n, e, s] of sheets) {
        const u = Math.min(Math.max(x, w), e), v = Math.min(Math.max(z, n), s), far = Math.hypot(u - x, v - z), t = Math.max(0, 1 - far / REACH), f = t * t * (3 - 2 * t);
        if (f) (sum += (f / far) * (had(u, v) - source(u, v))), (all += f / far), (most = Math.max(most, f));
      }
      h[k] = Math.round((was[k] + (all && (sum / all) * most)) * 10) / 10;
    }
}
/** What one of its parts covers, out of a grid over all of it. */
export function part(v, { x0, z0, nx }, { x0: X, z0: Z, nx: w, nz: d }) {
  const a = (X - x0) / G.CELL, b = (Z - z0) / G.CELL, out = new v.constructor(w * d);
  for (let j = 0; j < d; j++) out.set(v.subarray((b + j) * nx + a, (b + j) * nx + a + w), j * w);
  return out;
}
/** The part that a piece comes with: the one it lies in, or else the nearest. */
export const partOf = (i, j) => G.ATTICA.find((s) => i >= s.i0 && i < s.i0 + s.ni && j >= s.j0 && j < s.j0 + s.nj) || G.ATTICA.filter((s) => !s.bare).map((s) => [G.offSheet(s, G.X0 + (i + 0.5) * G.CHUNK, G.Z0 + (j + 0.5) * G.CHUNK), s]).sort((a, b) => a[0] - b[0])[0][1];

/** Only the stations and tracks that no other sheet has. */
export function newRails(all) {
  const had = ['map', 'south', 'dytika'].map((n) => JSON.parse(fs.readFileSync(inPublic(`${n}/rail.json`), 'utf8'))), fresh = (o, list) => !list.some((b) => Math.hypot(b.x - o.x, b.z - o.z) < 60);
  all.stations = all.stations.filter((o) => isOurs(o.x, o.z) && fresh(o, had.flatMap((h) => h.stations)));
  all.open = all.open.filter((o) => isOurs(...o.mid) && !had.some((h) => h.open.some((b) => Math.hypot(b.mid[0] - o.mid[0], b.mid[1] - o.mid[1]) < 250)));
}
/** And which part each goes with. A track is a row of steps in decimetres from where it begins. */
export function rails(all) {
  const at = (x, z) => partOf(...chunkOf(x, z)).id, out = new Map(G.ATTICA.map((s) => [s.id, { ...all, stations: [], open: [], tracks: [] }]));
  for (const o of all.stations) out.get(at(o.x, o.z)).stations.push(o);
  for (const o of all.open) out.get(at(...o.mid)).open.push(o);
  for (const t of all.tracks) out.get(at(t[0] / 10, t[1] / 10)).tracks.push(t);
  return out;
}
/** And the addresses and places that lie in it. */
export const here = ({ addresses, landmarks }) => ({ addresses: addresses.filter((a) => isOurs(a[2] / 10, a[3] / 10)), landmarks: landmarks.filter((l) => isOurs(l[4] / 10, l[5] / 10)) });
