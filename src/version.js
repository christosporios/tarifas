/** Under what name the version of a file in public/ is kept: next.config.ts works the versions out, and files.js asks with them. One version for a whole folder meant that whoever came back
    fetched the whole map again because of one stop in it. So what lies by itself in a folder has a version of its own, and of what there are thousands of, some share one: the squares of the map
    by blocks of eight by eight, the voices each by itself. A page has the list with it, whatever its city, and it should stay short: so the blocks of London, which is as large as all of Athens, are of 32 by 32.
    `town` is the folder of a city other than the first, as 'london/'. */
export function group(path, town = '') {
  const [folder, sub, ...more] = path.split('/'), name = more.at(-1) ?? sub;
  if (/^(pieces|cars)$/.test(folder) && /\.[0-9a-f]{6}\.[a-z]+$/.test(name)) return folder + MARKED; // the name says what is in it already (tools/pieces.mjs, tools/cars.mjs)
  if (!more.length) return path;
  if (sub !== 'c') return `${folder}/${sub}`;
  const [i, j] = name.split('_').map((n) => parseInt(n) >> (town === 'london/' ? 5 : 3));
  return `${folder}/c/${i}_${j}`;
}
/** What is never another file under the same name, and so never needs another version. */
export const MARKED = '/*', ALWAYS = 'named';
