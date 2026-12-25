// Irodou Attikou with the two mansions and the barracks, the National Garden behind its fence, and the Zappeion: what the map does not know about them.
// Also the gardens of the Gennadius Library and of the two schools of archaeology in Kolonaki, the American and the British, which the map has as bare ground.
// One of the `sites` of Athens (ground.js): how it gets into the pieces of the map says src/world/grounds.js. All places in world metres.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { along, bound, COP, here, inside, lay, layer, meets, PIC } from '../../world/grounds.js';
import { foot, statue, STATUES } from './statues.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot;
const PLAIN = 0, BARS = 1, GLOBE = 14;
const GROUND = 8, GRASS = 3, FOREST = 4, WALK = 1, PED = 2;
const ORANGE = 0, MULBERRY = 1, PINE = 2, CYPRESS = 3, PALM = 4, PLANE = 5, BUSH = 6, THICKET = 7, TALL = 8;

// ---------------------------------------------------------------- what stands where
/** base: a wall under the railings; rail: how high they are above it; post [half its width, height, how many metres apart]; hedge [height, depth]; step: the wall goes down the slope in steps. */
const KINDS = {
  garden: { base: 0.8, wall: PIC.ashlar, stone: 0xcdc4ae, rail: 1.65, bars: BARS, iron: 0x1f3d2c, post: [0.3, 2.95, 12], hedge: null },
  palace: { base: 0.5, wall: PLAIN, stone: 0xd9d4c6, rail: 1.45, bars: PIC.spears, iron: 0x15181a, post: [0.36, 2.5, 26], hedge: [1.15, 0.7] },
  maximos: { base: 0.55, wall: PIC.ashlar, stone: 0xdccdb2, rail: 1.5, bars: PIC.spears, iron: 0x15181a, post: null, hedge: [1.75, 1.1], step: true },
  barracks: { base: 1.5, wall: PLAIN, stone: 0xe3d3a8, rail: 1.1, bars: PIC.spears, iron: 0x1d2a3a, post: [0.28, 2.8, 9], hedge: null },
  court: { base: 0.12, wall: PLAIN, stone: 0xdcd6c9, rail: 0, post: null, hedge: [0.85, 1.2] }, // below the walls of the monument
  terrace: { base: 0.3, wall: PLAIN, stone: 0xe6e1d5, rail: 0.52, bars: BARS, iron: 0xe9e5da, cap: 0.13, post: [0.2, 1.12, 5.5], hedge: null }, // a balustrade of marble
  ring: { base: 0.3, wall: PLAIN, stone: 0xcfc8b8, rail: 0.7, bars: BARS, iron: 0x1f3d2c, post: null, hedge: [0.45, 0.5] }, // round the fountain of the Zappeion
  clip: { base: 0.12, wall: PLAIN, stone: 0xdcd6c9, rail: 0, post: null, hedge: [0.55, 0.9] }, // round its lawns
  front: { base: 0.7, wall: PLAIN, stone: 0xe6e2d8, rail: 0, post: null, hedge: [1.25, 0.8] }, // before the blocks of flats
  school: { base: 0.95, wall: PIC.ashlar, stone: 0xd6c8ac, rail: 1.25, bars: PIC.spears, iron: 0x1c2622, post: [0.3, 2.5, 16], hedge: null }, // the schools of archaeology
  library: { base: 0.65, wall: PIC.ashlar, stone: 0xe4dfd2, rail: 1.15, bars: PIC.spears, iron: 0x1c2622, post: [0.32, 2.05, 13], hedge: [0.25, 0.6] }, // low, for the library to be seen
};
/** [kind, line; what is fenced in lies to the right of it] */
const FENCES = [
  // the barracks of the Presidential Guard: the corner cut out of the garden
  ['barracks', 431, -11.6, 493.4, -2.6, 495.6, -0.4, 495.2, 3], ['barracks', 493.9, 12, 492.4, 24], ['barracks', 486.6, 61.6, 485.8, 64], ['barracks', 483.4, 79.4, 484, 87],
  // the garden along the street; its two gates here have been shut since 2017
  ['garden', 484, 87, 480, 111, 477.6, 127.6], ['garden', 477, 131.6, 450.8, 330.8], ['garden', 450, 337.6, 439, 417, 436, 420],
  // the garden along Vasilissis Sofias, next to Parliament, along Amalias and along the avenues of the Zappeion; the gates there are open
  ['garden', 268.1, -30.4, 270.1, -34, 273, -34.8, 276.1, -34.6, 372, -18.6], ['garden', 376.3, -17.9, 431, -8.8], ['garden', 250.6, 68.6, 258.9, 21.4, 262.8, -1],
  ['garden', -14.9, 336.2, 44.2, 250.9, 48, 245.3, 52.5, 236.4, 56.6, 224.9, 59, 215.5, 60.1, 209.2, 65.3, 177.6, 66.3, 171.58], ['garden', 67.49, 164.48, 68.5, 158.4, 80.9, 84.3, 93.2, 86.2],
  ['garden', 37.9, 342.4, 30.2, 342.8, 22.5, 344.8, 17.7, 346.8, -14.9, 336.2], ['garden', 250.7, 389.8, 241.9, 385.3, 209.2, 369.8, 187.3, 361.7, 162.1, 353.8, 127.5, 346.3, 111.4, 344.1, 93.2, 342.2, 57.9, 341.6, 42.7, 342.2],
  ['garden', 435.8, 420.2, 417.6, 442.5, 408.9, 450.7, 393.7, 458.3, 382.2, 461.3, 369.8, 461.6, 354.8, 457.4, 342.2, 451.2, 313.4, 429.5, 291.9, 413.3, 260.9, 395.1, 252.6, 390.9],
  // behind the main gate, round the end of the long lawn
  ['terrace', 76.4, 163.6, 74.2, 164.4, 73.2, 168.2], ['terrace', 72.6, 171.6, 71.8, 175.6, 73.2, 177.4, 75.6, 178],
  // the forecourt of the Zappeion
  ['clip', 44.5, 515, 26, 547, -10.5, 574.5, -8, 580.5, 59, 614, 77.5, 578.5], ['clip', 93.5, 630, 160, 664.5, 168, 663, 179.5, 627], ['clip', 73, 611, 87.5, 620.5, 98.5, 597], ['clip', 94, 571, 110, 538.5, 124, 545.5, 109, 577.5], ['ring', 105.7, 588.0, 98.8, 595.2, 89.1, 592.8, 86.3, 583.2, 93.2, 576.0, 102.9, 578.4, 105.7, 588.0],
  // Maximos: round the corner from Vasileos Georgiou, and from gate to gate
  ['maximos', 533, 249.7, 485.6, 243.6, 484, 242.6, 484, 240.8], ['maximos', 484.7, 233.8, 488, 205.4], ['maximos', 489.8, 198.2, 499, 199.5],
  // the Presidential Mansion
  ['palace', 479.8, 260.8, 481, 260.4, 558, 270.2], ['palace', 468.3, 338.6, 478.7, 268], ['palace', 529, 499.2, 451.6, 489.9, 449.9, 487, 467.3, 346.4],
  // the flats have gardens in front
  ['front', 502.6, 87, 506.3, 61.5], ['front', 497.6, 121, 501.8, 92], ['front', 507, 132.6, 497.6, 131.4, 496.3, 128.5, 496.6, 126], ['front', 495, 153, 496.2, 144, 497.4, 142.9, 505.6, 143.8],
  ['front', 492.9, 168, 494.3, 158], ['front', 490.9, 182, 492.2, 173], ['front', 489.2, 194.5, 490.3, 187],
  // hedges below the walls to either side of the Unknown Soldier
  ['court', 125.3, 57, 130.7, 28.1], ['court', 135.3, 3.3, 140.7, -25.6],
  // the Gennadius Library: down Αναπήρων Πολέμου, along Σουηδίας, and round the bend behind it
  ['library', 1222.4, -545, 1236.2, -500, 1237.6, -494, 1235.6, -489.4, 1229.6, -487.7, 1190.4, -475.8], ['library', 1185.2, -474.2, 1139.6, -460.4, 1138.9, -468.4], ['library', 1135.4, -481.2, 1127.6, -489.2, 1131.2, -494.8, 1133.9, -500, 1136.5, -510, 1140.4, -525, 1141.6, -529.8],
  ['clip', 1181.1, -494.4, 1185.6, -478.6], ['clip', 1188.8, -479.5, 1184.3, -495.4],
  // the American and the British School, one large garden: along Σουηδίας, down Γενναδίου, and back along Υψηλάντου
  ['school', 1080.6, -427.6, 1095.4, -432], ['school', 1100.2, -433.5, 1158.2, -451.1], ['school', 1163, -452.5, 1184.4, -459, 1186.6, -457.6, 1188.7, -450, 1217.4, -350, 1218.4, -346, 1217.4, -343.9, 1208.6, -341.4, 1104, -310.6],
];
/** What is built by others (tomb.js), and only stops a cab: the steps to his monument. */
const BARE = [[130.7, 28.1, 126.7, 27, 131.2, 2.8, 135.3, 3.3], [125.3, 57, 132.8, 58.4], [140.7, -25.6, 148.1, -24.2]];
/** Gates: [kind, one hinge, the other, how far the two leaves stand open]. Shut or open, no cab gets in: bollards. */
const GATES = [
  ['barracks', 495, 4.6, 494.1, 10.4, 1.25, 1.25], ['garden', 477.55, 127.9, 477.05, 131.3, 0, 0], ['garden', 450.7, 331.2, 450.05, 337.2, 0, 0],
  ['garden', 372, -18.6, 376.3, -17.9, 1.35, 1.35], ['garden', 66.3, 171.58, 67.49, 164.48, 1.4, 1.4], ['garden', 42.7, 342.2, 37.9, 342.4, 1.35, 1.35], ['garden', 252.6, 390.9, 250.7, 389.8, 1.35, 1.35],
  ['maximos', 489.5, 198.6, 488.1, 204.9, 0, 1.2], ['maximos', 484.75, 234.2, 484.05, 240.4, 0, 0],
  ['palace', 479.7, 261.3, 478.8, 267.5, 1.2, 1.2], ['palace', 468.2, 339.1, 467.4, 345.9, 0, 0],
  ['library', 1190.4, -475.8, 1185.2, -474.2, 1.3, 1.3], ['school', 1095.4, -432, 1100.2, -433.5, 0, 0], ['school', 1158.2, -451.1, 1163, -452.5, 0, 1.2],
];
/** Ground laid anew: [with what, instead of what, corners of a convex piece]. */
const LAID = [
  // both pavements of Irodou Attikou reach from the kerb to the fences
  [WALK, [GROUND, FOREST, GRASS, PED], 506, -14, 497, 50, 492.4, 24, 495.6, -0.4], [WALK, [GROUND], 498, 50, 489, 118, 485.8, 64, 492.4, 24],
  [WALK, [GROUND, FOREST, GRASS], 492, 90, 486.7, 137, 477, 131.6, 484, 80], [WALK, [GROUND, FOREST, GRASS, PED], 486.7, 134, 459.4, 337, 450, 337.6, 477, 131.6], [WALK, [GROUND, FOREST, GRASS], 459.4, 335, 449, 420, 439, 418, 450, 336],
  [WALK, [GROUND, PED], 505, -5, 514, -2, 507, 50, 498, 50], [WALK, [GROUND, PED], 497, 54, 507, 57, 497.6, 131, 487, 134], [WALK, [GROUND, PED, GRASS], 487, 139, 497, 142.4, 489.8, 199, 480, 195],
  [WALK, [GROUND, PED], 480, 197, 489.3, 197, 484.4, 242, 474, 240], [WALK, [GROUND, PED], 472, 252, 480.6, 252, 479, 268, 470, 268], [WALK, [GROUND, PED, GRASS], 471, 262, 479, 262, 467.8, 346, 459, 344], [WALK, [GROUND, PED, GRASS], 460, 340, 468, 340, 449.6, 487, 440, 490],
  // lawns behind the hedges
  [GRASS, [GROUND, PED], 498, 200, 535, 206, 533, 250, 484, 243], [GRASS, [GROUND, PED], 488, 205, 498, 206, 496, 238, 484.6, 236], [GRASS, [GROUND, PED], 480, 260.5, 560, 270.5, 560, 300, 479, 268],
  [GRASS, [GROUND], 507, 60, 519, 61, 508, 134, 497, 131.6], [GRASS, [GROUND], 497, 143, 507, 144, 500, 200, 489.8, 198], [WALK, [GRASS], 500, 87, 516, 89, 515.5, 92.4, 499, 91.6], [WALK, [GRASS], 496, 121, 511, 123, 510.5, 126.6, 495, 125.8],
  [WALK, [GRASS], 493, 153, 506, 154.6, 505.6, 158.6, 492.6, 157.8], [WALK, [GRASS], 491, 168, 504, 169.6, 503.6, 173.4, 490.6, 172.8], [WALK, [GRASS], 489.6, 182, 502.4, 183.6, 502, 187, 489, 186.8], [WALK, [GRASS], 512, 66, 520, 67, 516, 92.5, 509, 91.6], [WALK, [GRASS], 509.6, 101, 514, 101.6, 511, 126, 506.4, 125.4],
  [WALK, [GRASS], 503, 146, 508, 146.6, 500.5, 199, 496.6, 198.4], [GRASS, [GROUND, PED], 479, 266, 512, 275, 512, 335, 468, 340],
  [GRASS, [GROUND, PED], 129.3, 27.9, 132.6, 28.5, 127.2, 57.3, 123.9, 56.7], [GRASS, [GROUND, PED], 133.9, 2.9, 137.1, 3.5, 142.5, -25.3, 139.3, -25.9],
  // the court of the Gennadius Library is paved, round the lawn it has; the rest is garden, and so is that of the two schools, but for what leads from the gates to the doors
  [PED, [GROUND], 1155.7, -514.2, 1195.5, -525.6, 1200.9, -505.7, 1161.1, -494.3], [GRASS, [GROUND], 1141.7, -530.2, 1217, -552.2, 1222.6, -545, 1236.4, -500, 1235.7, -489.3, 1139.4, -460.3, 1135.2, -481, 1136.6, -511], [GRASS, [GROUND], 1136.6, -511, 1134, -500, 1127.4, -489, 1135.2, -481],
  [PED, [GROUND], 1158.6, -451, 1162.8, -452.3, 1162.8, -421, 1158.6, -421], [PED, [GROUND], 1096, -432, 1099.7, -433.1, 1109, -409, 1105, -408], [GRASS, [GROUND], 1080.6, -427.4, 1186.5, -458.8, 1218.2, -344.6, 1100, -309.8],
];
/** Nobody leaves a scooter, a skip or a bollard here, and the trees and lamps on the pavements are ours: corners of a convex piece. */
const CLEAR = [[488, -12, 512, -12, 509, 50, 486, 50], [483, 45, 508, 45, 498, 136, 474, 134], [475, 130, 498, 137, 490, 252, 456, 250], [457, 245, 483, 248, 470, 350, 440, 345], [440, 335, 471, 335, 453, 492, 428, 490], [60, 160, 72, 161, 70, 181, 57, 179]];
/** None of the map's trees here: they were strewn over every lawn, and these places are to be seen. */
const BALD = [
  [70, 159.5, 101, 164.5, 134, 170, 132.5, 188, 98, 184, 66.8, 180], // the entrance on Amalias
  [-34, 376, 88, 443, 78, 468, -46, 398], [30, 361, 110, 361, 110, 372, 30, 372], [110, 361, 214, 382, 202, 397, 110, 372], // the two avenues
  [60, 612, 95, 629, 168, 488, 131, 470], [92, 458, 208, 509, 203, 521, 85, 472], // from Vasilissis Olgas up to the portico, and before the wings
  [-147, 498, -120, 492, -97, 506, -96, 531, -124, 546, -147, 532], [385, 497, 440, 499, 436, 549, 392, 538], [430, 592, 450, 602, 434, 622, 424, 618], [388, 595, 416, 598, 412, 622, 388, 622], // before the statues
];
/** Trees in a row: [sort, size, how far apart, line]. */
const ROWS = [
  [ORANGE, 1.35, 8.5, 497, 14, 494, 44], [ORANGE, 1.35, 8.5, 492.2, 58, 483, 124], [ORANGE, 1.3, 8.2, 480.8, 142, 469.4, 240], [ORANGE, 1.35, 8.2, 466, 262, 456.9, 328], [ORANGE, 1.35, 8.5, 455.4, 344, 445.6, 420],
  [ORANGE, 1.35, 8.5, 507.2, 8, 502.8, 42], [ORANGE, 1.35, 8.5, 500.2, 62, 491, 126], [ORANGE, 1.35, 8.2, 489.5, 146, 484.5, 188], [ORANGE, 1.4, 8.8, 481.5, 207, 478.9, 230], [ORANGE, 1.35, 8.2, 473.1, 274, 464.9, 332], [ORANGE, 1.35, 8.5, 462.6, 352, 446.6, 476],
  // the palms behind the entrance on Amalias, the avenues to the Zappeion and the clipped orange trees along its wings
  [TALL, 0.95, 4.6, 101.5, 170.2, 131, 175], [TALL, 0.95, 4.6, 100.5, 179.4, 130, 184.2],
  [MULBERRY, 1.7, 6.5, -21.1, 389.3, 72.9, 442.2], [MULBERRY, 1.7, 6.5, -28.5, 402.4, 65.6, 455.3], [MULBERRY, 1.6, 7, 46, 367, 113, 367.4, 203, 391],
  [PLANE, 1.35, 9, 351, 502, 380, 543], [PINE, 1.45, 10, 389, 556, 402, 590], [PINE, 1.5, 10.5, 420.5, 519, 417.5, 556], [PLANE, 1.3, 9.5, 385, 503, 424, 506], // round the square with the general on his horse
  [ORANGE, 1.05, 4.1, 133.8, 467.0, 103.2, 451.6], [ORANGE, 1.05, 4.1, 168.9, 484.9, 199.4, 500.7],
];
/** Single ones: sort, size, x, z. */
const TREES = [
  // Maximos: an olive, a fir and a palm in the garden
  [MULBERRY, 0.75, 492, 209], [CYPRESS, 1.25, 500, 203.6], [CYPRESS, 1.1, 504, 204.6], [TALL, 0.62, 506, 244], [PLANE, 1.05, 494, 243.8 + 1.8], [BUSH, 1.5, 499, 240.5], [BUSH, 1.2, 490.4, 214], [BUSH, 1.2, 488.6, 228], [MULBERRY, 0.7, 489.4, 226],
  [PLANE, 1, 516, 245.5], [CYPRESS, 0.9, 525, 247],
  // two pairs of cypresses frame the portico of the Zappeion
  [CYPRESS, 1.42, 138.3, 467.4], [CYPRESS, 1.55, 140.8, 467.9], [CYPRESS, 1.35, 142.6, 469.5], [CYPRESS, 1.45, 166.0, 481.5], [CYPRESS, 1.55, 164.1, 479.7], [CYPRESS, 1.4, 161.6, 479.1],
  // round the barracks
  [PINE, 1.2, 478, 4], [CYPRESS, 1.1, 489.6, 1], [PALM, 1.15, 485, 10], [PINE, 1.1, 446, 12], [CYPRESS, 1.15, 432.5, 16], [PLANE, 1.05, 466, 46], [PINE, 1.1, 452, 48], [CYPRESS, 1.1, 481, 18],
  // the Gennadius Library: cypresses on both sides of the way up to it and at its corners, pines and olives in the lawns
  ...[[5.4, 29], [5.4, 38]].flatMap(([s, t], k) => [-1, 1].map((e) => [CYPRESS, 0.94 + 0.05 * ((k + (e > 0)) % 3), 1175.6 + 0.273 * t + 0.962 * s * e, -519.9 + 0.962 * t - 0.273 * s * e])),
  [CYPRESS, 1.35, 1166.4, -512.6], [CYPRESS, 1.35, 1189.2, -519.1], [MULBERRY, 0.85, 1166, -487.5], [MULBERRY, 0.75, 1158, -480], [MULBERRY, 0.85, 1202.5, -494.5], [MULBERRY, 0.78, 1210, -489], [PINE, 1.35, 1150, -474], [PINE, 1.2, 1141.5, -493], [PINE, 1.3, 1145, -508], [CYPRESS, 1.2, 1139.5, -503], [CYPRESS, 1.1, 1144.5, -518],
  [PINE, 1.45, 1218.5, -518], [PINE, 1.3, 1226, -508], [PINE, 1.35, 1216, -502], [MULBERRY, 0.9, 1228, -495.5], [CYPRESS, 1.3, 1226.5, -526], [CYPRESS, 1.2, 1231, -512], [BUSH, 1.6, 1170, -482], [BUSH, 1.5, 1197, -488], [BUSH, 1.5, 1148, -467],
  // the lawn before the American School
  [PINE, 1.6, 1149, -434], [PINE, 1.45, 1140, -418], [CYPRESS, 1.35, 1155, -426.5], [CYPRESS, 1.35, 1166.6, -427], [MULBERRY, 0.9, 1168.6, -440], [MULBERRY, 0.85, 1151, -443], [PINE, 1.5, 1136, -396], [PINE, 1.4, 1152, -392], [PLANE, 1.5, 1146, -404], [CYPRESS, 1.3, 1114, -414], [CYPRESS, 1.2, 1096.5, -410],
];
/** Where an old garden stands behind its railings, one does not look through: the line of the fence, the garden to the right of it. */
const EDGES = [
  ['old', 484, 87, 480, 111, 477.6, 127.6], ['old', 477, 131.6, 450.8, 330.8], ['old', 450, 337.6, 439, 417, 436, 420],
  ['old', 276.1, -34.6, 372, -18.6], ['old', 376.3, -17.9, 431, -8.8], ['old', 250.6, 68.6, 258.9, 21.4, 264.3, -9.4], ['old', -14.9, 336.2, 44.2, 250.9, 52.5, 236.4, 60.1, 209.2, 65.3, 177.6], ['old', 68.5, 158.4, 80.9, 84.3], ['old', 37.9, 342.4, 17.7, 346.8, -14.9, 336.2],
  ['back', 250.7, 389.8, 209.2, 369.8, 162.1, 353.8, 111.4, 344.1, 57.9, 341.6, 42.7, 342.2], ['back', 435.8, 420.2, 408.9, 450.7, 382.2, 461.3, 354.8, 457.4, 313.4, 429.5, 252.6, 390.9],
  ['grove', 134, 167.5, 101, 162, 72, 157.8], ['grove', 67, 182.6, 97, 187.4, 130, 190.6], ['grove', 141, 196, 145, 165], // what closes the view behind the palms
  ['park', -120, 489, -59, 396], ['park', -32, 571, -106, 531], // the trees of the Zappeion, which has no fence
  ['school', 1080.6, -427.6, 1158.2, -451.1], ['school', 1163, -452.5, 1184.4, -459], ['school', 1188.7, -450, 1217.4, -350], ['school', 1208.6, -341.4, 1104, -310.6],
];
/** Row by row away from the fence: how deep, how far apart, which sorts, how large; the first is only for strong machines. */
const BELTS = {
  old: [
    [1.5, 2.3, [BUSH], 1, 1.9], [4.6, 5, [THICKET], 0.72, 1.1], [10, 7.5, [THICKET], 1, 1.5],
    [7, 8, [PLANE, PINE, CYPRESS, PLANE, MULBERRY, PINE, PALM], 1.35, 1.9], [15, 10, [PLANE, PINE, PLANE, CYPRESS, PINE], 1.4, 2.1], [22, 11, [THICKET, PLANE, THICKET, PINE], 1.2, 1.8],
  ],
  school: [[1.4, 2.6, [BUSH], 0.9, 1.6], [3, 6.5, [CYPRESS, MULBERRY, PINE, CYPRESS, PLANE, MULBERRY], 0.95, 1.35], [8, 9, [PINE, THICKET, PINE, PLANE, CYPRESS], 1.2, 1.75]],
  back: [[7, 11, [PLANE, PINE, CYPRESS, PINE], 1.3, 1.8], [5, 8, [THICKET], 0.8, 1.3]],
  grove: [[1.5, 3, [BUSH], 1.1, 2], [3.5, 5, [THICKET], 0.9, 1.3], [9, 7, [THICKET, PLANE, THICKET], 1.1, 1.7], [7, 8, [PLANE, PINE, CYPRESS, PINE], 1.5, 2.1]],
  park: [[4, 4.5, [BUSH], 1.1, 2], [6, 8, [PINE, MULBERRY, PINE, CYPRESS, PLANE], 1.05, 1.5], [14, 7, [THICKET, PINE, THICKET, PLANE], 0.9, 1.4], [23, 8, [THICKET, PLANE, PINE], 1.1, 1.7]],
};
/** What lies further in than that nobody sees from the street: strong machines have half of its trees, weak ones none. Convex pieces. */
const DEEP = [[462, 90, 452, 132, 426, 322, 400, 410, 330, 395, 330, 60, 345, 40], [330, 20, 330, 380, 215, 330, 215, 125, 285, 10], [215, 125, 215, 330, 50, 318, 95, 225, 140, 195]];
/** Flowers in rows on the long lawn behind the main gate: [colour, line]. */
const BEDS = [-4.7, -1.8, 1.8, 4.7].map((o) => [0x8c1c30, 76, +(170.7 + o).toFixed(1), 97, +(174.2 + o).toFixed(1)]);
/** Lamp posts of green iron with two lanterns; every other one lights the street. */
export const LANTERNS = [[499.2, 0.3], [494.5, 33], [488.4, 86], [484.2, 118], [478.6, 164], [472.8, 208], [463.9, 276], [459.3, 309], [453, 364.4], [448.5, 397.4], [506.6, 12], [503.6, 35], [499.4, 65], [494.3, 100], [488.1, 155], [484.6, 181], [482, 203.5], [477.9, 233.6], [471.2, 294.6], [467, 315], [460.8, 364], [456, 403], [451.4, 440],
  // the entrance on Amalias and round the Zappeion
  [-13.4, 396.1], [7.4, 420.2], [38.8, 425.5], [59.6, 449.6], [90.0, 470.4], [110.2, 479.2], [130.4, 488.0], [156.1, 499.2], [176.2, 508.0], [196.4, 516.7], [69.4, 181.6], [71.6, 160.6], [100.4, 176.4], [60.5, 609.5], [96, 627], [-6, 584], [388, 508], [388, 543]];
