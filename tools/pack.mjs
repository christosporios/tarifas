// Compresses the map once, before the site is built, instead of again for every visitor or not at all: that was most of the work of a visit for the server, and a third of what a phone has to download.
//   usage: node tools/pack.mjs [map | levels | south | dytika | cars | pieces | <another city>/map | towns: map, if it is not packed yet, and pieces of all other cities | code]
// code: what `next build` has made for the browser, after it. Each file gets its own next to it, for Caddy, which hands them out by itself (deploy/caddy/Caddyfile). Next does not look at those.
// It goes to public/packed, and next.config.ts sends whoever understands Brotli there. Without it, as at home, everything works as well.
import { existsSync, globSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';

const squeeze = promisify(brotliCompress), HANDS = 4; // so many files at a time, as Node has threads for it: a release has five minutes for all of its image
const [asked = 'map'] = process.argv.slice(2), root = new URL('../public/', import.meta.url);
/** All files of a folder, as small as `quality` makes them. */
async function pack(from, to, folder, quality, which = /./) {
  let before = 0, after = 0;
  mkdirSync(new URL(folder, to), { recursive: true });
  const files = readdirSync(new URL(folder, from), { withFileTypes: true }).filter((f) => f.isFile() && which.test(f.name)).values();
  const hand = async () => {
    for (const { name } of files) {
      const all = readFileSync(new URL(folder + name, from)), text = /\.(js(on)?|css)$/.test(name);
      const small = await squeeze(all, { params: { [constants.BROTLI_PARAM_MODE]: text ? constants.BROTLI_MODE_TEXT : constants.BROTLI_MODE_GENERIC, [constants.BROTLI_PARAM_QUALITY]: quality, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: all.length } });
      writeFileSync(new URL(`${folder + name}.br`, to), small);
      (before += all.length), (after += small.length);
      if (!folder) console.log(`${name}: ${Math.round(all.length / 1024)} KB, packed ${Math.round(small.length / 1024)} KB`);
    }
  };
  await Promise.all(Array.from({ length: HANDS }, hand));
  if (folder) console.log(`${folder}: ${(before / 1048576).toFixed(1)} MB, packed ${(after / 1048576).toFixed(1)} MB`);
}
const towns = () => globSync('*/map/graph.json', { cwd: root }).flatMap((f) => ['map', 'pieces'].map((of) => `${f.split(/[\\/]/)[0]}/${of}`)).filter((name) => name.endsWith('/pieces') || !existsSync(new URL(`packed/${name}/`, root)));
if (asked === 'code') {
  const code = new URL('../.next/static/', import.meta.url), folders = new Set(globSync('**/*.{js,css,bin}', { cwd: code }).map((f) => f.split(/[\\/]/).slice(0, -1).join('/')));
  for (const f of folders) await pack(code, code, f && f + '/', 11, /\.(js|css|bin)$/);
}
for (const name of asked === 'code' ? [] : asked === 'towns' ? towns() : [asked]) {
  const from = new URL(`${name}/`, root), to = new URL(`packed/${name}/`, root);
  rmSync(to, { recursive: true, force: true });
  if (name === 'cars') await pack(from, to, '', 11);
  else if (name.endsWith('pieces')) for (const f of [{ name: '' }, ...readdirSync(from, { withFileTypes: true }).filter((f) => f.isDirectory())]) await pack(from, to, f.name && f.name + '/', 11);
  else {
    await pack(from, to, '', 11); // what everybody downloads at the start
    await pack(from, to, 'c/', 9); // the pieces of the city, more than a hundred megabytes: the last fifth would take ten minutes
  }
}
