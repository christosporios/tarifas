// London, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs.
// Mirrored: x goes WEST here (src/side.js), so Moscow Road has a positive x and Trafalgar Square a negative one.
import { readFileSync } from 'node:fs';
import { central } from '../../src/cities/london/central.js';
import * as G from '../geo.mjs';
import { bays, park } from './london-bays.mjs';
import { marks, told } from './london-marks.mjs';
import fs from 'node:fs';
import { BRIDGE, LANDMARKS } from './london-landmarks.mjs';
import { PARTS } from './london-towers.mjs';
import { fenced, iron } from './london-park.mjs';
import { furnish, things } from './london-street.mjs';
import { board, food } from './london-names.mjs';
import { known } from './london-known.mjs';
import { TALL } from '../../src/cities/london/trees.js';
import { afloat, lids, river } from './london-river.mjs';

/** How many floors a house has, in quarters of a floor (0 to z), a letter for each square of 250 m, by tools/planet/heights.py with LEFT=1. See thessaloniki.mjs. */
const FLOORS = `
fggfhihhfjrqllkmmlkikmigihjilmmlijjllkljikkklkjklkighknwzzjhhhikkhhi
hgggghhhfiqjjllilljfhjhhhjmmjlnnlijjkkkjifgikjijkkklljjpypihhhikjfhk
gggikkikhgggiihhikjgfhhhhinkjhjjiikkjjjjkhghihhklkkmkhefggkjhffffgkk
ggggkomjhgghihfiiijnjhhhjlqojihiijkkkifimkjijiihkjklieeghhigggffgghj
gggggikighhhgjggjklljgegikpnmonjjkijkhgimkijjlmikjkgeeegkgffffffffgg
hggggigdfihffihhijlljifhhjjjloplmkgjkikkijjikmnkkkihgegklhefffeeefhh
fggjjkfdijgffihhikkljkikjhjikkijmkjlljljjjkjknlkljjjgefgknieeefffghh
ghsnkkohehfffihihjjjjjjnlhjkjjjjmolkkjnomihjkjijmjjlifhfkmgeeegehigh
gkxzummecfhgikiljjigjmjmliihiigiinmijjonkhimnkkilillkkliiifeeffeigfg
jnwzznlgdihgjkkkjjiggnijijhgjkghhjkkhhhkkiikmmkknlklljiijghgffefffff
jktxxihlmlgfhhikijgfghiijijihjfijjkpnjjmkeiknpkimkkjiikiihigeeegeefg
ghjtupprolfehjhkjjigjikhmjikjjijkkntsolmkkkkkphefhilklhhggifeeffffgg
hjhklmopljighjjjjhfiljmmtlikjmjkkknwzuljjmklkqnhghhkmkgjigggeffffffg
hnqpjjmmkiijijkhhiijljkmtqjigjijlknvwrlhklkhjqqjhkikmmjjjgfgfffgffff
hljlommlhhhjnmjijmmllkjksskkgjkkllnrpmnlkigffpsnknolkmklnkhgfiffgfff
gfimsnmmjhghmolmknnkjkmlprqslkllppkmokmmiheddglkkmnlmmmjkkhfgggfgief
jjnromikkifirolkjllkklmkknnsolllnnmppmmnjhbbchortnkllllikigghggggedc
mltpijjjiggholkijilmllknlnkpnllmkknqppmokiedfnpnnjlpnkmkgijhjifhgdcb
iglqlghiikkjjhkjjjmilklnnnmqqlklokloqnmmnkjjmmmjlmnpklnmiililfeiifcb
ddktpjhhikjjkijjlmnhkmqmprprpnnoqosooqonolimnmmkmmkjllonjhjkkfdggged
ccjqlqkmnljhikjjmlllklqsuxsonmoomoxqklnoohknomlonqpmlkkoljjlihghgdfe
eflihlnqoljkijjlpolmjlmqusrooorqoqsommporlnooonmmmpprnmnlkkligdffege
kllikqrsnlljjjkkonloqputpqrposwsornnqpprqpqoomoplnooqpnkkljjhgdeeefe
nnmkjknnoookjlkjlkkoutxypsqpmmqpsvononppqonmnpolkomsqnmiikjhfhhhihfd
utqljghjlnoonnnljijmqtvyurqqnnpostpnpppoppmnnnoljommqimjknjhfhjjigdd
uvtqlijjiknmnomljjoxumkuwupsspsnoqppoponpkmmpffhjoonokkjjhhhhhkjfede
vzztrrqpmjhfiklmmjkrqjinokirtrrknnnppsqpsoopkdegjjjhdfihkjigghiihihg
tutqzzzupljfgiilmkjknnpqpmlmopomplinljpoqqqommmomkkkkjjhkhhjiijheffe
rompzyurrpnjhhfilljnromkpnnlkpklnmimnnmkhnnpoqmppmnnnmhhihfjkhjhihff
ehnmnsslromiimkiljhmolmmnlnkipnknqoklqrsmmklmpmlomnkhjojkjjigfigffef
gjpkjrqkpplglsojjifjmikmlklkkpmkmnkjltuuoolmnmomhkmmijihgjjkhfigedee
iklikolkmnjgjpoiijgiiiiiiknorpillloqponnqomplkhjjljlnjkigjmjgfgigeff
rjigjklnphkonyzrnmffhiilompspkgkjksqqonlppmlkljijljkkjjlkkkkigiokggg
zijkijknqhjmksztsvffhhkmqnqpokkmllvsoonmnnlhjigijkilkkkmliklhfmmhhii
uijjhjjjkhhifhsqsrjhihkkjmtpmjjklnsznopnnmliijigfhihhkjjkkkmgdglhghi
jfhjjmlspkjjhgllijhjlhijhlnnkgikoolzztztronkfhhhjiihiimmnmjihhinhhgf
gddhqwvursqiijiljijkjhghhikljijloljsxxzwvzzkhilkhihjkjikjljjjghkkief
iegipzumozvifhgiggjkjkkghklkkkklkikloxzzzzznhinmjjjijjklljiijhijifef
igjhlusiiroedgggfghiiljfgllkjilkkjljmswpotxogjnmihhgjjlnlkijhhiiheef
eilkksoihkjfefhhhgggijiihgjmhgikkkklvyrjjlmlimnnjikiffkkjjlffgijhede
dikkljkijllkjjjhhihhhjlnkeiljhhlkjjluvjijmljkkksrlqpgfijhljghhijigfg
chjllhikolikkjiggljhhllkefjkkiikjijknnifgihjmjhjkoslfghijjkhhghjjggf
efijriffkjgjkkjgfhggdjjhhhiiighhjmmjkliifedfliffqzzkghiihhkkghjiigff
fgihnhghhihihkfghgijggjiiiggkijiknniikijhggggfehszztijiijjknmjijiggf
ikjjmkhggigiilifhhjkggiiikhfhhllkjjilljoljjkigfhkpxylljijjkimijkighh
llkkrokghhiggghhhggfgggijiffhgigeiiiikkoliijhifhiknssnkkmjheghgjkigg
ipjjniefihgfeeeihgihhgiihgfffefdehkjillmkiihhiggkljkfijljijkjigghihf
kmljjffgigffhgfgigjkjhiiffgfffiffhhjkmkjihijkkjjjihhhgjjhiormhfeefff`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return Math.min(6, (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b);
}

