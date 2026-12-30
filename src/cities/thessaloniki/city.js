// Thessaloniki: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'thessaloniki',
  of: 'ΘΕΣΣΑΛΟΝΙΚΗΣ',
  /** The middle of the world, x = z = 0: Πλατεία Αριστοτέλους. */
  lat: 40.6325, lon: 22.9407,
  /** Kordelio and Evosmos to Panorama, down to the airport. One sheet, with the sea in it. See athens/city.js. */
  x0: -5250, z0: -6750,
  centre: { sheet: [0, 0, 55, 82], far: [1625, 3500, 3] },
  south: null,
  dytika: null,
  yard: () => false,
  sea: true,
  land: { half: 38000, net: 1024 }, // as far as Olympus, which stands nearer than it is: tools/fetch-hills.py
  cab: { paint: 0x0b2f78, roof: 0xf0f0ec, line: [0.72, 0.42, 0.09], bonnet: 0x08235f }, // dark blue under a white roof
  poster: { cab: '#0f3478', ink: '#fffdf4', red: '#fffdf4', warm: '#ffce2e' },
  plates: { cars: 'NA NB NE NZ NH NI NK NM NN NO NP NT NY NX', cabs: 'N' },
  late: false,
  quarters,
  small: { x: -11325, z: -8235, size: 25200, picture: '/icons/thessaloniki.svg' },
  heart: { x: 300, z: -500, round: 2000 },
  /** Its cemeteries, by the bus stops at their gates: where a funeral goes (src/game/hearse.js). In metres. */
  cemeteries: [[1970, 6166], [3626, 5702], [4632, 3646], [4064, -3669]],
  air: { city: 'Thessaloniki', meet: 'στην Καμάρα', names: ['Εγνατία', 'Τσιμισκή', 'Καμάρα', 'Αριστοτέλους', 'Λευκός Πύργος', 'Τούμπα', 'Καλαμαριά', 'Λαδάδικα'] },
  heard: ['Εγνατία', 'Τσιμισκή', 'Νίκης', 'Καμάρα', 'Αριστοτέλους', 'Λευκός Πύργος', 'Ροτόντα', 'Άνω Πόλη', 'Τούμπα', 'Καλαμαριά', 'Λαδάδικα'],
  files: 'thessaloniki/',
};