/** Boxes: the sentries' own, white with a blue roof and an awning, and the plain ones of the police. [sort, x, z, heading of the front] */
const LEFT = Math.PI + 0.14; // out of the gates on the east side, on to the street
export const BOXES = [['sentry', 495.9, 2.6, 0.12], ['sentry', 494.6, 12.6, 0.12], ['sentry', 477.6, 270, LEFT], ['sentry', 479.2, 258, LEFT], ['police', 487, 195.6, LEFT], ['police', 482.8, 243.2, LEFT], ['police', 466.2, 337, LEFT], ['police', 470.6, 226, 0.14], ['police', 503.4, 47, LEFT]];

/** The police leave a car round the corner of Maximos, half on the pavement. */
const COPS = [[500.5, 251, 0.124]];

/** Houses the map has as blocks of flats with shops: [sort, height, colour]; the barracks and the café are low, under tiles. The rest keep their floors but have no shops: there are none in this street. */
const HOUSES = {
  // the two schools of archaeology were built between 1886 and 1930: two or three floors under tiles. Which floor ends where is a guess
  '22_25': { 5428: [1, 10.8, 0xeadfc8], 5431: [1, 7.4, 0xeadfc8], 26048: [1, 10.2, 0xe9d3a6], 5438: [1, 7.6, 0xefe6d4], 5424: [1, 10.4, 0xe6cfa0] },
  // the map took every hut in the garden for a block of flats: the children's library, the café, what Parliament keeps behind it, Aigli, two clubs
  '17_28': { 15298: [1, 3.2] }, '18_29': { 6472: [1, 6.6, 0xe9e2d2] }, '19_29': { 15839: [1, 6.4, 0xe6ded0] }, '19_28': { 13454: [1, 3.6] },
  '18_27': { 15305: [1, 3.6], 15318: [1, 3.8], 15910: [1, 3.8], 15990: [1, 4], 10884: [1, 4.6, 0xeadfc8] }, '18_28': { 5215: [1, 3.8], 15994: [1, 3.6], 13455: [1, 7.2, 0xf0e6cf], 10233: [1, 5.2, 0xe8d9b4] },
  '19_26': { 2066: [1, 7.4, 0xeadfc8], 31804: [1, 7.4, 0xeadfb9], 31808: [1, 7.4, 0xeadfb9] },
  '19_27': { 15916: [1, 4.6], 15901: [1, 3.4], 15917: [1, 4.6], 15761: [1, 3], 15796: [1, 3], 15801: [1, 3], 10232: [1, 7.2, 0xe6cf9a], 31804: [1, 7.4, 0xeadfb9], 31808: [1, 7.4, 0xeadfb9], 31806: [1, 7.6, 0xeadfb9], 31810: [1, 8.6, 0xefe6c8], 31807: [1, 7.6, 0xeadfb9], 15742: [1, 4.4], 15308: [1, 3.6], 15740: [1, 3.4], 10226: [1, 4.2] },
};
/** And one is the monument to Byron: only its walls are left, to stop a cab. */
const GONE = { '17_29': [[330, 0.5]] };
const QUIET = { 29801: 0xefe9dc, 29805: 0xf3f1ea, 29799: 0xefebe2, 29788: 0xf4f2ec, 29782: 0xe9e2d2, 29811: 0xf1ede4, 8771: 0xf5f4f0, 8772: 0xeee8da, 8770: 0xf3f1ea, 8775: 0xf6f5f1, 8778: 0xefe4c8, 8767: 0xefe9dc };
/** Their front doors, under a slab of marble: x, z, which way they look. */
const HALLS = [[511.4, 19, 3.24], [508.7, 41, 3.24], [516.6, 71.7, 3.24], [511, 108, 3.24], [505, 152.6, 3.24], [503.3, 166, 3.24], [501.7, 177.6, 3.24], [499.9, 191, 3.24]];

