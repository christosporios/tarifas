// Three pieces of the western suburbs that dytika.mjs had forgotten when they went online: Θηβών before Πέτρου Ράλλη, where one half of the avenue ran over bare ground, and two on the hill of Νίκαια.
// A new --dytika has them by itself, but would give every street another number. This puts them into the sheet as it is: what was there keeps its number, and what is new comes after all others.
//   node tools/build-map.mjs --gaps        makes the pieces by themselves, in data/gaps/, from data/raw/dytika/
//   node tools/gaps.mjs                    puts them into public/dytika/. Once: whoever wants to do it again takes that back first
// Then what README.md says for any change of streets and houses.
import fs from 'node:fs';
import path from 'node:path';
import * as G from './geo.mjs';
import * as D from './dytika.mjs';
import * as W from './west.mjs';
import { ground, inPublic, sheet, whole } from './whole.mjs';

export const OUT = 'data/gaps';
export const { WHOLE, INLAND, descend, part, drawn, chunkOf } = D;
export const { standing } = W;
const PIECES = [[-6, 25], [-17, 27], [-18, 28]];
export const ours = (i, j) => PIECES.some(([a, b]) => a === i && b === j);
export const isOurs = (x, z) => ours(...chunkOf(x, z));

let had;
/** The map as it is without them. */
export function base() {
  if (!had && PIECES.some(([i, j]) => fs.existsSync(inPublic(`dytika/c/${i}_${j}.bin`)))) throw new Error('they are in the map already: take back public/dytika first');
  return (had ??= whole());
}
const joined = W.joiner({ WHOLE, known: (x, z) => !isOurs(x, z), isOurs });
/** Of a street that ran through a piece that was not there, nobody knew where people walk. */
const blind = (e) => e.row && !e.row[12] && e.pts.some((p) => isOurs(...p));
export function join(all) {
  const out = joined(all);
  for (const e of out.edges) if (blind(e)) e.keeps = undefined;
  return out;
}
export const asBefore = (rows, edges) => rows.map((row, i) => (edges[i].row ? edges[i].row.with(7, row[7]).with(12, blind(edges[i]) ? row[12] : edges[i].row[12]) : row));
export const shelters = W.sheltered({ base, ours, isOurs, folders: ['map', 'south', 'dytika'] });

// ---------------------------------------------------------------- the ground: it was there, and only what lies well inside a piece may still move
const inside = (x, z) => [-1, 1].every((a) => [-1, 1].every((b) => isOurs(x + a * G.CELL, z + b * G.CELL)));
const spot = ({ x0, z0, nx }) => (k) => [x0 + (k % nx) * G.CELL, z0 + Math.floor(k / nx) * G.CELL];
export const ofCentre = (grid) => (k) => !inside(...spot(grid)(k));
export function meet(h, grid) {
  const H = ground(), at = spot(grid);
  for (let k = 0; k < h.length; k++) h[k] = Math.round(H(...at(k)) * 10) / 10;
}
export function newRails(all) {
  all.stations = all.stations.filter((o) => isOurs(o.x, o.z));
  all.open = [];
}
export const here = ({ addresses, landmarks }) => ({ addresses: addresses.filter((a) => isOurs(a[2] / 10, a[3] / 10)), landmarks: landmarks.filter((l) => isOurs(l[4] / 10, l[5] / 10)) });

// ---------------------------------------------------------------- into the sheet
const bytes = (f) => { const b = fs.readFileSync(f); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
function merge() {
  const all = base(), own = (f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')), at = (f) => inPublic(`dytika/${f}`), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')), save = (f, v) => fs.writeFileSync(at(f), JSON.stringify(v));
  const more = own('graph.json'), { graph: A, places: P, stops } = sheet('dytika'), first = A.after, sizes = [all.graph.names, all.graph.nodes, all.graph.edges].map((l) => l.length);
  if (more.after.some((n, k) => n !== sizes[k])) throw new Error('data/gaps was made for another map');
  // what is different now belongs to one of the sheets
  for (const [k, what] of [[1, 'nodes'], [2, 'edges']]) {
    const now = new Map(A.now[what]);
    for (const [i, v] of more.now[what]) i < first[k] ? now.set(i, v) : (A[what][i - first[k]] = v);
    A.now[what] = [...now].sort((a, b) => a[0] - b[0]);
    A[what].push(...more[what]);
  }
  A.names.push(...more.names), A.lifts.push(...more.lifts);
  save('graph.json', A);
  // the stops of a street that is different now are asked for here
  const key = (s) => s.slice(0, 3).join(), had = new Set(stops.map(key)), changed = new Set(A.now.edges.map(([i]) => i)), fresh = [...all.stops.filter((s) => changed.has(s[0])), ...own('stops.json')].filter((s) => !had.has(key(s)));
  save('stops.json', [...stops, ...fresh]);
  const { towns, addresses, landmarks, churches } = own('places.json'), town = towns.map((t) => { let k = P.towns.findIndex((o) => o[0] === t[0]); if (k < 0) (k = P.towns.length), P.towns.push(t); return k; }), named = (row) => [...row.slice(0, 7), ...(town[row[7]] === undefined ? [] : [town[row[7]]])];
  P.addresses.push(...addresses.map(named)), P.landmarks.push(...landmarks.filter((l) => !all.places.landmarks.some((o) => o[0] === l[0])).map(named)), P.churches.push(...churches);
  save('places.json', P);
  // the ground, the houses far away, and the pieces
  const { x0, z0, nx } = G.DYTIKA, there = (k) => inside(...spot({ x0, z0, nx })(k)), H = bytes(at('height.bin')), h = bytes(path.join(OUT, 'height.bin')), C = fs.readFileSync(at('cover.bin')), c = fs.readFileSync(path.join(OUT, 'cover.bin'));
  H.forEach((_, k) => { if (there(k)) H[k] = h[k]; });
  C.forEach((_, k) => { if (isOurs(...spot({ x0, z0, nx })(k))) C[k] = c[k]; });
  fs.writeFileSync(at('height.bin'), Buffer.from(H.buffer)), fs.writeFileSync(at('cover.bin'), C);
  const from = bytes(at('far.bin')).length / 8;
  fs.appendFileSync(at('far.bin'), fs.readFileSync(path.join(OUT, 'far.bin')));
  save('far.json', [...read('far.json'), ...own('far.json').map(([a, n]) => [a + from, n])]);
  save('index.json', [...read('index.json'), ...own('index.json')].sort((a, b) => a[0] - b[0] || a[1] - b[1]));
  for (const f of fs.readdirSync(path.join(OUT, 'c'))) fs.copyFileSync(path.join(OUT, 'c', f), at(`c/${f}`));
  console.log(`${PIECES.length} pieces, ${more.edges.length} streets, ${more.nodes.length} junctions, ${fresh.length} stops, ${addresses.length} addresses, different now: ${more.now.edges.length} streets, ${more.now.nodes.length} junctions`);
}
if (process.argv[1] === import.meta.filename) merge();
