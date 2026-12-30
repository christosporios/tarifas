// Patra: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'patra',
  of: 'ΠΑΤΡΩΝ',
  /** The middle of the world, x = z = 0: Πλατεία Γεωργίου Α΄. */
  lat: 38.24625, lon: 21.73508,
  /** From the bridge and Αντίρριο in the north down to the new port and Παραλία, and from the gulf up to the hills behind the ring road. One sheet, with the sea in it. It begins far enough beyond the bridge for a cab to turn round there. See athens/city.js. */
  x0: -3250, z0: -10500,
  centre: { sheet: [0, 0, 38, 62], far: [1500, -2750, 4] },
  south: null,
  dytika: null,
  yard: () => false,
  sea: true,
  /** There is a coast on both sides of that sea: tools/coast.mjs. */
  strait: true,
  land: { half: 30000, net: 512 },
  cab: { paint: 0x560b1c, roof: null, line: [0.92, 0.86, 0.78], bonnet: 0x480a19 },
  poster: { cab: '#7d1224', ink: '#fffdf4', red: '#fffdf4', warm: '#ffce2e' },
  plates: { cars: 'AX AZ', cabs: 'A' },
  late: false,
  quarters,
  small: { x: -9500, z: -11000, size: 22000, picture: '/icons/patra.svg' },
  heart: { x: 100, z: 0, round: 1400 },
  /** Its cemeteries, by the bus stops at their gates: where a funeral goes (src/game/hearse.js). In metres. */
  cemeteries: [[1494, -1591], [1260, 811]],
  air: { city: 'Patras', meet: 'στην πλατεία Γεωργίου', names: ['Πλατεία Γεωργίου', 'Ψηλαλώνια', 'Κορίνθου', 'Αγίου Ανδρέα', 'Γούναρη', 'Ρίο', 'Κάστρο', 'Αγυιά'] },
  heard: ['Πλατεία Γεωργίου', 'Ψηλαλώνια', 'Κορίνθου', 'Αγίου Ανδρέα', 'Γούναρη', 'Γεροκωστοπούλου', 'Ρίο', 'Κάστρο', 'Αγυιά', 'Ζαρουχλέικα'],
  files: 'patra/',
};