// ---------------------------------------------------------------- the pieces
/** Is a place free to plant: no path, water, street or house within m metres? */
function open(c, ox, oz) {
  const T = [], B = c.s.bld || [];
  for (const l of ['ped', 'walk', 'water', 'asphalt', 'pitch']) {
    const P = c.s[l + 'P'], I = c.s[l + 'I'];
    if (P) for (let k = 0; k < I.length; k += 3) T.push([P[I[k] * 2], P[I[k] * 2 + 1], P[I[k + 1] * 2], P[I[k + 1] * 2 + 1], P[I[k + 2] * 2], P[I[k + 2] * 2 + 1]]);
  }
  for (let p = 0; p < B.length; ) { let n = B[p + 5]; for (p += 6; n--; ) { const m = B[p++], r = []; for (let e = 0; e < m; e++, p += 3) r.push(B[p], B[p + 1]); T.push(bound(r).flatMap((v, k, b) => (k === 0 ? [b[0], b[1], b[2], b[1]] : k === 1 ? [b[2], b[3], b[0], b[3]] : []))); } }
  const boxes = T.map(bound), W = 500, by = new Map(), few = []; // squares of ten metres, and what touches each of them
  boxes.forEach((b, k) => { for (let i = Math.floor(b[0] / W); i <= b[2] / W; i++) for (let j = Math.floor(b[1] / W); j <= b[3] / W; j++) { const n = i * 100 + j; by.has(n) ? by.get(n).push(k) : by.set(n, [k]); } });
  return (x, z, m) => {
    const u = (x - ox) / Q, v = (z - oz) / Q, r = m / Q;
    few.length = 0;
    for (const i of new Set([Math.floor((u - r) / W), Math.floor((u + r) / W)])) for (const j of new Set([Math.floor((v - r) / W), Math.floor((v + r) / W)])) few.push(...(by.get(i * 100 + j) || []));
    return !few.some((k) => { const b = boxes[k], t = T[k]; return u > b[0] - r && u < b[2] + r && v > b[1] - r && v < b[3] + r && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([p, q]) => inside(t, u + p, v + q)); });
  };
}