/** [name on the map, kind, how a passenger says it in Greek, in English, where] */
const FAMOUS = [
  ['Greek Orthodox Cathedral of St Sophia', '', 'στην Αγία Σοφία, στη Moscow Road', 'Saint Sophia, the Greek cathedral', [51.51188, -0.19035]],
  ['Trafalgar Square', '', 'στην Τραφάλγκαρ', 'Trafalgar Square', [51.50804, -0.12807]],
  ['Marble Arch', '', 'στο Μαρμπλ Αρτς', 'Marble Arch', [51.51316, -0.15895]],
  ['The Ritz London', '', 'στο Ριτζ', 'the Ritz', [51.50707, -0.14153]],
  ['Piccadilly Circus', '', 'στο Πικαντίλι Σέρκους', 'Piccadilly Circus', [51.51005, -0.13449]],
  ['Speakers’ Corner', '', 'στη γωνία των ρητόρων, στο Χάιντ Παρκ', 'Speakers’ Corner', [51.51263, -0.15951]],
  ['Queensway', '', 'στο Κουίνσγουεϊ', 'Queensway station', [51.51045, -0.18715]],
  ['Lancaster Gate', '', 'στο Λάνκαστερ Γκέιτ', 'Lancaster Gate station', [51.51174, -0.17557]],
  ['London Paddington', 'station', 'στον σταθμό του Πάντινγκτον', 'Paddington station', [51.51609, -0.17694], [51.51570, -0.17560]],
  ['Selfridges', '', 'στα μεγάλα μαγαζιά της Όξφορντ', 'the big shops on Oxford Street', [51.51443, -0.15279]],
  ['Royal Academy of Arts', '', 'στη Βασιλική Ακαδημία', 'the Royal Academy', [51.50936, -0.13945]],
  ['Hyde Park Corner', '', 'στο Χάιντ Παρκ Κόρνερ', 'Hyde Park Corner', [51.50270, -0.15270]],
  ['Royal Albert Hall', '', 'στο Ρόιαλ Άλμπερτ Χολ', 'the Royal Albert Hall', [51.50100, -0.17744]],
  ['National Gallery', '', 'στην Εθνική Πινακοθήκη', 'the National Gallery', [51.50887, -0.12834]],
  ['Buckingham Palace', '', 'στα ανάκτορα του Μπάκιγχαμ', 'Buckingham Palace', [51.50110, -0.14120]],
  ['Big Ben', '', 'στο Μπιγκ Μπεν', 'Big Ben', [51.50080, -0.12450]],
  ['Westminster Abbey', '', 'στο Αβαείο του Ουέστμινστερ', 'Westminster Abbey', [51.49990, -0.12870]],
  ['London Waterloo', 'station', 'στον σταθμό του Γουότερλου', 'Waterloo station', [51.50330, -0.11370]],
  ['London Victoria', 'station', 'στον σταθμό της Βικτόρια', 'Victoria station', [51.49620, -0.14390]],
  ['London King’s Cross', 'station', 'στο Κινγκς Κρος', 'King’s Cross', [51.53030, -0.12310]],
  ['St Pancras International', 'station', 'στο Σεντ Πάνκρας', 'St Pancras', [51.52960, -0.12600]],
  ['London Euston', 'station', 'στον σταθμό του Γιούστον', 'Euston station', [51.52730, -0.13280]],
  ['London Liverpool Street', 'station', 'στον σταθμό της Λίβερπουλ Στριτ', 'Liverpool Street station', [51.51780, -0.08130]],
  ['London Bridge', 'station', 'στο Λόντον Μπριτζ', 'London Bridge station', [51.50460, -0.08630]],
  ['British Museum', '', 'στο Βρετανικό Μουσείο, στα Μάρμαρα', 'the British Museum', [51.51870, -0.12690]],
  ['Covent Garden', '', 'στο Κόβεντ Γκάρντεν', 'Covent Garden', [51.51170, -0.12330]],
  ['Leicester Square', '', 'στη Λέστερ Σκουέαρ', 'Leicester Square', [51.51050, -0.13010]],
  ['St Paul’s Cathedral', '', 'στον Άγιο Παύλο', 'St Paul’s', [51.51300, -0.09930]],
  ['Bank of England', '', 'στην Τράπεζα της Αγγλίας', 'the Bank of England', [51.51350, -0.08880]],
  ['Tower of London', '', 'στον Πύργο του Λονδίνου', 'the Tower of London', [51.50990, -0.07630]],
  ['Tower Bridge', '', 'στη Γέφυρα του Πύργου', 'Tower Bridge', [51.50400, -0.07620]],
  ['The Shard', '', 'στον ουρανοξύστη που μοιάζει με γυαλί σπασμένο', 'the Shard', [51.50450, -0.08650]],
  ['Borough Market', '', 'στην αγορά του Μπόροου', 'Borough Market', [51.50550, -0.09100]],
  ['Tate Modern', '', 'στην Τέιτ Μόντερν', 'the Tate Modern', [51.50690, -0.09930]],
  ['London Eye', '', 'στη μεγάλη ρόδα', 'the London Eye', [51.50270, -0.11880]],
  ['Battersea Power Station', '', 'στο παλιό εργοστάσιο, στο Μπάτερσι', 'Battersea Power Station', [51.48200, -0.14450]],
  ['Harrods', '', 'στα μεγάλα μαγαζιά στο Νάιτσμπριτζ', 'the big shop in Knightsbridge', [51.49940, -0.16320]],
  ['Natural History Museum', '', 'στους δεινόσαυρους, στο Σάουθ Κένσινγκτον', 'the Natural History Museum', [51.49540, -0.17640]],
  ['Victoria and Albert Museum', '', 'στο Βικτόρια και Άλμπερτ', 'the V&A', [51.49540, -0.17180]],
  ['Sloane Square', '', 'στη Σλόουν Σκουέαρ', 'Sloane Square', [51.49250, -0.15700]],
  ['Camden Market', '', 'στο παζάρι του Κάμντεν', 'Camden Market', [51.54130, -0.14600]],
  ['Abbey Road', '', 'στη διάβαση των τεσσάρων, στην Άμπεϊ Ρόουντ', 'the crossing on Abbey Road', [51.53200, -0.17730]],
  ['London Zoo', '', 'στον ζωολογικό κήπο', 'London Zoo', [51.53480, -0.15140]],
  ['Canary Wharf', '', 'στο Κανάρι Γουόρφ', 'Canary Wharf', [51.50490, -0.01950]],
  ['Cutty Sark', '', 'στο καράβι, στο Γκρίνουιτς', 'the Cutty Sark', [51.48200, -0.00980]],
  ['Brixton', '', 'στο Μπρίξτον', 'Brixton station', [51.46250, -0.11490]],
  ['Emirates Stadium', '', 'στο γήπεδο της Άρσεναλ', 'the Arsenal', [51.55350, -0.10820]],
  ['Shoreditch High Street', '', 'στο Σόρντιτς', 'Shoreditch', [51.52330, -0.07550]],
];

