// The letters on the shop signs. A street where every shop writes alike looks like nobody's street. The fonts lie one after the other in fonts/signs.bin,
// made by tools/sign-fonts.py; whose they are is in fonts/LICENCES. Until they are here, or where a browser cannot open them, the signs use what the machine has.
import { turned } from '../facing.js';
const SANS = '"Helvetica Neue", Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
/** By character: which of the fonts it is (in the order of the file), how large it has to be to look as large as the others, and what stands in for it. */
export const FACES = {
  tight: [0, 1.3, SANS], didot: [1, 1.08, SERIF], round: [2, 0.92, SANS], slab: [3, 0.95, SERIF], thin: [4, 1.08, SANS], soft: [5, 0.95, SANS], brush: [6, 1.12, SERIF], lady: [7, 1.05, SERIF], tech: [8, 1, SANS], comic: [9, 1, SANS], fat: [10, 0.82, SANS],
  plain: [null, 1, SANS],
};
/** Writes a line in whatever font is set, with every € in it upside down: the money of the game, where the font for it cannot be counted on (tools/game-euro.py) or the page is a worker. */
export function coins(g, text, x, y) {
  const parts = turned(g) ? text.split(/(€)/).reverse() : text.split(/(€)/), wide = parts.map((s) => g.measureText(s).width), { textAlign } = g, high = g.measureText('0').actualBoundingBoxAscent;
  let at = textAlign === 'right' ? x - wide.reduce((a, b) => a + b, 0) : x;
  g.textAlign = 'left';
  parts.forEach((s, i) => {
    if (s === '€') g.save(), g.translate(at + wide[i], y - high), g.rotate(Math.PI), g.fillText(s, 0, 0), g.restore();
    else g.fillText(s, at, y);
    at += wide[i];
  });
  g.textAlign = textAlign;
}
let open = false;
/** For canvas: a face at a size. weight counts only for the machine's own fonts, as the others have one. */
export function type(face, size, weight = 700) {
  const [n, k, other] = FACES[face] || FACES.plain;
  return n === null || !open ? `${weight} ${size}px ${other}` : `400 ${size * k}px sign${n}, ${other}`;
}
/** Opens the file, on the page or in a worker. */
export async function openLetters(data) {
  const fonts = globalThis.fonts ?? globalThis.document?.fonts;
  if (!data || !fonts || typeof FontFace === 'undefined') return;
  const n = new DataView(data).getUint32(0, true), long = new Uint32Array(data, 4, n);
  let at = 4 + 4 * n;
  const faces = Array.from(long, (l, k) => new FontFace(`sign${k}`, data.slice(at, (at += l)), { weight: '100 900' }));
  await Promise.all(faces.map((f) => f.load()));
  for (const f of faces) fonts.add(f);
  open = true;
}
