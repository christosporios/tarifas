// The raw data of a city out of what scan.cpp found in the planet file: the same files in data/raw/<city>/ that fetch-osm.mjs gets for Athens from Overpass.
//   CITY_ID=thessaloniki node tools/planet/raw.mjs /tmp/greece.jsonl
// scan.cpp has to have read a box that is at least a kilometre larger than the map, or what lies at its edge is in pieces.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { CITY } from '#here';
import * as G from '../geo.mjs';
import { metric, mirrored } from './left.mjs';

/** The town that the middle of the map is in, if it leaves what was read: the smaller way round is the wrong one there. */
const HOME = { patra: 'Δήμος Πατρέων', volos: 'Δήμος Βόλου', london: 'City of Westminster' }[CITY.id];
const OUT = path.resolve('data/raw', CITY.files), MARGIN = 400, ROOM = 9000; // metres beyond the map: what is in the files, and what is read for the sake of whatever reaches in
const { x0, z0, nx, nz } = G.WHOLE, sides = (m) => [x0 - m, z0 - m, x0 + (nx - 1) * G.CELL + m, z0 + (nz - 1) * G.CELL + m];
const degrees = ([a, b, c, d]) => ({ w: Math.min(G.toLon(a), G.toLon(c)), n: G.toLat(b), e: Math.max(G.toLon(a), G.toLon(c)), s: G.toLat(d) }), inside = (b) => (p) => p.lat >= b.s && p.lat <= b.n && p.lon >= b.w && p.lon <= b.e;
const read = inside(degrees(sides(ROOM))), here = inside(degrees(sides(MARGIN)));

const at = new Map(), nodes = new Map(), ways = new Map(), relations = new Map();
for await (const line of readline.createInterface({ input: fs.createReadStream(process.argv[2]) })) {
  const o = JSON.parse(line); // the sections of the file overlap a little, so some come twice
  if (o.n) {
    const [lat, lon] = o.at, p = { lat, lon };
    if (!read(p) || at.has(o.n)) continue;
    at.set(o.n, p);
    if (o.t) nodes.set(o.n, { type: 'node', id: o.n, lat, lon, tags: o.t });
  } else if (o.w) {
    const kept = o.r.filter((r) => at.has(r));
    if (kept.length > 1 && !ways.has(o.w)) ways.set(o.w, { type: 'way', id: o.w, nodes: kept, geometry: kept.map((r) => at.get(r)), ...(o.t && { tags: o.t }) });
  } else if (!relations.has(o.rel)) relations.set(o.rel, { type: 'relation', id: o.rel, members: o.m.map(([kind, ref, role]) => ({ type: { n: 'node', w: 'way', r: 'relation' }[kind], ref, role, ...(kind === 'w' && ways.has(ref) && { geometry: ways.get(ref).geometry }), ...(kind === 'n' && at.get(ref)) })), tags: o.t });
}
const all = [...nodes.values(), ...ways.values(), ...relations.values()].filter((e) => e.tags);
for (const e of all) if (e.tags.railway === 'narrow_gauge') e.tags.railway = 'rail'; // the metre-wide tracks of the Peloponnese
if (CITY.left) for (const e of all) e.tags = mirrored(e.tags);
if (CITY.plain) for (const e of all) if (e.tags.name) e.tags['name:en'] = e.tags.name; // a city whose names are written one way only
for (const e of all) if (e.tags.maxspeed) e.tags.maxspeed = metric(e.tags.maxspeed);
const near = (e) => (e.type === 'node' ? here(e) : e.type === 'way' ? e.geometry.some(here) : e.members.some((m) => m.geometry?.some(here) || (m.lat && here(m))));
const save = (file, elements) => {
  fs.writeFileSync(path.join(OUT, file), JSON.stringify({ generator: 'tools/planet, © OpenStreetMap contributors, ODbL', elements }));
  console.log(file, elements.length, 'elements', (fs.statSync(path.join(OUT, file)).size / 1e6).toFixed(1), 'MB');
};
fs.mkdirSync(OUT, { recursive: true });

