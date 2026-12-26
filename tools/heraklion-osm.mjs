// Downloads raw OpenStreetMap data for Heraklion (the city, not the whole municipality) into data/raw/heraklion/.
// The same files and questions as tools/fetch-osm.mjs gets for Athens and tools/planet/raw.mjs gets out of the planet file,
// so that tools/build-map.mjs can make the map of Heraklion from it. Responses are cached: delete a file to fetch it again.
//   node tools/heraklion-osm.mjs
import fs from 'node:fs';
import path from 'node:path';

const RAW = path.resolve('data/raw/heraklion');
fs.mkdirSync(RAW, { recursive: true });

// Centre of the world and the sheet: src/cities/heraklion/city.js (lat 35.3390, lon 25.1330; x -6000..6000, z -1750..10250), padded by ~600 m.
const BBOX = { s: 35.2400, w: 25.0600, n: 35.3600, e: 25.2060 };
const PARTS = [['', BBOX, 4, 4]];

// Tried in order. The last endpoint that answered is reused for the following tiles.
const ENDPOINTS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
let preferred = 0;
const UA = 'map-fetch/1.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function overpass(query, label) {
  let lastErr;
  for (let attempt = 0; attempt < 12; attempt++) {
    const idx = (preferred + attempt) % ENDPOINTS.length, url = ENDPOINTS[idx];
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(200000),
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

const box = [BBOX.s, BBOX.w, BBOX.n, BBOX.e].join();

// The municipalities whose land touches the box: towns, and the boundary of the first one (Heraklion) that src/cities/reads.
await cached('boundary.json', `[out:json][timeout:120][bbox:${box}];relation["boundary"="administrative"]["admin_level"="7"];out geom;`, 'boundaries');
await cached('coast.json', `[out:json][timeout:120][bbox:${box}];(way["natural"~"^(coastline|beach|sand)$"];way["man_made"~"^(pier|breakwater|groyne|quay)$"];relation["natural"="beach"];way["leisure"="marina"];);out geom;`, 'coast');

await cached('rail.json', `[out:json][timeout:200][bbox:${box}];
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
for (const [part, b, across, down] of PARTS) for (let gy = 0; gy < down; gy++) {
  for (let gx = 0; gx < across; gx++) {
    const s = b.s + ((b.n - b.s) * gy) / down, n = b.s + ((b.n - b.s) * (gy + 1)) / down;
    const w = b.w + ((b.e - b.w) * gx) / across, e = b.w + ((b.e - b.w) * (gx + 1)) / across;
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
  node["highway"="elevator"];
  way["leisure"~"^(park|garden|pitch|playground|stadium|sports_centre)$"];
  way["landuse"~"^(grass|forest|cemetery|recreation_ground|meadow|village_green|greenfield|brownfield|construction|farmland|orchard|vineyard|allotments)$"];
  way["natural"~"^(wood|scrub|water|bare_rock|grassland|heath|wetland)$"];
  relation["leisure"~"^(park|garden)$"];
  relation["natural"~"^(wood|scrub|water|heath)$"];
  relation["landuse"~"^(forest|grass|cemetery)$"];
  way["railway"~"^(tram|rail|light_rail)$"];
  way["historic"~"^(citywalls|castle|archaeological_site|city_gate|monument|memorial|ruins)$"];
  relation["historic"~"^(citywalls|castle|archaeological_site)$"];
  way["barrier"~"^(city_wall|wall|retaining_wall)$"];
  way["man_made"~"^(tower|chimney|storage_tank|silo|crane|bridge|embankment)$"];
  way["place"="square"];
  way["natural"~"^(tree_row|cliff)$"];
  way["amenity"~"^(parking|fuel|marketplace|bus_station|school|university|hospital|fountain)$"];
  way["aeroway"];
  node["amenity"]["name"];
  node["tourism"]["name"];
  node["shop"]["name"];
  node["office"]["name"];
  node["craft"]["name"];
  node["leisure"]["name"];
  node["railway"="station"];
  node["historic"]["name"];
  node["tourism"="artwork"];
  node["amenity"~"^(fountain|taxi|bench|fuel)$"];
  node["man_made"~"^(flagpole|crane|mast|tower|chimney)$"];
  node["place"~"^(square|suburb|neighbourhood|quarter)$"];
);
out geom qt;`;
    jobs.push([`tile_${part && part + '_'}${gx}_${gy}.json`, q, `tile ${part} ${gx},${gy}`]);
  }
}
await Promise.all(
  [0, 1].map(async () => {
    for (let job; (job = jobs.shift()); ) {
      await cached(...job);
      await sleep(1000);
    }
  }),
);
await cached('stops.json', `[out:json][timeout:200][bbox:${box}];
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
// Businesses with names: every shop, and the food, drink, lodging, services, offices and crafts a street front may show.
// Ways and relations come as their centre. tools/cities/heraklion-shops.mjs turns them into the boards of the map.
await cached('shops.json', `[out:json][timeout:180][bbox:${box}];
(
  nwr["shop"]["name"];
  nwr["amenity"~"^(restaurant|cafe|bar|pub|fast_food|ice_cream|bakery|pharmacy|bank|fuel|car_rental|car_wash|driving_school|dentist|doctors|clinic|veterinary|post_office|money_transfer|bureau_de_change|nightclub|food_court|marketplace|internet_cafe|studio|photo_studio|tattoo|spa|casino|cinema|theatre|nightclub)$"]["name"];
  nwr["craft"]["name"];
  nwr["office"]["name"];
  nwr["tourism"~"^(hotel|guest_house|hostel|motel|apartment)$"]["name"];
  nwr["leisure"~"^(fitness_centre|sports_centre|bowling_alley|escape_game|amusement_arcade|dance|hackerspace|adult_gaming_centre)$"]["name"];
  nwr["healthcare"~"^(pharmacy|optician|dentist|doctor|clinic|physiotherapist|podiatrist|audiologist|alternative|laboratory|midwife|nurse)$"]["name"];
);
out center qt;`, 'shops');
console.log('done');
