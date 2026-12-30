// The petrol stations of others: signs of real ones that are on the map or on a photographed house (src/world/portrait.js). Nobody sells petrol there, only at ours (station.js), and whoever stops at one is told so (src/street/petrol.js).
export const BRANDS = /(^|[^\p{L}])(bp|shell|eko|εκο|avin|aegean|revoil|jetoil|elin|ελιν|cyclon|eteka|silk ?oil|kaoil|argo|coral)([^\p{L}]|$)/iu;
const OTHER = /(^|[^\p{L}])(argo|coral|college|bank|baltic|airlines)([^\p{L}]|$)/iu; // called the same, but nobody takes them for a petrol station

/** Whether somebody who wants petrol would stop at this sign. */
export const promises = (s = '') => BRANDS.test(s) && !OTHER.test(s);
/** Where those signs are: [x, z, which way the wall looks in x and z], one after another. shops: as `fronts` in chunk.worker.js finds them. */
export const rivals = (shops) => shops.filter((s) => promises(s.name)).map((s) => [...s.at((s.u0 + s.u1) / 2, 0), ...s.n]);
