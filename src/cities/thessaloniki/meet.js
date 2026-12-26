// «Ραντεβού στην Καμάρα»: who stands about there waiting for somebody, and at the stairs of the metro in Αγίας Σοφίας. For `posts` in life.js: [who, x, z, which way they look, what they hold, pose].
const guest = (x, z, [tx, tz], ...more) => ['guest', x, z, Math.atan2(tz - z, tx - x), ...more];
const ARCH = [939, 33], STAIRS = [489, -186];
const arch = [
  guest(929.6, 38.4, [930.5, 39.3]), guest(930.5, 39.3, [929.6, 38.4]), guest(934.6, 44.4, [925, 52], 'phone', 'hold'), guest(946.4, 43.4, [947.3, 44.2]), guest(947.4, 44.1, [946.5, 43.3]), guest(947.6, 42.9, [946.7, 43.6]),
  guest(927.4, 32.6, ARCH, 'phone', 'hold'), guest(952.4, 36.6, [948, 48], null), guest(950.2, 28.8, [951.2, 29.3]), guest(951.3, 29.4, [950.3, 28.8]), guest(942.5, 45.6, [936, 56], null),
];
const stairs = [guest(483.6, -186.6, [476, -196], 'phone', 'hold'), guest(491.6, -184.8, [492.5, -184.1]), guest(492.6, -184, [491.7, -184.7]), guest(486.3, -183.2, [500, -190], null)];

export const MEET = [
  { list: arch, x: ARCH[0], from: [ARCH[1], ARCH[1]], hours: [9.5, 24], many: [11, 4], steps: [] },
  { list: stairs, x: STAIRS[0], from: [STAIRS[1], STAIRS[1]], hours: [8, 23.5], many: [4, 2], steps: [] },
];
