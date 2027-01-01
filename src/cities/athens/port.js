// The quays of the passenger port of Piraeus, from gate E3 round to E7: where they are, who waits there for the ship and where. Only numbers, no picture:
// nav.js asks how high the ground is, quay.js builds it, and guards.js puts the people there. All places in world metres.

/** Between a street of the port and the water there is only asphalt, as high as the street. Each side: the middle of that street, and how far out into the sea to go for the other end. */
const SIDES = [
  // from the gate past the terminal, southwards
  { across: 0, out: -8560, line: [-8642.9, 2955.4, -8644.6, 2961, -8645.5, 2970, -8645, 2994.2, -8642.4, 3039.6, -8642.2, 3042.7, -8642.2, 3068.2, -8642.8, 3077, -8643.8, 3091, -8645.6, 3106.1, -8647.4, 3119.5, -8649.6, 3141.7, -8649.6, 3183.1, -8650.5, 3216] },
  // Ακτή Κονδύλη
  { across: 1, out: 2990, line: [-8642.9, 2955.4, -8639.3, 2950.9, -8633.6, 2945.6, -8623.3, 2939.6, -8615.3, 2935.8, -8602, 2931.1, -8591.9, 2927.7, -8581, 2925.2, -8572.3, 2923.9, -8562.3, 2923.4, -8465.7, 2922.7, -8447.8, 2923.9, -8439.9, 2925.4, -8432, 2929.2, -8424.7, 2930.9, -8417.2, 2932.9, -8411.4, 2934.1, -8406, 2934.3, -8399.9, 2932.5, -8393.9, 2929.7, -8387.8, 2925.7, -8381.3, 2922.7, -8375.4, 2921.7, -8366.8, 2921.4, -8249.2, 2921.2, -8241.6, 2921.9, -8231.7, 2924.6, -8223.2, 2928.5, -8209, 2937.8, -8193.1, 2949.1, -8186.8, 2952, -8181, 2955.6, -8175.6, 2961.2, -8172.5, 2969.8] },
  // Ακτή Καλλιμασιώτη
  { across: 0, out: -8230, line: [-8172.5, 2969.8, -8171.5, 2977.7, -8171.2, 2984.3, -8171.2, 3016.8, -8171.1, 3107, -8171.4, 3162.9, -8171.8, 3168.1, -8173.8, 3174.9, -8178.3, 3181.4, -8183.3, 3186.7, -8188.3, 3190.4] },
  // Ακτή Τζελέπη
  { across: 1, out: 3160, line: [-8188.3, 3190.4, -8193.9, 3193, -8200, 3193.8, -8252.9, 3193.7, -8266, 3193.9, -8277, 3194.7, -8290.2, 3195.8] },
];
/** The same in convex pieces [x, z, ...], for `lay` in grounds.js. */
export const APRON = SIDES.flatMap(({ across, out, line }) => Array.from({ length: line.length / 2 - 1 }, (_, k) => { const [ax, az, bx, bz] = line.slice(k * 2, k * 2 + 4); return across ? [ax, az, bx, bz, bx, out, ax, out] : [ax, az, bx, bz, out, bz, out, az]; }));
/** Before the terminal, and where people walk on the other side of the street: the map calls it land with nothing on it, but somebody laid slabs there. */
export const PAVED = [[-8688, 2922, -8606, 2922, -8606, 3125, -8688, 3125], [-8200, 2925, -8136, 2925, -8136, 3195, -8200, 3195], [-8290.2, 3190, -8136, 3190, -8136, 3218, -8290.2, 3218]];
/** The other quays, from Κερατσίνι to the cruise ships: the map calls them land with nothing on it, but it is all concrete. Convex pieces; what is grass there stays grass. */
export const YARDS = [
  [-9945, 3590, -9600, 3490, -9180, 3400, -9080, 3420, -9060, 3520, -9480, 3780, -9850, 3930, -9945, 3930], // Ακτή Βασιλειάδη
  [-9165, 3740, -9110, 3520, -8930, 3410, -8700, 3335, -8640, 3390, -8840, 3800, -9100, 3815], // Ηετιώνεια
  [-9230, 3985, -8990, 4005, -8780, 4120, -8770, 4215, -9230, 4092], // Ακτή Ξαβερίου
  [-9600, 4300, -9500, 4080, -9230, 3985, -9230, 4092, -9380, 4250, -9480, 4310],
  [-8745, 3930, -8620, 3930, -8620, 4230, -8745, 4200],
  [-11245, 2890, -11225, 2650, -11060, 2560, -11010, 2650, -11010, 2870, -11110, 2890], // Κερατσίνι
];
/** The lion of Ακτή Ξαβερίου (tools/port.mjs), and how near it no tree stands: the map has one on its pedestal. */
export const LION = [-9209, 4050, 9];
/** Before the Municipal Theatre (tools/seaside.mjs), between its steps and the kerb, and how near no tree stands: photographs show none in front of its columns. */
export const SQUARE = [-7711, 3582, 16];
/** Where the asphalt ends and the paving goes on, with a kerb between them. */
export const ENDS = [[-8650.5, 3216, -8560, 3216], [-8290.2, 3195.8, -8290.2, 3160]];

