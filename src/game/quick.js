// What `quick` in flow.js puts in place of its own bookkeeping, for the cities that try it (lib/settings.ts). Every car does the same as without it, to the last bit: quick.test.js holds the two against each other.
// Most of a step went into this and not into driving (31 Dec 2026): with 400 drivers in the city every thread looks after all of them, and each was put into nine squares of five grids at every step.
const NOBODY = [], FEW = 6; // as in squares.js
const BUS = 8; // from this kind on they are `long`, as in flow.js
const hash = (i, j) => Math.imul(i, 73856093) ^ Math.imul(j, 19349663);

/** Who is in which square, as `Squares`: but everybody is in one only, and what is around a place is gathered once somebody asks. */
export class Places {
  /** many: about how many squares there are with somebody in them, a power of two. */
  constructor(size, many = 512) {
    Object.assign(this, { size, n: 0, few: null, who: [], mask: many - 1, time: 1, made: 0, lists: [], found: new Int32Array(64), spots: false }); // spots: whether the lists of `near` also have where everybody is, as numbers
    (this.head = new Int32Array(many).fill(-1)), (this.tail = new Int32Array(many));
    (this.many = 0), (this.long = 0), (this.fed = 0); // see `tally`
    this.room(256);
    (this.atI = new Int32Array(many)), (this.atJ = new Int32Array(many)), (this.when = new Int32Array(many)), (this.list = new Int32Array(many)); // the squares that somebody has asked for
  }
  room(n) {
    const more = (Kind, old) => { const a = new Kind(n); if (old) a.set(old); return a; };
    (this.i = more(Int32Array, this.i)), (this.j = more(Int32Array, this.j)), (this.next = more(Int32Array, this.next)), (this.row = more(Int32Array, this.row)), (this.x = more(Float64Array, this.x)), (this.z = more(Float64Array, this.z));
  }
  clear() {
    this.who.fill(null, 0, this.n); // or whoever is gone stays in memory for as long as nobody takes their place, and so does every street on their way
    this.head.fill(-1), (this.n = 0), (this.few = null), this.forget();
  }
  /** What was gathered no longer holds. */
  forget() {
    for (let k = 0; k < this.made; k++) for (const l = this.lists[k]; l.length; ) l.pop(); // not `length = 0`, which gives the memory back that it needs again right away
    this.time++, (this.made = 0);
  }
  /** row: of the table in `Fleet`, for a car that is in there. */
  put(o, row = -1) {
    this.place(o, o.x, o.z, row);
  }
  place(o, x, z, row) {
    const k = this.n++, i = Math.floor(x / this.size), j = Math.floor(z / this.size), h = hash(i, j) & this.mask;
    if (k === this.i.length) this.room(2 * k);
    (this.who[k] = o), (this.i[k] = i), (this.j[k] = j), (this.x[k] = x), (this.z[k] = z), (this.row[k] = row), (this.next[k] = -1);
    if (this.head[h] < 0) this.head[h] = k;
    else this.next[this.tail[h]] = k;
    this.tail[h] = k;
  }
  spread(all) {
    this.clear();
    if (all.length < FEW) this.few = all;
    else for (let k = 0; k < all.length; k++) this.put(all[k]);
    return this;
  }
  /** As in squares.js, and in the same order: that in which they were put in. */
  near(x, z) {
    return this.few || (this.n ? this.nine(Math.floor(x / this.size), Math.floor(z / this.size), true) : NOBODY);
  }
  /** Everybody in a square and the eight around it. sorted: in the order in which they came, or else square by square. */
  nine(i, j, sorted) {
    const { mask, when, atI, atJ, time, lists } = this;
    let q = (hash(i, j) >>> 7) & mask, known = this.made < mask >> 1;
    for (; known && when[q] === time; q = (q + 1) & mask) if (atI[q] === i && atJ[q] === j) return lists[this.list[q]];
    let l = NOBODY;
    if (known) (when[q] = time), (atI[q] = i), (atJ[q] = j), (this.list[q] = this.made), (l = lists[this.made++] ??= []);
    else l = []; // more squares than anybody has reckoned with: it takes longer, and is as right
    sorted ? this.inOrder(i, j, l) : this.bySquare(i, j, l);
    return l;
  }
  bySquare(i, j, l) {
    const { head, next, mask, who } = this, I = this.i, J = this.j;
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (let k = head[hash(a, b) & mask]; k >= 0; k = next[k]) if (I[k] === a && J[k] === b) l.push(who[k]);
  }
  inOrder(i, j, l) {
    const { head, next, mask, who } = this, I = this.i, J = this.j;
    let { found } = this, n = 0;
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (let k = head[hash(a, b) & mask]; k >= 0; k = next[k]) if (I[k] === a && J[k] === b) {
      if (n === found.length) { const more = new Int32Array(2 * n); more.set(found), (this.found = found = more); }
      found[n++] = k;
    }
    if (n > 20) found.subarray(0, n).sort(); // of some hundred drivers in the nine squares around a place
    else for (let q = 1; q < n; q++) {
      const k = found[q];
      let at = q;
      while (at > 0 && found[at - 1] > k) (found[at] = found[at - 1]), at--;
      found[at] = k;
    }
    for (let q = 0; q < n; q++) l.push(who[found[q]]);
    if (!this.spots) return;
    const spots = (l.spots ??= []), { x, z } = this;
    for (let q = 0; q < n; q++) (spots[2 * q] = x[found[q]]), (spots[2 * q + 1] = z[found[q]]);
  }
  /** Calls f with everybody in the squares that are within r metres of a place, as eachNear in flow.js. */
  each(x, z, r, f) {
    const { head, next, mask, who, size } = this, I = this.i, J = this.j, i1 = Math.floor((x + r) / size), j1 = Math.floor((z + r) / size);
    for (let a = Math.floor((x - r) / size); a <= i1; a++) for (let b = Math.floor((z - r) / size); b <= j1; b++) for (let k = head[hash(a, b) & mask]; k >= 0; k = next[k]) if (I[k] === a && J[k] === b) f(who[k]);
  }
  /** The same for those within r metres only. Where they are is in here, and the many others need not be looked at themselves. */
  within(x, z, r, f) {
    const { head, next, mask, who, size } = this, I = this.i, J = this.j, X = this.x, Z = this.z, rr = r * r, i1 = Math.floor((x + r) / size), j1 = Math.floor((z + r) / size);
    for (let a = Math.floor((x - r) / size); a <= i1; a++) for (let b = Math.floor((z - r) / size); b <= j1; b++) for (let k = head[hash(a, b) & mask]; k >= 0; k = next[k]) if (I[k] === a && J[k] === b && (X[k] - x) ** 2 + (Z[k] - z) ** 2 < rr) f(who[k]);
  }
  /** How many cars of ours are within r metres (`many`), how many of them are `long`, and how many have hardly moved for a while (`fed`), without those who queue before the police. */
  tally(x, z, r, T) {
    const { head, next, mask, row, size } = this, I = this.i, J = this.j, X = this.x, Z = this.z, rr = r * r, i1 = Math.floor((x + r) / size), j1 = Math.floor((z + r) / size);
    let many = 0, long = 0, fed = 0;
    for (let a = Math.floor((x - r) / size); a <= i1; a++) for (let b = Math.floor((z - r) / size); b <= j1; b++) for (let k = head[hash(a, b) & mask]; k >= 0; k = next[k]) if (I[k] === a && J[k] === b && (X[k] - x) ** 2 + (Z[k] - z) ** 2 < rr) {
      const t = row[k];
      if (t < 0 || T[t + LINED]) continue;
      many++;
      if (T[t + LONG]) long++;
      if (T[t + FED] > 45) fed++;
    }
    (this.many = many), (this.long = long), (this.fed = fed);
  }
  /** How many of ours there are ahead, between two distances, whose squares are lo and hi. c, s: which way that is. */
  ahead(x, z, r, lo, hi, c, s) {
    const { head, next, mask, row, size } = this, I = this.i, J = this.j, X = this.x, Z = this.z, i1 = Math.floor((x + r) / size), j1 = Math.floor((z + r) / size);
    let many = 0;
    for (let a = Math.floor((x - r) / size); a <= i1; a++) for (let b = Math.floor((z - r) / size); b <= j1; b++) for (let k = head[hash(a, b) & mask]; k >= 0; k = next[k]) if (I[k] === a && J[k] === b && row[k] >= 0) {
      const dx = X[k] - x, dz = Z[k] - z, d = dx * dx + dz * dz;
      if (d > lo && d < hi && dx * c + dz * s > Math.sqrt(d) * 0.35) many++;
    }
    return many;
  }
}

