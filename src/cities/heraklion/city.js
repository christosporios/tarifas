// Heraklion: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
// One sheet, with the sea in it: from the beaches west of the city to Nea Alikarnassos, and from the harbour down to Knossos.
import quarters from './quarters.js';

export default {
  id: 'heraklion',
  of: 'ΗΡΑΚΛΕΙΟΥ', council: 'ΗΡΑΚΛΕΙΟΥ',
  /** The middle of the world, x = z = 0: a little north-west of the Lions, between Eleftherias Square and the sea. */
  lat: 35.339, lon: 25.133,
  /** x -6000..6000, z -1750..10250: 48 by 48 squares of 250 m. */
  x0: -6000, z0: -1750,
  centre: { sheet: [0, 0, 48, 48], far: [0, 0, 3] },
  south: null,
  yard: () => false,
  sea: true,
  /** The sea lies north of the city, not south as in Athens and Thessaloniki: tools/coast.mjs. */
  seaSide: 'north',
  /** As far as the hills round it go: Psiloritis to the south, the sea to the north. */
  land: { half: 30000, net: 512 },
  /** Silver-grey cabs, as most of them are there. */
  cab: { paint: 0xb9bec4, roof: null, line: [0.02, 0.03, 0.05], bonnet: 0xb2b8bf },
  poster: { cab: '#0e5a6b', ink: '#fff8ea', red: '#ff6b3d', warm: '#ffd24a' },
  /** Heraklion plates begin with HK; taxi plates with TA and a letter after them. */
  plates: { cars: 'HK', cabs: 'ABEZH' },
  late: false,
  quarters,
  /** The whole sheet as the small map shows it. */
  small: { x: -6000, z: -1750, size: 12000, picture: '/icons/heraklion.svg' },
  heart: { x: 60, z: 60, round: 900 },
  /** What its drivers name on their wireless, for whoever writes it down and whoever judges it (lib/talk/referee.ts): the city, where to meet, and streets and squares. */
  air: { city: 'Heraklion', meet: 'στα Λιοντάρια', names: ['Λιοντάρια', 'Καλοκαιρινού', 'Δικαιοσύνης', '25ης Αυγούστου', 'Ενετικό Λιμάνι', 'Κνωσός'] },
  /** Names passengers and drivers use for places in town, for whoever writes a passenger's words down (src/game/scribe.js). */
  heard: ['Λιοντάρια', 'Καλοκαιρινού', 'Δικαιοσύνης', '25ης Αυγούστου', 'Ενετικό Λιμάνι', 'Κνωσός', 'Κνωσό', 'Ελευθερίας', 'Κορνάρου', 'Άγιος Μηνάς', 'ΠΑΓΝΗ', 'Πανεπιστήμιο', 'Αεροδρόμιο', 'Μασταμπάς', 'Αμμουδάρα', 'Νέα Αλικαρνασσός'],
  files: 'heraklion/',
};
