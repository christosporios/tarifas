// Thessaloniki: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
export default {
  id: 'thessaloniki',
  /** The middle of the world, x = z = 0: Πλατεία Αριστοτέλους. */
  lat: 40.6325, lon: 22.9407,
  /** Kordelio and Evosmos to Panorama, down to the airport. One sheet, with the sea in it. See athens/city.js. */
  x0: -5250, z0: -6750,
  centre: { sheet: [0, 0, 55, 82], far: [1625, 3500, 3] },
  south: null,
  yard: () => false,
  files: 'thessaloniki/',
};
