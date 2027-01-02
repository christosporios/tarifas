// A number for every house: src/world/numbers.js hangs it beside the door. tools/pieces.mjs calls this before the site is built, so it always belongs to the map as it is.
// OpenStreetMap has the numbers of 55,000 houses in Athens and 20,000 in Thessaloniki, one in four or five. The others get one that fits between them: along each street they go up,
// odd on one side and even on the other. Which way they go up and which side is odd say those that are known, and where none is, what most other streets do.
import fs from 'node:fs';
import { CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { chains } from './dividers.mjs';
import { strolled } from './strolled.mjs';
import { onStreet } from '../src/game/decks.js';
import { fronts, nth, square } from '../src/world/numbers.js';

const Q = 1 / 50, TOP = 999, { abs, floor, hypot, max, min, round, sign } = Math;
const FAR = 40, BESIDE = 45, NEAR = 14; // metres: how far a house may stand from its street, the two sides of an avenue from each other, and an address of the map from the front of its house
const EACH = 13, EMPTY = 60; // metres of street to a number on each side, as it is where two of them are known, and how much of a stretch without houses counts

/** Every wall that has room for a door: { h: its house, style: what sort of house, a, b: its ends, x, z: its middle, nx, nz: which way it looks, busy: how much goes on there as far as the map knows }. pieces: [sheet, i, j, houses as in chunk.worker.js]. Written into `at`: for each piece its walls. */
function walls(pieces, at) {
  const out = [], seen = new Map(), key = (w) => round(w.x * 5) * 1e6 + round(w.z * 5); // where the two sheets of Athens meet both have the same houses
  let h = 0;
  for (const [sheet, i, j, B] of pieces) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, mine = [];
    for (let p = 0; p < B.length; h++) {
      const style = B[p];
      let rings = B[p + 5];
      const first = mine.length;
      for (p += 6; rings--; ) {
        const n = B[p++], from = p;
        for (let k = 0; k < n; k++, p += 3) {
          const e = from + ((k + 1) % n) * 3;
          if (!fronts(B[p], B[p + 1], B[e], B[e + 1], B[p + 2])) continue;
          const a = [ox + B[p] * Q, oz + B[p + 1] * Q], b = [ox + B[e] * Q, oz + B[e + 1] * Q], l = hypot(b[0] - a[0], b[1] - a[1]);
          mine.push({ style, busy: (B[p + 2] >> 2) & 3, a, b, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, nx: (b[1] - a[1]) / l, nz: (a[0] - b[0]) / l });
        }
      }
      const twin = mine.slice(first).map((w) => seen.get(key(w))).find((v) => v !== undefined);
      for (const w of mine.slice(first)) (w.h = twin ?? h), seen.set(key(w), w.h);
    }
    at.push([sheet, i, j, mine]), out.push(...mine);
  }
  return out;
}

/** The streets as people know them: all pieces with one name that hang together, also over the green strip of an avenue. Those without a name go as far as they go straight on.
    Returns for each piece of street which one it belongs to, and how far along that it begins and ends. */
