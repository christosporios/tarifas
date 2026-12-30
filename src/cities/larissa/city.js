// Larissa: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'larissa',
  of: 'ΛΑΡΙΣΗΣ',
  /** The middle of the world, x = z = 0: the Κεντρική Πλατεία, which is Σάπκα to those who live there. */
  lat: 39.6385, lon: 22.4165,
  /** From Γιάννουλη to the ring road beyond Αβέρωφ, and from the university hospital to the airfield. One sheet. See athens/city.js. */
  x0: -4000, z0: -4500,
  centre: { sheet: [0, 0, 30, 38], far: [-250, 250, 5] },
  south: null,
  dytika: null,
  yard: () => false,
  sea: false,
  /** The Πηνειός, in whose bed the water lies: tools/river.mjs. */
  river: true,
  land: { half: 38000, net: 1024 }, // as far as Olympus, which stands nearer than it is: tools/fetch-hills.py
  cab: { paint: 0x9a9da0, roof: null, line: [0.05, 0.09, 0.22], bonnet: 0x9a9da0 }, // grey, as the cabs of most of the province
  poster: { cab: '#8f959b', ink: '#16150f', red: '#7a1526', warm: '#ffd34d' }, // and the crimson of its football club
  plates: { cars: 'PI PP', cabs: 'P' },
  late: false,
  quarters,
  small: { x: -5000, z: -4500, size: 9500, picture: '/icons/larissa.svg' },
  heart: { x: 0, z: 100, round: 1300 },
  /** Its cemeteries, by the bus stops at their gates: where a funeral goes (src/game/hearse.js). In metres. */
  cemeteries: [[505, 1296], [-1536, 2925]],
  air: { city: 'Larissa', meet: 'στην Κεντρική Πλατεία', names: ['Κεντρική Πλατεία', 'Ταχυδρομείου', 'Φρούριο', 'Αλκαζάρ', 'Μύλος του Παππά', 'Νεάπολη', 'Φιλιππούπολη', 'Γιάννουλη'] },
  heard: ['Κεντρική Πλατεία', 'Ταχυδρομείου', 'Φρούριο', 'Αλκαζάρ', 'Μύλος του Παππά', 'Νεάπολη', 'Φιλιππούπολη', 'Γιάννουλη', 'Αρχαίο Θέατρο', 'Μπεζεστένι', 'Πηνειός', 'Γαιόπολη', 'Βιόπολη', 'Κίσσαβος', 'Κύπρου', 'Ηρώων Πολυτεχνείου'],
  files: 'larissa/',
};
