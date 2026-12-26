// Heraklion's real shops: the curated list is real, sourced, dated and spread over the city's streets, and the map carries its boards.
// The list is built in two provenance tiers: OpenStreetMap businesses first, then web-verified local ones.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

process.env.CITY_ID = 'heraklion'; // every test file is a process of its own
const G = await import('../../../tools/geo.mjs');
const { SHOPS, ACCESSED, isGenericName, isClosed, cleanName, kindOf, businessOf, normName } = await import('../../../tools/cities/heraklion-shops.mjs');
const { known, ROOM } = await import('../../world/rooms.js');

const SHEET = [G.X0, G.Z0, G.X0 + G.NCX * G.CHUNK, G.Z0 + G.NCZ * G.CHUNK];
const xy = (s) => [G.toX(s.lon), G.toZ(s.lat)];
const streetHas = (s, re) => re.test(normName(s.street || ''));
const DAY = '2026-12-26';
// streets the brief names, and the fewest curated shops each must have (the 1866 market, Dedalou, Chandakos, Kalokairinou, Evans, Korai, central shopping streets)
const KEY_STREETS = { Δαιδάλου: 25, '1866': 15, Χάνδακος: 10, Καλοκαιρινού: 12, Έβανς: 12, Κοραή: 12, Κνωσσού: 25, Ικάρου: 25, Δημοκρατίας: 12, Παπαναστασίου: 10, '25ης Αυγούστου': 30 };
const STREETS = [
  [/δαιδαλου/, 'Δαιδάλου'], [/1866/, '1866'], [/χανδακοσ/, 'Χάνδακος'], [/καλοκαιρινου/, 'Καλοκαιρινού'], [/εβανσ/, 'Έβανς'], [/κοραη/, 'Κοραή'],
  [/κνωσσου|κνωσου/, 'Κνωσσού'], [/ικαρου/, 'Ικάρου'], [/δημοκρατιασ/, 'Δημοκρατίας'], [/παπαναστασιου/, 'Παπαναστασίου'], [/25ησ αυγουστου/, '25ης Αυγούστου'],
];
// boards that must be in the built map (a local bakery chain, the bookshop on Korai, the music shop on Averof, shops on Dedalou, 1866 and Chandakos, the kafeneio of Pateles)
const MUST = ['Σαβοϊδάκης', 'Το Φωτόδεντρο', 'Φίλιππος Νάκας', 'Calzedonia', 'I Agora 1866', 'Επί Χάνδακος', 'Route 66', 'Καφενείο του Αλευρά', 'Costis Patisserie Boulangerie', 'Περβολαράκης', 'Πετούσης', 'Φαρμακείο Πολιτάκη Εμμανουήλ'];

