// Where the cabs are, for the pages that know the short form of it (packCabs in src/game/wire.js). As words it was the most that went out: with everybody in the middle of the city
// each driver hears of half the others ten times a second, so that it grows with the square of how many there are.
import { type Cab, NEARBY } from './city';
import { CAB, headCabs, KNOWN, packCab } from '../src/game/wire.js';

const CLOSE = 300, TURNS = 3; // metres: these ten times a second, and the others that are nearby in turn, so that a page never waits longer than it draws them late (WIDEST in src/actors/track.js)
const SQUARE = NEARBY / 2, ACROSS = 128, square = (at: number) => Math.min(ACROSS - 1, Math.max(0, Math.floor(at / SQUARE) + ACROSS / 2)); // metres, and how many of them in either direction: for each page to look at all the others was half of all the work with a thousand
const MANY = 300; // with more cabs than that the whole city takes as many seconds as it has times so many: far away they are only dots on the map
const PALM = 32; // FLAG.palm in src/actors/others.js

/** The same cabs for a page from before 30 Dec 2026, which cannot draw a number above KNOWN. Of such a one it hears with a minus before it: then it draws a cab with a blank sign, and can still run into it and say so.
    Without them it would drive through cabs that nobody has told it of. The open hand it does not hear of, because it looks up the colour of the sleeve by the number and finds none below 0. */
export const older = (cabs: Cab[]): Cab[] => (cabs.some(high) ? cabs.map((c) => (high(c) ? [-c[0], c[1], c[2], c[3], c[4], c[5] & ~PALM, c[6]] : c)) : cabs);
const high = (c: Cab) => c[0] > KNOWN;

export class Cabs {
  private bytes = new Uint8Array(0);
  private head = new Uint8Array(0);
  private tail = new Uint8Array(0);
  private at = new Float64Array(0);
  private when = new Uint8Array(0); // whose turn it is together
  private first = new Int32Array(ACROSS * ACROSS); // for each square a cab there, and in `next` the one after it, or -1
  private next = new Int32Array(0);
  private out = new Uint8Array(0); // to write in, for one page after the other
  private n = 0;
  private turn = 0;
  private wholes = 1;
  /** cabs: of this beat, ten of which are a second. trams: those that are late. */
  set(beat: number, now: number, cabs: Cab[], trams: unknown) {
    const n = (this.n = cabs.length);
    if (this.bytes.length < n * CAB) (this.bytes = new Uint8Array(n * 2 * CAB)), (this.at = new Float64Array(n * 4)), (this.when = new Uint8Array(n * 2)), (this.next = new Int32Array(n * 2));
    this.first.fill(-1);
    cabs.forEach((c, k) => {
      const i = square(c[1]) * ACROSS + square(c[2]);
      packCab(this.bytes, k * CAB, c), (this.at[k * 2] = c[1]), (this.at[k * 2 + 1] = c[2]), (this.when[k] = c[0] % TURNS);
      (this.next[k] = this.first[i]), (this.first[i] = k);
    });
    (this.turn = beat), (this.wholes = Math.max(1, Math.ceil(n / MANY)));
    (this.head = headCabs(now)), (this.tail = trams ? new TextEncoder().encode(JSON.stringify(trams)) : new Uint8Array(0));
  }
  /** What one page hears. at: where its own cab is, if we know that. drives: whoever does not hears of the whole city once a second. k: any number that stays the same for this page, so that not all of them hear of the whole city at the same beat. */
  tell(at: ArrayLike<number> | null, k: number, drives = true): Uint8Array | null {
    const { n, bytes, turn } = this, beat = turn + k, second = beat % 10 === 0, whole = drives ? !at || (second && Math.floor(beat / 10) % this.wholes === 0) : second;
    if (!drives && !whole) return null;
    const long = this.head.length + n * CAB + this.tail.length;
    if (this.out.length < long) this.out = new Uint8Array(long * 2);
    const { out } = this;
    let o = this.head.length;
    if (whole) return out.set(bytes.subarray(0, n * CAB), o), this.close(o + n * CAB, 2);
    const [x, z] = at as [number, number], i = square(x), j = square(z);
    for (let a = Math.max(0, i - 2); a <= Math.min(ACROSS - 1, i + 2); a++) for (let b = Math.max(0, j - 2); b <= Math.min(ACROSS - 1, j + 2); b++) for (let q = this.first[a * ACROSS + b]; q >= 0; q = this.next[q]) {
      const dx = this.at[q * 2] - x, dz = this.at[q * 2 + 1] - z, d = dx * dx + dz * dz;
      if (d >= NEARBY * NEARBY || (d >= CLOSE * CLOSE && !second && (turn + this.when[q]) % TURNS)) continue;
      for (let b = q * CAB, e = b + CAB; b < e; ) out[o++] = bytes[b++];
    }
    return this.close(o, second ? 1 : 0);
  }
  private close(end: number, kind: number) {
    const { out } = this;
    out.set(this.head), (out[1] = kind);
    new DataView(out.buffer).setUint16(10, (end - this.head.length) / CAB);
    out.set(this.tail, end);
    return out.slice(0, end + this.tail.length); // its own piece: it may be on its way for a while
  }
}
