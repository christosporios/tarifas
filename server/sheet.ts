// Where all cars are, as numbers in memory that all threads see (server/quarter.ts), and that a page's news is made from (`Telling` in server/traffic.ts).
import type { Car } from './traffic';

export type Edge = { i: number; a: number; b: number; len: number; main: boolean; cls: number; one: number };
export type Piece = { lane: boolean; e: Edge; dir: number; k: number; key: string; node: number; from: Piece; to: Piece };
export type Own = Car & { route: Piece[]; i: number; s: number; side: number; halt: number; spot: number; stuck: number; pass: number | null; got: number; quay: { on: Piece; s: number } | null; boxes: [number, Piece][] | null; guest: boolean; errand?: Errand | null; no: string };
export type Errand = { id: string; n: number; said: string };

export const MOST = 20_000, WIDTH = 28, LANES = 5; // cars, numbers for each, and streets of its way around the one it is in. As many as drive around a thousand drivers would be too many for one thread, and in a city that has just opened one may have half of them
export const NUMBER = 27; // where on a car's line its number for the pages is. Those come from the main thread (`read` in server/quarters.ts), after the quarters have written and before a page hears of the step
export const NONE = -1;
const code = (P: Piece | undefined) => (P ? (P.e.i * 2 + (P.dir > 0 ? 1 : 0)) * 8 + P.k : NONE);
/** Two sheets of numbers, for the even and the odd steps: while one is written the others read what was before. */
export class Sheet {
  static bytes = (1 + MOST * WIDTH + 1 + MOST * 3) * 8 * 2;
  readonly sheets: Float64Array[];
  private spots: Float64Array[]; // of every car only x, z and its number, one right after the other, and before them the step they are from. Each thread looks through all cars of the city twice in a step, and most of them are too far away: from line to line it had to fetch as much memory for each of those as for eight here
  constructor(memory: SharedArrayBuffer | ArrayBuffer) {
    const half = Sheet.bytes / 2;
    this.sheets = [0, 1].map((k) => new Float64Array(memory, k * half, 1 + MOST * WIDTH));
    this.spots = [0, 1].map((k) => new Float64Array(memory, k * half + (1 + MOST * WIDTH) * 8, 1 + MOST * 3));
  }
  write(beat: number, cars: Own[]) {
    const a = this.sheets[beat & 1], n = Math.min(cars.length, MOST);
    for (let q = 0, o = 1; q < n; q++, o += WIDTH) {
      const c = cars[q], P = c.route[c.i], first = c.i - (P.lane ? LANES - 1 : LANES - 2);
      (a[o] = c.n), (a[o + 1] = c.x), (a[o + 2] = c.z), (a[o + 3] = c.h), (a[o + 4] = c.v), (a[o + 5] = c.kind), (a[o + 6] = c.look), (a[o + 7] = c.deck || 0);
      (a[o + 8] = c.brake), (a[o + 9] = c.blink), (a[o + 10] = c.honk || 0), (a[o + 11] = c.s), (a[o + 12] = c.side), (a[o + 13] = c.halt), (a[o + 14] = c.spot), (a[o + 15] = c.stuck);
      (a[o + 16] = c.pass ?? NaN), (a[o + 17] = c.got), (a[o + 18] = P.lane ? 1 : 0);
      const on = c.quay && c.route.includes(c.quay.on);
      (a[o + 19] = on ? code(c.quay!.on) : NONE), (a[o + 20] = on ? c.quay!.s : 0);
      let boxes = 0;
      for (let k = 0; k < LANES; k++) {
        a[o + 21 + k] = code(c.route[first + 2 * k]);
        const T = c.boxes?.length ? c.route[first + 2 * k + 1] : null;
        if (T && c.boxes!.some((b) => b[1] === T)) boxes |= 1 << k;
      }
      (a[o + 26] = boxes), (a[o + NUMBER] = c.id);
    }
    a[0] = n;
    this.spots[beat & 1][0] = -1; // until they are noted as well: otherwise somebody would find the ones of before
  }
  /** The same cars in `spots`, which the newer code does (`quick` in src/game/flow.js). */
  note(beat: number, cars: Own[]) {
    const a = this.spots[beat & 1], n = Math.min(cars.length, MOST);
    for (let q = 0, o = 1; q < n; q++, o += 3) { const c = cars[q]; (a[o] = c.x), (a[o + 1] = c.z), (a[o + 2] = c.n); }
    a[0] = beat;
  }
  /** Those of this step, or null if whoever writes here does not note them. How many there are stands on the sheet. */
  noted(beat: number) {
    const a = this.spots[beat & 1];
    return a[0] === beat ? a : null;
  }
  /** Calls f with where each of them begins. */
  read(beat: number, f: (a: Float64Array, o: number) => void) {
    const a = this.sheets[beat & 1];
    for (let q = 0, o = 1; q < a[0]; q++, o += WIDTH) f(a, o);
  }
}
/** The street that it is in, or is turning into, as `streetOf` in traffic.ts says it: the one in the middle of the five. */
export const wayOf = (a: Float64Array, o: number) => a[o + 23] >> 3;
/** What a page has to hear of a car, from its line on the sheet. */
export function look(c: Car, a: Float64Array, o: number) {
  (c.x = a[o + 1]), (c.z = a[o + 2]), (c.h = a[o + 3]), (c.v = a[o + 4]), (c.look = a[o + 6]), (c.deck = a[o + 7]), (c.brake = a[o + 8]), (c.blink = a[o + 9]), (c.honk = a[o + 10]);
}
