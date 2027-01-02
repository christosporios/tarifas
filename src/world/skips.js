// The big bins at the kerbs that photographs of the streets show, and where photographs have looked at all: elsewhere kerbs.js makes some up. src/cities/<id>/bins.bin has them, from what Mapillary has found in its
// pictures since 2018: a place that at least three pictures agree on, with the size and the colour measured in the two nearest. tools/pieces.mjs cuts it into squares of eight by eight pieces of the map.
import { soon } from '../files.js';

export const CELLS = 10, WIDE = 25, WORDS = 7, BITS = 15; // by so many cells of so many metres each way a piece says where photographs have looked, in so many numbers of so many bits
const asked = new Map(), all = new Map(), square = (i, j) => `${i >> 3}_${j >> 3}`;

export const cell = (x, z) => Math.floor(x / WIDE) + CELLS * Math.floor(z / WIDE);
/** By piece: the bins as [x, z, look as in bins.js] in metres from its corner, and seen(x, z). In the file: i, j, the cells, how many bins, and each of those in fiftieths of a metre. */
export function read(buf) {
  const B = new Int16Array(buf), out = new Map();
  for (let p = 0; p < B.length; ) {
    const i = B[p], j = B[p + 1], cells = B.slice(p + 2, p + 2 + WORDS), n = B[p + 2 + WORDS], bins = [];
    p += 3 + WORDS;
    for (const end = p + n * 3; p < end; p += 3) bins.push([B[p] / 50, B[p + 1] / 50, B[p + 2]]);
    out.set(`${i}_${j}`, { bins, seen: (x, z) => x >= 0 && z >= 0 && x < CELLS * WIDE && z < CELLS * WIDE && !!((cells[Math.floor(cell(x, z) / BITS)] >> (cell(x, z) % BITS)) & 1) });
  }
  return out;
}
/** The file cut into squares, as a page asks for them: the rows of each by its name. */
export function squares(B) {
  const out = new Map();
  for (let p = 0, end; p < B.length; p = end) {
    end = p + 3 + WORDS + B[p + 2 + WORDS] * 3;
    const k = square(B[p], B[p + 1]);
    (out.get(k) ?? out.set(k, []).get(k)).push(...B.subarray(p, end));
  }
  return out;
}
/** Asks for those of piece i, j. Without them its bins are made up. get: load() of files.js. mine: whether a place, in metres from the corner of the piece, belongs to this sheet of the map: along the border the centre and the south both
    have the piece. */
export async function skips(get, i, j, mine = () => true) {
  const of = square(i, j);
  if (!asked.has(of)) asked.set(of, get(`pieces/skips/${of}.bin`, 'arrayBuffer', read).then((some) => some.forEach((v, k) => all.set(k, v)), () => {}));
  await soon(asked.get(of)); // later than that its bins are made up as well
  const known = all.get(`${i}_${j}`);
  return known ? { ...known, bins: known.bins.filter(([x, z]) => mine(x, z)) } : null;
}
