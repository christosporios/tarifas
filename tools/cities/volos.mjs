// Volos, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs.
import * as G from '../geo.mjs';
import { shown } from '../../src/cities/volos/nameless.js';
import { MOORED, SEAFRONT, SMALL } from '../../src/cities/volos/seafront-plan.js';
import { SQUARES, STREETS } from '../../src/cities/volos/squares-plan.js';
import { GROUNDS } from './volos-grounds.mjs';
import { LANDMARKS } from './volos-landmarks.mjs';
import { SPELT, latin } from './volos-names.mjs';
import { FAMOUS } from './volos-places.mjs';

const inside = (ring) => (x, z) => G.pointInRing(x, z, ring);
/** Blocks of flats from wall to wall, built after the earthquakes of 1955: from the sea to Αναλήψεως, between Κρίκη and Άγιος Κωνσταντίνος. */
const centre = inside([[-820, -330], [-620, -190], [-330, 20], [60, 290], [330, 440], [900, 400], [1100, 200], [900, -260], [420, -640], [-200, -640], [-560, -560]]);
/** The villages on the slope of Πήλιο: houses with roofs of tiles and slates. */
const VILLAGES = [[[2650, -4950], [3750, -4950], [3750, -4050], [2650, -4150]], [[3650, -4300], [4900, -4300], [4900, -2850], [3700, -2850]], [[2600, -3500], [3450, -3500], [3450, -2900], [2600, -2900]], [[3900, -2850], [4700, -2850], [4700, -2150], [3900, -2150]], [[1950, -2950], [3150, -2950], [3150, -1750], [1950, -1750]]].map(inside);
/** What is laid and planted by hand there: no tool may plant on it. */
const TENDED = [...Object.values(SQUARES), ...Object.values(SEAFRONT)].map(({ own }) => ({ own: own.reduce((r, v, k) => (k % 2 ? r.at(-1).push(v) : r.push([v]), r), []) })).map(({ own }) => ({ is: inside(own), box: [0, 1].flatMap((k) => [Math.min(...own.map((p) => p[k])), Math.max(...own.map((p) => p[k]))]) }));
const village = (x, z) => VILLAGES.some((v) => v(x, z));

/** How many floors a block of flats has, in quarters of a floor (0 to z), a letter for each square of 250 m, by tools/planet/heights.py. See thessaloniki.mjs. */
const FLOORS = `
9859aaaa7546998aa9998667766899a9669aaaaa99
688986999679aa9a867886566678ba9746aaaaaa99
458985765899bba9778986554456898659bbaaaa99
688aa9954a899bb979999765554665767abbaaaa99
887799978b898aa8889944454567766789aaa99ba9
8998787899989a678887444444687668aa9977abb9
9aa878ab99bcbb8788874444459aa77cdca9779aba
99a99bdebabcdddb9888844aba8997aadcc9999bbb
789babcecbdabeeb99bcbabbcb6765aacbb8789bbb
678aaachcbd9bcca99bdcbcbca86649aabb9479999
56989bcedbdeecbbbaeecbbcaaa9989abbbaaa9a99
5668bdghebciideccddecddc9aaaa999aa9bbbaa98
4567cfgkjbcheedcccbdgjeca9987798866aaa9999
7457befijedihhcegecglmeba87887689b9988aa99
889abbeiikijjjlifgjfhfcbbabbb978998689a878
88bcdcekkkjikgnkiimgedaabacdc978988789a445
989dfbekgfegkkkllkifgeabbacca769a8899999a6
99acbbdfiheffhhhikiigcaaabaa977998799999bb
abccbbeegeefedgcfjkkfeeaaaaa89a96477669abb
abba9acgjecdacdbglggeifcaa999aa844676689aa
88999bbcfaac9aaadhghhffdba9994444457789999
6888aceda9a8848aabhpnfeccaa94444449779a999
8589bccd9ca9944999gojdbbb446646ab9a999a999
947a987658cbb94879dgebab844797acb8a9994699
5578878a99b89999679bcba8547887bca9b998446c
556889aceb988964656aba86578887b97abaa876cc
54479aege99bb544456aa9768a888798abbbddb9bc
44449addb87bc6444bcba97aa99aaabbccdcegda99
754499bb877a99877abbbbbbb999abccdefgghgca8
699999bb9a8aaaaaaaabbbbbba9acdedeffggeeccb
58999bbbabcbbaaaaaabbbbbbaaceeeeffffeeffed
aaa899aaacedbbbaaaaabbbbbaceeefffeeebbcdec
cb97888acccddbbaaaaaabbbbbdeeffffgcaabccbb
cc977a9bddcbbccbbaaaabbbbdeeffffecbbbbbcba
ab668bcddeeeddccbbaaaabbceeffffecbbbbbbb99
a4679bcfecdeedddcbbaaabbdefffedbbbbbbbcdca
545abaadedcdddddddcbbaabdfffecbbbbbccddccb
986adbabbbbcdddddddcbbabefedcbbbbbccdccbbc
9988babbbbbcbcddcccdccbaeedcbbbbbbbbdcbbbc
4457aabbabddbbbccccccccbdcbbbbbbbbbbccbbbb
44459abbbcddbbbbbccccccccbbbbbbbbbbbbbbbbb`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const n = (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b;
  if (centre(x, z)) return Math.max(n + 0.8, 4.2); // the grid is narrow and slopes to the sea, and the satellite finds less there than photographs show
  return village(x, z) ? Math.min(n, 2.3) : Math.min(n, Math.hypot(x, z) < 1900 ? 4 : 3); // out there it takes trees and sheds for floors
}

