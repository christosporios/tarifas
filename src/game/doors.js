// What has changed in the streets since the map in public/map was drawn, and where a cab really stops for places that have no door on an avenue.
// Nav lays it over the map when it has read it, so the pages, the city server and the tools all know the same. Nobody has to load the map again,
// every street keeps its number, and a map drawn anew needs no other rule: streets are found by name and place.
import { raised } from './decks.js';

/** Drives behind gates that are not opened for a cab: nobody is led through them or set down there. A place on each. */
const GUARDED = [[496, 222], [513, 309]];

/** [to, name, street, x and z where the cab stops, x and z of the door, how many metres off will do, the way from the kerb to the door on foot] */
export const DOORS = [
  // the gate with the palms, across from Xenofontos
  ['στον Εθνικό Κήπο', 'the National Garden', 'Βασιλίσσης Αμαλίας', 53, 168, 66, 169, 45, [[62, 168], [72, 170], [96, 174], [116, 177]]],
  // both have a drive that comes in at one gate and goes out at the other
  ['στο Μαξίμου', 'the Maximos Mansion', 'Ηρώδου Αττικού', 476, 224, 502, 225, 40, [[480, 226], [479, 236], [486.5, 236], [492.5, 231.5], [496, 222], [501, 222]]],
  ['στο Προεδρικό Μέγαρο', 'the Presidential Mansion', 'Ηρώδου Αττικού', 467, 285, 512, 307, 40, [[474, 285.5], [476, 267], [480, 265.5], [492, 270.5], [503.5, 278.5], [511, 289], [512.5, 306]]],
];

/** Places that everybody knows and the map's own list lacks. [to, name, street, x and z where the cab stops, x and z of the door] */
export const PLACES = [
  ['στη Νομική', 'the Law School', 'Σόλωνος', 131, -613, 95, -650],
  ['στο Εθνικό Θέατρο', 'the National Theatre', 'Αγίου Κωνσταντίνου', -777, -996, -805, -1035],
  ['στο Χίλτον', 'the old Hilton', 'Βασιλίσσης Σοφίας', 1350, -133, 1396, -78],
  ['στο Πολεμικό Μουσείο', 'the War Museum', 'Βασιλίσσης Σοφίας', 911, -37, 931, 33],
  ['στην πλατεία Κολωνακίου', 'Kolonaki Square', 'Πλατεία Φιλικής Εταιρείας', 520, -193, 545, -170],
  ['στο τελεφερίκ του Λυκαβηττού', 'the Lycabettus funicular', 'Αριστίππου', 809, -525, 807, -532],
  ['στο Πολυτεχνείο, στην Πατησίων', 'the Polytechnic', 'Πατησίων', -398, -1369, -365, -1385],
  ['στην Πύλη του Αδριανού', "Hadrian's Arch", 'Βασιλίσσης Αμαλίας', -253, 583, -246, 590],
  ['στο Φιξ, στο Μουσείο Σύγχρονης Τέχνης', 'the Museum of Contemporary Art', 'Ανδρέα Συγγρού', -859, 1373, -840, 1392],
  ['στο Πρώτο Νεκροταφείο', 'the First Cemetery', 'Αναπαύσεως', 30, 1131, 47, 1162],
  ['στην πλατεία Παγκρατίου', 'Pangrati Square', 'Φρύνης', 1115, 917, 1120, 912],
  ['στην πλατεία Πλαστήρα', 'Plastira Square', 'Πλατεία Πλαστήρα', 799, 839, 825, 835],
  ['στο Νοσοκομείο Παίδων', "the Children's Hospital", 'Θηβών', 2950, -931, 2950, -1000],
  ['στο Ιπποκράτειο', 'Hippokration Hospital', 'Βασιλίσσης Σοφίας', 2152, -954, 2172, -936],
  ['στον Ερυθρό Σταυρό', 'the Red Cross Hospital', 'Κηφισίας', 2780, -1882, 2800, -1870],
  ['στη Λεωφόρο, στο γήπεδο του Παναθηναϊκού', 'the Panathinaikos stadium', 'Αλεξάνδρας', 1717, -1360, 1705, -1300],
  ['στη ΓΑΔΑ, στην Αλεξάνδρας', 'the police headquarters', 'Αλεξάνδρας', 1935, -1309, 1933, -1290],
  ['στον Άρειο Πάγο, στην Αλεξάνδρας', 'the Supreme Court', 'Αλεξάνδρας', 1578, -1407, 1586, -1461],
  ['στο Μπενάκη της Πειραιώς', 'the Benaki on Pireos Street', 'Πειραιώς', -2303, 144, -2330, 114],
  ['στη Φωκίωνος Νέγρη', 'Fokionos Negri', 'Φωκίωνος Νέγρη', 212, -2854, 212, -2854],
  ['στην πλατεία Κυψέλης', 'Kypseli Square', 'Πλατεία Κυψέλης', 593, -2974, 591, -2972],
  ['στον Άγιο Παντελεήμονα, στην Αχαρνών', 'Agios Panteleimonas church', 'Αχαρνών', -647, -2340, -690, -2345],
  ['στο Δημαρχείο, στην Αθηνάς', 'the City Hall', 'Αθηνάς', -656, -648, -633, -644],
  ['στην ΑΣΟΕΕ, στην Πατησίων', 'the University of Economics', 'Πατησίων', -251, -2061, -202, -2053],
  ['στα ΚΤΕΛ του Κηφισού', 'the Kifissos bus station', 'Πάππου', -2986, -2429, -3036, -2436],
  ['στα Πετράλωνα, στον ηλεκτρικό', 'Petralona station', 'Θεσσαλονίκης', -2250, 800, -2263, 794],
  ['στην πλατεία Κολιάτσου', 'Koliatsou Square', 'Πατησίων', 32, -3870, 20, -3870],
  ['στα Σεπόλια, στο μετρό', 'Sepolia metro', 'Αντιγόνης', -1823, -3013, -1824, -3009],
  ['στην Παλιά Βουλή, στη Σταδίου', 'the Old Parliament', 'Σταδίου', -122, -262, -173, -236],
  ['στην πλατεία Κάνιγγος', 'Kaningos Square', 'Ακαδημίας', -316, -1095, -345, -1110],
  ['στην πλατεία Βάθης', 'Vathis Square', 'Μάγερ', -754, -1428, -757, -1430],
  ['στην Πλάκα', 'Plaka', 'Φιλελλήνων', -120, 352, -185, 350],
  ['στα δικαστήρια, στην Ευελπίδων', 'the Evelpidon courts', 'Ευελπίδων', 613, -2296, 614, -2270],
  ['στον λόφο του Στρέφη', 'Strefi Hill', 'Ανεξαρτησίας', 259, -1374, 290, -1395],
  ['στο Ωδείο Αθηνών', 'the Athens Conservatoire', 'Βασιλέως Γεωργίου Β΄', 792, 293, 801, 224],
  ['στο Κουκάκι', 'Koukaki', 'Ν. Π. Δημητρακοπούλου', -1101, 1359, -1101, 1359],
  ['στη Μητρόπολη', 'the Cathedral', 'Μητροπόλεως', -409, 1, -413, 23],
  ['στο Ηρώδειο', 'the Odeon of Herodes Atticus', 'Ροβέρτου Γκάλλι', -973, 668, -960, 640],
  ['στην πλατεία Γκύζη', 'Gyzi Square', 'Πλατεία Γκύζη', 1280, -1979, 1279, -1980],
  ['στην Πάντειο, στη Συγγρού', 'Panteion University', 'Ανδρέα Συγγρού', -1344, 1846, -1380, 1860],
  ['στα ΚΤΕΛ της Λιοσίων', 'the Liosion bus station', 'Ρικάκη', -1079, -3885, -1081, -3846],
  ['στη Γκράβα', 'the Grava schools', 'Ταϋγέτου', 375, -4175, 400, -4175],
];
/** On the map and good for directions, but no cars go there, so nobody asks for them. */
export const SIGHTS = ['Zappeion'];

