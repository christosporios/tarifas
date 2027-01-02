// How the map is cut up, and the streets of one of those files, read again. Apart from src/game/pieces.js, so that a page which belongs to no city can draw a map as well (app/s).

/** Metres: how large the squares are, and from where on a street counts as long. A street is in the square of its middle. */
export const SIZE = { wide: 2000, side: 1000 }, LONG = 500;

/** The square of a place. Syntagma is in the middle of one, not at a corner of four. */
export const square = (kind, x, z) => [x, z].map((v) => Math.floor(Math.round(v) / SIZE[kind] + 0.5)).join('_');
/** Numbers that were written down as the steps from one to the next, and back. */
export const toSteps = (l) => l.map((v, k) => (k ? v - l[k - 1] : v));
export const sums = (l) => { let n = 0; return l.map((v) => (n += v)); };
/** The names that a file brings, each under its number. */
export const names = (nav, [numbers, el, en]) => sums(numbers).map((n, k) => ((nav.names[n] ??= [el[k], en[k]]), n));

/** The streets of a file, one at a time, as they stand in graph.json: what street() of nav.js takes, its number first. For the columns see `pack` in tools/pieces.mjs. */
export function* rows(nav, t) {
  const at = sums(t.n), X = sums(t.x), Z = sums(t.z), own = sums(t.i), called = names(nav, t.names);
  const ups = new Map(t.up.map(([k, ...cm]) => [k, cm]));
  let p = 0, q = 0;
  for (const [k, i] of own.entries()) {
    const a = t.a[k], b = a + t.b[k], flat = [X[a], Z[a]], sides = t.has[k] ? [0, 0, 0, 0, 0, 0, 0, 0] : 0;
    for (let n = t.bends[k]; n--; ) flat.push(flat.at(-2) + t.p[p++], flat.at(-1) + t.p[p++]);
    flat.push(X[b], Z[b]);
    for (const m of [0, 1]) if (t.has[k] & (1 << m)) for (let n = 0; n < 4; n++) sides[m * 4 + n] = t.sides[q++];
    yield [i, [at[a], at[b], t.cls[k], called[t.name[k]], t.one[k], t.hw[k], t.speed[k], t.main[k], t.lanes[k], flat, t.walk[k], t.park[k], sides, t.own[k], t.laid?.[k]], ups.get(k)];
  }
}