test('the curated list of Heraklion shops is real, sourced today, dated and spread across the city', () => {
  assert.ok(SHOPS.length >= 1100, `${SHOPS.length} curated entries`);
  assert.equal(ACCESSED, DAY);
  const kinds = {}, streets = {}, areas = {}, hosts = {}, osmIds = new Set();
  let fromMap = 0, fromWeb = 0, far = 0;
  for (const s of SHOPS) {
    assert.ok(typeof s.name === 'string' && s.name.trim() === s.name && s.name.length > 1, `name: ${s.name}`);
    assert.ok(!isGenericName(s.name), `${s.name}: only a trade, not a shop's name`);
    assert.ok(typeof s.cat === 'string' && s.cat.length > 0, `${s.name}: no category`);
    assert.ok(Number.isInteger(s.kind) && s.kind >= 0 && s.kind <= 15, `${s.name}: kind ${s.kind}`);
    assert.ok(Number.isFinite(s.lat) && Number.isFinite(s.lon), `${s.name}: no coordinates`);
    const [x, z] = xy(s);
    assert.ok(x >= SHEET[0] && x <= SHEET[2] && z >= SHEET[1] && z <= SHEET[3], `${s.name} lies outside the map sheet at ${Math.round(x)}, ${Math.round(z)}`);
    assert.ok(Math.abs(s.lat - G.LAT0) < 0.12 && Math.abs(s.lon - G.LON0) < 0.15, `${s.name} is not in Heraklion`);
    assert.match(s.source, /^https:\/\//, `${s.name}: source ${s.source}`);
    assert.equal(s.accessed, DAY, `${s.name}: accessed date`);
    assert.equal(s.status, 'open', `${s.name}: status`);
    kinds[s.kind] = (kinds[s.kind] || 0) + 1;
    if (s.area) areas[s.area] = (areas[s.area] || 0) + 1;
    hosts[new URL(s.source).hostname] = (hosts[new URL(s.source).hostname] || 0) + 1;
    if (s.source.startsWith('https://www.openstreetmap.org/')) {
      fromMap++;
      assert.match(s.osm, /^(node|way|relation)\/\d+$/, `${s.name}: osm id ${s.osm}`);
      assert.equal(s.source, `https://www.openstreetmap.org/${s.osm}`);
      assert.ok(!osmIds.has(s.osm), `osm element ${s.osm} is listed twice`);
      osmIds.add(s.osm);
    } else fromWeb++;
    if (Math.hypot(x, z) > 1500) far++;
    for (const [re, key] of STREETS) if (streetHas(s, re)) streets[key] = (streets[key] || 0) + 1;
  }
  assert.ok(fromMap >= 900, `${fromMap} OpenStreetMap businesses`);
  assert.ok(fromWeb >= 170, `${fromWeb} web-verified local businesses`);
  assert.ok(Object.keys(hosts).length >= 25, `${Object.keys(hosts).length} different sources`);
  assert.ok(new Set(SHOPS.map((s) => normName(s.name))).size >= 900, 'most shops are distinct names');
  assert.ok(far >= 300, `${far} entries beyond 1.5 km of the centre`);
  assert.ok(Object.keys(areas).length >= 15, `${Object.keys(areas).length} areas named`);
  // trades that have a window of their own: every room kind has real stock behind it
  for (const k of [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) assert.ok(kinds[k] > 0, `no shop of kind ${k}`);
  for (const k of [1, 5, 6, 7, 12, 14, 15]) assert.ok(kinds[k] >= 10, `only ${kinds[k]} shops of kind ${k}`);
  for (const [key, least] of Object.entries(KEY_STREETS)) assert.ok((streets[key] || 0) >= least, `${key}: ${streets[key] || 0} shops, expected ${least}`);
});

test('the map carries hundreds of real boards on the streets, also on the pedestrian shopping streets of the old town', () => {
  const dir = new URL(`../../../public/heraklion/map/c/`, import.meta.url);
  const names = new Map(), kinds = {};
  let total = 0, most = 0, chunks = 0, core = 0, west = 0, east = 0, south = 0;
  const files = readdirSync(dir).filter((f) => f.endsWith('.bin'));
  for (const f of files) {
    const b = readFileSync(new URL(f, dir)), head = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString('utf8'));
    const [i, j] = f.replace('.bin', '').split('_').map(Number), ox = G.X0 + i * G.CHUNK, oz = G.Z0 + j * G.CHUNK, shops = head.shops || [];
    assert.ok(shops.length <= 150, `${f}: ${shops.length} boards, more than the chunk texture holds`);
    if (!shops.length) continue;
    chunks++;
    most = Math.max(most, shops.length);
    for (const [sx, sz, , , name, kind] of shops) {
      assert.ok(typeof name === 'string' && name.length > 1, `${f}: a board without a name`);
      const x = ox + sx / 50, z = oz + sz / 50;
      assert.ok(x >= SHEET[0] && x <= SHEET[2] && z >= SHEET[1] && z <= SHEET[3], `${name} hangs outside the map at ${Math.round(x)}, ${Math.round(z)}`);
      assert.ok(Number.isInteger(kind) && kind >= 0 && kind <= 15, `${name}: kind ${kind}`);
      total++;
      names.set(name, (names.get(name) || 0) + 1);
      kinds[kind] = (kinds[kind] || 0) + 1;
      if (x > -350 && x < 400 && z > -250 && z < 450) core++;
      if (x < -1500) west++;
      else if (x > 1500) east++;
      else if (z > 1000) south++;
    }
  }
  assert.ok(total >= 900, `${total} real shop boards in the map`);
  assert.ok(names.size >= 840, `${names.size} different shop names`);
  assert.ok(chunks >= 190, `shops stand in only ${chunks} of ${files.length} chunks`);
  assert.ok(most <= 150, `a chunk holds ${most} boards`);
  assert.ok(core >= 300, `only ${core} boards in the old town`);
  assert.ok(west >= 80 && east >= 70 && south >= 60, `outer neighbourhoods: west ${west}, east ${east}, south ${south}`);
  for (const k of [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) assert.ok(kinds[k] > 0, `no board of kind ${k} in the map`);
  for (const k of [1, 5, 6, 7, 8, 11, 13, 14, 15]) assert.ok(kinds[k] >= 10, `only ${kinds[k]} boards of kind ${k}`);
  for (const name of MUST) assert.ok(names.has(name), `"${name}" is not on a board in the map`);
});

test('shops are filtered for real trades, dated sources, and every kind has its room behind the window', () => {
  assert.equal(businessOf({ shop: 'bakery' }, 'Φούρνος Χάνδακος'), 'bakery');
  assert.equal(businessOf({ shop: 'bakery', 'disused:shop': 'yes' }, 'Παλιός Φούρνος'), null);
  assert.equal(businessOf({ shop: 'bakery' }, 'Bakery'), null, 'a generic word is not a shop');
  assert.equal(businessOf({ amenity: 'fuel' }, 'EKO'), null, 'petrol stations are not shop boards');
  assert.equal(businessOf({ tourism: 'apartment' }, 'Sea View Apartments'), null, 'rented flats are not shops');
  assert.ok(isClosed({ shop: 'vacant' }) && isClosed({ amenity: 'restaurant', end_date: '2020-01-01' }), 'closed shops are dropped');
  assert.ok(!isClosed({ shop: 'bakery', check_date: '2026-12-01' }), 'a survey date does not close a shop');
  assert.equal(kindOf({ shop: 'bakery' }), 6);
  assert.equal(kindOf({ amenity: 'restaurant' }), 2);
  assert.equal(kindOf({ shop: 'butcher' }), 14);
  assert.equal(kindOf({ shop: 'greengrocer' }), 15);
  assert.equal(kindOf({ shop: 'books' }), 9);
  assert.equal(kindOf({ amenity: 'pharmacy' }), 1);
  assert.equal(kindOf({ tourism: 'hotel' }), 5);
  assert.equal(cleanName('  Το   Χωριατικό  '), 'Το Χωριατικό');
  assert.ok(cleanName('Αρτοποιείο Χριστόφορος Βενέρης και Υιοί Ηράκλειο Κρήτης').length <= 32);
  const room = { 1: 'pharmacy', 2: 'cafe', 4: 'office', 5: 'office', 6: 'bakery', 7: 'market', 8: 'clothes', 9: 'books', 10: 'hair', 11: 'tools', 12: 'flowers', 13: 'small', 14: 'butcher', 15: 'fruit' };
  for (const [k, r] of Object.entries(room)) assert.equal(known('Άγνωστο', Number(k), 0.5), ROOM[r], `kind ${k}`);
  assert.ok(known('Σταμπολίδης', 0, 0.5) > 0 && known('Σταμπολίδης', 3, 0.5) > 0);
});
