// Where the refuse lorry stops: by the sets of big bins at the kerb. Which bins there are follows from the pieces of the map (world/kerbs.js), so tools/atlas.mjs asks for them once, when the site is built, and
// writes pieces/rounds.bin for the city server: no page needs to know them all.
const BESIDE = 2.6, SET = 5; // metres from the edge of a street within which a bin belongs to it, and from one bin of a set to the next
const ROW = 6;

/** From all bins, as [x, z]: for each set the street, 1 or -1 for the way in which the lorry comes past, how far along that is its last bin, where that stands (all in tenths of a metre), and how many there are. */
export function rounds(nav, bins) {
  const sets = new Map();
  for (const [x, z] of bins) {
    const hit = nav.nearest(x, z, 25, (e) => e.main && e.cls <= 4 && !e.up);
    if (!hit) continue;
    const { e } = hit, [px, pz, dx, dz] = nav.at(e, hit.s, 1), side = (z - pz) * dx - (x - px) * dz;
    if (Math.abs(side) > e.hw + BESIDE || Math.hypot(x - px, z - pz) > e.hw + BESIDE + 0.5) continue;
    if (e.one && side < 0 && e.fwd.length > 1) continue; // it keeps to the right, and nobody pushes a bin across the lanes of the others
    const dir = e.one || side > 0 ? 1 : -1, key = `${e.i}:${dir}:${side > 0}`;
    (sets.get(key) ?? sets.set(key, []).get(key)).push({ e, dir, x, z, s: dir > 0 ? hit.s : e.len - hit.s });
  }
  const out = [];
  for (const all of [...sets.values()].sort(([a], [b]) => a.e.i - b.e.i || a.dir - b.dir)) {
    all.sort((a, b) => a.s - b.s);
    for (let k = 0, n = 1; k < all.length; k++, n++) {
      const b = all[k];
      if (all[k + 1]?.s - b.s < SET) continue;
      out.push(b.e.i, b.dir, Math.round(b.s * 10), Math.round(b.x * 10), Math.round(b.z * 10), n);
      n = 0;
    }
  }
  return Int32Array.from(out);
}

/** The same by street, as flow.js asks for it: the number of a street that is driven backwards is -1 less itself. Athens has 50,000 of them, and hardly any is ever asked for: they stay numbers until then. */
export class Sets {
  constructor(rows) {
    (this.rows = rows), (this.from = new Map());
    for (let k = 0; k < rows.length; k += ROW) { const key = rows[k + 1] > 0 ? rows[k] : -1 - rows[k]; this.from.has(key) || this.from.set(key, k); }
  }
  get(key) {
    const { rows } = this, out = [];
    for (let k = this.from.get(key) ?? rows.length, [i, dir] = rows.subarray(k, k + 2); k < rows.length && rows[k] === i && rows[k + 1] === dir; k += ROW) out.push({ s: rows[k + 2] / 10, x: rows[k + 3] / 10, z: rows[k + 4] / 10, n: rows[k + 5] });
    return out;
  }
}

// How the crew spends its time at a stop, in seconds: the city keeps the lorry there for as long as the pages show it.
export const MOST = 2, EACH = 9.5, ABOARD = 1.8; // bins that they empty at one stop, for each of them, and to get back on the step
export const stays = (n) => Math.min(n, MOST) * EACH + ABOARD;
export const BEHIND = 1.3; // metres from the last bin to the tail of the lorry
