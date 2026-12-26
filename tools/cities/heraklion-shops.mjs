// Real shops and businesses of Heraklion for the map maker (tools/build-map.mjs), on top of the live OpenStreetMap shops of
// data/raw/heraklion/shops.json (tools/heraklion-osm.mjs). WHAT IS HERE:
//   SHOPS  curated entries (tools/cities/heraklion-shops-data.mjs): each has the name as written locally (Greek, or Latin where that is the real sign), category, kind (see
//          src/world/rooms.js), street and number where known, lat/lon (WGS84), source URL and access date 2026-12-26.
//          Entries with `osm` replace that OpenStreetMap element when the live feed has it too (names and categories checked by hand);
//          the others are shops and businesses missing from OpenStreetMap, confirmed on official sites or directories.
//   shopPois()  turns the live OpenStreetMap business elements and SHOPS into the places that tools/chunk-worker.mjs hangs boards on.
// OpenStreetMap data (c) OpenStreetMap contributors, ODbL 1.0. The raw responses stay in data/raw/heraklion/ (not tracked).
//   node tools/heraklion-osm.mjs      refreshes data/raw/heraklion/shops.json; then check this list and rebuild the map
import { SHOPS } from './heraklion-shops-data.mjs';
export { SHOPS };
export const ACCESSED = '2026-12-26';

/** Kinds, as tools/build-map.mjs has always written them for shop boards, widened for Heraklion's trades (rooms.js knows them all):
    0 shop of another trade, 1 pharmacy, 2 cafe/bar/restaurant, 3 kiosk, 4 bank/office/service, 5 hotel/rooms,
    6 bakery/pastry, 7 supermarket/grocery, 8 clothes/shoes, 9 books/stationery/photo, 10 hairdresser/beauty,
    11 hardware/electronics/tools, 12 florist, 13 jewellery/optician/cosmetics, 14 butcher/fish/deli, 15 fruit and vegetables. */
export const KIND = {
  other: 0, pharmacy: 1, food: 2, kiosk: 3, office: 4, hotel: 5, bakery: 6, grocery: 7, clothes: 8,
  books: 9, beauty: 10, tools: 11, flowers: 12, small: 13, butcher: 14, fruit: 15,
};

/** The sorts of amenity that are businesses with a sign of their own (not benches, schools, parking or charging posts). */
const FOOD = new Set(['restaurant', 'cafe', 'bar', 'pub', 'fast_food', 'ice_cream', 'food_court', 'nightclub', 'internet_cafe', 'biergarten', 'cafe']);
const SERVICES = new Set(['bank', 'bureau_de_change', 'money_transfer', 'post_office', 'dentist', 'doctors', 'clinic', 'veterinary', 'driving_school', 'car_wash']);
const LEISURE = new Set(['fitness_centre', 'bowling_alley', 'escape_game', 'amusement_arcade', 'dance', 'adult_gaming_centre']);
const CARE = new Set(['pharmacy', 'optician', 'dentist', 'doctor', 'clinic', 'physiotherapist', 'podiatrist', 'audiologist', 'alternative', 'laboratory', 'midwife', 'nurse']);
const LODGING = new Set(['hotel', 'guest_house', 'hostel', 'motel']);
/** Offices of the state, the church and the like are not shops; private companies, agents and professions are. */
const OFFICES = /^(company|insurance|estate_agent|lawyer|accountant|financial|travel_agent|employment_agency|notary|tax_advisor|advertising_agency|architect|engineer|it|telecommunication|newspaper|transport|energy_supplier|coworking|consulting|financial_advisor|fund|investment|research|educational_institution|government|diplomatic|association|charity|foundation|political_party|trade_union|religious|military|chamber)$/;

