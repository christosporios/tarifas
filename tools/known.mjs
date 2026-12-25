// Houses that the map calls just "building", though its other tags say what they are: theatres, schools and hospitals got balconies with washing on them,
// and mansions of 1890 looked like the blocks of 1970. This writes them down for the page, so that the map can stay as it is: node tools/known.mjs (reads data/raw).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import { houses } from './more.mjs';

const PUBLIC = /^(theatre|arts_centre|library|university|college|school|kindergarten|childcare|hospital|clinic|doctors|courthouse|townhall|police|fire_station|community_centre|social_centre|conference_centre|events_venue|social_facility|prison|research_institute|laboratory|trade_school|post_depot)$/;
const SPORT = /^(sports_centre|sports_hall|stadium|swimming_pool)$/, HOME = /^(apartments|residential|dormitory|house|detached|semidetached_house|terrace|bungalow|villa)$/;
const HUT = /^(storage|toilets|guardhouse|guard_shed|hut|cabin|outbuilding|barn|stable|container|static_caravan|electricity|transformer_tower|bunker|cage)$/;
const NAME = /Νοσοκομείο|Μουσείο|Πινακοθήκη|Θέατρο(?! σκιών)|Γυμνάσιο|Λύκειο|Δημοτικό Σχολείο|Δημοτική Βιβλιοθήκη|Πανεπιστήμιο|Υπουργείο|Γυμναστήριο|Δικαστ|Ειρηνοδικείο|Κολυμβητήριο|Ιατρική Σχολή|Στρατόπεδο/;
// what stands in the garden of the Presidential Mansion is lower than the mansion; how much is a guess
const GARDEN = { way220868034: [5, 10.3], way220868029: [5, 7.2], way220940418: [5, 7.2] };
/** The sort of house its tags speak of - 0 homes, 1 old, 3 a shed, 5 public, 7 old and grand - and its height if the map had to guess it; or nothing. */
export function sort(t, area, seed) {
  const b = t.building, year = Number(/^\D*(1[6-9]\d\d)/.exec(t.start_date || '')?.[1]), floors = Number(t['building:levels']) || 0, guess = !floors && !t.height;
  // no dome with a cross on the mosque, the synagogues and the churches of others
  if ((t.religion && t.religion !== 'christian') || b === 'mosque' || b === 'synagogue' || (t.denomination && !/orthodox|calendarist/.test(t.denomination)) || /Ευαγγελικ|Αντβεντ|Χριστιανική Εκκλ|Καθολικ/.test(t.name || '')) return [5, 0];
  if (HUT.test(b)) return [3, guess ? 3.6 : 0];
  if (area > 600 && /^(bus_station|parking|vehicle_inspection)$/.test(t.amenity || '')) return [3, t.amenity === 'parking' || !guess ? 0 : 7.2];
  if (year < 1926 || (/^(Μέγαρο|Οικία|Έπαυλη|Βίλα|Αρχοντικό) |Μέγαρο$/.test(t.name || '') && t.historic) || b === 'manor') return [area > 700 ? 7 : 1, 0];
  // a house for one family has two floors, not seven
  if (/^(house|detached|semidetached_house|terrace|bungalow|villa)$/.test(b) && guess && area < 400) return [null, b === 'bungalow' ? 3.4 : G.rnd(seed, 51) < 0.3 ? 4.1 : G.rnd(seed, 51) < 0.85 ? 7.2 : 10.3];
  if (!HOME.test(b) && (b === 'kindergarten' || (area > 180 && (PUBLIC.test(t.amenity || '') || SPORT.test(t.leisure || '') || SPORT.test(b) || t.government || /^(government|diplomatic)$/.test(t.office || '') || NAME.test(t.name || ''))))) return [5, 0];
  return null;
}
/** What a house is after that, if the map took it for another sort: [style, height], the height only where it is lower than the map guessed. said: what sort() makes of it. */
export function corrected({ style, height }, t, said) {
  let [s, high = 0] = said;
  s ??= style;
  if (high >= height || height < 7.5 || style === 4) high = 0;
  const church = style === 4 && (s !== 5 || (!/worship/.test(t.amenity || '') && !/^(mosque|synagogue|church)$/.test(t.building)));
  if (church || (s === 5 && style !== 0 && style !== 4) || (s === 7 && style === 1)) s = style;
  return [s, high];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), raw = path.join(root, 'data/raw'), map = path.join(root, 'public/map/c'), by = new Map(), known = {}, seen = new Set(), said = {}, low = [];
  for (const f of fs.readdirSync(map)) { const [i, j] = f.replace('.bin', '').split('_').map(Number); for (const h of houses(path.join(map, f), i, j)) (by.get(h.seed) || by.set(h.seed, []).get(h.seed)).push(Object.assign(h, { piece: `${i}_${j}` })); }
  for (const f of fs.readdirSync(raw).filter((n) => n.startsWith('tile')).sort()) for (const e of JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8')).elements) {
    const t = e.tags, pts = e.geometry || (e.members || []).flatMap((m) => (m.role !== 'inner' && m.geometry) || []);
    if (!t?.building || !pts.length || seen.has(e.type + e.id)) continue;
    seen.add(e.type + e.id);
    const p = pts.filter(Boolean).map((q) => [G.toX(q.lon), G.toZ(q.lat)]), span = (r, k) => { const v = r.map((q) => q[k]); return (Math.min(...v) + Math.max(...v)) / 2; };
    const h = by.get(e.id % 32749)?.find((b) => Math.hypot(span(b.rings[0], 0) - span(p, 0), span(b.rings[0], 1) - span(p, 1)) < 3);
    if (!h || h.style === 6 || by.get(h.seed).filter((b) => b.piece === h.piece).length > 1) continue; // two of one number in a piece could not be told apart
    const tags = GARDEN[e.type + e.id] || sort(t, h.area, h.seed);
    if (!tags) continue;
    const [s, high] = corrected(h, t, tags);
    if (s === h.style && !high) continue;
    if (high) low.push([span(h.rings[0], 0), span(h.rings[0], 1), h.height, high]);
    (known[h.piece] ??= []).push(high ? [h.seed, s, high] : [h.seed, s]), (said[`${s}${high ? ' lower' : ''}`] ??= []).push(`${t.name || t.amenity || t.leisure || t.building} ${h.area} m2 ${h.height}>${high} ${t.start_date || ''}`);
  }
  for (const [s, l] of Object.entries(said)) console.log(s, l.length, process.argv.includes('-v') ? l.join('\n   ') : l.slice(0, 12).join('; '));
  // the grey boxes that stand for them in the distance
  const far = fs.readFileSync(path.join(root, 'public/map/far.bin')), B = new Int16Array(far.buffer.slice(far.byteOffset, far.byteOffset + far.length)), box = new Map(), key = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`, lower = [];
  for (let k = 0; k < B.length; k += 8) { const q = key(B[k] / 5, B[k + 1] / 5); (box.get(q) || box.set(q, []).get(q)).push(k); }
  for (const [x, z, was, high] of low) for (const [dx, dz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) for (const k of box.get(key(x + dx, z + dz)) || []) if (Math.hypot(B[k] / 5 - x, B[k + 1] / 5 - z) < 3 && Math.abs(B[k + 5] / 10 - was) < 0.2) lower.push([k / 8, high]);
  const list = [...new Map(lower)].sort((a, b) => a[0] - b[0]), pairs = list.flatMap(([k, h], i) => [k - (list[i - 1]?.[0] ?? 0), h]);
  console.log(low.length, 'lower houses,', list.length, 'of their boxes found');
  const out = Object.fromEntries(Object.entries(known).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, l]) => [k, l.sort((a, b) => a[0] - b[0])]));
  fs.writeFileSync(path.join(root, 'src/cities/athens/known.js'), `// Written by tools/known.mjs: [number, sort, height] of houses whose sort the map does not have right; the height only where the map had to guess it. By piece.\nexport const KNOWN = ${JSON.stringify(out)};\n// and the boxes in far.bin that are lower than it says: how many boxes further on, height, and so on\nexport const LOW = ${JSON.stringify(pairs)};\n`);
}