/** What `survey` and `rim` in flow.js want to know of every street, worked out once and by number: thousands of them are looked at in a step, and most only to see that they are too far away. */
export class Ways {
  /** lanes, crowd: as in flow.js. grid: of its `mains`. */
  constructor(edges, grid, lanes, crowd) {
    const n = edges.length;
    Object.assign(this, { edges, s: grid.s, now: 0, asked: new Uint32Array(n), out: new Int32Array(1024) });
    let size = 0;
    for (const l of grid.m.values()) size += l.length + 1;
    const all = (this.all = new Int32Array(size)); // for each square how many streets, and then their numbers. `at` says where that is, in a table of all squares of the city: a list for each of them would take a hundred bytes and more besides what is in it, in every thread, and to ask a Map for some hundred squares took most of the time of whoever asks here
    const row = (k) => Math.round(k / 100003), col = (k) => k - row(k) * 100003; // as Hash in tools/geo.mjs makes its keys
    let i0 = 0, j0 = 0, i1 = -1, j1 = -1, first = true;
    for (const k of grid.m.keys()) {
      const i = row(k), j = col(k);
      if (first) (i0 = i1 = i), (j0 = j1 = j), (first = false);
      (i0 = Math.min(i0, i)), (i1 = Math.max(i1, i)), (j0 = Math.min(j0, j)), (j1 = Math.max(j1, j));
    }
    Object.assign(this, { i0, j0, i1, j1, wide: j1 - j0 + 1, at: new Int32Array((i1 - i0 + 1) * (j1 - j0 + 1)).fill(-1) });
    size = 0;
    for (const [k, l] of grid.m) { (this.at[(row(k) - i0) * this.wide + col(k) - j0] = size), (all[size++] = l.length); for (const e of l) all[size++] = e.i; }
    (this.x = new Float64Array(n)), (this.z = new Float64Array(n)), (this.ax = new Float64Array(n)), (this.az = new Float64Array(n)), (this.len = new Float64Array(n)), (this.many = new Float64Array(2 * n)), (this.crowd = new Float64Array(n)), (this.one = new Uint8Array(n)), (this.middles = null), (this.from = new Int32Array(n).fill(-1));
    const { nav } = grid;
    for (const l of grid.m.values()) for (const e of l) if (!this.len[e.i]) {
      const { i } = e;
      [this.x[i], this.z[i]] = nav.at(e, e.len / 2);
      [this.ax[i], this.az[i]] = nav.at(e, 0);
      (this.len[i] = e.len), (this.crowd[i] = crowd(e)), (this.one[i] = e.one ? 1 : 0);
      for (const dir of e.one ? [1] : [1, -1]) this.many[2 * i + (dir > 0 ? 1 : 0)] = lanes(e, dir).n;
    }
  }
  /** The numbers of the streets in a square of the city, in the order of `mains`. Gives how many, and they are in `out`. */
  mains(x0, z0, x1, z1) {
    const { at: table, s, asked, all, i0, j0, wide } = this, now = ++this.now, i1 = Math.min(this.i1, Math.floor(x1 / s)), b0 = Math.max(j0, Math.floor(z0 / s)), b1 = Math.min(this.j1, Math.floor(z1 / s));
    let n = 0;
    for (let i = Math.max(i0, Math.floor(x0 / s)); i <= i1; i++) for (let j = b0; j <= b1; j++) {
      const at = table[(i - i0) * wide + j - j0];
      if (at >= 0) for (let q = at + 1, end = q + all[at]; q < end; q++) if (asked[all[q]] !== now) {
        asked[all[q]] = now;
        if (n === this.out.length) { const more = new Int32Array(2 * n); more.set(this.out), (this.out = more); }
        this.out[n++] = all[q];
      }
    }
    return n;
  }
  /** Notes where the middles of the bits of a street are, all in one array: one for each street took several times the memory of what is in it. */
  cut(nav, e, STEP) {
    if (!this.middles) { let all = 0; for (const l of this.len) all += 2 * Math.ceil(l / STEP); (this.middles = new Float64Array(all)), (this.cuts = 0); }
    this.from[e.i] = this.cuts;
    for (let u = 0; u < e.len; u += STEP) { const [x, z] = nav.at(e, u + Math.min(STEP, e.len - u) / 2); (this.middles[this.cuts++] = x), (this.middles[this.cuts++] = z); }
  }
  /** What `rim` in flow.js gives, the same bits of street in the same order, until somebody asks again: some thousand of them for everybody who drives fast, and a handful are picked. c, s: which way they drive. mine: null, or is that direction of a street ours? */
  rim({ x, z }, c, s, { RIM, SIGHT, STEP, shut, mine, nav }) {
    const { out, ax, az, len, many, crowd, one, edges } = this, R = RIM * 0.95, mx = x + c * RIM * 0.6, mz = z + s * RIM * 0.6, near = (SIGHT * SIGHT) * 0.999999, far = (RIM * RIM) * 1.000001; // within these two one has to look closely
    let { ring } = this, sum = 0, n = 0;
    ring ??= this.ring = { n: 0, sum: 0, way: new Int32Array(1024), from: new Float64Array(1024), long: new Float64Array(1024), cum: new Float64Array(1024) };
    for (let q = 0, most = this.mains(mx - R, mz - R, mx + R, mz + R); q < most; q++) {
      const i = out[q], l = len[i], dx = ax[i] - x, dz = az[i] - z, d = dx * dx + dz * dz;
      if (d > (RIM + l) * (RIM + l) * 1.000001 || (l < SIGHT && d < (SIGHT - l) * (SIGHT - l) * 0.999999)) continue; // no part of it is there
      const e = edges[i];
      if (shut && shut.has(e)) continue;
      const on = !mine || mine(e, 1), back = !one[i] && (!mine || mine(e, -1));
      if (!on && !back) continue;
      if (this.from[i] < 0) this.cut(nav, e, STEP);
      const bits = this.middles;
      for (let u = 0, k = this.from[i]; u < l; u += STEP, k += 2) {
        const dx = bits[k] - x, dz = bits[k + 1] - z, dd = dx * dx + dz * dz;
        if (dd < near || dd > far) continue;
        const d = Math.sqrt(dd);
        if (d < SIGHT || d > RIM || dx * c + dz * s < d * 0.35) continue;
        const long = Math.min(STEP, l - u);
        if (n + 2 > ring.way.length) for (const [k, a] of Object.entries(ring)) if (a.length) { const more = new a.constructor(2 * a.length); more.set(a), (ring[k] = more); }
        if (on) (ring.way[n] = 2 * i + 1), (ring.from[n] = u), (ring.long[n] = long), (ring.cum[n++] = sum += long * many[2 * i + 1] * crowd[i]);
        if (back) (ring.way[n] = 2 * i), (ring.from[n] = l - u - long), (ring.long[n] = long), (ring.cum[n++] = sum += long * many[2 * i] * crowd[i]);
      }
    }
    (ring.n = n), (ring.sum = sum);
    return ring;
  }
}

