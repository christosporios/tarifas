// Where cars are left in London: only in bays painted on the street, with yellow lines between them. On which side of a street there are any is what OpenStreetMap says (parking:left, :right, :both); for the sides it says
// nothing about, dice fall as often as for those of the same kind that it does know. For tools/build-map.mjs (`park`), tools/chunk-worker.mjs (`bays`) and london-marks.mjs, which paints them.
// Everything is laid as if one drove on the right (src/side.js): the left of a street in the map is at the right here.
import * as G from '../geo.mjs';

/** Kinds of bays: for residents and those who pay, for a disabled driver, for loading, and for motorcycles. */
export const PAY = 0, DISABLED = 1, LOADING = 2, CYCLES = 3;
export const SLOT = 5.5, DEEP = 2.05; // metres of kerb for one car, and how far a bay reaches into the street
const TAKEN = 2, LEFT = 200, BARE = 4000; // as `park` of a street has them, in metres: see nav.js, which reads them in tenths
/** How many of a hundred sides have bays, where the map says: October 2026, between Notting Hill and Covent Garden. */
const SHARE = { residential: 78, living_street: 50, unclassified: 40, tertiary: 76, secondary: 30 };

const tagged = (t, side) => t[`parking:${side}`] || t['parking:both'] || t[`parking:lane:${side}`] || t['parking:lane:both'] || (t[`parking:${side}:restriction`] || t['parking:both:restriction'] ? 'no' : '');
/** On which sides of a street cars stand: its `park`. The cars that come and go need their room first, and then there is one side left, or none. */
export function park(e, name) {
  const t = e.tags || {}, none = BARE;
  if (e.priv || e.cls < 3 || e.cls > 4 || e.lanes > 2 || e.bus || e.len < 26 || /\bMews\b|\bYard\b|\bPassage\b/.test(name)) return none;
  if (e.cls === 3 && /^(Regent Street|Oxford Street|New Bond Street|Haymarket|Whitehall|Strand|Shaftesbury Avenue|Charing Cross Road)$/.test(name)) return none;
  const wants = ['left', 'right'].map((side, k) => { const v = tagged(t, side); return v ? !/^(no|separate|no_parking|no_stopping|fire_lane)$/.test(v) : G.rnd(e.name || e.i, 431, k) * 100 < (SHARE[t.highway] ?? 0); });
  if (t.oneway === '-1') wants.reverse();
  const wide = e.hw * 2, room = e.one ? 3 : 4.2, n = Math.min(2, Math.floor((wide - room) / 2 + 1e-6));
  if (n < 1) return none;
  if (n < 2 && wants[0] && wants[1]) wants[G.rnd(e.name || e.i, 432) < 0.5 ? 0 : 1] = false;
  return none + (wants[0] ? TAKEN : 0) + (wants[1] ? LEFT : 0);
}
export const sides = (v) => [[v % 100 > 0, 1], [Math.floor(v / 100) % 10 > 0, -1]].filter(([on]) => on).map(([, s]) => s);

/** The bays of a street: [{ s: 1 right or -1 left, a, b: metres from its start, kind, cars: [metres] }]. free(d, s): may a car stand there? Nobody parks within ten metres of a corner (Highway Code, 243). */
export function bays(e, free) {
  const out = [];
  for (const s of sides(e.park || 0)) {
    const full = 0.42 + 0.34 * G.rnd(e.name || e.i, 433), from = Math.max(e.ta, 0) + 7, to = e.len - Math.max(e.tb, 0) - 7; // ta: where the junction ends, which is some way past the kerb of the other street
    for (let d = from + G.rnd(e.i, 434, s) * 5, k = 0; d < to - SLOT; k++) {
      const r = G.rnd(e.i, k, 435 + s), q = G.rnd(e.i, k, 438 + s), kind = r < 0.045 ? DISABLED : r < 0.085 ? CYCLES : r < (e.cls === 3 ? 0.2 : 0.12) ? LOADING : PAY;
      const n = Math.min(kind === PAY ? 2 + Math.floor(q * 5) : kind === LOADING ? 2 : 1, Math.floor((to - d) / SLOT)), long = kind === DISABLED ? 6.6 : n * SLOT;
      let a = -1;
      const close = (b) => { if (a >= 0 && b - a > SLOT - 0.5) out.push({ s, a, b, kind, cars: [] }); a = -1; };
      // what stands in its way cuts it short, or in two
      for (let m = 0; m < n; m++) { const at = d + (m + 0.5) * (long / n); if (free(at, s)) a = a < 0 ? at - long / n / 2 : a; else close(at - long / n / 2); }
      close(d + long);
      d += long + (G.rnd(e.i, k, 441 + s) < 0.35 ? 1.2 : 4 + G.rnd(e.i, k, 444 + s) * 11);
    }
    for (const b of out) if (b.s === s && b.kind !== CYCLES) {
      const n = Math.max(1, Math.round((b.b - b.a) / SLOT)), share = b.kind === LOADING ? 0.3 : b.kind === DISABLED ? 0.5 : full;
      for (let m = 0; m < n; m++) if (G.rnd(e.i, Math.round(b.a * 2), 447 + m) < share) b.cars.push(b.a + ((m + 0.5) * (b.b - b.a)) / n + (G.rnd(e.i, m, Math.round(b.a)) - 0.5) * 0.5);
    }
  }
  return out;
}
