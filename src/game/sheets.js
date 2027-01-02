// The map of Athens is in three sheets: public/map is the centre, public/south everything from Piraeus to Glyfada, public/dytika the western suburbs, public/attica what lies round all of them, out to the airport. This makes one map of them, for the city server and for tools/pieces.mjs,
// which cuts out of it what a page needs. The streets of the centre keep their numbers and those of the south come after them, so nothing changes for whoever only has the centre.
// Other cities have one sheet.
import { CITY, ROADS } from '#here';
import { calls } from './lines.js';

/** Their folders, in that of the city (src/files.js). */
export const SHEETS = ['map', ...(CITY.south ? ['south'] : []), ...(CITY.dytika ? ['dytika'] : []), ...(CITY.attica ? ['attica'] : [])];
/** Each sheet: { graph, places, stops }, its files as they are. */
export const both = (centre, south, ...more) => more.filter(Boolean).reduce(further, two(centre, south));
/** One more on top of a map that is whole by itself. The towns of its addresses are counted by themselves. */
function further(all, { graph: S, places: Q, stops }) {
  const { graph: C, places: P } = all, sizes = [C.names, C.nodes, C.edges].map((l) => l.length);
  if (S.after.some((n, k) => n !== sizes[k])) throw new Error('a sheet was made for another map');
  const nodes = [...C.nodes, ...S.nodes], edges = [...C.edges, ...S.edges], changed = new Set(S.now.edges.map(([i]) => i)), towns = [...P.towns];
  for (const [i, t] of S.now.nodes) nodes[i] = t;
  for (const [i, t] of S.now.edges) edges[i] = t;
  const town = Q.towns.map(([name]) => { if (!towns.includes(name)) towns.push(name); return towns.indexOf(name); }), had = new Set(P.addresses.map(([name, no, , , , , , , t]) => [name, no, t ?? ''].join('|')));
  const more = Q.addresses.map(([name, no, x, z, e, px, pz, t]) => [name, no, x, z, e, px, pz, ...(town[t] === undefined ? [] : [0, town[t]])]).filter(([name, no, , , , , , , t]) => !had.has([name, no, t ?? ''].join('|')));
  const fresh = Q.landmarks.filter((l) => !P.landmarks.some((o) => o[0] === l[0])).map((l) => [...l.slice(0, 7), ...(town[l[7]] === undefined ? [] : [town[l[7]]])]);
  return {
    graph: { ...C, names: [...C.names, ...S.names], nodes, edges, lifts: [...C.lifts, ...S.lifts], lines: [...(C.lines || []), ...calls(stops)] },
    places: { ...P, addresses: [...P.addresses, ...more], landmarks: [...P.landmarks, ...fresh], churches: [...P.churches, ...Q.churches], towns },
    stops: [...all.stops.filter(([i]) => !changed.has(i)), ...stops],
  };
}
function two(centre, south) {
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