/** What `Fleet` notes of a car. Under a symbol, so that it does not go along when a car is saved or handed over by the names of its fields. */
export const AT = Symbol('at');
/** What there is of a car in the table, and how many numbers that makes: as many as fit into two lines of a processor's cache. PD: NaN as long as nobody knows. NEWS: whether its line (see `Fleet.lines`) is out of date. LONGER: whether `wide` in flow.js has to be asked of it. */
export const ROW = 16, N = 0, X = 1, Z = 2, V = 3, SIDE = 4, HALT = 5, PD = 6, LATE = 7, FED = 8, LONG = 9, LINED = 10, FIFTH = 11, NEWS = 12, LONGER = 13;

/**
 * The cars, as far as one wants to know something of all of them. In most steps two thirds are far away or stand behind somebody who stands, and nothing happens to them.
 * But to see that, and to note where they are, every one was fetched from memory several times, each number from a place of its own. Here the few that it takes are in a table.
 * The cars themselves are what counts: whoever changes one of these numbers outside `drive` has to say so with `tell`. Only `late` is kept here alone, until `settle`.
 *
 * Who is on which piece of road is kept from one step to the next. Most cars are still on the same one, or have not been driven at all, and to fill thousands of lists
 * again at every step meant to fetch every car from memory for it. As in `step` of flow.js without this, whatever somebody reads during a step is what was so when
 * it began: who was driven is noted here, and `turn` applies it before the next one.
 */