/** Metres in the world as the latitude and longitude that `famous` takes. */
const at = (x, z) => [G.toLat(z), G.toLon(x)];

export default {
  spelt: SPELT, latin,
  unbuilt: /(?!)/, // all of them are in volos-landmarks.mjs, and need their walls
  landmarks: [...LANDMARKS, ...GROUNDS],
  old: village,
  grand: () => false,
  low: () => false,
  /** The one through Γορίτσα, on the road to Αγριά: see athens.mjs. */
  tunnels: [{ streets: [[2819, 361]], from: [2495, 317], to: [3140, 366] }],
  levels,
  land() {},
  mounds: [],
  tended: (x, z) => TENDED.some(({ is, box: [w, e, n, s] }) => x > w && x < e && z > n && z < s && is(x, z)),
  /** Streets without cars whose houses have shops all the same (tools/strolled.mjs). */
  strolled: STREETS,
  peaks: [['Άγιος Νικόλαος', ...at(0, 0)], ['Γορίτσα', ...at(2243, 697)], ['Μακρινίτσα', ...at(3180, -4576)], ['Πορταριά', ...at(4239, -3329)], ['Ψηλορράχη', ...at(-3822, 2234)], ['Άλλη Μεριά', ...at(2833, -1128)]],
  ridges: 0.0025,
  /** What passengers ask for: `places` in src/cities/volos/talk.js, by which tools and city server know them. */
  famous: FAMOUS,
  tall: /^(Αργοναυτών|Αναλήψεως|Πολυμέρη|Ιωλκού|Γρηγορίου Λαμπράκη|2ας Νοεμβρίου)$/,
  trees: { avenue: [0.4, 0.98], main: [0.2, 0.98], small: [0.1, 0.97], single: [0.4, 0.98], grove: [0.36, 0.44, 0.5, 0.66, 0.8] },
  rows: true,
  leafy: /^(Αναλήψεως|Αργοναυτών|Πολυμέρη)$/,
  kiosks: { many: 50, apart: (x, z) => 150 + 0.08 * Math.hypot(x, z) },
  divided: [
    { name: /^(Περιφερειακή Οδός Βόλου|Βελεστίνου - Βόλου|Συνδετήρια Οδός)$/, kind: 0 },
    { name: /^(Αθηνών|Λαρίσης|Γρηγορίου Λαμπράκη)$/, kind: 0 },
  ],
  openAir: [],
  /** Wooden poles: hardly any in the middle, many in the quarters round it and in the villages. */
  poles: (x, z) => (centre(x, z) ? 0 : 0.55),
  buses: 'ΚΤΕΛ',
  psv: false,
  steady: true,
  laned: true,
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {} },
  signs: {
    places: {
      centre: ['Κέντρο', 'Centre', 22.9470, 39.3615, /^(Β[όο]λος|Κ[έε]ντρο)$/i],
      port: ['Λιμάνι', 'Port', 22.9430, 39.3595, /Λιμ[άα]ν|Λιμ[έε]ν/i], larissa: ['Λάρισα', 'Larisa', 22.9000, 39.3760, /^Λ[άα]ρισα/i], athens: ['Αθήνα', 'Athina', 22.9170, 39.3150, /^(Αθ[ήη]να|Λαμ[ίι]α)/i],
      almyros: ['Αλμυρός', 'Almyros', 22.9150, 39.3140, /^(Αλμυρ[όο]ς|Ν[έε]α Αγχ[ίι]αλος)/i], pelion: ['Πήλιο', 'Pilio', 23.0230, 39.3400, /^Π[ήη]λιο|Τσαγκαρ[άα]δα/i], agria: ['Αγριά', 'Agria', 23.0157, 39.3377, /^Αγρι[άα]/i],
      portaria: ['Πορταριά', 'Portaria', 22.9986, 39.3906, /^Πορταρι[άα]|Χ[άα]νια|Ζαγορ[άα]/i], makrinitsa: ['Μακρινίτσα', 'Makrinitsa', 22.9863, 39.4018, /^Μακρ[ιυ]ν[ίι]τσα/i], alli: ['Άλλη Μεριά', 'Alli Meria', 22.9823, 39.3708, /^[ΆΑ]λλη Μερι[άα]/i],
      ionia: ['Νέα Ιωνία', 'Nea Ionia', 22.9325, 39.3748, /^Ν[έε]α Ιων[ίι]α/i], stadium: ['Πανθεσσαλικό', 'Stadium', 22.9317, 39.3875, /Πανθεσσαλικ[όο]|Στ[άα]διο/i], hospital: ['Νοσοκομείο', 'Hospital', 22.9608, 39.3519, /Νοσοκομε[ίι]ο/i],
      station: ['Σταθμός', 'Station', 22.9369, 39.3642, /^Σταθμ[όο]ς/i], ktel: ['ΚΤΕΛ', 'Bus Station', 22.9331, 39.3611, /^ΚΤΕΛ/i], pagases: ['Ν. Παγασές', 'N. Pagases', 22.9258, 39.3267, /Παγασ[έε]ς/i], alykes: ['Αλυκές', 'Alykes', 22.9267, 39.3239, /^Αλυκ[έε]ς/i], dimini: ['Διμήνι', 'Dimini', 22.9040, 39.3640, /^Διμ[ήη]νι/i],
    },
    avenues: [
      [/^Περιφερειακή Οδός Βόλου$/, 'larissa athens pelion centre'], [/^Λαρίσης$/, 'larissa athens centre'], [/^Βελεστίνου - Βόλου$/, 'larissa athens centre'], [/^Αθηνών$/, 'athens almyros pagases centre'],
      [/^Γρηγορίου Λαμπράκη$/, 'larissa athens centre'], [/^(Δημητριάδος|Πολυμέρη)$/, 'hospital agria pelion'], [/^Ιάσονος$/, 'port station ktel'], [/^Αναλήψεως$/, 'portaria larissa centre'], [/^Ιωλκού$/, 'portaria makrinitsa centre'],
      [/^Κωνσταντίνου Καρτάλη$/, 'portaria port centre'], [/^Βόλου - (Τσαγκαράδας|Νεοχωρίου)$/, 'agria pelion centre'], [/^Πηλίου$/, 'portaria makrinitsa centre'], [/^Βόλου - Άλλης Μεριάς$/, 'alli centre'], [/^2ας Νοεμβρίου$/, 'ionia larissa centre'], [/^(Σταδίου|Φυτόκου)$/, 'stadium ionia centre'], [/^Διμηνίου$/, 'dimini centre'], [/^Παπαδάκου$/, 'pagases alykes centre'],
    ],
  },
  courts: [],
  /** Roads without pavements: the ring road and the road to the motorway. */
  fast: (t) => /^(motorway|trunk)/.test(t.highway || '') && (/^motorway/.test(t.highway) || parseInt(t.maxspeed) >= 70),
  wild: { suburbs: -99999, lawn: () => false, port: [[-250, 420, 520]] },
  boats: { rich: [[486, 660, 260, 0.8], [5760, 2820, 140, 0.8]], port: [-530, 330, 235], moor: MOORED, small: SMALL },
  round: true,
  sunk: (t) => t.location === 'underground',
  passable: true,
  board: (name, kind) => (kind === 1 ? 'ΦΑΡΜΑΚΕΙΟ' : shown(name) && name),
};