/** The signs that stand in London. Whoever may not stop learns it from the lines on the road; before a zebra there are its beacons; and most small streets give way by their lines alone. */
function sift(want) {
  const keep = want.filter((p, k) => {
    const q = G.rnd(Math.round(p.x * 4), Math.round(p.z * 4), 410);
    p.s = p.s.map(([kind, ...v]) => (kind === STOP && q > 0.06 ? [YIELD] : [kind, ...v]));
    const [kind, v] = p.s[0];
    return kind === YIELD ? q < 0.3 : kind === CROSSING || kind === NO_PARKING || kind === NO_STOPPING ? false : kind === SPEED ? q < (v > 40 ? 0.7 : 0.28) : true;
  });
  want.length = 0;
  for (const p of keep) want.push(p);
}
const STOP = 1, YIELD = 2, NO_PARKING = 5, NO_STOPPING = 6, SPEED = 7, CROSSING = 8; // tools/signs.mjs

/** Trees of the parks and squares that mappers have drawn stand; between them the streets are bare, but for the planes of the wide ones. */
export default {
  park, bays, marks, told, fenced, iron, rides: true, slabs: true, paved: central,
  /** Horse Guards Parade, from Horse Guards Road to the Horse Guards. */
  gravel: [[[-2058, 540], [-2070, 594], [-2076, 625], [-2090, 682], [-2130, 672], [-2204, 655], [-2192, 560], [-2180, 522], [-2120, 524]]], things, furnish,
  /** No arms over the road: a post on either side, black, and men in green and red on it. */
  lights: true,
  spelt: {}, latin: (name) => name,
  unbuilt: /(?!)/,
  /** What the map calls a building and is no house: the bridge that has a recipe, statues and memorials on their plinths, and the frames of old gasholders. */
  gone: (t, id) => afloat(t, id) || id === 'w162513945' /* the air shaft in New Palace Yard: a grating, no house */ || id === 'w1163732733' /* garages at a bend of Latchmere Street, half on the lane */ || id === 'w1516152878' /* the theatre at Marble Arch that stands for a few months */ || BRIDGE.ids.includes(id) || /^w3729659(57|63|64)$/.test(id) /* the steps of the Albert Memorial */ || t.tourism === 'artwork' || /^(memorial|monument|pillory|statue)$/.test(t.historic || '') || /^(obelisk|storage_tank|gasometer)$/.test(t.man_made || '') || t.building === 'gasometer' || t.surface === 'paving_stones',
  landmarks: LANDMARKS,
  parts: PARTS,
  /** Whatever is no office and not large is one of the terraces: brick or white stucco, built between 1780 and 1880 (src/cities/london/terrace.js). */
  old: () => true,
  storeys: (x, z, seed, area) => Math.max(2, Math.min(area >= 420 ? 8 : 6, Math.round(levels(x, z) - 0.4 + (area >= 420 ? 0.9 : 0) + (G.rnd(seed, 2) - 0.5) * 0.8 - (area < 45 ? 1.4 : 0)))),
  /** Nor are the large ones like those of Athens: terrace.js has hotels, stores and mansion blocks as well. */
  grand: () => false,
  block: (style, r) => style === 0 || (style === 2 && r < 0.72),
  low: () => false,
  shed: () => false,
  levels,
  land() {},
  mounds: [],
  tended: () => false,
  /** Streets without cars whose houses have shops all the same (tools/strolled.mjs): Gerrard Street, Carnaby Street, Covent Garden. */
  strolled: JSON.parse(readFileSync(new URL('./london-strolls.json', import.meta.url), 'utf8')),
  peaks: [['Moscow Road', 51.5119, -0.1893], ['Marble Arch', 51.5132, -0.1590], ['Hyde Park Corner', 51.5027, -0.1527], ['Trafalgar Square', 51.5080, -0.1281], ['King’s Cross', 51.5305, -0.1235], ['Camden', 51.5392, -0.1426], ['St Paul’s', 51.5135, -0.0985], ['Bank', 51.5133, -0.0888], ['Liverpool Street', 51.5180, -0.0815], ['Tower Bridge', 51.5055, -0.0754], ['Waterloo', 51.5035, -0.1130], ['Victoria', 51.4965, -0.1440], ['South Kensington', 51.4940, -0.1740], ['Elephant and Castle', 51.4945, -0.1005], ['Canary Wharf', 51.5050, -0.0195], ['Greenwich', 51.4815, -0.0095], ['Brixton', 51.4625, -0.1148], ['Hammersmith', 51.4925, -0.2235], ['Angel', 51.5322, -0.1058]],
  ridges: 0.0025,
  famous: FAMOUS,
  tall: /^(Park Lane)$/,
  /** London planes and limes; no olive, no palm, no bitter orange. */
  trees: { medians: false, swap: { 0: 5, 3: 2, 4: 5, 6: 7 },  mapped: true, lawn: true, sparse: 0.12, big: [1.15, 1.6], avenue: [0.72, 1], main: [0.7, 1], small: [0.5, 1], single: [0.7, 1], grove: [0, 0, 0, 0.75, 0.75], slim: 1 },
  rows: true,
  leafy: /^(Park Lane|Bayswater Road|The Mall|Victoria Embankment|Albert Embankment|Chelsea Embankment|Constitution Hill|Birdcage Walk|Highbury Place|Kennington Park Road|Holland Park Avenue)$/,
  kiosks: { none: true, many: 0, apart: () => 1e9 },
  /** Concrete in the middle of the roads that are like a motorway, steel on the other wide ones. No lane gives way for it. */
  divided: [
    { name: /^(Park Lane)$/, kind: 0 },
    { name: /^(Westway|Hammersmith Flyover|Marylebone Flyover|West Cross Route|East Cross Route|Blackwall Tunnel Northern Approach|Aspen Way|Limehouse Link)$/, kind: 32 + 128, fits: true, links: true },
    { name: /^(Talgarth Road|West Cromwell Road|Hendon Way|Upper Thames Street|Great West Road|Finchley Road)$/, kind: 0, fits: true },
  ],
  openAir: [],
  /** The wires are under the street. */
  poles: () => 0,
  buses: '',
  psv: false,
  steady: true,
  laned: true,
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {} },
  /** What stands on the pavements, by the dice of chunk-worker.mjs: a cabinet now and then. Motorcycles have bays on the road; the rest is where the map has it (london-street.mjs). */
  about: (r) => (r < 0.025 ? 0.2 : 1),
  signs: { sift, places: {
    westend: ['West End', 'West End', -0.1320, 51.5105, /^West End/i], marble: ['Marble Arch', 'Marble Arch', -0.1590, 51.5132, /^Marble Arch/i], paddington: ['Paddington', 'Paddington', -0.1755, 51.5160, /^Paddington/i],
    notting: ['Notting Hill', 'Notting Hill', -0.1960, 51.5090, /^Notting Hill/i], victoria: ['Victoria', 'Victoria', -0.1480, 51.4970, /^Victoria/i], knights: ['Knightsbridge', 'Knightsbridge', -0.1620, 51.5015, /^Knightsbridge/i],
    city: ['The City', 'The City', -0.0890, 51.5133, /^(The )?City$/i], cross: ['King’s Cross', 'King’s Cross', -0.1235, 51.5305, /^King.?s Cross/i], waterloo: ['Waterloo', 'Waterloo', -0.1130, 51.5035, /^Waterloo/i], tower: ['Tower Bridge', 'Tower Bridge', -0.0754, 51.5055, /^Tower/i],
    elephant: ['Elephant & Castle', 'Elephant & Castle', -0.1005, 51.4945, /^Elephant/i], camden: ['Camden', 'Camden', -0.1426, 51.5392, /^Camden/i], islington: ['Islington', 'Islington', -0.1058, 51.5322, /^(Islington|Angel)/i], hammer: ['Hammersmith', 'Hammersmith', -0.2235, 51.4925, /^Hammersmith/i],
    chelsea: ['Chelsea', 'Chelsea', -0.1690, 51.4870, /^Chelsea/i], brixton: ['Brixton', 'Brixton', -0.1148, 51.4625, /^Brixton/i], docks: ['Docklands', 'Docklands', -0.0195, 51.5050, /^(Docklands|Isle of Dogs|Canary)/i], greenwich: ['Greenwich', 'Greenwich', -0.0095, 51.4815, /^Greenwich/i], shore: ['Shoreditch', 'Shoreditch', -0.0780, 51.5260, /^Shoreditch/i],
  }, avenues: [
    [/^Bayswater Road$/, 'westend notting marble'], [/^Park Lane$/, 'victoria marble knights'], [/^Piccadilly$/, 'westend knights'], [/^(Edgware Road|Sussex Gardens)$/, 'paddington marble'], [/^(Knightsbridge|Kensington Road)$/, 'westend knights'],
    [/^(Marylebone Road|Euston Road|Pentonville Road)$/, 'paddington cross islington'], [/^City Road$/, 'islington shore city'], [/^(Victoria Embankment|Upper Thames Street|Lower Thames Street)$/, 'westend city tower'], [/^(Cromwell Road|Talgarth Road|Brompton Road)$/, 'hammer knights westend'], [/^(Chelsea Embankment|Grosvenor Road|Millbank)$/, 'chelsea westend'],
    [/^(Old Kent Road|New Kent Road|New Cross Road)$/, 'elephant greenwich'], [/^(Kennington Park Road|Brixton Road|Kennington Road)$/, 'elephant brixton waterloo'], [/^(Commercial Road|The Highway|East India Dock Road|Aspen Way)$/, 'city docks'], [/^(Tower Bridge Road|Jamaica Road)$/, 'tower elephant greenwich'], [/^(Camden High Street|Camden Road|Hampstead Road)$/, 'camden westend cross'], [/^(Upper Street|Holloway Road|Essex Road)$/, 'islington city'], [/^(Kingsland Road|Shoreditch High Street|Bishopsgate)$/, 'shore city'], [/^(Shepherd’s Bush Road|Hammersmith Road|Kensington High Street)$/, 'hammer knights'],
  ] },
  courts: [],
  /** Four kilometres of motorway on stilts, past the windows of Notting Hill. */
  raised: { names: ['Westway'], high: 7, grade: 0.05 },
  /** Metres: the towers of the City and of Canary Wharf are as high as they are. */
  /** What stands under the Westway, Waterloo Bridge and London Bridge: no higher than their roads. */
  beneath: ['w590743945', 'w658688686', 'w658688685', 'w150702283', 'w358557794', 'w358521657', 'w526221246', 'w20206484', 'w782900509', 'w781821669', 'w781821670'],
  highest: 320,
  /** The trees on the list of the Greater London Authority: [..., kind, how far apart, how large in hundredths of the model]. Where it has only a range of ten metres they still differ a little. */
  counted: (list) => list.map(([lat, lon, kind, high], i) => (kind === 7 && Math.abs(high) >= 4.5 ? [lat, lon, 8, high, i] : [lat, lon, kind, high, i])) /* a holm oak or a holly as high as that has a trunk */.map(([lat, lon, kind, high, i]) => [lat, lon, kind, 1.6, Math.round(Math.max(22, Math.min(230, (Math.abs(high) * (high < 0 || high % 2.5 === 0 ? 0.8 + 0.4 * G.rnd(i % 32749, 77) : 1) / TALL[kind]) * 100)))]),
  smooth: true, known, board, food,
  measured: 'heights.json', // the laser survey of the Environment Agency: tools/london-laser.py
  /** The tidal water: the Thames, Bow Creek and the docks. Its walls stand at least so many metres out of it. The canals and the lakes of the parks lie higher, each on its own. */
  trunks: 'both',
  /** One-way streets beside a ramp whose wall reaches into them: see athens.mjs. Piccadilly twice, at Hyde Park Corner, New Kent Road, Harrow Road, and by Bow Road. */
  besides: [[-652.8, 726, 0.9], [-750.5, 686.6, 0.5], [-4949.3, 1767.1, 0.9], [1035.5, -1096.5, 2.7], [-9904.2, -2283.7, 0.9]],
  limits: [5.8, 5, 6.6, 4.2], // metres: see tools/decks.mjs. The Westway is so low that the bridges and slip roads beside it would be drawn as one with it
  river: { walls: 3.4, railed: -1.2, /* bridges over ground lower than that have a railing and no wall */ of: (t, e) => (t.water === 'river' && (t.tidal === 'yes' || [59041962].includes(e.id))) || t.waterway === 'dock' || t.dock === 'yes' || /^(Shadwell Basin|Limehouse Basin|South Dock|Greenland Dock|Canada Water)/.test(t.name || '') },
  fast: () => false,
  wild: { suburbs: -99999, lawn: () => false, port: [] },
  boats: { rich: [], port: [0, 0, 0] },
  round: true,
  sunk: (t) => t.location === 'underground' || parseInt(t.layer) < 0,
  passable: true,
  /** Two lights one after the other in the same street, with room for three cars between them, that were never green together: four cars a minute got through at Queensway, and Bayswater Road stood from there to
      Notting Hill Gate (2 January 2027). Of 35 such pairs in the traffic model these six get clearly better with every seed tried, 8 to 50 % more cars, and no two streets that cross have green together for it. */
  swaps: [
    [1977, -26, 'Bayswater Road'], [2449, 56, 'Notting Hill Gate'], [-4963, -1787, 'City Road'], [1376, -4028, 'Finchley Road'], [2164, 5412, 'Swandon Way'], [-1241, -4659, 'Fortess Road'],
  ],
  /** Nothing stands on a lane. What is left over the streets that run under houses, and what stands in the river. */
  clear: (over, { els, P, H, file, log }) => { const all = JSON.parse(fs.readFileSync(file, 'utf8')).filter((l) => l.name !== 'Blackfriars Station'), /* that one is in london-river.mjs */ more = [...lids(over, H), ...river({ els, P })]; fs.writeFileSync(file, JSON.stringify([...all, ...more])); log('on the water and over the streets', more.length, 'squares'); },
};
