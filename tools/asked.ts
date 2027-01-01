// Where passengers want to go besides the places that everybody knows: the hotels, theatres and museums of the map, and some of its addresses. All of it is recorded, name and all,
// or whoever drives hears a «Καλησπέρα» and nothing else. The recordings come with the game (tools/street-voices.ts), and tools/pieces.mjs puts only what has one on the map.
// A place is recorded in two of the four voices, a man's and a woman's, and an address in one: there are 55,000 of them, and nobody ever drives to all. A shop at a corner (src/cities/<id>/errands.js) in one as well.
// Which city: CITY_ID, as for every tool. One that came after Athens has its own names here, in ELSEWHERE.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CITY } from '#here';
import { type Line } from '../lib/spoken';
import { aloud } from '../lib/streets';
import { WEST } from './geo.mjs';
import { asksDoor, asksPlace, goes, named, town } from '../src/game/doors.js';

const DOORS = { centre: [60, 200], south: [40, 120] }; // for each voice: in through streets, and in all
const PAIRS = [['stavros', 'chrysa'], ['miltiadis', 'anna']], VOICES = PAIRS.flat();

/** How a name is said that is not said as it is written. */
const NAMES: Record<string, string> = {
  '104 εκατοντέσσερα': 'Εκατόν τέσσερα', 'J.K': 'Τζέι Κέι', 'O&B Athens Boutique Hotel': 'O and B Athens Boutique Hotel', 'BIOS Πολυχώρος': 'Βίος, Πολυχώρος', '18 Micon str': 'Eighteen Micon Street', 'NLH Kerameikos': 'N L H Kerameikos',
  'Attis [νέοςχώρος]': 'Άττις, νέος χώρος', '8 Downtown': 'Eight Downtown', 'Athens 21': 'Athens Twenty-one', '360 degrees hotel': 'Three sixty degrees hotel', '14 reasons why': 'Fourteen reasons why', '44 Athens': 'Forty-four Athens', 'MET34': 'Met Thirty-four',
  'Διδασκαλείο Ξένων Γλωσσών ΕΚΠΑ (2ο κτήριο)': 'Διδασκαλείο Ξένων Γλωσσών, δεύτερο κτήριο', 'Άλφα.Ιδέα': 'Άλφα Ιδέα', 'ΒΟΞ': 'Βοξ', 'Θέατρο art 63': 'Θέατρο Αρτ εξήντα τρία', 'Ιστορικό Υφαντουργείο ΣΕΝ': 'Ιστορικό Υφαντουργείο Σεν', 'ΙNOH': 'Ινώ',
  'Θεατρική Σκηνή Α. Αντωνίου': 'Θεατρική Σκηνή Αντωνίου', 'ΤΕΣΣΕΡΙΣ ΕΠΟΧΕΣ ΓΙΑΝΝΗΣ ΜΟΡΤΖΟΣ': 'Τέσσερις Εποχές, Γιάννης Μόρτζος', 'Neapolis 1897': 'Neapolis Eighteen Ninety-seven', 'Μουσείο Ηρακλειδών (Παράρτημα)': 'Μουσείο Ηρακλειδών, το παράρτημα',
  'Γεν. Νοσ. "Αλεξάνδρα" (Εξωτερικά Ιατρεία)': 'Νοσοκομείο Αλεξάνδρα, στα εξωτερικά ιατρεία', 'Αθλητικό κέντρο Ν. Σαργκάνης - Ι. Μπέριος': 'Αθλητικό κέντρο Σαργκάνης Μπέριος', 'Μουσείο ΕΑΜικής Εθνικής Αντίστασης': 'Μουσείο Εαμικής Εθνικής Αντίστασης',
  'BE MY GUEST ATHENS': 'Be My Guest Athens', 'URBAN VILLAS AND SUITES': 'Urban Villas and Suites', 'ΠΕΙΡΑΙΩΣ 131': 'Πειραιώς εκατόν τριάντα ένα', 'ΘΕΑΤΡΟ': 'Θέατρο', 'ΕΜΠΟΡΙΚΟΝ': 'Εμπορικόν', 'ΦΙΛΙΠ': 'Φίλιπ', 'ΣΙΔΗΡΟΔΡΟΜΙΚΟ ΜΟΥΣΕΙΟ ΟΣΕ': 'Σιδηροδρομικό Μουσείο του Οσέ', '1ο Δημοτικό Στάδιο Γλυφάδας': 'Πρώτο Δημοτικό Στάδιο Γλυφάδας',
  'Α΄ Δημοτικό Στάδιο Αργυρούπολης': 'Πρώτο Δημοτικό Στάδιο Αργυρούπολης', 'Πανεπιστήμιο Πειραιώς - κτήριο Γρ.Λαμπράκη': 'Πανεπιστήμιο Πειραιώς, κτήριο Γρηγορίου Λαμπράκη', "Mitsis N'U Piraeus Port": 'Mitsis New Piraeus Port', 'GLS Boutique Πρίαμος': 'G L S Boutique Πρίαμος',
  'Διατηρητέο Σταυροπούλου 15': 'Διατηρητέο Σταυροπούλου δεκαπέντε', 'AboV Athens': 'Above Athens', 'athensdot': 'Athens dot', 'Θέατρο Badminton': 'Θέατρο Μπάντμιντον', 'Αμφιθέατρο «Μιλτιάδης Έβερτ»': 'Αμφιθέατρο Μιλτιάδης Έβερτ',
}, STREETS: Record<string, string> = { Δοντα: 'Δοντά', Ευπομπου: 'Ευπόμπου', Νερη: 'Νέρη', Φλαμαριων: 'Φλαμαριόν', Λιθακιας: 'Λιθακιάς', 'Καραολή - Δημητρίου': 'Καραολή και Δημητρίου' };
/** The same for a city that came later. skip: on its map, but nobody would name it to a driver: flats to let, a hall inside another building, a name that fits ten places. */
const ELSEWHERE: Record<string, { names: Record<string, string>; streets: Record<string, string>; skip: string[]; kinds: Record<string, [RegExp, string]> }> = {
  thessaloniki: {
    names: {
      'Άγιος Λουκάς': 'Κλινική Άγιος Λουκάς', 'Γένεσις': 'Κλινική Γένεσις', 'Δερματικών και Αφροδισίων': 'Νοσοκομείο Δερματικών και Αφροδισίων',
      'Γ.Ν.Θ. "Γ. Παπανικολάου"': 'Νοσοκομείο Παπανικολάου', 'ΙΚΑ': 'Ίκα', 'Πανεπιστημιακό Νοσοκομείο ΑΧΕΠΑ': 'Πανεπιστημιακό Νοσοκομείο Αχέπα', 'ΚΘΒΕ - Μονή Λαζαριστών': 'Κρατικό Θέατρο, Μονή Λαζαριστών', 'Αποθήκη 1': 'Αποθήκη Ένα',
      'Δημοτικό Θέατρο `Μελίνα Μερκούρη`': 'Δημοτικό Θέατρο Μελίνα Μερκούρη', 'IL Conformista Casa Storica': 'Il Conformista Casa Storica', 'MonAsty': 'Monasty', 'CityDome': 'City Dome', 'ABC Hotel': 'A B C Hotel',
      'Τμήμα Δημοσιογραφίας ΑΠΘ': 'Τμήμα Δημοσιογραφίας του Αριστοτελείου', 'Τμήμα Δασολογίας & Φυσικού Περιβάλλοντος ΑΠΘ': 'Τμήμα Δασολογίας και Φυσικού Περιβάλλοντος του Αριστοτελείου', 'Σχολή Καλών Τεχνών ΑΠΘ': 'Σχολή Καλών Τεχνών του Αριστοτελείου', 'Αγρόκτημα Γεωπονίας ΑΠΘ': 'Αγρόκτημα Γεωπονίας του Αριστοτελείου',
    },
    streets: { 'Ανώνυμη Οδός Σέιχ Σου': 'Σέιχ Σου', 'Παράπλευρη Λαγκαδά': 'Λαγκαδά' },
    // «Άτλας, παρακαλώ» could be anything, and «Εγνατία» is an avenue: a name that does not say what the place is gets the word for it in front
    kinds: { hotel: [/h[oô]tel|ξενοδοχείο|suites|palace|inn\b|apartments|stay|premier/i, 'Ξενοδοχείο'], theatre: [/θ[εέ]ατρ|μέγαρο|κρατικό/i, 'Θέατρο'], cinema: [/σινέ|κινηματογράφος|cine|odeon/i, 'Σινεμά'] },
    skip: ['Airbnb Thesaloniki', 'Welcome City Apartment PL', 'City Plaza Apartments & Rooms', 'Gatto Perso Luxury Studio Apartments', 'Maroon Bottle Luxury e Suites', 'Esther Suites Nilie', 'Blue bottle', 'Hipsters', 'colors', 'Stergios Delialis Designer', 'Amphitheater', 'Ανοιχτό θέατρο', 'Ανοιχτό θεατράκι', 'Κτίριο Μ2', 'Αμφιθέατρο Θέρμης', 'Τομέας Επιστήμης και Τεχνολογίας Τροφίμων', 'Ε.Κ.Α.Β.'],
  },
  patra: {
    names: {
      'Λιθογραφείον': 'Θέατρο Λιθογραφείον', 'Θεατρο Όροφως': 'Θέατρο Όροφως', Act: 'Θέατρο Ακτ', Royal: 'Θέατρο Ρουαγιάλ', 'Δημοτικό Περιφερειακό θέατρο Πάτρας': 'Δημοτικό Περιφερειακό Θέατρο Πάτρας', 'CASA DI FARO': 'Casa di Faro',
      'HOTEL APOLLON': 'Hotel Apollon', 'Achaia Blue Bay AE': 'Achaia Blue Bay', 'ΕΛΠΙΔΑ "Ογκολογικό Ίδρυμα"': 'Ογκολογικό Ίδρυμα Ελπίδα', ΤΖΑΚΙ: 'Ξενοδοχείο Τζάκι', '409 Γ.Σ. Νοσοκομείο': 'Τετρακόσια εννιά, Στρατιωτικό Νοσοκομείο',
      'Καραμανδάνειο Νοσοκομείο παίδων': 'Καραμανδάνειο Νοσοκομείο Παίδων', 'Εστίες': 'Φοιτητικές Εστίες', 'Θρύλοι Της Ελληνικής Μυθολογίας': 'Θρύλοι της Ελληνικής Μυθολογίας',
    },
    streets: {},
    kinds: { hotel: [/h[oô]tel|ξενοδοχείο|suites|palace|inn\b|apartments|pension|bay|beach|casa/i, 'Ξενοδοχείο'], theatre: [/θ[εέ]ατρ|ωδείο|πολυχώρος|γραμμές/i, 'Θέατρο'], cinema: [/θέατρο|σινέ|κινηματογράφος/i, 'Σινεμά'] },
    // rooms and halls of the two universities, flats to let, the old museum that has moved, and the names of chains
    skip: ['Μεγάλο Αμφιθέατρο Πα.Πελ.', 'Μικρό Αμφιθέατρο Πα.Πελ.', "Πτέρυγα Ζ'", 'Κεντρικό κτήριο Πολυτεχνικής Σχολής ΠΑ.ΠΕΛ.', 'Τμήμα Διοίκησης Τουρισμού', 'Τμήμα Διοικητικής Επιστήμης & Τεχνολογίας', 'Τμήμα Νοσηλευτικής', 'Τμήμα Θεατρικών Σπουδών', 'Πρυτανεία, Κτίριο Α', 'Τμήμα Φιλοσοφίας',
      'Τμήμα Αρχιτεκτόνων Μηχανικών', 'Τμήμα Ιστορίας - Αρχαιολογίας', 'Hamlet Student Flats', 'Αρχ. Μουσείο Πατρών', 'Village', 'TrabaΛa', 'Νοσημάτων Θώρακος', 'Moxy Hotel (Patras Marina)', 'Airotel Patras Smart', 'Απόλλωνας'],
  },
  larissa: {
    names: {
      'Hotel Park': 'Ξενοδοχείο Παρκ', 'Hotel Asteras': 'Ξενοδοχείο Αστέρας', 'Dionissos Hotel': 'Ξενοδοχείο Διόνυσος', 'Larissa Imperial Hotel': 'Λάρισα Ιμπέριαλ', 'Ambassadeur': 'Αμπασαντέρ', 'Πανθεον': 'Πάνθεον', 'Διεθνες': 'Διεθνές',
      'VICTORIA Cinemas': 'Βικτώρια', 'Μουσείο κούκλας Λάρισας': 'Μουσείο Κούκλας', 'Δημοτικό Θέατρο Ο.Υ.Η.Λ.': 'Δημοτικό Θέατρο Ουήλ',
    },
    streets: {},
    kinds: { hotel: [/hotel|ξενοδοχείο|palace/i, 'Ξενοδοχείο'], cinema: [/σινέ/i, 'Σινεμά'] },
    // a doctor's surgery, and what passengers ask for already as a place that everybody knows
    skip: ['Παθολογικό ιατρείο', 'Μουσείο Εθνικής Αντίστασης', 'Μουσείο Σιτηρών και Αλεύρων', 'Γενικό Νοσοκομείο Λάρισας', "Β' Αρχαίο Θέατρο Λάρισας", 'Στάδιο Αλκαζάρ'],
  },
  volos: {
    names: {
      '1910 Lifestyle Hotel': 'Nineteen Ten Lifestyle Hotel', 'ΑΡΓΩ': 'Ξενοδοχείο Αργώ', 'Aegli hotel': 'Aegli Hotel', 'Stevalia Hotel & Spa': 'Stevalia Hotel and Spa',
      'Βυζαντινό Μουσείο': 'Βυζαντινό Μουσείο της Μακρινίτσας', 'ΠΙνακοθήκη Χρυσούλας Ζιώγα': 'Πινακοθήκη Χρυσούλας Ζιώγα', 'Θερινό Δημοτικό Θέτρο Μελίνα Μερκούρη': 'Θερινό Δημοτικό Θέατρο Μελίνα Μερκούρη', 'θεατράκι του Αναύρου': 'Θεατράκι του Αναύρου',
    },
    streets: {},
    kinds: { hotel: [/hotel|ξενοδοχείο|palace|resort|escape|xenia|archontiko|αρχοντικό|ξενώνας/i, 'Ξενοδοχείο'] },
    // what passengers ask for already as a place that everybody knows, halls and departments of the university, the name of a chain, a square that is mapped as a theatre, and two hotels of one name and one whose name is that of a family
    skip: ['Αθανασάκειο Αρχαιολογικό Μουσείο', 'Εντομολογικό Μουσείο Βόλου', 'Λαογραφικό Μουσείο Κίτσου Μακρή', 'Μουσείο Θεόφιλου (οικία Κοντού)', 'Μουσείο Μεταξουργείου Αφών Ετμεκτζόγλου', 'Μουσείο Πλινθοκεραμοποιίας', 'Μουσείο Πόλης Βόλου',
      'Δημοτικό Θέατρο Βαγγέλης Παπαθανασίου', 'Θέατρο "Παλιάς Ηλεκτρικής"', 'Αρχαίο Θέατρο Δημητριάδας', 'Ciné Αχίλλειον', 'Εξωραϊστική', 'Γεν. Νοσοκομείο Βόλου "Αχιλλοπούλειο"', 'Πανθεσσαλικό Στάδιο', '"Τάκης Συνετόπουλος"', 'Παντελής Μαγουλάς', 'Niki Volou F.C.',
      'Πανεπιστήμιο Θεσσαλίας', 'Σχολή Γεωπονικών Επιστημών Πανεπιστημίου Θεσσαλίας', 'Τμήμα Οικονομικών Πανεπιστημίου Θεσσαλίας', 'Τμήμα Αρχιτεκτόνων Μηχανικών', 'Τμήμα Πολιτικών Μηχανικών', 'Τμήμα Μηχανολόγων Μηχανικών', 'Τμήμα Ηλεκτρολόγων Μηχανικών και Μηχανικών Υπολογιστών',
      'Τμήμα Μηχανικών Χωροταξίας, Πολεοδομίας και Περιφερειακής Ανάπτυξης', 'Θεατράκι Πολυτεχνικής Σχολής', 'Village Cinemas', 'Πλατεία Ντε Κίρικο', 'Φιλοξενία', 'Καραγιάννη'],
  },
};
// without this its passengers would ask for hotels and streets of Athens, and nobody would notice before all of it is recorded
if (CITY.files && !ELSEWHERE[CITY.id]) throw new Error(`tools/asked.ts knows no names of ${CITY.id}: it needs an entry in ELSEWHERE`);
const OWN = ELSEWHERE[CITY.id], [NAMED, STREET] = OWN ? [OWN.names, OWN.streets] : [NAMES, STREETS];
/** Who has said it already, words and voice: with a few more addresses on the map every one after them would fall to another voice, and all of them would have to be recorded again. */
const HAD = new Map(OWN ? Object.entries(JSON.parse(readFileSync(new URL(`../src/cities/${CITY.id}/asked.json`, import.meta.url), 'utf8'))).flatMap(([who, said]) => Object.keys(said as object).map((text) => [text, who] as const)) : []);
const capital = (w: string) => w[0] + w.slice(1).toLowerCase(), greek = /^\p{Script=Greek}/u;
const kind = (name: string, what: string) => { const [has, word] = OWN?.kinds[what] ?? []; return word && !has!.test(name) ? `${word} ${name}` : name; };
const said = (name: string) => NAMED[name] ?? name.replace(/ \([^)]*\)$|, (Autograph|Curio) Collection.*$|["«»…]/g, '').replace(/ [–/] /g, ', ').replace(/ - /g, ' ').replace('&', greek.test(name) ? 'και' : 'and').replace(/(?<![\p{L}'])\p{Lu}{3,}(?!\p{L})/gu, capital);

const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/${f}.json`, import.meta.url), 'utf8')), sheet = (n: string) => ({ graph: read(`${n}/graph`), places: read(`${n}/places`), stops: read(`${n}/stops`) });
/** Always the same order, whatever comes to the map or goes: what stays keeps its recording. */
const by = (text: string) => parseInt(createHash('sha1').update(text).digest('hex').slice(0, 8), 16);

/** The edges of the one street that people mean by a name. No town is said with an address here, and where three towns each have their Venizelou nobody would know which is meant:
    such a name is left out, unless one of them is by far the longest, as Egnatia is. */
function meant(nav: any): Set<number> {
  const NEAR = 400, MOST = 0.6, TIMES = 3, root = new Map<string, string>(), find = (n: string): string => (root.get(n) === n ? n : (root.set(n, find(root.get(n)!)), root.get(n)!));
  const named = nav.edges.filter((e: any) => nav.names[e.name]?.[0]), end = (e: any, n: number) => `${e.name} ${n}`;
  for (const e of named) for (const n of [e.a, e.b]) root.has(end(e, n)) || root.set(end(e, n), end(e, n));
  for (const e of named) root.set(find(end(e, e.a)), find(end(e, e.b)));
  type Part = { edges: number[]; pts: [number, number][]; len: number };
  const streets = new Map<number, Map<string, Part>>(), out = new Set<number>();
  for (const e of named) {
    const of = streets.get(e.name) ?? streets.set(e.name, new Map()).get(e.name)!, k = find(end(e, e.a)), part = of.get(k) ?? of.set(k, { edges: [], pts: [], len: 0 }).get(k)!;
    part.edges.push(e.i), part.pts.push(...e.pts), (part.len += e.len);
  }
  const close = (a: Part, b: Part) => a.pts.some((p) => b.pts.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < NEAR));
  for (const of of streets.values()) {
    const parts = [...of.values()], places: Part[][] = []; // the two sides of an avenue, and what a square cuts in two, are one place
    for (const part of parts) {
      const [first, ...more] = places.filter((l) => l.some((o) => close(o, part)));
      if (!first) places.push([part]);
      else { first.push(part); for (const l of more) first.push(...l), places.splice(places.indexOf(l), 1); }
    }
    const long = places.map((l) => l.reduce((s, o) => s + o.len, 0)), all = long.reduce((s, m) => s + m, 0), [most, next = 0] = [...long].sort((a, b) => b - a);
    if (most >= all * MOST && most >= next * TIMES) for (const o of places[long.indexOf(most)]) for (const i of o.edges) out.add(i);
  }
  return out;
}

/** Is a place in the part that came to the map of Athens later (tools/west.mjs)? Nothing there is recorded yet, so nobody asks for it, and all others keep their voice. */
const later = (x: number, z: number) => !!WEST && x / 10 >= WEST.x0 && x / 10 < WEST.x0 + (WEST.nx - 1) * 25 && z / 10 >= WEST.z0 && z / 10 < WEST.z0 + (WEST.nz - 1) * 25;

/** What has to be there, each line with the voices that say it. */
export async function asked(): Promise<Line[]> {
  Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), location: new URL('http://localhost/?q=light') }); // some of what is read here thinks it is in a page
  const { Nav } = await import('../src/game/nav.js'), { both } = await import('../src/game/sheets.js'), { called } = await import('../src/game/way.js');
  const { graph, places } = OWN ? (await import('./whole.mjs')).whole() : both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places) as any, line = (text: string, read: string, voices: string[]): Line => ({ el: text, en: '', tourist: false, old: false, by: voices, ...(read !== text && { aloud: read }) });
  const read = (text: string) => aloud(text, false, CITY.id), here = OWN && meant(nav);

  const names = new Map<string, Line>();
  for (const l of nav.places.landmarks.filter(goes)) {
    if (OWN?.skip.includes(l[0]) || later(l[4], l[5])) continue;
    const [street] = called(nav.names[l[3]]), text = named(asksPlace(l[0], street));
    names.set(text, line(text, read(named(asksPlace(kind(said(l[0]), l[2]), STREET[street] ?? street))), PAIRS[by(l[0]) % 2]));
  }

  type Door = { text: string; big: boolean; south: boolean };
  const doors = new Map<string, Door | null>();
  for (const [name, no, x, z, e, , , , t] of nav.places.addresses) {
    if (later(x, z)) continue;
    const [street] = nav.names[name], at = town(nav.towns?.[t], x / 10, z / 10)?.[1], south = t !== undefined;
    if (!/^\d{1,3}$/.test(no) || !/^[Α-ΩΆΈΉΊΌΎΏα-ωάέήίόύώϊϋΐΰ ]{4,}$/.test(street) || !street.split(' ').every((w: string) => w.length < 4 || /[άέήίόύώΐΰΆΈΉΊΌΎΏ]/.test(w)) || /^(Πλατεία|Παράδρομος) /.test(street) || (south && !at) || (here && !(here.has(e) && nav.edges[e].name === name))) continue; // names that no voice reads right, and those that need another word before them
    const text = named(asksDoor(street, no, at));
    doors.set(text, doors.has(text) ? null : { text, big: nav.edges[e].cls < 4, south }); // two of the same name: nobody would know which
  }
  const all = [...doors.values()].filter((d) => d !== null).map((d) => [by(d.text), d] as const).sort((a, b) => a[0] - b[0]).map((r) => r[1]), some = new Map<string, string>();
  for (const south of [false, true]) {
    const here = all.filter((d) => d.south === south), [big, every] = DOORS[south ? 'south' : 'centre'];
    for (const [v, who] of VOICES.entries()) {
      const mine = [...here.filter((d) => HAD.get(d.text) === who), ...here.filter((d, i) => !HAD.has(d.text) && i % VOICES.length === v)], first = mine.filter((d) => d.big).slice(0, big);
      for (const d of [...first, ...mine.filter((d) => !first.includes(d)).slice(0, every - big)]) some.set(d.text, who);
    }
  }
  const { errands } = await import('./errands.mjs');
  return [...names.values(), ...[...some].map(([text, who]) => line(text, read(text), [who])), ...errands(nav).map(({ text, row }) => line(text, read(text), [row[7]]))];
}
