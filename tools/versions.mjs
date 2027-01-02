// What the files of public/ are called with a ?v= today, by group (src/version.js). next.config.ts builds them into the page, and `node tools/versions.mjs` prints them for native/tools/list.mjs, which runs later, in the finished image.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ALWAYS, group, MARKED } from '../src/version.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
export const TOWNS = ['thessaloniki/map', 'thessaloniki/pieces', 'patra/map', 'patra/pieces', 'larissa/map', 'larissa/pieces', 'volos/map', 'volos/pieces', 'london/map', 'london/pieces'].filter((f) => existsSync(`${root}${f.split('/')[0]}/map/graph.json`)); // the other cities, once their map is there
export const FOLDERS = ['map', 'levels', 'south', 'dytika', 'pieces', 'photo', 'voices', 'cars', ...TOWNS];
/** By group, what changes whenever anything in that group does. */
function of(folder) {
  const all = {}, dir = root + folder, own = folder.split('/').at(-1), town = folder.slice(0, -own.length); // the groups have the same names in every city
  if (!existsSync(dir)) throw new Error(`public/${folder} is missing: the game cannot run without it${own === 'pieces' ? '. node tools/pieces.mjs makes it' : ''}`);
  for (const f of readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()) {
    const its = group(`${own}/${f}`, town);
    if (!its.endsWith(MARKED) && statSync(`${dir}/${f}`).isFile()) (all[its] ??= createHash('sha1')).update(f).update(readFileSync(`${dir}/${f}`));
  }
  return Object.entries(all).map(([its, hash]) => [town + its, hash.digest('hex').slice(0, 8)]);
}
export const versions = () => JSON.stringify(Object.fromEntries([...FOLDERS.flatMap(of), ...FOLDERS.filter((f) => /pieces$|^cars$/.test(f)).map((f) => [f + MARKED, ALWAYS])]));
if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(versions());
