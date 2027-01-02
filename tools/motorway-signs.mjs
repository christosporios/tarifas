// The green boards over the lanes of the motorways round Athens: what they say is what OpenStreetMap has for each lane (`destination:lanes`), before every exit that has it. How they look: src/world/gantry.js.
//   node tools/motorway-signs.mjs        after tools/motorway.mjs; reads data/raw/attica, writes src/cities/athens/motorway-signs.js
import fs from 'node:fs';
import { toX, toZ } from './geo.mjs';
import { whole } from './halfup.mjs';
import { room } from './graveside.mjs';
import { NOSE } from './gores.mjs';
import { across, edgeGap, GAP, onward, places } from './merges.mjs';
import { fast, NAMES, ROOM } from './motorway.mjs';
import { inCity } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';

const APART = 220, LEGS = [0.8, 1.05], MOST = 2, BEFORE = 60; // metres between two over the same lanes, from the asphalt to a leg on the left and on the right; lines on a panel
const LATIN = { 'Μαρκόπουλο': 'Markopoulo', 'Λαμία': 'Lamia', 'Κόρινθος': 'Korinthos', 'Ελευσίνα': 'Elefsina', 'Ελευθέριος Βενιζέλος': 'Airport', 'Αεροδρόμιο': 'Airport', 'Πειραιάς': 'Pireas', 'Άνω Λιόσια': 'Ano Liosia', 'Λεωφόρος Φυλής': 'Filis Ave.', 'Λεωφόρος Δημοκρατίας': 'Dimokratias Ave.', 'Αχαρναί': 'Acharnes', 'Αθήνα': 'Athina', 'Κηφισιά': 'Kifisia', 'Μαρούσι': 'Marousi', 'Χαλάνδρι': 'Chalandri', 'Ραφήνα': 'Rafina', 'Σπάτα': 'Spata', 'Παιανία': 'Peania', 'Κορωπί': 'Koropi', 'Λαύριο': 'Lavrio', 'Παλλήνη': 'Pallini', 'Ηράκλειο': 'Iraklio', 'Μεταμόρφωση': 'Metamorfosi', 'Κατεχάκη': 'Katechaki', 'Γέρακας': 'Gerakas', 'Λεωφόρος Κηφισίας': 'Kifisias Ave.', 'Λεωφόρος Μεσογείων': 'Mesogion Ave.', 'Λεωφόρος Πεντέλης': 'Pentelis Ave.', 'Λεωφόρος Μαραθώνος': 'Marathonos Ave.', 'Μαραθώνας': 'Marathonas', 'Περιφεριακή Αιγάλεω': 'Aigaleo Ring Rd', 'Περιφερειακή Υμηττού': 'Imittos Ring Rd', 'Υμηττός': 'Imittos', 'Θεσσαλονίκη': 'Thessaloniki', 'Νέα Ιωνία': 'Nea Ionia', 'Λυκόβρυση': 'Lykovrysi', 'Πεντέλη': 'Penteli', 'Πάτρα': 'Patra', 'Ελευσίνα-Κόρινθος': 'Elefsina-Korinthos', 'Πάρνηθα': 'Parnitha', 'Λεωφόρος Ηρακλείου': 'Irakliou Ave.', 'Λεωφόρος Κύμης': 'Kimis Ave.', 'Ολυμπιακό Στάδιο': 'Olympic Stadium', 'Οδός Πλαπούτα': 'Plapouta St.', 'Παπάγου': 'Papagou', 'Οδός Αναστάσεως': 'Anastaseos St.', 'Λεωφόρος Δουκίσσης Πλακεντίας': 'D. Plakentias Ave.', 'Άνω Χαλάνδρι': 'Ano Chalandri', 'Χολαργός': 'Cholargos', 'Αγία Παρασκευή': 'Agia Paraskevi', 'Ανθούσα': 'Anthousa', 'Κάντζα': 'Kantza', 'Πικέρμι': 'Pikermi', 'Παιανία-Σπάτα': 'Peania-Spata', 'Βάρη-Κορωπί': 'Vari-Koropi', 'Αθήνα-Κέντρο': 'Athina-Centre', 'Αναχωρήσεις-Αφίξεις': 'Departures-Arrivals', 'Μακράς Διάρκειας': 'Long Term Parking', 'Μικρής Διάρκειας': 'Short Term Parking', 'Εμπορεύματα': 'Cargo', 'Σκαραμαγκάς': 'Skaramagas', 'Τοπικές Οδοί': 'Local Roads', 'Διόδια': 'Toll' };
/** Names that are written in more ways than one there. */
const SAME = { 'Αθήνα Κεντρο': 'Αθήνα-Κέντρο', 'Κατεχακη': 'Κατεχάκη', 'Αναστάσεως': 'Οδός Αναστάσεως', 'Βάρη-Κοροπί': 'Βάρη-Κορωπί', 'Τοπικές οδοί': 'Τοπικές Οδοί', 'Ε. Βενιζέλος': 'Ελευθέριος Βενιζέλος', 'Ελ. Βενιζέλος': 'Ελευθέριος Βενιζέλος', 'Ελευσίνα-Αθήνα': 'Ελευσίνα' };
const short = (v) => v.trim().replace(/^Λεωφόρος /, 'Λ. ').replace(/^Περιφερε?ιακή( Οδός)? /, 'Περιφ. ').replace('Ελευθέριος Βενιζέλος', 'Αεροδρόμιο'), cm = (v) => Math.round(v * 100);