/** Changes a piece of the map as it comes in. i, j: which one. */
export function tend(c, i, j, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, k = i + '_' + j;
  if (!near(ox, oz)) return;
  if (HOUSES[k]) c.known = [...Object.entries(HOUSES[k]).map(([n, w]) => [Number(n), ...w]), ...(c.known || [])];
  if (GONE[k]) c.gone = [...GONE[k], ...(c.gone || [])];
  if (meets(AREAS[0], ox, oz)) c.quiet = QUIET;
  for (const [to, from, ...poly] of LAID) if (meets(bound(poly), ox, oz)) lay(c, ox, oz, to, from, poly);
  const clear = CLEAR.filter((p) => meets(bound(p), ox, oz)), free = (x, z) => !clear.some((p) => inside(p, x, z));
  const bald = BALD.filter((p) => meets(bound(p), ox, oz)), green = (x, z) => !bald.some((p) => inside(p, x, z));
  const keep = (S, n, f) => { if (!S) return S; const out = []; for (let q = 0; q < S.length; q += n) if (f(ox + S[q] * Q, oz + S[q + 1] * Q, q)) for (let e = 0; e < n; e++) out.push(S[q + e]); return S.constructor.from(out); };
  c.s.stuff = keep(c.s.stuff, 4, free), c.s.trees = keep(c.s.trees, 4, (x, z) => free(x, z) && green(x, z)), c.s.lamps = keep(c.s.lamps, 4, free);
  c.shops = c.shops.filter(([x, z]) => free(ox + x * Q, oz + z * Q));
  c.s.trees = keep(c.s.trees, 4, (x, z) => (fine && rnd(x * 7, z * 7, 5) < 0.5) || !DEEP.some((p) => inside(p, x, z)));
  const more = [], plant = (kind, size, x, z) => { if (here(x, z, ox, oz)) more.push(Math.round((x - ox) / Q), Math.round((z - oz) / Q), kind, Math.round(size * 100)); };
  for (const [kind, size, step, ...line] of ROWS) if (meets(bound(line), ox, oz)) along(line, fine ? step : step * 1.35, (x, z) => plant(kind, size * (0.88 + 0.24 * rnd(x * 10, z * 10, 4)), x, z));
  for (const [kind, size, x, z] of TREES) plant(kind, size, x, z);
  const edges = EDGES.filter(([, ...l]) => meets(bound(l), ox, oz, 30));
  if (edges.length) {
    const free = open(c, ox, oz);
    for (const [style, ...line] of edges) BELTS[style].forEach(([deep, step, sorts, a, b], n) => {
      if (!fine && !n) return; // what one sees through the railings only when standing before them
      along(line, fine ? step : step * 1.3, (x, z, dx, dz) => {
        const u = rnd(x * 9, z * 9, n), v = rnd(x * 9, z * 9, n + 20), w = rnd(x * 9, z * 9, n + 40), o = deep + (v - 0.5) * deep * 0.5, px = x - dz * o + dx * (u - 0.5) * step * 0.7, pz = z + dx * o + dz * (u - 0.5) * step * 0.7;
        if (here(px, pz, ox, oz) && free(px, pz, n ? 1.7 : 0.8) && green(px, pz)) plant(sorts[Math.floor(w * sorts.length)], a + (b - a) * v, px, pz);
      });
    });
  }
  const cars = COPS.filter(([x, z]) => here(x, z, ox, oz)).flatMap(([x, z, h]) => [Math.round((x - ox) / Q), Math.round((z - oz) / Q), Math.round(h * 1000), COP]);
  if (cars.length) c.s.cars = Int32Array.from([...(c.s.cars || []), ...cars]);
  if (more.length) c.s.trees = Int16Array.from([...(c.s.trees || []), ...more]);
}
const PLACES = [...FENCES.map((f) => f.slice(1)), ...LAID.map((l) => l.slice(2)), ...CLEAR, ...BALD, ...STATUES.map((q) => q.slice(1, 3))];
/** Round the National Garden, and round the schools of archaeology: no other piece of the map is looked at twice. */
const AREAS = [PLACES.filter((p) => p[0] < 800), PLACES.filter((p) => p[0] >= 800)].map((l) => l.map(bound).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]));
const near = (ox, oz, m) => AREAS.some((b) => meets(b, ox, oz, m));

