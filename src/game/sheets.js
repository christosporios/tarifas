// The map of Athens is in two sheets: public/map is the centre, public/south everything from Piraeus to Glyfada. This makes one map of them, for the city server and for tools/pieces.mjs,
// which cuts out of it what a page needs. The streets of the centre keep their numbers and those of the south come after them, so nothing changes for whoever only has the centre.
// Other cities have one sheet.
import { CITY, ROADS } from '#here';
import { calls } from './lines.js';

/** Their folders, in that of the city (src/files.js). */
export const SHEETS = CITY.south ? ['map', 'south'] : ['map'];
/** Each sheet: { graph, places, stops }, its files as they are. */
export function both(centre, south) {
  if (!south) return { ...centre, graph: { ...centre.graph, lifts: centre.graph.lifts || ROADS.lifts, ...(ROADS.lines.length && { lines: calls(centre.stops) }) } };
  const { graph: C, places: P } = centre, { graph: S, places: Q } = south, sizes = [C.names, C.nodes, C.edges].map((l) => l.length);
  if (S.after.some((n, k) => n !== sizes[k])) throw new Error('public/south was made for another centre');
  const nodes = [...C.nodes, ...S.nodes], edges = [...C.edges, ...S.edges], changed = new Set(S.now.edges.map(([i]) => i));
  for (const [i, t] of S.now.nodes) nodes[i] = t; // at the border some streets go on now that ended before, and some have a new junction
  for (const [i, t] of S.now.edges) edges[i] = t;
  const more = (k) => [...P[k], ...Q[k]], named = Q.addresses.map(([name, no, x, z, e, px, pz, town]) => [name, no, x, z, e, px, pz, 0, town]); // 0: see `doors` in pieces.js
  return {
    graph: { ...C, names: [...C.names, ...S.names], nodes, edges, tram: { ...C.tram, south: S.tram }, lifts: [...(C.lifts || ROADS.lifts), ...S.lifts], lines: calls(south.stops) },
    places: { ...P, addresses: [...P.addresses, ...named], landmarks: more('landmarks'), churches: more('churches'), towns: Q.towns.map(([name]) => name) },
    stops: [...centre.stops.filter(([i]) => !changed.has(i)), ...south.stops], // those of the changed streets are among the new ones
  };
}