/** Shops by trade that have a room of their own (rooms.js). Anything not named is a shop of another trade (0). */
const TRADES = new Map(Object.entries({
  // bakery & sweets -> 6
  bakery: 6, pastry: 6, confectionery: 6, chocolate: 6, chocolate_shop: 6,
  // grocery & drink -> 7
  supermarket: 7, convenience: 7, general: 7, variety_store: 7, department_store: 7, mall: 7, kiosk: 7, grocery: 7, deli: 7, cheese: 7,
  beverages: 7, alcohol: 7, wine: 7, coffee: 7, tea: 7, tobacco: 7, health_food: 7, nutrition_supplements: 7, farm: 7,
  // clothes & shoes -> 8
  clothes: 8, shoes: 8, bag: 8, fabric: 8, tailor: 8, sewing: 8, fashion_accessories: 8, boutique: 8, swimwear: 8, leather: 8, clothes_repair: 8,
  // books, paper, photo -> 9
  books: 9, newsagent: 9, stationery: 9, music: 9, copyshop: 9, photo: 9, video: 9, video_games: 9,
  // hair, beauty, wellness -> 10
  hairdresser: 10, beauty: 10, massage: 10, tattoo: 10, spa: 10, nail_salon: 10, barber: 10,
  // tools, electronics, cars & bikes -> 11
  electronics: 11, mobile_phone: 11, computer: 11, telecommunication: 11, hifi: 11, appliance: 11, lighting: 11, hardware: 11, doityourself: 11,
  paint: 11, glaziery: 11, kitchen: 11, bathroom_furnishing: 11, trade: 11, wholesale: 11, building_materials: 11, timber: 11, car_parts: 11,
  car_repair: 11, motorcycle: 11, motorcycle_repair: 11, tyres: 11, bicycle: 11, bicycle_repair: 11, electrical: 11, electronics_repair: 11,
  // flowers -> 12
  florist: 12, garden_centre: 12,
  // jewellery, optics, cosmetics -> 13
  jewelry: 13, jewellery: 13, watches: 13, optician: 13, cosmetics: 13, perfumery: 13, hearing_aids: 13, medical_supply: 13, sunglasses: 13,
  // butcher, fish, deli counter -> 14
  butcher: 14, seafood: 14, fishmonger: 14,
  // fruit & vegetables -> 15
  greengrocer: 15, fruit: 15, vegetables: 15,
}));
/** Categories as written in the curated list and in statistics: the kind of shop, not the OSM key. */
const CAT_KIND = new Map(Object.entries({
  bakery: 6, pastry: 6, confectionery: 6, chocolate: 6, 'sweets': 6,
  supermarket: 7, grocery: 7, convenience: 7, 'mini market': 7, kiosk: 7, deli: 7, beverages: 7, wine: 7, coffee: 7, tobacco: 7,
  clothes: 8, shoes: 8, 'clothing': 8, fashion: 8, bags: 8, fabric: 8,
  books: 9, stationery: 9, newsagent: 9, music: 9, photo: 9, copyshop: 9,
  hairdresser: 10, beauty: 10, barber: 10, massage: 10, tattoo: 10, spa: 10,
  electronics: 11, 'mobile phone': 11, hardware: 11, 'diy': 11, tools: 11, bicycle: 11, 'car parts': 11, car_repair: 11, motorcycle: 11, tyres: 11,
  florist: 12, flowers: 12, 'garden centre': 12,
  jewelry: 13, jeweller: 13, optician: 13, cosmetics: 13, perfumery: 13, 'hearing aids': 13,
  butcher: 14, fishmonger: 14, seafood: 14,
  greengrocer: 15, fruit: 15, 'fruit and vegetables': 15,
  restaurant: 2, taverna: 2, cafe: 2, bar: 2, pub: 2, fast_food: 2, 'fast food': 2, ice_cream: 2, 'ice cream': 2, 'food & drink': 2, nightclub: 2, internet_cafe: 2,
  pharmacy: 1, bank: 4, office: 4, service: 4, services: 4, health: 4, hotel: 5, guesthouse: 5, hostel: 5,
}));

const norm = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
export const normName = norm;

