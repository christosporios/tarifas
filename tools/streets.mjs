// What the map says about a street beyond its shape: its trees, its bus lanes, its trolley wires.
import { PLACE } from './cities/index.mjs';
import * as G from './geo.mjs';

/** Kinds of tree, as in src/world/props.js. */
export const ORANGE = 0, MULBERRY = 1, PINE = 2, CYPRESS = 3, PALM = 4, PLANE = 5, OLEANDER = 6;

/** One street has one kind of tree: tall ones on the avenues, bitter oranges in the small streets. */
export function treeOf(name, cls, i) {
  if (PLACE.tall.test(name)) return PLANE;
  const r = G.rnd(name ? [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 32749, 7) : i, 17);
  if (cls <= 2) return r < 0.7 ? PLANE : MULBERRY;
  if (cls === 3) return r < 0.3 ? PLANE : r < 0.65 ? MULBERRY : ORANGE;
  return r < 0.08 ? PLANE : r < 0.4 ? MULBERRY : ORANGE;
}

/** A single tree that somebody has mapped. */
export function treeKind(t, r) {
  const what = [t.genus, t.species, t.taxon, t.leaf_type].join(' ');
  if (/Arecaceae|palm|Phoenix|Washingtonia/i.test(what)) return PALM;
  if (/Cupressus/i.test(what)) return CYPRESS;
  if (/Pinus|needleleaved/i.test(what)) return PINE;
  if (/Citrus/i.test(what)) return ORANGE;
  if (/Olea/i.test(what)) return MULBERRY;
  return r < 0.4 ? PLANE : r < 0.75 ? MULBERRY : ORANGE;
}

/** Bus lanes: 1 along the right-hand kerb, 2 along the left-hand one, where the buses come the other way. */
export function busLanes(t) {
  const last = (v) => /(^|\|)designated$/.test(v || '');
  const right = /^(lane|right_lane)$/.test(t['busway:right'] || t.busway || '') || last(t['bus:lanes']) || last(t['bus:lanes:forward']) || last(t['psv:lanes']) || last(t['psv:lanes:forward']);
  const left = /^(lane|opposite_lane|opposite_way)$/.test(t['busway:left'] || '') || t.busway === 'opposite_lane' || last(t['bus:lanes:backward']) || last(t['psv:lanes:backward']) || +t['lanes:bus:backward'] > 0 || +t['lanes:psv:backward'] > 0;
  return (right ? 1 : 0) + (left ? 2 : 0);
}

// Whose buses they are, painted in the lane: strokes in a box one wide and one high.
const LETTERS = { Ο: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], Α: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]], Σ: [[1, 1, 0, 1], [0, 1, 0.55, 0.5], [0.55, 0.5, 0, 0], [0, 0, 1, 0]] };
LETTERS.Θ = [...LETTERS.Ο, [0.28, 0.5, 0.72, 0.5]];
/** Its strokes in metres, across the lane (from the middle) and along it, to be read by who drives over them. */
export const BUSES = [...PLACE.buses].flatMap((letter, k) => LETTERS[letter].map(([a, b, c, d]) => [(k - 1.5) * 0.66 + (a - 0.5) * 0.46, b * 2.4, (k - 1.5) * 0.66 + (c - 0.5) * 0.46, d * 2.4]));