const nav = whole(), { main, from: first } = fast(nav), seen = new Set(), found = [];
for (const f of fs.readdirSync('data/raw/attica')) if (f.startsWith('tile_')) for (const e of JSON.parse(fs.readFileSync(`data/raw/attica/${f}`, 'utf8')).elements) {
  const t = e.tags || {}, lanes = t['destination:lanes'];
  if (e.type !== 'way' || t.highway !== 'motorway' || !lanes?.includes('|') || seen.has(e.id) || !e.geometry) continue;
  seen.add(e.id);
  const pts = e.geometry.map((p) => [toX(p.lon), toZ(p.lat)]), turn = (t['turn:lanes'] || '').split('|'), says = lanes.split('|').map((l) => l.split(';').map((v) => SAME[v.trim()] ?? v.trim()).filter((v) => v && !/^[A-Za-z]/.test(v)));
  const [a, b] = pts, r = nav.nearest((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 12, (q) => main.has(q)), go = says[0], off = says.at(-1).filter((v) => !go.includes(v));
  if (r && go.length && off.length && /right/.test(turn.at(-1))) found.push({ r, go, off, n: says.length });
}
const out = [];
let none = 0;
for (const { r: { e, s }, go, off } of found) {
  // both legs stand beside the road: where a slip road is there already, the board hangs some metres before it
  const from = Math.min(Math.max(s, 6), e.len - 6), free = (t) => { const [x, z, dx, dz] = nav.at(e, t); return [-e.hw - LEGS[0], e.hw + ROOM + LEGS[1]].every((o) => room(nav, x - dz * o, z + dx * o) > 0.35); };
  const at = Array.from({ length: 1 + Math.max(0, Math.floor((from - 6) / 3)) }, (_, k) => from - k * 3).slice(0, BEFORE).find(free) ?? from, [x, z, dx, dz] = nav.at(e, at), up = liftAt(e, at);
  if (!free(at)) { none++; continue; }
  if (e.len < 12 || up > 0.2 || up < -0.2 || out.some((o) => Math.hypot(o[0] / 10 - x, o[1] / 10 - z) < APART && Math.cos(o[2] / 1000 - Math.atan2(dz, dx)) > 0.5)) continue;
  const line = (v) => [short(v), LATIN[v] || ''].filter(Boolean), lane = e.fwd.length > 1 ? e.fwd[1] - e.fwd[0] : 3.3, left = e.fwd.slice(0, -1), mid = (left[0] + left.at(-1)) / 2, right = e.hw + ROOM + LEGS[1];
  if (!left.length) continue;
  const wide = left.length * lane - 0.25, edge = mid + wide / 2, space = right - 0.4 - edge - 0.3;
  out.push([Math.round(x * 10), Math.round(z * 10), Math.round(Math.atan2(dz, dx) * 1000), 0, cm(e.hw + LEGS[0]), cm(right), [[cm(mid), cm(wide), go.slice(0, MOST).map(line), left.map((v) => cm(v - mid))], [cm(edge + 0.3 + space / 2), cm(space), off.slice(0, MOST).map(line), 1]]]);
}
/** Where a slip road leaves, behind the stripes: a striped cushion, and a board that says that this is the exit. [x, z in dm, the way one drives there (1/1000), cm above the ground, 3, which side the exit is on: 1 right, -1 left, 0 two motorways part] */
const WITHIN = 220, noses = places(nav, first).filter((p) => !p.joins).flatMap(({ two: [L, R] }) => {
  const left = onward(nav, L, WITHIN), right = onward(nav, R, WITHIN);
  for (const least of [NOSE - 0.5, GAP]) for (const p of left.slice(4)) { // behind the chevrons (gores.mjs), or where there is never so much room between the two as soon as there is enough
    const [x, z, dx, dz, hw, up, e] = p, q = across(p, right), gap = q && edgeGap(p, q);
    if (!q) break;
    if (gap < least) continue;
    const o = hw + gap / 2, at = [x - dz * o, z + dx * o], other = nav.nearest(...at, 12, (k) => k !== e && k !== q[6] && !k.up), own = (k) => NAMES.test(nav.names[k.name]?.[0] || '');
    if (Math.abs(up - q[5]) > 0.6 || (other && Math.hypot(...[0, 1].map((k) => nav.at(other.e, other.s)[k] - at[k])) < other.e.hw + 1)) break;
    const h = Math.atan2(dz + q[3], dx + q[2]), c = Math.cos(h), n = Math.sin(h);
    if (up < 1 && [0, 1, 2].some((u) => [-0.75, 0.75].some((v) => room(nav, at[0] + c * u - n * v, at[1] + n * u + c * v) < 0.15))) continue; // what one runs into there is so big
    return [[Math.round(at[0] * 10), Math.round(at[1] * 10), Math.round(h * 1000), cm((up + q[5]) / 2), 3, own(L) && own(R) ? 0 : own(R) ? -1 : 1]];
  }
  return [];
});
fs.writeFileSync(inCity('motorway-signs.js'), `// Written by tools/motorway-signs.mjs, after OpenStreetMap (ODbL): the boards over the lanes of the motorways. What the numbers mean: src/world/gantry.js.\nexport const GANTRIES = [\n${out.map((o) => `  ${JSON.stringify(o)},\n`).join('')}];\nexport const NOSES = [\n${noses.map((o) => `  ${JSON.stringify(o)},\n`).join('')}];\n`);
console.log(noses.length, 'exits with a cushion,', none, 'without room for legs,', found.length, 'places with a board,', out.length, 'gantries;', [...new Set(found.flatMap((f) => [...f.go, ...f.off]).filter((v) => !LATIN[v]))].join(', '));
