// The houses that have been measured on photographs (src/cities/<id>/portraits) stand at fixed places: where the map had them on that day. When tools/aside.mjs takes such a house out of a lane afterwards, its portrait has to go along.
// After every change of houses on the map, and for every new corner:  [CITY_ID=thessaloniki] node tools/measured.mjs [a folder with the map that the new corners were measured on, if it is no longer that of public]
// measured-at.json: where the first corner of each house was then, in fiftieths of a metre on its piece. moved.js, which the game reads: by how many metres those have moved that have.
import fs from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { houses } from './aside.mjs';
import { open } from './halfup.mjs';
import { inCity, inPublic, says } from './whole.mjs';

const AT = new URL(CITY.id === 'athens' ? './measured-at.json' : `./cities/${CITY.id}-measured-at.json`, import.meta.url), MOVED = inCity('portraits/moved.js'), PUBLIC = inPublic('');
const { CORNERS } = await says('portraits/index.js');

/** Where the houses of a piece have their first corner, by number. */
function corners(piece, folder = PUBLIC) {
  const file = ['attica', 'dytika', 'south', 'levels', 'map'].map((d) => join(folder, d, 'c', `${piece}.bin`)).find((f) => fs.existsSync(f));
  return new Map([...houses(open(file).s.bld, 0, 0)].map(({ seed, ring: [[x, z]] }) => [seed, [Math.round(x * 50), Math.round(z * 50)]]));
}
/** Where each measured house was, those that nobody has noted yet as `folder` has them; and by how much it has moved since. */
export async function look(was, folder) {
  const at = {}, moved = {};
  for (const [, load] of Object.values(CORNERS)) {
    for (const [piece, of] of Object.entries((await load()).PORTRAITS)) {
      const now = corners(piece);
      let then = null;
      for (const seed of Object.keys(of)) {
        const a = was[piece]?.[seed] || (then ??= corners(piece, folder)).get(+seed), b = now.get(+seed);
        if (!a || !b) throw new Error(`${piece}/${seed} is not on the map: ${of[seed].name}`);
        (at[piece] ??= {})[seed] = a;
        if (a[0] !== b[0] || a[1] !== b[1]) (moved[piece] ??= {})[seed] = [(b[0] - a[0]) / 50, (b[1] - a[1]) / 50];
      }
    }
  }
  return { at, moved };
}
export const noted = () => JSON.parse(fs.readFileSync(AT, 'utf8'));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { at, moved } = await look(fs.existsSync(AT) ? noted() : {}, process.argv[2]), sorted = (o) => Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1));
  fs.writeFileSync(AT, `{\n${sorted(at).map(([k, of]) => `  "${k}": ${JSON.stringify(of)}`).join(',\n')}\n}\n`);
  fs.writeFileSync(MOVED, `// By how many metres (x, z) the map has moved measured houses since they were measured. Made by tools/measured.mjs.\nexport const MOVED = {\n${sorted(moved).map(([k, of]) => `  '${k}': { ${Object.entries(of).map(([seed, by]) => `${seed}: [${by.join(', ')}]`).join(', ')} },`).join('\n')}\n};\n`);
  console.log(Object.values(at).flatMap(Object.keys).length, 'measured houses,', Object.values(moved).flatMap(Object.keys).length, 'of them moved since');
}
