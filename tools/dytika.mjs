// The western suburbs: Αιγάλεω, Αγία Βαρβάρα, Κορυδαλλός, and what the map lacked of Περιστέρι, Νίκαια and Κερατσίνι. A third sheet, public/dytika/, that joins on to the other two without changing
// them: its streets, junctions, names and shelters come after all of theirs, and a page loads its ground and its houses far away only near it (src/south.js). As with the south, there
// is a new piece for each that the centre has only half of.
//   data/raw/dytika/                          as tools/fetch-osm.mjs has it for the others, by `node tools/fetch-osm.mjs dytika`; tools/fetch-dem.mjs, fetch-houses.py and fetch-ground.py
//   node tools/build-map.mjs --dytika         writes public/dytika/. After it what README.md says for any change of streets and houses
// It has to be made again whenever the streets of the centre or of the south change.
import fs from 'node:fs';
import * as G from './geo.mjs';
import * as S from './south.mjs';
import * as W from './west.mjs';
import { inPublic, sheet } from './whole.mjs';
import { both } from '../src/game/sheets.js';

export const OUT = 'public/dytika';
/** What one build looks at: more than it makes, so that the streets and the ground know what comes next. */
export const WHOLE = G.sheet([-27, -2, 33, 36]);
export const { INLAND, descend, asBefore, standing } = W;
export const { chunkOf } = S;
/** The new pieces of every row, from north to south: from, to, and again. All of the four towns that lie wholly in here; no mountain. */
const ROWS = [
  [-5, -2], [-6, -1], [-6, -1], [-6, -1], [-7, -1], [-7, -1], [-6, -1], [-5, -1], [-5, -1], [-5, -1],
  [-4, -1], [-5, -1], [-6, -1], [-6, -1], [-19, -14, -6, -1], [-20, -14, -6, -1], [-20, -11, -7, -1], [-20, -1], [-21, -1], [-20, -1],
  [-20, -2], [-22, -3], [-21, -3], [-20, -4], [-19, -4], [-23, -7, -5, -5], [-22, -5], [-24, -18, -16, -6], [-24, -19, -17, -6], [-24, -6],
];
/** Where the first download ended: here the centre has streets and houses in half of a piece only (see south.mjs). */
const HALF = (i, j) => i === 0 && j >= 0 && j < G.WEST.j0;
export const ours = (i, j) => HALF(i, j) || (ROWS[j] || []).some((from, k, r) => k % 2 === 0 && i >= from && i <= r[k + 1]);
export const isOurs = (x, z) => ours(...chunkOf(x, z));
export const drawn = (x, z) => isOurs(x, z) || W.drawn(x, z);
/** Is that a place that the map had before. */
const known = (x, z) => S.known(x, z) || S.isOurs(x, z) || W.isOurs(x, z);

let had;
/** The map as it is without this part. */
export const base = () => (had ??= both(sheet('map'), sheet('south')));
export const join = W.joiner({ WHOLE, known, isOurs });
export const shelters = W.sheltered({ base, ours, isOurs, folders: ['map', 'south', 'dytika'] });

// ---------------------------------------------------------------- the ground
/** Which points of the grid nobody may move: all but those that only this part has. */
const inside = (x, z) => G.dytika(x, z) && x < G.CENTRE.x0 && z < G.SOUTH.z0 && !(x === G.WEST.x0 && z >= G.WEST.z0) && !(z === G.WEST.z0 && x >= G.WEST.x0);
export const ofCentre = ({ x0, z0, nx }) => (k) => !inside(x0 + (k % nx) * G.CELL, z0 + Math.floor(k / nx) * G.CELL);
/** Its ground runs into that of the two sheets. Changes `h`. */
export function meet(h, { x0, z0, nx, nz }) {
  const numbers = (f) => { const b = fs.readFileSync(inPublic(f)); return Array.from(new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), (v) => v / 10); };
  const centre = G.makeHeight(numbers('map/height.bin')), suburbs = G.makeHeight(numbers('south/height.bin'), G.SOUTH), was = h.slice(), REACH = 350;
  const there = (x, z) => (z >= G.SOUTH.z0 && x < G.CENTRE.x0 ? suburbs : centre)(x, z), source = (x, z) => was[Math.round((z - z0) / G.CELL) * nx + Math.round((x - x0) / G.CELL)];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = x0 + i * G.CELL, z = z0 + j * G.CELL;
      if (!inside(x, z)) { h[k] = there(x, z); continue; }
      let sum = 0, all = 0, most = 0;
      for (const [u, v] of [[G.CENTRE.x0, Math.min(z, G.WEST.z0)], [Math.max(x, G.WEST.x0), Math.max(z, G.WEST.z0)], [Math.max(x, G.WEST.x0), G.WEST.z0], [Math.min(x, G.WEST.x0), G.SOUTH.z0]]) {
        const far = Math.hypot(u - x, v - z), t = Math.max(0, 1 - far / REACH), w = t * t * (3 - 2 * t);
        if (far) (sum += (w / far) * (there(u, v) - source(u, v))), (all += w / far), (most = Math.max(most, w));
      }
      h[k] = Math.round((was[k] + (all && (sum / all) * most)) * 10) / 10;
    }
}
/** What this sheet covers, out of a grid over all of it. */
export function part(v, { x0, z0, nx }) {
  const { nx: w, nz: d } = G.DYTIKA, a = (G.DYTIKA.x0 - x0) / G.CELL, b = (G.DYTIKA.z0 - z0) / G.CELL, out = new v.constructor(w * d);
  for (let j = 0; j < d; j++) out.set(v.subarray((b + j) * nx + a, (b + j) * nx + a + w), j * w);
  return out;
}

/** Only the stations and tracks that no other sheet has. */
export function newRails(all) {
  const had = ['map', 'south'].map((n) => JSON.parse(fs.readFileSync(inPublic(`${n}/rail.json`), 'utf8'))), fresh = (o, list) => !list.some((b) => Math.hypot(b.x - o.x, b.z - o.z) < 60);
  all.stations = all.stations.filter((o) => isOurs(o.x, o.z) && fresh(o, had.flatMap((h) => h.stations)));
  all.open = all.open.filter((o) => !had.some((h) => h.open.some((b) => Math.hypot(b.mid[0] - o.mid[0], b.mid[1] - o.mid[1]) < 250)));
}
/** And the addresses and places that lie in it. */
export const here = ({ addresses, landmarks }) => ({ addresses: addresses.filter((a) => isOurs(a[2] / 10, a[3] / 10)), landmarks: landmarks.filter((l) => isOurs(l[4] / 10, l[5] / 10)) });