/** The ways a passenger asks for a place. Recordings are found by these words. */
export const asks = (to) => { const To = to[0].toUpperCase() + to.slice(1); return [`Καλησπέρα! ${To}, παρακαλώ.`, `Γεια σας, πάμε ${to};`, `${To}, όσο πιο γρήγορα γίνεται.`]; };
export const asksEn = (en) => `To ${en}, please.`;
/** Neither came with the game's recordings: the server makes theirs (lib/prompts.ts). */
export const unrecorded = (en) => [...DOORS, ...PLACES].some((d) => d[1] === en);

/** nav has its streets, p is places.json. Returns the places as they are now. */
export function amend(nav, p) {
  const is = (e, n) => nav.names[e.name]?.[0] === n;
  for (const [x, z] of GUARDED) { const hit = nav.nearest(x, z, 12, (e) => e.cls === 6); if (hit) hit.e.main = 0; }
  if (!p?.famous) return p;
  const famous = p.famous.filter((f) => !unrecorded(f[1])), dm = (v) => Math.round(v * 10);
  for (const [to, en, street, x, z, px, pz, ...more] of [...DOORS, ...PLACES]) {
    const hit = nav.nearest(x, z, 25, (e) => e.main && is(e, street));
    if (hit) famous.push([to, en, dm(hit.x), dm(hit.z), hit.e.i, dm(px), dm(pz), ...more]);
  }
  // nobody gets out in a tunnel or on a bridge
  return { ...p, famous, addresses: p.addresses?.filter((a) => !raised(nav.edges[a[4]], a[2] / 10, a[3] / 10)) };
}