/** Names that are only what sort of shop it is: the board of a real shop says whose it is. */
const GENERIC = new Set(
  [
    'pharmacy', 'bakery', 'cafe', 'cafeteria', 'coffee shop', 'restaurant', 'tavern', 'taverna', 'fast food', 'bar', 'pub', 'hotel', 'rooms',
    'mini market', 'minimarket', 'super market', 'supermarket', 'market', 'grocery', 'kiosk', 'periptero', 'optician', 'optics', 'hair salon',
    'barber', 'barber shop', 'laundry', 'dry cleaning', 'car rental', 'rent a car', 'rentacar', 'apartments', 'studio', 'studios', 'flowers',
    'florist', 'gifts', 'gift shop', 'souvenirs', 'clothing', 'clothes', 'shoes', 'books', 'bookstore', 'toys', 'furniture', 'butcher', 'fish',
    'fishmonger', 'greengrocer', 'fruits', 'vegetables', 'photo studio', 'travel agency', 'real estate', 'insurance', 'bank', 'post office',
    'φαρμακειο', 'φουρνος', 'αρτοποιειο', 'καφε', 'καφενειο', 'καφετερια', 'εστιατοριο', 'ταβερνα', 'ψητοπωλειο', 'σουβλακια', 'μπαρ', 'ξενοδοχειο',
    'δωματια', 'μινι μαρκετ', 'μινακι μαρκετ', 'σουπερ μαρκετ', 'σουπερμαρκετ', 'παντοπωλειο', 'ψιλικα', 'ψιλικατζιδικο', 'περιπτερο', 'οπτικα',
    'κομμωτηριο', 'κουρειο', 'καθαριστηριο', 'ενοικιαζομενα αυτοκινητα', 'ενοικιαση αυτοκινητων', 'ενοικιασεις αυτοκινητων', 'ανθοπωλειο', 'ανθη',
    'δωρα', 'ειδη δωρων', 'σουβενιρ', 'ενθυμια', 'ενδυματα', 'ρουχα', 'υποδηματα', 'παπουτσια', 'βιβλια', 'βιβλιοπωλειο', 'παιχνιδια', 'επιπλα',
    'κρεοπωλειο', 'κρεατα', 'ιχθυοπωλειο', 'ψαρια', 'οπωροπωλειο', 'φρουτα', 'λαχανικα', 'μαναβικο', 'ζαχαροπλαστειο', 'αρτοζαχαροπλαστειο',
    'ταξιδιωτικο γραφειο', 'μεσιτικο γραφειο', 'ασφαλιστικο γραφειο', 'τραπεζα', 'ταχυδρομειο', 'καταστημα', 'μαγαζι', 'mini market', 'mini-market',
    'mini_market', 'n a', 'tbd', 'unknown', 'unnamed', 'none', 'null',
  ].map(norm),
);

export function isGenericName(name) {
  const n = norm(name);
  if (!n || GENERIC.has(n)) return true;
  if (!/\p{L}/u.test(name)) return true;
  if (n.length < 2) return true;
  // "Mini Market" with a branch number, "ΦΑΡΜΑΚΕΙΟ 2", "Super Market ..." with nothing else
  return false;
}

const DEAD_KEY = /^(disused|abandoned|was|removed|razed|demolished|construction|proposed|planned):/;
/** Shut down, vacant or only planned. check_date, survey:date and opening_hours are no reason to drop a shop. */
export function isClosed(tags) {
  if (!tags) return true;
  if (/^(vacant|no|disused|abandoned|closed)$/i.test(tags.shop || '') || /^(no|closed)$/i.test(tags.amenity || '')) return true;
  if (tags.end_date) return true;
  return Object.keys(tags).some((k) => DEAD_KEY.test(k));
}

