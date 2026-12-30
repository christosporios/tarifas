// Athens: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'athens',
  /** Whose something is, in capital letters: a university's. */
  of: 'ΑΘΗΝΩΝ',
  /** The middle of the world, x = z = 0: Syntagma. */
  lat: 37.9755, lon: 23.7348,
  /** The corner from which squares of 250 m are counted, in metres. Then the sheets of the map: [first square in x, in z, how many in x, in z], and how the houses far away are counted: from x, from z, steps to the metre. */
  x0: -4500, z0: -6750,
  centre: { sheet: [0, 0, 39, 40], far: [0, 0, 5] },
  south: { sheet: [-28, 30, 67, 54], far: [-3125, 7500, 3.9] },
  /** What was added to the centre later, in the corner between the two (tools/west.mjs): the Kifisos from Ιερά Οδός to Ρέντης. Its ground is at the end of the centre's own files. */
  west: [-5, 20, 5, 10],
  /** The third sheet, the western suburbs (tools/dytika.mjs): Αιγάλεω, Κορυδαλλός and what lies round them, down to where the south begins. */
  dytika: { sheet: [-24, 0, 24, 30], far: [-7500, -3000, 5] },
  /** Where land with nothing on it is a yard and not a square: west of the Kifisos, but not in Piraeus itself, where people stroll. On the edges of pieces. */
  yard: (x, z) => x < -4750 && (z < 2750 || x < -9000),
  /** Is the sea on the first sheet, with boats on it (map/boats.json)? Off Athens it is on the second. */
  sea: false,
  /** The land that one sees from there, as the hills show it (src/world/hills-shape.js): metres from the middle to each side, and into how many steps that is cut from side to side, a power of two. */
  land: { half: 30000, net: 512 },
  /** Its cabs: their paint, a roof of another colour if they have one, the line along the finer ones, and what the driver sees of his own from the wheel, where the whole sky lies on it. */
  cab: { paint: 0xeaa800, roof: null, line: [0.008, 0.014, 0.1], bonnet: 0xeaa800 },
  /** The first page of the game in other colours: those of its cabs. red: the name. warm: a button under the mouse, and the lamp on the roof. null: yellow, red and black. */
  poster: null,
  /** How number plates begin there (https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Greece), in Latin letters, and the one that comes after TA on those of the cabs. */
  plates: { cars: 'IB IE IZ IH IK IM IO IP IT IY ZZ ZH ZK ZM ZE ZI ZO YA YB YE YZ YH XZ XE XM OZ OT OX ZN YI YK YM', cabs: 'ABEZH' },
  /** Does src/street/late.js know its nights? */
  late: true,
  /** Its parts with a look of their own. */
  quarters,
  /** The square that its small map shows (public/icons, made by tools/small-map.mjs), and the middle of the city as somebody means it who says «the centre», with how far it goes to each side. In metres. */
  small: { x: -13950, z: -7300, size: 22600, picture: '/icons/south.svg' },
  heart: { x: 250, z: -900, round: 2400 },
  /** Its cemeteries, by the bus stops at their gates: where a funeral goes (src/game/hearse.js). In metres. */
  cemeteries: [[566, 1427], [3631, 1186], [4135, 518], [3113, 1998], [-1640, 5062], [-1790, 4800], [-504, 4012], [1759, 8755], [2188, 10095], [-3487, -5367], [-5951, 26], [-8426, -684], [-9650, 2422]],
  /** What its drivers name on their wireless, for whoever writes it down and whoever judges it (lib/talk/referee.ts): the city, where to meet, and streets and squares. */
  air: { city: 'Athens', meet: 'στο Σύνταγμα', names: ['Σύνταγμα', 'Ομόνοια', 'Συγγρού', 'Κηφισίας', 'Πανεπιστημίου', 'Κολωνάκι', 'Ακρόπολη'] },
  /** And what they name to a passenger, for whoever writes that down (src/game/scribe.js). */
  heard: ['Κολωνάκι', 'Σύνταγμα', 'Ομόνοια', 'Συγγρού', 'Πεντέλη', 'Νταβέλης', 'Ακρόπολη'],
  /** Its folder in public/. That of Athens has none: the first city, and whoever has its map already need not download it again. */
  files: '',
};