/** What stops a cab: [ax, az, bx, bz] of every fence and gate in this piece. */
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (!near(ox, oz)) return out;
  for (const [, ...line] of [...FENCES, ...GATES.map((g) => g.slice(0, 5)), ...BARE.map((l) => ['', ...l])]) for (let q = 0; q + 3 < line.length; q += 2) {
    const [ax, az, bx, bz] = line.slice(q, q + 4), n = Math.ceil(hyp(bx - ax, bz - az) / 20), at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
    for (let k = 0; k < n; k++) { const a = at(k), b = at(k + 1); if (here((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ox, oz)) out.push([...a, ...b]); }
  }
  return out;
}

/** Everything that is built: P collects it (Props in chunk.worker.js), ground(x, z) is how high the pavement is there, fine: a machine with room for more. Returns [lamps, round things in the way]. */
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  if (!near(ox, oz, 20)) return { glows, spots };
  const ground = (x, z) => H(x, z) + KERB;
  /** A long box along a line: between two offsets to its right, and two heights above the ground at each end. */
  const slab = (a, b, o0, o1, y0, y1, pic, col, u, v, top = true, ya = a[2], yb = b[2]) => {
    const l = hyp(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, n = [dz, 0, -dx], at = (p, o, y) => [p[0] - dz * o - ox, y, p[1] + dx * o - oz];
    pic = layer(pic, fine);
    P.quad(at(b, o0, yb + y0), at(a, o0, ya + y0), at(a, o0, ya + y1), at(b, o0, yb + y1), n, pic, col, u, v);
    if (o1 === o0) return;
    if (fine) P.quad(at(a, o1, ya + y0), at(b, o1, yb + y0), at(b, o1, yb + y1), at(a, o1, ya + y1), [-n[0], 0, -n[2]], pic, col, u, v);
    if (top) P.quad(at(b, o0, yb + y1), at(a, o0, ya + y1), at(a, o1, ya + y1), at(b, o1, yb + y1), [0, 1, 0], pic, col, u, Math.min(1, v));
  };
  const post = (x, z, d, [half, high], stone, globe) => {
    const y = ground(x, z), r = [d[0], d[1]], n = [-d[1], d[0]], o = (h) => [x - ox, y + h, z - oz];
    P.box(o(-0.3), r, n, half, half, high + 0.1, PLAIN, stone), P.box(o(high - 0.2), r, n, half + 0.09, half + 0.09, 0.16, PLAIN, stone);
    if (fine) P.box(o(0), r, n, half + 0.06, half + 0.06, 0.32, PLAIN, stone), P.box(o(high - 0.04), r, n, half * 0.8, half * 0.8, 0.1, PLAIN, stone);
    if (globe) P.box(o(high), r, n, 0.07, 0.07, 0.24, PLAIN, 0x15181a), ball(x, y + high + 0.42, z, 0.2);
  };
  const ball = (x, y, z, R, pic = GLOBE) => {
    const n = fine ? 8 : 5;
    pic = layer(pic, fine);
    for (const [h0, r0, h1, r1] of [[-0.95, 0.35, -0.2, 0.98], [-0.2, 0.98, 0.55, 0.82], [0.55, 0.82, 1, 0.05]]) for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.2832, b = ((k + 1) / n) * 6.2832, p = (t, r, h) => [x - ox + Math.cos(t) * r * R, y + h * R, z - oz + Math.sin(t) * r * R];
      P.quad(p(b, r0, h0), p(a, r0, h0), p(a, r1, h1), p(b, r1, h1), [Math.cos(a), h0 + 0.3, Math.sin(a)], pic, 0xffffff);
    }
  };

  for (const [name, ...line] of FENCES) {
    if (!meets(bound(line), ox, oz, 4)) continue;
    const K = KINDS[name];
    for (let q = 0; q + 3 < line.length; q += 2) {
      const [ax, az, bx, bz] = line.slice(q, q + 4), l = hyp(bx - ax, bz - az), n = Math.max(1, Math.round(l / (K.step ? 5.5 : fine ? 3.2 : 5))), d = [(bx - ax) / l, (bz - az) / l], at = (t) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, z, ground(x, z)]; };
      for (let k = 0; k < n; k++) {
        const a = at(k / n), b = at((k + 1) / n), m = at((k + 0.5) / n), w = l / n;
        if (!here(m[0], m[1], ox, oz)) continue;
        const y = K.step ? Math.max(a[2], b[2]) : 0, [ya, yb] = K.step ? [y, y] : [a[2], b[2]];
        slab(a, b, -0.16, 0.16, K.step ? -1 : -0.3, K.base, K.wall, K.stone, w / 1.6, K.step ? (K.base + 1) / 1.3 : K.wall ? (K.base + 0.3) / 1.3 : 1, false, ya, yb);
        slab(a, b, -0.22, 0.22, K.base, K.base + 0.1, PLAIN, 0xe9e4d8, w / 2, 0.1, true, ya, yb);
        if (K.rail) slab(a, b, 0, 0, K.base + 0.12, K.base + 0.12 + K.rail, K.bars, K.iron, w / 1.55, 1, false, ya, yb);
        if (K.cap) slab(a, b, -0.17, 0.17, K.base + 0.1 + K.rail, K.base + 0.1 + K.rail + K.cap, PLAIN, K.stone, 1, 1, true, ya, yb);
        if (K.hedge) slab(a, b, 0.32, 0.32 + K.hedge[1], 0, K.base + K.hedge[0], PIC.hedge, 0xffffff, w / 1.5, 1, true, ya, yb);
        if (K.post && k % Math.max(1, Math.round(K.post[2] / w)) === 0 && (k || q)) post(a[0], a[1], d, K.post, K.stone);
      }
      if (!K.post) continue;
      if (q === 0 && here(ax, az, ox, oz)) post(ax, az, d, K.post, K.stone);
      if (q + 4 === line.length && here(bx, bz, ox, oz)) post(bx, bz, d, K.post, K.stone);
    }
  }
  for (const [name, ax, az, bx, bz, ...open] of GATES) {
    if (!here((ax + bx) / 2, (az + bz) / 2, ox, oz)) continue;
    const K = KINDS[name], l = hyp(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l], high = Math.max(2.5, K.base + K.rail + 0.15);
    for (const [x, z] of [[ax, az], [bx, bz]]) post(x, z, d, [0.4, high + 0.5], K.stone, name === 'palace'), name === 'palace' && glows.push(x - ox, ground(x, z) - KERB, z - oz, 4.2, 4.6, 3.3, 1.9);
    [[ax, az, 1, open[0]], [bx, bz, -1, open[1]]].forEach(([x, z, s, t]) => {
      const c = Math.cos(t), n = Math.sin(t), w = l / 2 - 0.45, ux = d[0] * s * c - d[1] * n, uz = d[1] * s * c + d[0] * n, x0 = x + d[0] * s * 0.42, z0 = z + d[1] * s * 0.42, a = [x0, z0, ground(x0, z0)], b = [x0 + ux * w, z0 + uz * w, a[2]];
      slab(a, b, 0, 0, 0.08, high, PIC.spears, K.iron, w / 1.3, 1), slab(a, b, 0, 0, 0.1, 0.75, PLAIN, K.iron, 1, 1);
      if (t) spots.push(x0 + (b[0] - x0) / 2, z0 + (b[1] - z0) / 2, 0.5);
    });
  }
  // the pits of the trees in the pavement: earth, with a rim of marble
  for (const [sort, , step, ...line] of ROWS) if (sort !== TALL && meets(bound(line), ox, oz)) along(line, fine ? step : step * 1.35, (x, z, dx, dz) => {
    if (!here(x, z, ox, oz)) return;
    for (const [half, up, col] of [[0.62, 0.008, 0xd8d2c4], [0.5, 0.014, 0x4b3d2d]]) {
      const at = (u, v) => { const px = x + dx * u - dz * v, pz = z + dz * u + dx * v; return [px - ox, ground(px, pz) + up, pz - oz]; };
      P.quad(at(-half, -half), at(half, -half), at(half, half), at(-half, half), [0, 1, 0], PLAIN, col);
    }
  });
  for (const [x, z] of LANTERNS) if (here(x, z, ox, oz)) {
    const y = ground(x, z), r = [0.99, 0.14], n = [-0.14, 0.99], o = (u, h) => [x - ox + n[0] * u, y + h, z - oz + n[1] * u], green = 0x14302a;
    P.box(o(0, 0), r, n, 0.2, 0.2, 0.5, PLAIN, green), P.box(o(0, 0.5), r, n, 0.12, 0.12, 0.35, PLAIN, green), P.box(o(0, 0.85), r, n, 0.055, 0.055, 2.75, PLAIN, green), P.box(o(0, 3.32), r, n, 0.035, 0.62, 0.06, PLAIN, green);
    for (const u of [-0.58, 0.58]) P.box(o(u, 3.38), r, n, 0.1, 0.1, 0.05, PLAIN, green), P.box(o(u, 3.43), r, n, 0.14, 0.14, 0.36, GLOBE, 0xffffff), P.box(o(u, 3.79), r, n, 0.19, 0.19, 0.06, PLAIN, green), P.box(o(u, 3.85), r, n, 0.1, 0.1, 0.09, PLAIN, green);
    glows.push(x - ox, y - KERB, z - oz, 5.6, 5.4, 3.7, 2), spots.push(x, z, 0.2);
  }
  for (const [x, z, h] of HALLS) if (here(x, z, ox, oz)) {
    const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], y = ground(x, z), at = (u, v, w) => [x - ox + f[0] * u + r[0] * v, y + w, z - oz + f[1] * u + r[1] * v], marble = 0xeeebe4;
    P.box(at(0.7, 0, 2.85), r, f, 2.3, 0.95, 0.2, PLAIN, marble), P.box(at(0.6, 0, -0.4), r, f, 2.1, 0.9, 0.52, PLAIN, marble);
    for (const v of [-1.75, 1.75]) P.box(at(0.1, v, 0), r, f, 0.35, 0.14, 2.9, PLAIN, marble), P.box(at(1.1, v, 0.1), r, f, 0.24, 0.24, 0.5, PLAIN, 0x4a463f), ball(x + f[0] * 1.1 + r[0] * v, y + 0.95, z + f[1] * 1.1 + r[1] * v, 0.36, PIC.hedge);
    P.quad(at(0.14, 1.4, 0.1), at(0.14, -1.4, 0.1), at(0.14, -1.4, 2.8), at(0.14, 1.4, 2.8), [f[0], 0, f[1]], 8, 0x6f7d80);
    for (const v of [-1.4, -0.5, 0.5, 1.4]) P.box(at(0.17, v, 0.1), r, f, 0.045, 0.03, 2.75, PLAIN, 0x7a5c33);
    glows.push(x - ox + f[0], y - KERB, z - oz + f[1], 2.6, 2.6, 1.9, 1.1);
  }
  for (const [col, ax, az, bx, bz] of BEDS) for (let k = 0; k < 4; k++) {
    const at = (t) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, z, ground(x, z)]; }, a = at(k / 4 + 0.012), b = at((k + 1) / 4 - 0.012);
    if (here(a[0], a[1], ox, oz)) slab(a, b, -0.6, 0.6, 0, 0.17, PIC.hedge, 0xffffff, 3, 0.25), slab(a, b, -0.42, -0.12, 0.1, 0.24, PLAIN, col, 1, 1), slab(a, b, 0.12, 0.42, 0.1, 0.24, PLAIN, col, 1, 1);
  }
  for (const [who, x, z, h] of STATUES) if (here(x, z, ox, oz)) statue(P, who, x - ox, ground(x, z), z - oz, h, fine), spots.push(x, z, foot(who));
  if (here(...WELL, ox, oz)) fountain(P, WELL[0] - ox, ground(...WELL), WELL[1] - oz, fine), spots.push(...WELL, 7.4), glows.push(WELL[0] - ox, ground(...WELL) - KERB, WELL[1] - oz, 9, 6, 6, 5.4);
  for (const [kind, x, z, h] of BOXES) if (here(x, z, ox, oz)) (kind === 'sentry' ? sentry : police)(P, x - ox, ground(x, z), z - oz, h, fine), spots.push(x, z, 0.85);
  return { glows, spots };
}