/** The trade a shop/business element is in, as a plain word (bakery, restaurant, clothes, hotel, ...), or null if it is no shop. */
export function tradeOf(tags) {
  const t = tags || {};
  if (t.shop) return String(t.shop).toLowerCase();
  if (t.craft) return 'craft:' + String(t.craft).toLowerCase();
  if (t.healthcare) {
    const h = String(t.healthcare).toLowerCase();
    if (h === 'pharmacy') return 'pharmacy';
    if (h === 'optician') return 'optician';
    return CARE.has(h) ? 'health:' + h : null;
  }
  if (t.office) {
    const o = String(t.office).toLowerCase();
    return OFFICES.test(o) && !/^(government|diplomatic|research|educational_institution|association|charity|foundation|political_party|trade_union|religious|military|chamber)$/.test(o) ? 'office:' + o : null;
  }
  if (t.tourism) {
    const l = String(t.tourism).toLowerCase();
    return LODGING.has(l) ? 'hotel' : null;
  }
  if (t.leisure) {
    const l = String(t.leisure).toLowerCase();
    return LEISURE.has(l) ? 'leisure:' + l : null;
  }
  if (t.amenity) {
    const a = String(t.amenity).toLowerCase();
    if (FOOD.has(a)) return a === 'cafe' || a === 'restaurant' || a === 'fast_food' || a === 'ice_cream' || a === 'food_court' || a === 'bar' || a === 'pub' || a === 'nightclub' || a === 'internet_cafe' || a === 'biergarten' ? a : 'restaurant';
    if (a === 'bakery') return 'bakery';
    if (a === 'pharmacy') return 'pharmacy';
    if (SERVICES.has(a)) return a;
  }
  return null;
}

/** The `kind` of a POI for rooms.js + signsMesh: from its tags, else from its category word. */
export function kindOf(tags, cat = '') {
  const t = tags || {}, trade = tradeOf(t);
  if (!trade) return CAT_KIND.get(String(cat).toLowerCase()) ?? 0;
  if (t.shop && TRADES.has(trade)) return TRADES.get(trade);
  if (trade === 'pharmacy') return 1;
  if (trade === 'hotel') return 5;
  if (trade.startsWith('leisure:')) return 0;
  if (trade.startsWith('health:') || trade.startsWith('office:')) return 4;
  if (trade === 'bakery') return 6;
  if (FOOD.has(trade)) return 2;
  if (SERVICES.has(trade)) return 4;
  if (trade.startsWith('craft:')) return /electronics|computer|mobile|watch|bicycle/.test(trade) ? 11 : 0;
  return 0;
}

/** Whether an OpenStreetMap element is a shop/business whose board the map should show. Returns its trade, or null. */
export function businessOf(tags, name) {
  if (!tags || !name || !String(name).trim()) return null;
  if (isClosed(tags) || isGenericName(name)) return null;
  return tradeOf(tags);
}

/** Board name: as written locally, with runs of space or newlines made one space, at most 32 letters. */
export function cleanName(name, most = 32) {
  const s = String(name ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (s.length <= most) return s;
  const cut = s.slice(0, most - 1), at = cut.lastIndexOf(' ');
  return (at > most * 0.55 ? cut.slice(0, at) : cut).trim();
}

/** FNV-1a, for a stable rank of the same name in every run. */
const hash = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
};

