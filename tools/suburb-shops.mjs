// The shops of Κηφισιά, Κεφαλάρι, Νέα Ερυθραία, Εκάλη and Πέραμα under their own names, each in the wall on the street that is nearest to where it is: src/cities/athens/shops/{kifisia,ekali,perama}.js.
//   node tools/suburb-shops.mjs <places.json> ...     lists of {n: name, c: sort of place, q: how sure, g: [lon, lat]}, from Overture Maps (places, CDLA Permissive 2.0, https://docs.overturemaps.org/guides/places/)
// Only who has a window on the street: no doctors, offices or people who work at home. Runs on the map as tools/suburbs.mjs leaves it; its three files are in git, so that the map can be made without the lists.
import fs from 'node:fs';
import { CHUNK, toX, toZ, X0, Z0 } from './geo.mjs';
import { open } from './patch.mjs';
import { zone } from './suburbs.mjs';
import { inPublic } from './whole.mjs';
import { ROOM, roomOf } from '../src/world/rooms.js';

const Q = 50, FAR = 22, WIDE = 6, LONG = 26, FRONT = 1; // metres from the place to its wall; of a wall for each shop; letters on a board; and the sort of a wall on a street
const { office, taverna, cafe, grill, market, clothes, small, hair, tools: iron, books, flowers, pharmacy, bakery } = ROOM;
/** What sort of shop each is ([kind, room, how sure the list has to be, if not as usual], as in shops/index.js). */
const SORT = {
  fashion_and_apparel_store: [0, clothes], restaurant: [2, taverna], casual_eatery: [2, grill], fast_food_restaurant: [2, grill], coffee_shop: [2, cafe], cafe: [2, cafe], bar: [2, cafe], food_and_beverage_store: [0, market], convenience_store: [0, market], grocery_store: [3, market],
  hardware_home_and_garden_store: [0, iron], electronics_store: [0, small], flowers_and_gifts_store: [0, flowers], books_music_and_video_store: [0, books], sporting_goods_store: [0, clothes], department_store: [0, clothes], pharmacy_and_drug_store: [1, pharmacy], personal_care_and_beauty_store: [0, small],
  animal_and_pet_store: [0, market], vehicle_parts_store: [0, iron], bank_or_credit_union: [4, office], travel_service: [0, office], art_gallery: [0, small], personal_or_beauty_service: [0, hair, 0.9], shipping_or_delivery_service: [0, office], real_estate_service: [0, office, 0.9],
};
const SUPER = /ΣΚΛΑΒΕΝ|ΜΑΣΟΥΤ|LIDL|ΒΑΣΙΛΟΠ|MY MARKET|MARKET IN|ΚΡΗΤΙΚ/, CAKES = /BAKE|ΦΟΥΡΝ|ΓΛΥΚ|GELATO|ΖΑΧΑΡ|ΒΑΡΣΟΣ/;
const PLACES = 'Κηφισιάς?|Κηφισίας?|Ki(ph|f)+is+i?as?|Kifissia|Εκάλης?|Ekali|Περάματος|Πέραμα|Perama|Ν(έας?|\\.) Ερυθραίας?|Nea Er[iy]th?raia|Κεφαλάρι|Kefalari|Ελλάδα|Greece|Athens|Αθήνα';
const upper = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
/** What fits on the board: the name without the town, the web address, and whatever explains it. */
export function board(n) {
  let s = n.replace(/\(.*?\)|["«»“”\p{Extended_Pictographic}]/gu, ' ').split(/\s[-–|/]\s|\s?[|]\s?|,|\s{2,}-/)[0].replace(/(https?:\/\/)?(www\.)?(\S+)\.(gr|com|eu)\b/gi, '$3');
  s = s.replace(new RegExp(`(^|\\s)(${PLACES})(?=\\s|$)`, 'gi'), ' ').replace(/\s+/g, ' ').replace(/^[\s&'-]+|[\s&-]+$/g, '').trim();
  if (/^shell\b/i.test(s)) return null;
  s = s.replace(/κωτσ[οό]βολος/gi, 'Κωτόβολος').replace(/kotsovolos/gi, 'Kotovolos'); // the game calls it so: src/world/renamed.js
  return s.length > 1 && s.length <= LONG && !/\d{5}|@|(^|\s)(Α\.?Β?\.?Ε\.?Ε?\.?|Ο\.?Ε\.?|Ε\.?Ε\.?|S\.?A\.?|LTD|ΙΚΕ)$/i.test(s) ? s : null;
}
const PAINT = [[0xf4f3ee, 0x1c1e21], [0x1c1e21, 0xf4f3ee], [0x12492f, 0xf4f3ee], [0x172a54, 0xf4f3ee], [0xf4f3ee, 0x6a1f2b], [0x44484c, 0xf4f3ee], [0xe9e1cf, 0x3a2c20], [0x5a3a24, 0xe9d9a8], [0xb3202a, 0xf4f3ee], [0x1c4fa0, 0xf4f3ee], [0xc9cbcc, 0x1c1e21], [0x0d6a70, 0xf4f3ee]];
const FACE = ['plain', 'didot', 'thin', 'tight', 'soft', 'slab', 'round', 'lady'], CLOTH = [0x12492f, 0xe9e1cf, 0x6a1f2b, 0x1c1e21, 0xd8d3c6];
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);

const walls = new Map();
/** The walls on the street of a piece, each [from, to] in metres. */
function fronts(key) {
  if (walls.has(key)) return walls.get(key);
  const [i, j] = key.split('_').map(Number), out = [], file = inPublic(`attica/c/${key}.bin`), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  const B = fs.existsSync(file) ? open(file).s.bld || [] : [];
  for (let q = 0; q < B.length; ) {
    const style = B[q]; q += 6;
    for (let r = B[q - 1]; r > 0; r--) {
      const m = B[q++], at = (n) => [ox + B[q + (n % m) * 3] / Q, oz + B[q + (n % m) * 3 + 1] / Q];
      if (style < 4) for (let n = 0; n < m; n++) if ((B[q + n * 3 + 2] & 3) === FRONT) { const a = at(n), b = at(n + 1), len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len > 4) out.push({ a, b, len, taken: [] }); }
      q += m * 3;
    }
  }
  return walls.set(key, out).get(key);
}

const rows = { kifisia: [], ekali: [], perama: [] }, seen = new Set(), lost = { far: 0, full: 0 };
const all = process.argv.slice(2).flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8'))).filter((p) => SORT[p.c] && p.g).sort((a, b) => b.q - a.q);
for (const p of all) {
  const x = toX(p.g[0]), z = toZ(p.g[1]), where = zone(x, z), [kind, room, sure = where === 'perama' ? 0.5 : 0.77] = SORT[p.c], name = board(p.n);
  if (!where || !name || p.q < sure || seen.has(upper(name) + Math.round(x / 60) + Math.round(z / 60))) continue;
  const near = [];
  for (const u of [-FAR, FAR]) for (const v of [-FAR, FAR]) for (const w of fronts(`${Math.floor((x + u - X0) / CHUNK)}_${Math.floor((z + v - Z0) / CHUNK)}`)) if (!near.some((o) => o.w === w)) {
    const t = Math.max(2.5, Math.min(w.len - 2.5, ((x - w.a[0]) * (w.b[0] - w.a[0]) + (z - w.a[1]) * (w.b[1] - w.a[1])) / w.len));
    near.push({ w, t, d: Math.hypot(w.a[0] + ((w.b[0] - w.a[0]) * t) / w.len - x, w.a[1] + ((w.b[1] - w.a[1]) * t) / w.len - z) });
  }
  near.sort((a, b) => a.d - b.d);
  if (!(near[0]?.d < FAR)) { lost.far++; continue; }
  // where that is taken, along the same wall, and then the next one
  let spot = null;
  for (const { w, t, d } of near.slice(0, 4)) {
    if (d > FAR) break;
    for (let s = 0; s < 18 && !spot; s += 1.5) for (const at of [t + s, t - s]) if (!spot && at >= Math.min(2.5, w.len / 2) && at <= w.len - Math.min(2.5, w.len / 2) && w.taken.every((o) => Math.abs(o - at) >= WIDE)) spot = { w, at };
    if (spot) break;
  }
  if (!spot) { lost.full++; continue; }
  const { w, at } = spot, h = hash(name), big = upper(name), [back, ink] = kind === 1 ? [0xf4f3ee, 0x1a7a45] : PAINT[h % PAINT.length], k = SUPER.test(big) ? 3 : kind;
  const inside = k === 1 ? pharmacy : k === 3 ? market : k === 4 ? office : CAKES.test(big) ? bakery : (roomOf(name) ?? room);
  w.taken.push(at), seen.add(big + Math.round(x / 60) + Math.round(z / 60));
  rows[where].push([(w.a[0] + ((w.b[0] - w.a[0]) * at) / w.len).toFixed(1), (w.a[1] + ((w.b[1] - w.a[1]) * at) / w.len).toFixed(1), JSON.stringify(name), k, `ROOM.${Object.keys(ROOM).find((r) => ROOM[r] === inside)}`, '0x' + back.toString(16).padStart(6, '0'), '0x' + ink.toString(16).padStart(6, '0'), `'${FACE[(h >>> 8) % FACE.length]}'`, (h >>> 12) % 2, 0, ...((h >>> 16) % 3 === 0 ? ['0x' + CLOTH[(h >>> 20) % CLOTH.length].toString(16).padStart(6, '0')] : [])]);
}
const index = new URL('../src/cities/athens/shops/index.js', import.meta.url);
let text = fs.readFileSync(index, 'utf8');
for (const [name, list] of Object.entries(rows)) {
  const at = [...new Set(list.map(([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`))].sort(), line = `  '${name}': [[${at.map((k) => `'${k}'`).join(', ')}], () => import('./${name}.js')],\n`;
  fs.writeFileSync(new URL(`${name}.js`, index), `// Made by tools/suburb-shops.mjs from Overture Maps (places, CDLA Permissive 2.0).\nimport { ROOM } from '../../../world/rooms.js';\n\nexport const SHOPS = [\n${list.sort((a, b) => a[0] - b[0]).map((r) => `  [${r.join(', ').replace(/^(\S+ \S+) "((?:[^"\\']|\\.)*)"/, "$1 '$2'")}],`).join('\n')}\n];\n`);
  text = text.replace(new RegExp(`  '${name}': .*\\n`), '').replace(/\n\};/, `\n${line}};`);
}
fs.writeFileSync(index, text);
console.log(JSON.stringify({ ...Object.fromEntries(Object.entries(rows).map(([k, l]) => [k, l.length])), ...lost }));