export function streets(nav) {
  const named = new Map(), plain = [], of = new Map();
  for (const e of nav.edges) if (e && e.len > 0.1 && e.cls <= 6) e.name > 0 && nav.names[e.name]?.[0] ? (named.get(e.name) ?? named.set(e.name, []).get(e.name)).push(e) : plain.push(e);
  let count = 0;
  const lay = (list) => {
    // how far each junction is from the one at the end, along the street
    const ends = new Map(), put = (n, m, l) => (ends.get(n) ?? ends.set(n, []).get(n)).push([m, l]), left = new Set(list), hash = new Hash(BESIDE);
    for (const e of list) put(e.a, e.b, e.len), put(e.b, e.a, e.len);
    for (const n of ends.keys()) { const { x, z } = nav.nodes[n]; hash.insert(x, z, x, z, n); }
    for (const n of ends.keys()) { const { x, z } = nav.nodes[n]; for (const m of hash.query(x - BESIDE, z - BESIDE, x + BESIDE, z + BESIDE)) if (m !== n && hypot(nav.nodes[m].x - x, nav.nodes[m].z - z) < BESIDE) ends.get(n).push([m, 0.5]); }
    const from = (n0) => {
      const d = new Map([[n0, 0]]), open = [n0];
      while (open.length) {
        let k = 0;
        for (let q = 1; q < open.length; q++) if (d.get(open[q]) < d.get(open[k])) k = q;
        const n = open[k];
        (open[k] = open.at(-1)), open.pop();
        for (const [m, l] of ends.get(n)) if (!(d.get(m) <= d.get(n) + l)) d.has(m) && open.includes(m) || open.push(m), d.set(m, d.get(n) + l);
      }
      return d;
    }, last = (d) => [...d].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
    while (left.size) {
      const d = from(last(from([...left][0].a))), id = count++;
      for (const e of left) if (d.has(e.a)) of.set(e, { id, from: d.get(e.a), to: d.get(e.b) }), left.delete(e);
    }
  };
  for (const list of named.values()) lay(list);
  for (const { edges } of chains(nav, plain)) lay(edges);
  return of;
}

/** Of numbers in a row the most that never go down. */
function rising(list) {
  const best = list.map(() => 1), before = list.map(() => -1);
  let end = -1;
  list.forEach(({ no }, k) => {
    for (let q = 0; q < k; q++) if (list[q].no <= no && best[q] >= best[k]) (best[k] = best[q] + 1), (before[k] = q);
    if (end < 0 || best[k] > best[end]) end = k;
  });
  const out = [];
  for (; end >= 0; end = before[end]) out.unshift(list[end]);
  return out;
}

/** How many of the known numbers are out of order, going up the street or down it, whichever is better. */
function astray(real) {
  const wrong = (turn) => {
    let n = 0;
    for (const side of [1, -1]) {
      const low = []; // the smallest number that so many can end in
      for (const h of real) if (h.side === side) { const v = h.no * turn, k = low.findIndex((o) => o > v); n++, (low[k < 0 ? low.length : k] = v); }
      n -= low.length;
    }
    return n;
  };
  return min(wrong(1), wrong(-1));
}
/** Many a long avenue begins to count again where it comes into another municipality, or counts the other way from there. Such a street is as many streets. */
function apart(H) {
  const real = H.filter((h) => h.no);
  let least = astray(real) - 4, cut = 0;
  for (let k = 3; k < real.length - 2 && least > 0; k++) { const n = astray(real.slice(0, k)) + astray(real.slice(k)); if (n < least) (least = n), (cut = k); }
  if (!cut) return [H];
  const s = (real[cut - 1].s + real[cut].s) / 2, parts = [H.filter((h) => h.s < s), H.filter((h) => h.s >= s)];
  return parts.every((l) => l.length) ? parts.flatMap(apart) : [H]; // all at one place: nowhere to cut
}

/** Numbers one side of a street. houses: { s: how far along it, no: what is known } in order. odd: 1 or 0. guess: about what number belongs at s. */
export function fill(houses, odd, guess) {
  const known = rising(houses.filter((h) => h.no)), fits = (v) => max(2 - odd, 2 * round((v - odd) / 2) + odd), rest = (from, to) => houses.slice(from, to).filter((h) => !h.no);
  /** Between two numbers, or from one on, or up to one: never twice the same as long as there are enough. */
  const run = (list, low, high) => {
    const n = list.length, room = high === undefined ? Infinity : (high - low) / 2 - 1;
    let last = low;
    list.forEach((h, k) => {
      const most = high === undefined ? TOP - 1 + odd : high - 2 * (n - k);
      if (room < n) h.no = max(2 - odd, fits(low + ((high - low) * (k + 1)) / (n + 1)));
      else h.no = fits(min(most, max(last + 2, guess(h.s))));
      last = h.no;
    });
  };
  const at = known.map((h) => houses.indexOf(h));
  if (!known.length) return run(rest(0), odd ? -1 : 0);
  run(rest(0, at[0]), odd ? -1 : 0, fits(known[0].no));
  for (let k = 1; k < at.length; k++) run(rest(at[k - 1] + 1, at[k]), fits(known[k - 1].no), fits(known[k].no));
  run(rest(at.at(-1) + 1), fits(known.at(-1).no));
}

