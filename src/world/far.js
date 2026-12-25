// The houses of all the city beyond the streets, as plain boxes. tools/pieces.mjs writes them, by square kilometre and the largest first: those can be seen from
// anywhere, and are in one file for the whole map. The smaller ones come only for the squares that are near enough, in two more files each, and go again.
import { LEAN } from '../level.js';
import { breathe } from '../breathe.js';
import { load } from '../files.js';

const AT_ONCE = 6; // files on their way, the nearest first
const SHARES = [0.18, 0.5, 1]; // of the houses of a square: in the first file, in the first two, in all three
/** How many of n houses the files have, up to that one. */
export const upTo = (n, file) => (file < 0 ? 0 : Math.ceil(n * SHARES[file]));

/** Houses in a file: 8 numbers each, see `rows`. Column by column, first all the low bytes and then all the high ones, and x as the steps from one to the next: a fifth smaller than row by row. */
export function pack(list) {
  const m = list.length, out = new Uint8Array(m * 16), all = [...list].sort((a, b) => a[0] - b[0]);
  for (let j = 0, q = 0; j < 8; j++) for (let k = 0; k < m; k++, q++) {
    const v = j || !k ? all[k][j] : all[k][0] - all[k - 1][0];
    (out[q] = v & 255), (out[m * 8 + q] = (v >> 8) & 255);
  }
  return out;
}
/** Read again: [x and z in the square and how wide each way, in fifths and tenths of a metre; how it is turned, how high, where the ground is, its colour] of one after the other, as the shader wants them (city.js). The largest first. */
export function rows(bytes) {
  const n = bytes.length / 2, m = n / 8, v = new Int16Array(n), out = new Int16Array(n), size = new Float64Array(m);
  for (let q = 0; q < n; q++) v[q] = bytes[q] | (bytes[n + q] << 8);
  for (let k = 1; k < m; k++) v[k] += v[k - 1];
  for (let k = 0; k < m; k++) size[k] = v[2 * m + k] * v[3 * m + k] * v[5 * m + k] ** 2;
  Uint16Array.from({ length: m }, (_, k) => k).sort((a, b) => size[b] - size[a]).forEach((k, to) => { for (let j = 0; j < 8; j++) out[to * 8 + j] = v[j * m + k]; });
  return out;
}
export const large = (b) => b[2] * b[3] * b[5] ** 2;

export class Far {
  /** show(s): makes a square seen, out of the numbers s.A and s.B of s.have houses. get: reads a file. */
  constructor(show, get = (f) => load(`pieces/far/${f}.bin`)) {
    Object.assign(this, { show, get, squares: [], busy: 0, calm: false }); // calm: somebody drives, and nothing more important is on its way
    this.onMissed = () => {}; // (why)
    this.onMore = () => {};
  }
  /** index: [west, north, east, south, how many houses, and the marks in the names of its two files] of each square, in fifths of a metre. all: the first file. */
  async begin(index, all) {
    let at = 0;
    for (const [k, [x0, z0, x1, z1, n, ...marks]] of index.entries()) {
      const s = { k, n, marks, x0, z0, x: (x0 + x1) / 10, z: (z0 + z1) / 10, r: Math.hypot(x1 - x0, z1 - z0) / 10, files: [], coming: false }, size = upTo(n, 0) * 16;
      s.files.push(rows(new Uint8Array(all, at, size)));
      at += size;
      this.make(s);
      this.squares.push(s);
      await breathe();
    }
    this.onMore();
  }
  make(s) {
    const have = s.files.reduce((n, f) => n + f.length, 0) / 8, A = new Float32Array(have * 4), B = new Float32Array(have * 4);
    let k = 0;
    for (const f of s.files) for (let q = 0; q < f.length; q += 8, k += 4) {
      (A[k] = f[q] + s.x0), (A[k + 1] = f[q + 1] + s.z0), (A[k + 2] = f[q + 2]), (A[k + 3] = f[q + 3]);
      (B[k] = f[q + 4]), (B[k + 1] = f[q + 5]), (B[k + 2] = f[q + 6]), (B[k + 3] = f[q + 7]);
    }
    Object.assign(s, { have, A, B });
    this.show(s);
    s.A = s.B = null;
  }
  /** How many houses of each square one sees from there. full: metres up to which it is all of them. */
  look(x, z, full) {
    let left = 2; // to be made smaller: one after the other is soon enough
    for (const s of this.squares) s.d = Math.hypot(s.x - x, s.z - z) - s.r;
    for (const s of this.squares.sort((a, b) => a.d - b.d)) {
      const share = Math.min(1, full / Math.max(1, s.d)), n = Math.ceil(s.n * (LEAN ? Math.max(0.03, share ** 2) : Math.max(SHARES[0], share))), last = s.files.length - 1;
      if (n > s.have) void this.more(s);
      else if (last && left && n < 0.8 * upTo(s.n, last - 1)) s.files.pop(), this.make(s), left--;
      s.g.instanceCount = Math.min(n, s.have);
    }
  }
  async more(s) {
    if (s.coming || s.none || this.busy === AT_ONCE || !this.calm) return;
    s.coming = true;
    this.busy++;
    try {
      const l = s.files.length, file = await this.get(`${s.k}_${l}.${s.marks[l - 1]}`);
      if (s.files.length === l) s.files.push(rows(new Uint8Array(file))), this.make(s); // or the one before it has gone again meanwhile
      setTimeout(this.onMore); // whoever is next
    } catch (e) {
      s.none = e.status === 404; // otherwise whoever drives on asks for it again
      this.onMissed(e.message);
    }
    s.coming = false;
    this.busy--;
  }
}
