// Downloads raw OpenStreetMap data for the Municipality of Athens (relation 1370736)
// into data/raw/. Responses are cached on disk: delete a file to refetch it.
// With `south`: the southern suburbs, Piraeus to Glyfada, into data/raw/south/. The two overlap a little, so that the pieces along the seam are whole.
// With `west`: the stretch of the Kifisos between those two, with what lies beside it, into data/raw/west/ (tools/west.mjs).
import fs from 'node:fs';
import path from 'node:path';

const SOUTH = process.argv[2] === 'south', WEST = process.argv[2] === 'west';
const RAW = path.resolve(SOUTH ? 'data/raw/south' : WEST ? 'data/raw/west' : 'data/raw');
fs.mkdirSync(RAW, { recursive: true });

// Tried in order. The last endpoint that answered is reused for the following tiles.
const ENDPOINTS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
let preferred = 0;
const UA = 'map-fetch/1.0';
const RELATION = 1370736;
// Bounding box of the municipality, padded by ~150 m.
const BBOX = WEST ? { s: 37.9610, w: 23.6610, n: 37.9955, e: 23.6945 } : SOUTH ? { s: 37.8450, w: 23.6010, n: 37.9700, e: 23.7920 } : { s: 37.9475, w: 23.6855, n: 38.0342, e: 23.7920 };
// [box, tiles across, tiles down]. In the south two of them: today's map fills the corner between.
const PARTS = SOUTH
  ? [['w', { s: 37.9180, w: 23.6010, n: 37.9700, e: 23.6880 }, 3, 2], ['s', { s: 37.8450, w: 23.6880, n: 37.9500, e: 23.7920 }, 4, 5]]
  : [['', BBOX, ...(WEST ? [2, 2] : [4, 4])]];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function overpass(query, label) {
  let lastErr;
  for (let attempt = 0; attempt < 12; attempt++) {
    const idx = (preferred + attempt) % ENDPOINTS.length;
    const url = ENDPOINTS[idx];
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(150000),
      });
      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status} ${text.slice(0, 80).replace(/\s+/g, ' ')}`);
      const json = JSON.parse(text);
      if (json.remark && /error|timed out/i.test(json.remark)) throw new Error(json.remark);
      preferred = idx;
      return json;
    } catch (e) {
      lastErr = e;
      console.log(`  ${label}: ${new URL(url).host} failed (${e.message}); retrying`);
      await sleep(3000 + attempt * 2000);
    }
  }
  throw lastErr;
}

async function cached(file, query, label) {
  const p = path.join(RAW, file);
  if (fs.existsSync(p)) {
    console.log(`${label}: cached`);
    return;
  }
  const json = await overpass(query, label);
  fs.writeFileSync(p + '.part', JSON.stringify(json));
  fs.renameSync(p + '.part', p);
  console.log(`${label}: ${json.elements.length} elements, ${(fs.statSync(p).size / 1e6).toFixed(1)} MB`);
}

if (SOUTH || WEST) {
  const box = [BBOX.s, BBOX.w, BBOX.n, BBOX.e].join();
  // the municipalities, and the line between land and sea with what reaches out into it
  await cached('boundary.json', `[out:json][timeout:120][bbox:${box}];relation["boundary"="administrative"]["admin_level"="7"];out geom;`, 'boundaries');
  await cached('coast.json', `[out:json][timeout:120][bbox:${box}];(way["natural"~"^(coastline|beach|sand)$"];way["man_made"~"^(pier|breakwater|groyne|quay)$"];relation["natural"="beach"];way["leisure"="marina"];);out geom;`, 'coast');
} else await cached('boundary.json', `[out:json][timeout:120];relation(${RELATION});out geom;`, 'boundary');

// Everything about rails, for the whole box at once: the ways down to the metro, stops, platforms, and the tracks of all three.
await cached('rail.json', `[out:json][timeout:200][bbox:${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e}];
(
  nwr["railway"~"^(subway_entrance|train_station_entrance|tram_stop|station|halt|stop|platform|platform_edge|buffer_stop|switch|railway_crossing|level_crossing|crossing|tram_crossing|tram_level_crossing)$"];
  way["railway"~"^(subway|tram|rail|light_rail)$"];
  nwr["public_transport"~"^(station|platform|stop_position)$"]["railway"!~"."]["highway"!="bus_stop"]["bus"!="yes"]["trolleybus"!="yes"];
  node["highway"="elevator"];
  way["building"="train_station"];
);
out geom qt;
relation["type"="route"]["route"~"^(tram|subway|train|light_rail)$"];
out body;`, 'rails');

const jobs = [];
for (const [part, box, across, down] of PARTS) for (let gy = 0; gy < down; gy++) {
  for (let gx = 0; gx < across; gx++) {
    const s = box.s + ((box.n - box.s) * gy) / down;
    const n = box.s + ((box.n - box.s) * (gy + 1)) / down;
    const w = box.w + ((box.e - box.w) * gx) / across;
    const e = box.w + ((box.e - box.w) * (gx + 1)) / across;
    const q = `[out:json][timeout:200][bbox:${s},${w},${n},${e}];
(
  way["highway"];
  way["building"];
  way["building:part"];
  relation["building"]["type"="multipolygon"];
  node["addr:housenumber"];
  node["natural"="tree"];
  node["highway"="traffic_signals"];
  node["highway"="crossing"]["crossing"="traffic_signals"];
  node["highway"="crossing"]["crossing:signals"="yes"];
  node["highway"="crossing"]["crossing"~"^(marked|uncontrolled)$"];
  node["highway"~"^(stop|give_way)$"];
  node["traffic_sign"="maxspeed"];
  way["leisure"~"^(park|garden|pitch|playground|stadium|sports_centre)$"];
  way["landuse"~"^(grass|forest|cemetery|recreation_ground|meadow|village_green)$"];
  way["natural"~"^(wood|scrub|water|bare_rock|grassland)$"];
  relation["leisure"~"^(park|garden)$"];
  relation["natural"~"^(wood|scrub)$"];
  relation["landuse"~"^(forest|grass|cemetery)$"];
  way["railway"~"^(tram|rail|light_rail)$"];
  node["amenity"]["name"];
  node["tourism"]["name"];
  node["shop"]["name"];
  node["railway"="station"];
  node["historic"]["name"];
);
out geom qt;`;
    jobs.push([`tile_${part && part + '_'}${gx}_${gy}.json`, q, `tile ${part} ${gx},${gy}`]);
  }
}
// Two at a time: quick enough, and polite to a free public server.
await Promise.all(
  [0, 1].map(async () => {
    for (let job; (job = jobs.shift()); ) {
      await cached(...job);
      await sleep(1000);
    }
  }),
);
// The stops of buses and trolleybuses in one go, with the lines that call there. See stops.mjs.
await cached('stops.json', `[out:json][timeout:200][bbox:${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e}];
(
  nwr["highway"="bus_stop"];
  nwr["public_transport"="platform"]["bus"="yes"];
  nwr["public_transport"="platform"]["trolleybus"="yes"];
  node["public_transport"="stop_position"]["bus"="yes"];
  node["public_transport"="stop_position"]["trolleybus"="yes"];
);
out geom qt;
relation["type"="route"]["route"~"^(bus|trolleybus)$"];
out body;`, 'stops');
console.log('done');