// the same questions as in fetch-osm.mjs, one list for each kind of element: [tag, what it may be], all of them if there are several
const ask = (list) => (e) => (list[e.type] || []).some((rules) => rules.every(([k, v]) => (v ? v.test(e.tags[k] ?? '\0') : e.tags[k] !== undefined)));
save('tile_0_0.json', all.filter((e) => ask({
  way: [[['highway']], [['building']], [['building:part']], [['leisure', /^(park|garden|pitch|playground|stadium|sports_centre)$/]], [['landuse', /^(grass|forest|cemetery|recreation_ground|meadow|village_green|greenfield|brownfield|construction|farmland|orchard|vineyard|allotments)$/]],
    [['natural', /^(wood|scrub|water|bare_rock|grassland|heath|wetland)$/]], [['railway', /^(tram|rail|light_rail)$/]], [['historic', /^(citywalls|castle|archaeological_site|city_gate|monument|memorial|ruins)$/]], [['barrier', /^(city_wall|wall|retaining_wall)$/]], [['man_made', /^(tower|chimney|storage_tank|silo|crane|bridge|embankment)$/]], [['place', /^square$/]], [['natural', /^(tree_row|cliff)$/]], [['amenity', /^(parking|fuel|marketplace|bus_station|school|university|hospital|fountain)$/]], [['aeroway']]],
  relation: [[['building'], ['type', /^multipolygon$/]], [['leisure', /^(park|garden)$/]], [['natural', /^(wood|scrub|water|heath)$/]], [['landuse', /^(forest|grass|cemetery)$/]], [['historic', /^(citywalls|castle|archaeological_site)$/]]],
  node: [[['addr:housenumber']], [['natural', /^tree$/]], [['highway', /^(traffic_signals|crossing|stop|give_way|street_lamp|elevator)$/]], [['traffic_sign', /^maxspeed$/]], [['amenity'], ['name']], [['tourism'], ['name']], [['shop'], ['name']], [['office'], ['name']], [['craft'], ['name']], [['leisure'], ['name']], [['railway', /^station$/]], [['historic'], ['name']], [['tourism', /^artwork$/]], [['amenity', /^(fountain|taxi|bench|fuel)$/]], [['man_made', /^(flagpole|crane|mast|tower|chimney)$/]], [['place', /^(square|suburb|neighbourhood|quarter)$/]]],
})(e) && near(e)));
const RAIL = /^(subway_entrance|train_station_entrance|tram_stop|station|halt|stop|platform|platform_edge|buffer_stop|switch|railway_crossing|level_crossing|crossing|tram_crossing|tram_level_crossing)$/, HALT = /^(station|platform|stop_position)$/, route = (what) => (e) => e.type === 'relation' && e.tags.type === 'route' && what.test(e.tags.route || '');
const bus = (e) => e.tags.bus === 'yes' || e.tags.trolleybus === 'yes';
const bare = (e) => ({ ...e, members: e.members.map(({ type, ref, role }) => ({ type, ref, role })) });
save('rail.json', all.filter((e) => near(e) && (RAIL.test(e.tags.railway || '') || (e.type === 'way' && (/^(subway|tram|rail|light_rail)$/.test(e.tags.railway || '') || e.tags.building === 'train_station')) || (HALT.test(e.tags.public_transport || '') && !e.tags.railway && e.tags.highway !== 'bus_stop' && !bus(e)) || (e.type === 'node' && e.tags.highway === 'elevator')) && !route(/./)(e)).concat(all.filter((e) => route(/^(tram|subway|train|light_rail)$/)(e) && near(e)).map(bare)));
save('stops.json', all.filter((e) => near(e) && (e.tags.highway === 'bus_stop' || (e.tags.public_transport === 'platform' && bus(e)) || (e.type === 'node' && e.tags.public_transport === 'stop_position' && bus(e)))).concat(all.filter((e) => route(/^(bus|trolleybus)$/)(e) && near(e)).map(bare)));
save('coast.json', all.filter((e) => (e.type === 'way' && (e.tags.natural === 'coastline' || (near(e) && (/^(beach|sand)$/.test(e.tags.natural || '') || /^(pier|breakwater|groyne|quay)$/.test(e.tags.man_made || '') || e.tags.leisure === 'marina')))) || (e.type === 'relation' && e.tags.natural === 'beach' && near(e))));