const BOX = SIDES.reduce((b, { across, out, line }) => line.reduce((c, v, i) => ((c[i % 2] = Math.min(c[i % 2], v)), (c[2 + (i % 2)] = Math.max(c[2 + (i % 2)], v)), c), ((b[across] = Math.min(b[across], out)), (b[2 + across] = Math.max(b[2 + across], out)), b)), [1e9, 1e9, -1e9, -1e9]);
/** Is this on the asphalt of the quays? There is no kerb there, so nobody stands any higher than on the street. */
export function onQuay(x, z) {
  if (x < BOX[0] || x > BOX[2] || z < BOX[1] || z > BOX[3]) return false;
  for (const { across, out, line } of SIDES) {
    const along = across ? x : z, side = across ? z : x;
    for (let k = 0; k + 3 < line.length; k += 2) {
      const a = line[k + 1 - across], b = line[k + 3 - across];
      if ((along - a) * (along - b) > 0 || a === b) continue;
      const edge = line[k + across] + ((line[k + 2 + across] - line[k + across]) * (along - a)) / (b - a);
      if ((side - edge) * (side - out) <= 0) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- the ship to Crete
/** Three lanes before it, side by side: their middles, how wide one is, where they start and end, and the gantry with the signs over them. */
export const LANES = { x: [-8628, -8624.7, -8621.4], wide: 3.3, from: 2992, to: 3086, gantry: 3050 };
export const TO = [['1', 'ΗΡΑΚΛΕΙΟ', 'Heraklion'], ['2', 'ΧΑΝΙΑ', 'Chania'], ['3', 'ΦΟΡΤΗΓΑ', 'Trucks']];
/** Lorries in the third one: x, z, heading, colour of the box. */
export const LORRIES = [3002.4, 3020.1, 3037.8, 3055.5].map((z, k) => [LANES.x[2], z, -Math.PI / 2, [0xe9e7e0, 0x2f5c86, 0xf1efe8, 0xa33a2e][k]]);
/** Masts with floodlights, x and z. Those of the street do not reach the water. */
export const MASTS = [
  [-8632.6, 3190], [-8606, 3132], [-8606, 3066], [-8606, 3000], [-8638.1, 3034], [-8638.4, 2978], [-8590, 2938], [-8540.5, 2938], [-8482, 2938], [-8414, 2940.5], [-8347, 2938], [-8302, 2935], [-8245, 2938],
  [-8178, 2990], [-8178, 3040], [-8178, 3097], [-8179, 3150], [-8232, 3186],
];
/** Foot passengers: x, z, which way they look, and whether they have a suitcase with them. First those between the terminal and the ship, then two drivers who have got out, then those behind the open doors. */
export const QUEUE = [
  [-8638, 3066, -1.2, 1], [-8568, 2958, 1.5, 1], [-8638.8, 3069, -1.3, 1], [-8566, 2956, 1.6, 1], [-8637.6, 3053.4, -1.3, 1], [-8577.2, 2953, 0.6, 0], // these six on weak machines too
  [-8637.9, 3072.6, -1.4, 0], [-8638.8, 3061, -1.1, 1], [-8638.4, 3057, -1.2, 0], [-8638.6, 3046, 0.6, 1], [-8637.7, 3045.2, 2.8, 0], [-8626.35, 3009, -1.4, 0], [-8626.35, 3031.4, 1.9, 0],
  [-8569.4, 2954.2, 1.4, 1], [-8580, 2952.4, 0.5, 1], [-8584, 2952.8, 0.3, 0], [-8555, 2958, 1.7, 1], [-8553.6, 2959.6, 1.8, 0], [-8588, 2952, 0.2, 1],
].map(([x, z, h, bag]) => ['guest', x, z, h, bag ? 'trolley' : null]);
export const SAILS = [5.5, 23.8]; // hours: from when until when somebody waits for a ship
