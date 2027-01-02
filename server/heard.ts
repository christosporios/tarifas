/** What a page has been told of the cars, in the order in which it has heard of them, for in that order it is told who is gone. `Telling` in server/traffic.ts has a Map for it otherwise, with an object for every car:
    with 400 drivers those are 100,000 objects, each of them somewhere else in memory, to go through ten times a second. */
export class Heard {
  n = 0;
  id = new Int32Array(256);
  lit = new Int32Array(256);
  turn = new Int32Array(256);
  x = new Float64Array(256);
  z = new Float64Array(256);
  v = new Float64Array(256);
  private at = new Int16Array(1024).fill(-1); // for a number where it may be in the lists above, or in the places after that one
  find(id: number) {
    const { at } = this, mask = at.length - 1;
    for (let k = Math.imul(id, 40503) & mask; ; k = (k + 1) & mask) { const q = at[k]; if (q < 0 || this.id[q] === id) return q; }
  }
  private note(q: number) {
    const { at } = this, mask = at.length - 1;
    let k = Math.imul(this.id[q], 40503) & mask;
    while (at[k] >= 0) k = (k + 1) & mask;
    at[k] = q;
  }
  add(id: number) {
    const q = this.n++;
    if (q === this.id.length) {
      const more = <A extends Int32Array | Float64Array>(a: A): A => { const b = new (a.constructor as new (n: number) => A)(2 * q); b.set(a); return b; };
      (this.id = more(this.id)), (this.lit = more(this.lit)), (this.turn = more(this.turn)), (this.x = more(this.x)), (this.z = more(this.z)), (this.v = more(this.v));
      this.at = new Int16Array(8 * q).fill(-1);
      for (let k = 0; k < q; k++) this.note(k);
    }
    (this.id[q] = id), this.note(q);
    return q;
  }
  /** Forgets who is gone (see the end of `frame` in server/traffic.ts), and gives how many that are. Their numbers are in `out`. */
  drop(turn: number, later: number, x: number, z: number, near: number, out: Int32Array) {
    const { id, lit, turn: last, x: X, z: Z, v, n } = this;
    let k = 0, gone = 0;
    for (let q = 0; q < n; q++) {
      if (last[q] < turn && !(turn - last[q] <= later && Math.max(Math.abs(X[q] - x), Math.abs(Z[q] - z)) > near)) { out[gone++] = id[q]; continue; }
      if (k !== q) (id[k] = id[q]), (lit[k] = lit[q]), (last[k] = last[q]), (X[k] = X[q]), (Z[k] = Z[q]), (v[k] = v[q]);
      k++;
    }
    if (!gone) return 0;
    this.n = k;
    this.at.fill(-1);
    for (let q = 0; q < k; q++) this.note(q);
    return gone;
  }
}
