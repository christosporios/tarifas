// Compresses the map once, before the site is built, instead of again for every visitor or not at all: that was most of the work of a visit for the server, and a third of what a phone has to download.
//   usage: node tools/pack.mjs [map | levels | pieces]
// It goes to public/packed, and next.config.ts sends whoever understands Brotli there. Without it, as at home, everything works as well.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';

const [name = 'map'] = process.argv.slice(2), from = new URL(`../public/${name}/`, import.meta.url), to = new URL(`../public/packed/${name}/`, import.meta.url);
rmSync(to, { recursive: true, force: true });
/** All files of a folder, as small as `quality` makes them. */
function pack(folder, quality) {
  let before = 0, after = 0;
  mkdirSync(new URL(folder, to), { recursive: true });
  for (const { name } of readdirSync(new URL(folder, from), { withFileTypes: true }).filter((f) => f.isFile())) {
    const all = readFileSync(new URL(folder + name, from)), text = name.endsWith('.json');
    const small = brotliCompressSync(all, { params: { [constants.BROTLI_PARAM_MODE]: text ? constants.BROTLI_MODE_TEXT : constants.BROTLI_MODE_GENERIC, [constants.BROTLI_PARAM_QUALITY]: quality, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: all.length } });
    writeFileSync(new URL(`${folder + name}.br`, to), small);
    (before += all.length), (after += small.length);
    if (!folder) console.log(`${name}: ${Math.round(all.length / 1024)} KB, packed ${Math.round(small.length / 1024)} KB`);
  }
  if (folder) console.log(`${folder}: ${(before / 1048576).toFixed(1)} MB, packed ${(after / 1048576).toFixed(1)} MB`);
}
if (name === 'pieces') for (const f of [{ name: '' }, ...readdirSync(from, { withFileTypes: true }).filter((f) => f.isDirectory())]) pack(f.name && f.name + '/', 11);
else {
  pack('', 11); // what everybody downloads at the start
  pack('c/', 9); // the pieces of the city, more than a hundred megabytes: the last fifth would take ten minutes
}
