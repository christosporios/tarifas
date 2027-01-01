// Which map this is: public/maps.json, with a hash for each city, written after the pieces are cut and before `next build`. Nothing depends on it: without the file nobody says which map they have.
//   usage: node tools/mapver.mjs
import { createHash } from 'node:crypto';
import { existsSync, globSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { mapOf } from '../src/cities/signs.js';

export const FORMAT = 1; // goes up only when a program from before can no longer read the files. Something new in them is no reason
const PUBLIC = new URL('../public/', import.meta.url);

/** The apps for desktops and phones compare files by this as well: always of what is in a file before it is compressed. */
export const of = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 32);
/** One hash for many files, each [path, hash]. In the order of their bytes, and not of any language: every machine has to get the same. */
export const cityVersion = (pairs) => of(pairs.map((p) => p.join(' ')).sort().join('\n'));

const folders = (id) => (id === 'athens' ? ['map', 'south', 'dytika', 'attica', 'levels', 'pieces'] : [`${id}/map`, `${id}/pieces`]);
/** What a city server drives by. The same files decide in deploy/up.sh whether it starts anew, so it has the streets of the newest version even if it is older itself. */
export const streetFiles = (id) => (id === 'athens' ? ['map', 'south', 'dytika', 'attica'] : [`${id}/map`]).flatMap((f) => ['graph', 'places', 'stops'].map((n) => `${f}/${n}.json`));

const hashed = (files, root) => cityVersion(files.map((f) => [f, of(readFileSync(new URL(f, root)))]));
export const streets = (id, root = PUBLIC) => hashed(streetFiles(mapOf(id)), root);
export function maps(root = PUBLIC) {
  const ids = ['athens', ...globSync('*/map/graph.json', { cwd: root }).map((f) => f.split(/[\\/]/)[0]).sort()];
  const inside = (f) => readdirSync(new URL(`${f}/`, root), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => `${e.parentPath}/${e.name}`.replaceAll('\\', '/')).map((path) => path.slice(path.lastIndexOf(`/${f}/`) + 1));
  return Object.fromEntries(ids.map((id) => [id, { hash: hashed(folders(id).filter((f) => existsSync(new URL(`${f}/`, root))).flatMap(inside), root), streets: streets(id, root), format: FORMAT }]));
}

if (process.argv[1] === import.meta.filename) {
  const all = maps();
  writeFileSync(new URL('maps.json', PUBLIC), JSON.stringify(all));
  for (const [id, { hash }] of Object.entries(all)) console.log(`${id}: map ${hash.slice(0, 8)}`);
}
