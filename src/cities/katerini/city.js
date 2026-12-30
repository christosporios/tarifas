// Katerini: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'katerini',
  of: 'ΚΑΤΕΡΙΝΗΣ',
  /** The middle of the world, x = z = 0: Πλατεία Ελευθερίας. */
  lat: 40.2713, lon: 22.5088,
  /** From the fields west of the town to the sea at Παραλία and Ολυμπιακή Ακτή. One sheet, with the sea in the east of it. See athens/city.js. */
  x0: -3250, z0: -3500,
  centre: { sheet: [0, 0, 48, 33], far: [2750, 625, 5] },
  south: null,
  dytika: null,
  yard: () => false,
  sea: true,
  /** The sea lies to the east, and the coast goes on to the north and to the south: tools/coast.mjs. */
  east: true,
  land: { half: 38000, net: 1024 }, // as far as Olympus: tools/fetch-hills.py
  cab: { paint: 0xf2b90f, roof: null, line: [0.08, 0.08, 0.09], bonnet: 0xf2b90f },
  poster: { cab: '#e0a800', ink: '#16150f', red: '#1f4f7a', warm: '#ffe08a' },
  plates: { cars: 'KN', cabs: 'K' },
  late: false,
  quarters,
  small: { x: -3750, z: -5875, size: 13000, picture: '/icons/katerini.svg' },
  heart: { x: 0, z: 0, round: 1200 },
  air: { city: 'Katerini', meet: 'στην πλατεία Ελευθερίας', names: ['Πλατεία Ελευθερίας', 'Δημοτικό Πάρκο', 'Μεγάλου Αλεξάνδρου', 'Σταθμός', 'Παραλία', 'Ολυμπιακή Ακτή', 'Περίσταση'] },
  heard: ['Πλατεία Ελευθερίας', 'Δημοτικό Πάρκο', 'Μεγάλου Αλεξάνδρου', 'Σταθμός', 'Παραλία', 'Ολυμπιακή Ακτή', 'Περίσταση', 'Όλυμπος', 'Θεία Ανάληψη', 'Εκάβη'],
  files: 'katerini/',
};
