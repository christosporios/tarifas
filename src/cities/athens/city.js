// Athens: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
export default {
  id: 'athens',
  /** The middle of the world, x = z = 0: Syntagma. */
  lat: 37.9755, lon: 23.7348,
  /** The corner from which squares of 250 m are counted, in metres. Then the sheets of the map: [first square in x, in z, how many in x, in z], and how the houses far away are counted: from x, from z, steps to the metre. */
  x0: -4500, z0: -6750,
  centre: { sheet: [0, 0, 39, 40], far: [0, 0, 5] },
  south: { sheet: [-25, 30, 64, 54], far: [-2750, 7500, 4] },
  /** Where land with nothing on it is a yard and not a square: west of the Kifisos, but not in Piraeus itself, where people stroll. On the edges of pieces. */
  yard: (x, z) => x < -4750 && (z < 2750 || x < -9000),
  /** Its folder in public/. That of Athens has none: the first city, and whoever has its map already need not download it again. */
  files: '',
};