/** The box of an evzone: white boards, a gabled roof in blue, an awning in blue and white over the place where he stands. Its middle at (x, z), h: where its front looks. */
export function sentry(P, x, y, z, h, fine) {
  const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], at = (u, v, w) => [x + f[0] * u + r[0] * v, y + w, z + f[1] * u + r[1] * v], blue = 0x1f4f8c, white = 0xeeede8;
  P.box(at(-0.2, 0, -0.1), r, f, 0.66, 0.62, 0.2, PLAIN, blue);
  P.box(at(-0.2, 0, 0.1), r, f, 0.55, 0.55, 2.1, PLAIN, white, PLAIN, white);
  P.quad(at(0.36, 0.36, 0.14), at(0.36, -0.36, 0.14), at(0.36, -0.36, 2.02), at(0.36, 0.36, 2.02), [f[0], 0, f[1]], PLAIN, 0x2a3440);
  for (const s of [-1, 1]) {
    P.quad(at(0.5, 0.72 * s, 2.02), at(-0.88, 0.72 * s, 2.02), at(-0.88, 0, 2.72), at(0.5, 0, 2.72), [r[0] * s * 0.7, 0.7, r[1] * s * 0.7], PLAIN, blue);
    P.quad(at(-0.05, 0.56 * s, 1.25), at(-0.4, 0.56 * s, 1.25), at(-0.4, 0.56 * s, 1.85), at(-0.05, 0.56 * s, 1.85), [r[0] * s, 0, r[1] * s], PLAIN, 0x33424f);
  }
  for (const [u, s] of [[0.36, 1], [-0.76, -1]]) P.quad(at(u, -0.55, 2.18), at(u, 0.55, 2.18), at(u, 0, 2.7), at(u, 0, 2.7), [f[0] * s, 0, f[1] * s], PLAIN, white);
  const n = fine ? 9 : 5;
  for (let k = 0; k < n; k++) { const a = -0.72 + (1.44 * k) / n, b = -0.72 + (1.44 * (k + 1)) / n, c = k % 2 ? white : blue; P.quad(at(1.25, a, 2), at(1.25, b, 2), at(0.36, b, 2.32), at(0.36, a, 2.32), [f[0] * 0.3, 0.9, f[1] * 0.3], PLAIN, c), P.quad(at(1.25, a, 1.82), at(1.25, b, 1.82), at(1.25, b, 2), at(1.25, a, 2), [f[0], 0, f[1]], PLAIN, c); }
}
function police(P, x, y, z, h, fine) {
  const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], at = (u, v, w) => [x + f[0] * u + r[0] * v, y + w, z + f[1] * u + r[1] * v], white = 0xe6e6e0;
  P.box(at(0, 0, 0), r, f, 0.7, 0.7, 2.25, PLAIN, white), P.box(at(0, 0, 2.25), r, f, 0.8, 0.8, 0.12, PLAIN, 0xcfcfc8), P.box(at(0, 0, 0), r, f, 0.72, 0.72, 0.1, PLAIN, 0x8d8f8c);
  for (const [n, s] of [[f, r], [[-f[0], -f[1]], r], [r, f], [[-r[0], -r[1]], f]].slice(0, fine ? 4 : 3)) { const q = (v, w) => [x + n[0] * 0.715 + s[0] * v, y + w, z + n[1] * 0.715 + s[1] * v]; P.quad(q(-0.45, 1.05), q(0.45, 1.05), q(0.45, 1.9), q(-0.45, 1.9), [n[0], 0, n[1]], PLAIN, 0x43535c); }
}