/** Turn OpenStreetMap business elements and curated SHOPS into the map's POIs: { x, z, name, kind, cat, rank, src }. */
export function shopPois({ osm = [], els = null, shops = SHOPS, toXY, bounds = null, log = () => {} }) {
  const stats = { osm: 0, osmUsed: 0, closed: 0, generic: 0, notShop: 0, outside: 0, noPos: 0, dup: 0, curated: 0, curatedNew: 0, curatedOverride: 0, curatedDup: 0 };
  const inSheet = ([x, z]) => !bounds || (x >= bounds[0] && x <= bounds[2] && z >= bounds[1] && z <= bounds[3]);
  const list = [], byOsm = new Map(), byKey = new Map();

  const add = (entry) => {
    // same name and same shop: one board (chains at another address are farther than 70 m apart, and stay)
    const same = byKey.get(entry.key) || [];
    if (same.some((o) => Math.hypot(o.x - entry.x, o.z - entry.z) < 70)) {
      stats.dup++;
      return null;
    }
    list.push(entry);
    if (entry.osm) byOsm.set(entry.osm, entry);
    if (!byKey.has(entry.key)) byKey.set(entry.key, []);
    byKey.get(entry.key).push(entry);
    return entry;
  };

  // Live OpenStreetMap businesses. Ways and relations carry their centre (out center in tools/heraklion-osm.mjs).
  const feed = osm.length ? osm : els ? [...els.values()].map((e) => {
    if (e.type === 'node' && e.lat != null) return e;
    const g = e.geometry || (e.members || []).flatMap((m) => m.geometry || []);
    if (!g.length) return null;
    const lat = g.reduce((s, p) => s + p.lat, 0) / g.length, lon = g.reduce((s, p) => s + p.lon, 0) / g.length;
    return { type: e.type, id: e.id, tags: e.tags, center: { lat, lon } };
  }).filter(Boolean) : [];
  for (const e of feed) {
    const t = e.tags || {}, raw = t.name;
    if (!raw) continue;
    stats.osm++;
    const name = cleanName(raw);
    const trade = businessOf(t, raw);
    if (!trade) {
      if (isClosed(t)) stats.closed++;
      else if (isGenericName(raw)) stats.generic++;
      else stats.notShop++;
      continue;
    }
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (!(Math.abs(lat) < 90) || !(Math.abs(lon) < 180)) {
      stats.noPos++;
      continue;
    }
    const [x, z] = toXY(lat, lon);
    if (!inSheet([x, z])) {
      stats.outside++;
      continue;
    }
    const cat = trade.replace(/^amenity:/, '');
    const low = /^(fuel|car_rental|bank|bureau_de_change|money_transfer|post_office|hotel|guest_house|hostel|motel)$/.test(cat) || trade.startsWith('office:') || trade.startsWith('health:') || trade.startsWith('leisure:');
    const entry = { x, z, name, kind: kindOf(t, cat), cat, rank: low ? 1 : 2 + (hash(name) % 3 === 0 ? 1 : 0), src: 'osm', osm: `${e.type}/${e.id}`, key: norm(name) };
    if (add(entry)) stats.osmUsed++;
  }

  // Curated entries: replace the live element they name, or the same shop at the same place; otherwise add.
  for (const c of shops || []) {
    if (!c || !c.name || !Number.isFinite(c.lat) || !Number.isFinite(c.lon)) continue;
    stats.curated++;
    const name = cleanName(c.name), cat = String(c.cat || 'shop').toLowerCase();
    const [x, z] = toXY(c.lat, c.lon);
    if (!inSheet([x, z])) {
      stats.outside++;
      continue;
    }
    const kind = Number.isInteger(c.kind) ? c.kind : CAT_KIND.get(cat) ?? 0;
    const entry = { x, z, name, kind, cat, rank: 3, src: 'curated', key: norm(name), ...(c.osm && { osm: c.osm }) };
    let old = c.osm ? byOsm.get(c.osm) : null;
    if (!old) {
      const dx = (c.x ?? x), dz = (c.z ?? z);
      old = list.find((o) => o.key === entry.key && Math.hypot(o.x - dx, o.z - dz) < 70 && o.src === 'osm') || null;
    }
    if (old) {
      old.name = entry.name;
      old.kind = entry.kind;
      old.cat = entry.cat;
      old.rank = 3;
      old.src = 'curated';
      old.key = entry.key;
      if (!byKey.has(entry.key)) byKey.set(entry.key, []);
      if (!byKey.get(entry.key).includes(old)) byKey.get(entry.key).push(old);
      if (c.lat != null && c.lon != null && c.keepPlace) (old.x = x), (old.z = z);
      if (entry.osm && !old.osm) (old.osm = entry.osm), byOsm.set(entry.osm, old);
      stats.curatedOverride++;
    } else if (add(entry)) stats.curatedNew++;
    else stats.curatedDup++;
  }

  // Highest rank first so that, where a chunk has more boards than it can show, the local and verified shops keep theirs.
  const pois = list.map(({ x, z, name, kind, cat, rank, src, osm }) => ({ x, z, name, kind, cat, rank, src, ...(osm && { osm }) }));
  log('shops:', pois.length, 'POIs;', JSON.stringify(stats));
  return { pois, stats };
}