/** The outline of a municipality that goes on beyond what was read: closed along the edge of that, the way round that has `spot` in it. */
const box = degrees(sides(ROOM)), corners = [[box.w, box.n], [box.e, box.n], [box.e, box.s], [box.w, box.s]].map(([lon, lat]) => ({ lon, lat }));
const towns = (level) => all.filter((e) => e.type === 'relation' && e.tags.boundary === 'administrative' && e.tags.admin_level === level && e.members.some((m) => m.geometry?.some(here)));
const WHOLE = [{ type: 'relation', id: 0, tags: { name: HOME }, members: [{ type: 'way', role: 'outer', geometry: corners }, { type: 'way', role: 'outer', geometry: [corners[3], corners[0]] }] }]; // no line of it comes near the map (Volos): all of that lies in it
save('boundary.json', ([towns('7'), towns('8')].find((l) => l.length) ?? WHOLE).map((e) => { // a map that lies in one municipality from end to end (Larissa) goes by the towns that this was put together from
  const lines = e.members.filter((m) => m.role === 'outer' && m.geometry).map((m) => m.geometry.slice()), key = (p) => p.lat + ',' + p.lon, chains = [];
  while (lines.length) {
    let c = lines.shift();
    for (let k = 0; k < lines.length; k++) {
      const l = lines[k], [a, b, p, q] = [c[0], c.at(-1), l[0], l.at(-1)].map(key), joined = b === p ? [...c, ...l.slice(1)] : b === q ? [...c, ...l.slice(0, -1).reverse()] : a === q ? [...l, ...c.slice(1)] : a === p ? [...l.slice(1).reverse(), ...c] : null;
      if (joined) (c = joined), lines.splice(k, 1), (k = -1);
    }
    chains.push(c);
  }
  const open = chains.filter((c) => key(c[0]) !== key(c.at(-1)));
  if (open.length) console.log('  leaves the box:', e.tags.name, open.length, 'lines, closed along its edge');
  const done = open.length ? [closed(open, e.tags.name)] : [];
  return { ...e, members: [...chains.filter((c) => !open.includes(c)), ...done].map((geometry, k) => ({ type: 'way', ref: -k - 1, role: 'outer', geometry })) };
}));
function closed(open, name) {
  // one long line through all the pieces, each end to the nearest next beginning, by way of the corners between them
  const angle = (p) => Math.atan2(p.lat - (box.n + box.s) / 2, p.lon - (box.w + box.e) / 2), round = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), rings = [1, -1].map((way) => {
    const left = open.slice(1), out = open[0].slice();
    for (;;) {
      const from = angle(out.at(-1)), far = (p) => round(way * (angle(p) - from)), next = left.flatMap((c) => [[c, c[0]], [c, c.at(-1)]]).sort((a, b) => far(a[1]) - far(b[1]))[0], home = far(out[0]), to = next && far(next[1]) < home ? next : null;
      out.push(...corners.map((p) => [far(p), p]).filter(([a]) => a < (to ? far(to[1]) : home)).sort((a, b) => a[0] - b[0]).map(([, p]) => p));
      if (!to) return [...out, out[0]];
      left.splice(left.indexOf(to[0]), 1), out.push(...(to[1] === to[0][0] ? to[0] : to[0].slice().reverse()));
    }
  });
  const size = (r) => Math.abs(r.reduce((s, p, i) => s + (i ? r[i - 1].lon * p.lat - p.lon * r[i - 1].lat : 0), 0));
  return rings.sort((a, b) => size(a) - size(b)).find((r) => name !== HOME || G.pointInRing(0, 0, r.map((p) => [G.toX(p.lon), G.toZ(p.lat)])));
}
