// The numbers beside the front doors. tools/numbers.mjs finds one for every house: that of the map where it has it, and between those one that fits, odd on one side of the street
// and even on the other. They come in squares of a kilometre, and only for the pieces whose details are drawn. A plate is two triangles of the props, so nothing more is drawn for it.
import { layer } from './grounds.js';
import { PIC } from './quarters.js';
import { turn } from '../side.js';

export const LEAST = 2.4, SIDE = 4; // metres: a narrower wall has no door on it (`doorway` in chunk.worker.js). And pieces to a square, each way
const WAIT = 3000; // ms: a street without numbers is better than one without its balconies
/** Whether a wall of a house looks at a street and is wide enough for a door. a, b: its ends in steps of the map, 50 to the metre. kind: what the map says of it. */
export const fronts = (ax, az, bx, bz, kind) => (kind & 3) === 1 && (bx - ax) ** 2 + (bz - az) ** 2 > (LEAST * 50) ** 2;
/** Which square a piece is in, and which of its pieces it is. sheet: map or south. */
export const square = (sheet, i, j) => `numbers/${sheet}_${Math.floor(i / SIDE)}_${Math.floor(j / SIDE)}`;
export const nth = (i, j) => i - Math.floor(i / SIDE) * SIDE + SIDE * (j - Math.floor(j / SIDE) * SIDE);

/** A square as it is stored: for each of its pieces which one it is, how many such walls it has, and the number for each of them, 0 where there is none. */
export function read(buf) {
  const A = new Uint16Array(buf), out = new Map();
  for (let p = 0; p < A.length; p += 2 + A[p + 1]) out.set(A[p], A.subarray(p + 2, p + 2 + A[p + 1]));
  return out;
}
const asked = new Map();
/** The numbers of a piece in the order of its walls, or nothing if they do not come in time. get: load() of files.js. */
export function numbers(get, sheet, i, j) {
  const k = square(sheet, i, j);
  if (!asked.has(k)) asked.set(k, get(`pieces/${k}.bin`, 'arrayBuffer', read).catch(() => void asked.delete(k)));
  return Promise.race([asked.get(k).then((all) => all?.get(nth(i, j))), new Promise((ok) => setTimeout(ok, WAIT))]);
}

// ---------------------------------------------------------------- the plates
const N = 512, COLS = 12, ROWS = 18, EDGE = 0.004 * N; // the picture, and what `part` in chunk.worker.js leaves out round each part of it
const WIDE = N / COLS - 2 * EDGE, HIGH = N / ROWS - 2 * EDGE, LEFT = 14, METRE = WIDE / 0.32; // a plate in the picture, how much of one with three digits is the first of them, and how large it hangs
const ENDS = 100, FIRST = 200; // where in the picture: whole plates from 1 to 99, then the ends of those with three digits, 00 to 99, then their beginnings, 1 to 9
const corner = (k) => [(k % COLS) * (N / COLS), Math.floor(k / COLS) * (N / ROWS)];

/** Blue enamel with a white line round it, or what a city has instead: its ground, its figures, the line, and the letters. */
export function plates(g, [ground, ink, line, font] = ['#1c4a8e', '#f4f4f0', '#f4f4f0', '700 18px Arial, sans-serif']) {
  (g.fillStyle = ground), g.fillRect(0, 0, N, N);
  (g.fillStyle = ink), (g.strokeStyle = line), (g.lineWidth = 1.5), (g.font = font), (g.textBaseline = 'middle');
  /** align: where the plate goes on beyond this part of it, there it has no line and the digits go up to the edge. */
  const one = (k, text, wide, align) => {
    const [x, y] = corner(k).map((v) => v + EDGE), a = x + (align === 'left' ? -9 : 2), b = x + wide + (align === 'right' ? 9 : -2);
    g.save(), g.beginPath(), g.rect(x, y, wide, HIGH), g.clip(), g.strokeRect(a, y + 2, b - a, HIGH - 4);
    (g.textAlign = align), g.fillText(text, x + (align === 'left' ? 0 : align === 'right' ? wide : wide / 2), y + HIGH / 2 + 1), g.restore();
  };
  for (let n = 1; n < 100; n++) one(n, String(n), WIDE, 'center');
  const back = turn() < 0; // turned round (src/side.js): each part is, and so they change places as well
  for (let n = 0; n < 100; n++) one(ENDS + n, String(n).padStart(2, '0'), WIDE - LEFT, back ? 'right' : 'left');
  for (let n = 1; n < 10; n++) one(FIRST + n, String(n), LEFT, back ? 'left' : 'right');
}

/** Hangs one on a wall, u metres along it and y up. at, N3: as in facadeProps. */
export function plate(P, number, u, y, at, N3, fine) {
  const part = (k, from, wide) => {
    const [x, z] = corner(k), a = u + (from - WIDE / 2) / METRE, b = a + wide / METRE, top = y + HIGH / METRE;
    P.quad(at(a, 0.03, y), at(b, 0.03, y), at(b, 0.03, top), at(a, 0.03, top), N3, layer(PIC.numbers, fine), 0xffffff).part(x / N, 1 - z / N - 1 / ROWS, (wide + 2 * EDGE) / N, 1 / ROWS);
  };
  if (number < 100) return part(number, 0, WIDE);
  const back = turn() < 0;
  part(FIRST + Math.floor(number / 100), back ? WIDE - LEFT : 0, LEFT), part(ENDS + (number % 100), back ? 0 : LEFT, WIDE - LEFT);
}