/** The fountain before the Zappeion: a basin of marble with six sides, a ring of jets towards the middle and a tall one in it. */
const WELL = [96, 585.6];
function fountain(P, x, y, z, fine) {
  const at = (a, r, h) => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], six = (r0, h0, r1, h1, col, pic = PLAIN) => {
    for (let k = 0; k < 6; k++) { const a = k * 1.0472 + 0.24, b = a + 1.0472, m = a + 0.5236, up = r1 < r0 - 0.05, out = r0 === r1 || !up; P.quad(at(b, r0, h0), at(a, r0, h0), at(a, r1, h1), at(b, r1, h1), up ? [0, 1, 0] : [Math.cos(m) * (out ? 1 : -1), 0, Math.sin(m)], pic, col); }
  };
  six(7.4, -0.3, 7.4, 0.35, 0xcfc8b8), six(7.4, 0.35, 6.9, 0.35, 0xded8ca), six(6.9, 0.35, 6.9, 1.45, 0xd9d3c5), six(6.9, 1.45, 7.05, 1.6, 0xe9e5da), six(7.05, 1.6, 6.3, 1.6, 0xe9e5da), six(6.3, 1.42, 0, 1.42, 0x86a9a6);
  const n = fine ? 16 : 9, m = fine ? 5 : 3, water = 0xffffff;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.2832, path = (t) => at(a, 5.6 - 4.2 * t, 1.42 + 8.4 * t * (1 - t) * (k % 2 ? 1 : 0.72)), r = [-Math.sin(a), Math.cos(a)];
    for (let e = 0; e < m; e++) { const p = path(e / m), q = path((e + 1) / m), w = 0.05 + 0.03 * e, v = w + 0.03, side = (c, s) => [c[0] + r[0] * s, c[1], c[2] + r[1] * s]; P.quad(side(p, w), side(p, -w), side(q, -v), side(q, v), [Math.cos(a), 0.4, Math.sin(a)], GLOBE, water), P.quad(side(p, -w), side(p, w), side(q, v), side(q, -v), [-Math.cos(a), 0.4, -Math.sin(a)], GLOBE, water); }
  }
  for (const [r0, h0, r1, h1] of [[0.55, 1.42, 0.34, 2.6], [0.34, 2.6, 0.2, 4.2], [0.2, 4.2, 0.03, 5.4]]) for (let k = 0; k < 6; k++) { const a = k * 1.0472, b = a + 1.0472; P.quad(at(b, r0, h0), at(a, r0, h0), at(a, r1, h1), at(b, r1, h1), [Math.cos(a + 0.5), 0.2, Math.sin(a + 0.5)], GLOBE, water); }
}
