// An emergency lane: 2.4 m on the right of a motorway, beyond the line, where nobody drives. OpenStreetMap notes it (shoulder=right), but the map only counts lanes. PLACE.shoulder names the roads, and PLACE.newer widens
// each way of them that has one (`room`) and moves it over by half of that (`aside`), so that its left edge stays where it was. Its lanes keep to the left of the line by the same column of graph.json that tools/straight.mjs writes.
import { PLACE } from './cities/index.mjs';

export const ROOM = 2.4; // metres
/** Metres of it beside a street: a road by that name that is so much wider than its lanes need. */
export const room = (e, name) => (e.cls === 0 && e.one && e.lanes && PLACE.shoulder?.test(name) && 2 * e.hw - e.lanes * 3.15 - 0.8 > ROOM - 0.3 ? ROOM : 0);
/** Where its lanes are then, as `laid` in src/game/nav.js: [metres to the right of the middle, width of a lane]. */
export const lanes = (e, wide) => [-wide / 2, Math.round(Math.min((2 * e.hw - wide) / e.lanes, 3.6) * 100) / 100];
/** The same as graph.json has it. */
export const packed = ([mid, lane]) => Math.round((mid + 10) * 100) * 1000 + Math.round(lane * 100);