export class Fleet {
  /** bends: as in flow.js. writes: puts what the city's pages are told of a car into a table of `wide` numbers for each, see server/sheet.ts. Right after it has been driven all of it is still at hand. */
  constructor(bends, writes = null, wide = 0) {
    Object.assign(this, { bends, writes, wide, lines: new Float64Array(wide * 1024), T: new Float64Array(ROW * 1024), rows: new Int32Array(1024), many: 0, used: 0, spare: [], top: 0, moved: [], gone: [], others: [], born: [], n: 0, on: [], q: new Int32Array(1024), s: new Float64Array(1024) });
  }
  /** One more, after all that are there: the lists are in the order of `cars`, since of two in the same place the first one counts. `rows` are in that order too. */
  add(c) {
    const row = this.spare.pop() ?? ROW * this.used++;
    if (row === this.T.length) {
      const T = new Float64Array(2 * row), rows = new Int32Array(2 * this.rows.length), lines = new Float64Array(2 * this.lines.length);
      T.set(this.T), rows.set(this.rows), lines.set(this.lines), (this.T = T), (this.rows = rows), (this.lines = lines);
    }
    this.rows[this.many++] = row;
    const at = (c[AT] = { c, row, rank: ++this.top, on: [], anew: true, gone: false });
    this.moved.push(at), this.born.push(at);
    const { T } = this;
    (T[row + N] = c.n), (T[row + FIFTH] = c.n % 5), (T[row + PD] = c.pd ?? NaN), (T[row + LATE] = c.late), (T[row + LONG] = c.kind >= BUS ? 1 : 0), (T[row + LONGER] = c.len > 7 ? 1 : 0);
    this.tell(c);
  }
  /** What may have changed since the last time. */
  tell(c) {
    const at = c[AT], { T } = this;
    if (!at) return; // not in the street yet, or somebody else's
    const { row } = at;
    (T[row + X] = c.x), (T[row + Z] = c.z), (T[row + V] = c.v), (T[row + SIDE] = c.side), (T[row + HALT] = c.halt), (T[row + FED] = c.fed), (T[row + LINED] = c.lined ? 1 : 0), (T[row + NEWS] = 1);
  }
  /** The k-th leaves, and the others move up. */
  remove(c, k) {
    this.rows.copyWithin(k, k + 1, this.many--), this.drop(c);
  }
  /** The k-th leaves, and the last one takes its place. */
  swap(c, k, last) {
    this.rows[k] = this.rows[--this.many];
    if (c !== last) (last[AT].rank = c[AT].rank), this.anew(last[AT]);
    this.drop(c);
  }
  drop(c) {
    const at = c[AT];
    (at.gone = true), this.gone.push(at), this.spare.push(at.row);
  }
  clear(cars) {
    for (const c of cars) this.drop(c);
    (this.many = this.used = this.spare.length = 0);
  }
  /** Who has come since the last time and is still there, in the order of `cars`. */
  newcomers() {
    const all = this.born.filter((at) => !at.gone).sort((a, b) => a.rank - b.rank).map((at) => at.c);
    return (this.born.length = 0), all;
  }
  /** Writes down with every car how long it has not been driven. */
  settle(cars) {
    for (const c of cars) if (c[AT]) c.late = this.T[c[AT].row + LATE];
  }
  anew(at) {
    if (!at.anew) (at.anew = true), this.moved.push(at);
  }
  /** It has been driven. */
  driven(c) {
    const at = c[AT];
    if (this.writes && c.id !== undefined) this.writes(c, this.lines, (at.row / ROW) * this.wide), (this.T[at.row + NEWS] = 0);
    const { on } = at, { route, i, s } = c, P = route[i], tail = c.len / 2 + 0.5;
    if (at.anew) return;
    if (on[0] !== P) return this.anew(at);
    if (i === 0 || !(s < tail)) return on.length === 1 ? this.note(P, c, s) : this.anew(at);
    let n = 1;
    for (let k = i - 1, u = s; k >= 0 && u < tail; k--, n++) {
      if (on[n] !== route[k] || on.indexOf(route[k]) < n) return this.anew(at); // in a small ring it may be on the same one twice
      u += route[k].len;
    }
    if (n !== on.length) return this.anew(at);
    this.note(P, c, s);
    for (let k = i - 1, u = s; k > i - n; k--) (u += route[k].len), this.note(route[k], c, u);
  }
  note(P, c, s) {
    const k = this.n++;
    if (k === this.s.length) { const q = new Int32Array(2 * k), s = new Float64Array(2 * k); q.set(this.q), s.set(this.s), (this.q = q), (this.s = s); }
    (this.on[k] = P), (this.q[k] = P.cars.indexOf(c)), (this.s[k] = s);
  }
  /** A new step begins. guests: they are others at every step, and come after all of ours. */
  turn(guests) {
    const { on, q, s, moved, gone, others } = this;
    for (let k = 0; k < this.n; k++) (on[k].on[q[k]] = s[k]), (on[k] = null);
    this.n = 0;
    for (let k = 0; k < others.length; k++) {
      const P = others[k], { cars } = P;
      if (!cars.length) continue;
      while (cars.length && cars[cars.length - 1].guest) cars.pop(), P.on.pop();
      if (!cars.length) this.empty(P);
    }
    others.length = 0;
    for (let k = 0; k < gone.length; k++) this.pull(gone[k]);
    for (let k = 0; k < moved.length; k++) this.pull(moved[k]);
    for (let k = 0; k < moved.length; k++) {
      const at = moved[k];
      at.anew = false;
      if (at.gone) continue;
      const { c } = at, { route, i } = c;
      let u = c.s;
      this.put(route[i], at, u);
      for (let j = i - 1; j >= 0 && u < c.len / 2 + 0.5; j--) (u += route[j].len), this.put(route[j], at, u);
    }
    moved.length = gone.length = 0;
    for (let k = 0; k < guests.length; k++) {
      const c = guests[k], { route, i } = c;
      let u = c.s;
      this.guest(route[i], c, u);
      for (let j = i - 1; j >= 0 && u < c.len / 2 + 0.5; j--) (u += route[j].len), this.guest(route[j], c, u);
    }
  }
  put(P, at, s) {
    const { cars, on } = P, { rank } = at;
    if (!cars.length) this.first(P);
    let q = cars.length;
    for (; q > 0 && cars[q - 1][AT].rank > rank; q--) (cars[q] = cars[q - 1]), (on[q] = on[q - 1]);
    (cars[q] = at.c), (on[q] = s), at.on.push(P);
  }
  guest(P, c, s) {
    if (!P.cars.length) this.first(P);
    P.cars.push(c), P.on.push(s), this.others.push(P);
  }
  pull(at) {
    for (const P of at.on) {
      const { cars, on } = P, from = cars.indexOf(at.c);
      for (let q = from + 1; q < cars.length; q++) (cars[q - 1] = cars[q]), (on[q - 1] = on[q]);
      cars.pop(), on.pop(); // not `length--`, which gives the memory back sooner
      if (!cars.length) this.empty(P);
    }
    at.on.length = 0;
  }
  first(P) {
    if (!P.lane) (this.bends[P.node] ??= []).push(P);
  }
  empty(P) {
    if (P.lane) return;
    const ways = this.bends[P.node];
    (ways[ways.indexOf(P)] = ways[ways.length - 1]), ways.pop(); // in any order: whoever reads them wants the one that asks for the hardest braking
  }
}
