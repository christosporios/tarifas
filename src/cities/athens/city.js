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
  /** All round these, out to the airport (tools/attica.mjs): one sheet of streets and pieces, public/attica/, and its ground in parts that a page loads one by one. None of them lies over ground that the others have. bare: the ground is there already, in the third sheet. */
  attica: [
    { id: 'acharnes', sheet: [-8, -49, 35, 49], far: [-2125, -12875, 5] },
    { id: 'kifisia', sheet: [27, -49, 45, 49], far: [7875, -12875, 5] },
    { id: 'anatoli', sheet: [39, 0, 44, 30], far: [10750, -3000, 5] },
    { id: 'messogia', sheet: [59, 30, 39, 32], far: [15125, 4750, 5] },
    { id: 'voula', sheet: [24, 84, 30, 18], far: [5250, 16500, 5] },
    { id: 'perama', sheet: [-45, 28, 17, 8], far: [-13625, 1250, 5] },
    { id: 'chaidari', sheet: [-19, 4, 15, 13], far: [-7375, -4125, 5], bare: true },
  ],
  /** Where land with nothing on it is a yard and not a square: west of the Kifisos, but not in Piraeus itself, where people stroll. On the edges of pieces. */
  yard: (x, z) => x < -4750 && (z < 2750 || x < -9000),
  /** Is the sea on the first sheet, with boats on it (map/boats.json)? Off Athens it is on the second. */
  sea: false,
  /** The land that one sees from there, as the hills show it (src/world/hills-shape.js): metres from the middle to each side, and into how many steps that is cut from side to side, a power of two. */
  land: { half: 30000, net: 512 },
  /** Whom the map of Athens owes its trees in the northern suburbs and in Πέραμα, as their licence asks. */
  credits: ', Meta and World Resources Institute (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)',
  /** Its cabs: their paint, a roof of another colour if they have one, the line along the finer ones, and what the driver sees of his own from the wheel, where the whole sky lies on it. */
  cab: { paint: 0xeaa800, roof: null, line: [0.008, 0.014, 0.1], bonnet: 0xeaa800, notice: true },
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
  /** What its drivers name on their wireless, for whoever writes it down and whoever judges it (lib/talk/referee.ts): the city, where to meet, and streets and squares. */
  air: { city: 'Athens', meet: 'στο Σύνταγμα', names: ['Σύνταγμα', 'Ομόνοια', 'Συγγρού', 'Κηφισίας', 'Πανεπιστημίου', 'Κολωνάκι', 'Ακρόπολη'] },
  /** And what they name to a passenger, for whoever writes that down (src/game/scribe.js). */
  heard: ['Κολωνάκι', 'Σύνταγμα', 'Ομόνοια', 'Συγγρού', 'Πεντέλη', 'Νταβέλης', 'Ακρόπολη'],
  /** Its folder in public/. That of Athens has none: the first city, and whoever has its map already need not download it again. */
  files: '',
};
