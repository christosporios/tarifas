// The walls, guard rails and toll booths along the fast roads round Athens, and the grounds of the airport, from OpenStreetMap (ODbL): writes tools/attica-ways.json and tools/airport-ways.json.
//   node tools/fetch-ways.mjs [folder]        folder: where q1.json and q2.json are already, as Overpass gave them
import fs from 'node:fs';
import path from 'node:path';
import { toX, toZ } from './geo.mjs';
import { KINDS } from '../src/world/motorway.js';

const ASK = [
  '(node[barrier=toll_booth](37.78,23.40,38.16,24.02);way[barrier~"wall|noise|guard_rail|jersey_barrier|retaining_wall"](37.90,23.72,38.11,24.02););',
  '(nwr[aeroway](37.90,23.90,37.97,23.98);way[building](37.915,23.925,37.95,23.965);way[amenity=parking](37.915,23.92,37.95,23.965);nwr[amenity=taxi](37.90,23.90,37.97,23.98);way[highway](37.925,23.935,37.945,23.96););',
];
const from = process.argv[2], get = async (q, k) => (from ? JSON.parse(fs.readFileSync(path.join(from, `q${k + 1}.json`), 'utf8')) : (await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: `[out:json][timeout:120];${q}out geom;` }) })).json()).elements;
const r = (v) => Math.round(v * 10) / 10, P = ({ lon, lat }) => [r(toX(lon)), r(toZ(lat))], line = (e) => e.geometry.map(P), [roads, airport] = await Promise.all(ASK.map(get));
const kind = ({ barrier, wall }) => (barrier === 'guard_rail' ? KINDS.GUARD : barrier === 'jersey_barrier' ? KINDS.JERSEY : wall === 'noise_barrier' ? KINDS.NOISE : KINDS.WALL);
const put = (name, o) => fs.writeFileSync(new URL(name, import.meta.url), JSON.stringify(o) + '\n');
put('attica-ways.json', {
  walls: roads.filter((e) => e.type === 'way' && e.tags.barrier && e.tags.barrier !== 'city_wall').flatMap((e) => line(e).slice(1).map((b, k) => [line(e)[k], b, kind(e.tags)])),
  booths: roads.filter((e) => e.type === 'node').map(P),
});
const air = (k, type = 'way') => airport.filter((e) => e.type === type && e.tags?.aeroway === k);
put('airport-ways.json', {
  taxi: [...air('taxiway'), ...air('taxilane')].map(line), runways: air('runway').map(line), aprons: air('apron').map(line), bridges: air('jet_bridge').map(line), hangars: air('hangar').map(line),
  stands: [...air('parking_position', 'node').map((e) => [P(e), e.tags.ref || '']), ...air('parking_position').map((e) => [line(e), e.tags.ref || ''])], gates: air('gate', 'node').map((e) => [P(e), e.tags.ref || '']),
  cars: airport.filter((e) => e.tags?.amenity === 'parking' && e.geometry).map((e) => [line(e), e.tags.name || '', e.tags.parking || '', e.tags.access || '']), ranks: airport.filter((e) => e.tags?.amenity === 'taxi').map((e) => (e.geometry ? line(e) : [P(e)])),
  houses: airport.filter((e) => e.type === 'way' && e.tags?.building).map((e) => [e.id, e.tags.building, e.tags.name || '', line(e)]),
});