/** The files by name, for tools/pieces.mjs. nav: the whole map. pieces: see walls(). told: takes what it found out, for the tests and for whoever wants to know. */
export function numbers(nav, pieces, told = {}) {
  const at = [], all = walls(pieces, at), of = streets(nav), hash = new Hash(20), rows = new Map();
  // which street each of them looks at, and one house on a street has one number, however many corners its front has
  for (const w of all) {
    let best = FAR, on = null;
    for (const r of [12, FAR]) if (!on) for (const { e } of nav.hash.query(w.x - r, w.z - r, w.x + r, w.z + r)) {
      const o = of.get(e);
      if (!o) continue;
      const [d, s] = onStreet(e, w.x, w.z), least = d - e.hw + (e.cls > 5 ? 4 : 0) + (e.name > 0 ? 0 : 5);
      if (least >= best) continue;
      const [x, z, dx, dz] = nav.at(e, s), cost = least + 14 * (1 - abs(dz * w.nx - dx * w.nz)); // one that the wall stands along, before one that it only looks into
      if (cost >= best || (x - w.x) * w.nx + (z - w.z) * w.nz <= 0) continue;
      best = cost;
      on = { o, cls: e.cls, s: o.from + ((o.to - o.from) * s) / e.len, side: sign((dx * (w.z - z) - dz * (w.x - x)) * (o.to >= o.from ? 1 : -1)) || 1 };
    }
    const walk = strolled(w.x, w.z, w.nx, w.nz);
    if (walk && walk.d - 4 < best) on = { o: { id: `strolled${walk.street}` }, cls: 3, s: walk.s, side: walk.side };
    if (!on) continue;
    const k = on.o.id, key = w.h, street = rows.get(k) ?? rows.set(k, new Map()).get(k), house = street.get(key) ?? street.set(key, { sum: 0, n: 0, left: 0, no: 0, d: NEAR, x: w.x, z: w.z }).get(key);
    (house.sum += on.s), house.n++, (house.left += on.side), (w.house = house), (w.street = k), (w.cls = on.cls);
    hash.insert(min(w.a[0], w.b[0]), min(w.a[1], w.b[1]), max(w.a[0], w.b[0]), max(w.a[1], w.b[1]), w);
  }
  // the numbers that the map knows go to the house whose front is nearest
  let used = 0;
  const away = (w, x, z) => { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], t = min(1, max(0, ((x - w.a[0]) * dx + (z - w.a[1]) * dz) / (dx * dx + dz * dz))); return hypot(w.a[0] + dx * t - x, w.a[1] + dz * t - z); };
  for (const [, text, , , i, px, pz] of nav.places.addresses) {
    const no = parseInt(text), o = of.get(nav.edges[i]), x = px / 10, z = pz / 10;
    if (!(no > 0 && no <= TOP) || !o) continue;
    let near = NEAR, house = null;
    for (const w of hash.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)) if (w.street === o.id) { const d = away(w, x, z); if (d < near) (near = d), (house = w.house); }
    if (house && near < house.d) (used += !house.no), (house.no = no), (house.d = near), (house.real = true);
  }
  // street by street. What is known says which way they go, and where nothing is known, the majority
  const list = [...rows.values()].flatMap((street) => apart([...street.values()].map((h) => Object.assign(h, { s: h.sum / h.n, along: h.sum / h.n, side: h.left < 0 ? -1 : 1 })).sort((a, b) => a.s - b.s))).map((H) => {
    const real = H.filter((h) => h.no), n = real.length;
    const ms = real.reduce((t, h) => t + h.s, 0) / n, mn = real.reduce((t, h) => t + h.no, 0) / n, up = n > 1 ? real.reduce((t, h) => t + (h.s - ms) * (h.no - mn), 0) : 0;
    const vote = real.reduce((t, h) => t + (h.no % 2 ? h.side : -h.side), 0); // more than nothing: the odd ones are on the side that counts as 1
    return { H, real, up, vote };
  });
  const both = list.filter((r) => r.up && r.vote), left = both.filter((r) => r.vote * sign(r.up) > 0).length * 2 > both.length ? 1 : -1; // on which side the odd ones are for who goes up the street
  Object.assign(told, { list, used, left, share: both.filter((r) => r.vote * sign(r.up) * left > 0).length / both.length });
  for (const { H, real, up, vote } of list) {
    // with one that is known its side says enough, and with none the street begins where the middle of the city is nearer: so do three in four
    const turn = sign(up || vote * left || hypot(H.at(-1).x, H.at(-1).z) - hypot(H[0].x, H[0].z)) || 1, [from, to] = [H[0].s, H.at(-1).s];
    if (turn < 0) H.reverse();
    for (const h of H) h.s = turn < 0 ? to - h.s : h.s - from;
    for (let k = 1, was = H[0].s, now = was; k < H.length; k++) { const gap = H[k].s - was; (was = H[k].s), (H[k].s = now += min(gap, EMPTY)); } // nobody numbers a park
    const odd = vote ? sign(vote) : left * turn, sure = rising(real.sort((a, b) => a.s - b.s));
    const guess = (s) => {
      const k = sure.findIndex((h) => h.s >= s), b = sure[k], a = k < 0 ? sure.at(-1) : sure[k - 1];
      if (a && b) return a.no + ((b.no - a.no) * (s - a.s)) / (b.s - a.s || 1);
      return a ? a.no + (2 * (s - a.s)) / EACH : b ? b.no - (2 * (b.s - s)) / EACH : 1 + (2 * s) / EACH;
    };
    for (const side of [1, -1]) fill(H.filter((h) => h.side === side), side === odd ? 1 : 0, guess);
  }
  const files = new Map();
  for (const [sheet, i, j, mine] of at) if (mine.length) {
    const name = square(sheet, i, j), row = [nth(i, j), mine.length, ...mine.map((w) => min(TOP, w.house?.no || 0))];
    files.set(name, (files.get(name) || []).concat(row));
  }
  for (const [k, v] of files) files.set(k, new Uint8Array(Uint16Array.from(v).buffer));
  return Object.assign(told, { files, walls: all, at }).files;
}

/** The houses of all pieces, as a page reads them, and the shops that the map knows there: those with bridges made apart, and in the centre of Athens with the row of houses that came later (tools/rim.mjs). */
export function* pieces({ inPublic, sheets, rim, RIM = {} }) {
  for (const sheet of sheets) for (const f of fs.readdirSync(inPublic(`${sheet}/c`)).sort()) {
    const other = sheet === 'map' && inPublic(`levels/c/${f}`), buf = fs.readFileSync(other && fs.existsSync(other) ? other : inPublic(`${sheet}/c/${f}`)), n = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + n)), [, off, len] = head.s.bld || [0, 0, 0];
    const k = f.slice(0, -4), [i, j] = k.split('_').map(Number), at = buf.byteOffset + 4 + n + off, own = new Int16Array(buf.buffer.slice(at, at + len * 2)), more = sheet === 'map' && RIM[k];
    yield [sheet, i, j, more ? Int16Array.of(...own, ...new Int16Array(rim.buffer.slice(rim.byteOffset + more[0] * 2, rim.byteOffset + (more[0] + more[1]) * 2))) : own, head.shops || []];
  }
}
