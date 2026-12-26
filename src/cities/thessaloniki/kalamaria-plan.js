// Καλαμαριά: where things stand that no map has. Only places, in world metres: kalamaria.js draws them, and life.js takes the tables, the sellers and the pigeons.
// The axes of the streets, the pedestrian ones and the cycle track are those of OpenStreetMap. That the funfair by the beach of Αρετσού is shut is on rcdb.com; that there is a red letter box
// for Santa before the town hall at Christmas, in the town's own programme.

/** The middle of Νικολάου Πλαστήρα, the avenue above the marina, from north-west to south-east. */
export const PLASTIRA = [197.1, 6006.6, 200.7, 6009.4, 217.2, 6022.5, 269.3, 6063.5, 325.9, 6108.5, 373.2, 6145, 380.7, 6150.9, 390.1, 6158.5, 426.4, 6188, 472.6, 6225.5, 488.1, 6238, 530.8, 6272.6, 568.1, 6303.1, 575.3, 6308.9, 605.8, 6334.1, 612.5, 6339.7, 661.8, 6379.2, 714.5, 6422.1, 743.9, 6445.9, 769.2, 6466.5, 817, 6505.3, 823.1, 6510.3, 829.6, 6515.6, 875.8, 6556.5, 938.3, 6610.6, 983.8, 6648.1];
/** Between which x a low wall stands on its side to the sea: open where the lower road and the stairs come up. */
export const PARAPET = [[199, 409], [482, 652], [666, 716], [772, 817], [833, 982]];

/** The marina: the end of its road, on which boats stand ashore in winter. [x, z, heading, 'sail' or 'motor', length, hull, what is under the water line] */
export const ASHORE = [
  [457.4, 6435.7, 2.23, 'sail', 11, 0xf1f0ec, 0x8c2f2a], [450.1, 6445.2, 2.23, 'motor', 9, 0xf4f3f0, 0x27406b], [442.7, 6454.6, 2.23, 'sail', 12, 0x22334d, 0x8c2f2a], [435.4, 6464.1, 2.23, 'motor', 8, 0xe9e7df, 0x1d2226], [428, 6473.6, 2.23, 'sail', 10, 0xf1f0ec, 0x27406b], [420.7, 6483.1, 2.23, 'motor', 9.5, 0xf4f3f0, 0x8c2f2a],
  [481.5, 6474.5, -0.86, 'motor', 8, 0xf4f3f0, 0x27406b], [486.8, 6479, -0.86, 'sail', 9.5, 0xeeece4, 0x8c2f2a], [492.1, 6483.6, -0.86, 'motor', 7.5, 0x2f6fa8, 0x8c2f2a],
  [624, 6693, 0.7, 'sail', 10, 0xf1f0ec, 0x1d2226], [631, 6685, 0.7, 'motor', 9, 0xf4f3f0, 0x8c2f2a], [638, 6677, 0.7, 'sail', 11, 0x7a2026, 0x27406b],
];
/** The blue frame on wheels that lifts them out of the water, with one in its slings. */
export const LIFT = [412, 6517, 2.23];
/** Gates of the pontoons: x, z, which way one walks out, the letter over it. */
export const PONTOONS = [[357.5, 6247, 2.28, 'Α'], [425.6, 6310, 2.28, 'Β'], [549, 6546, 2.23, 'Γ'], [616.5, 6600, 2.23, 'Δ']];
/** Boards beside the road: x, z, which way the road goes, what is on them. */
export const BOARDS = [
  [666, 6474.5, 0.66, 'marina'], [384.3, 6252.5, 0.66, 'marina'], [289, 6167, 0.7, 'plaz'], [1199, 7053, 1.4, 'krini'],
];

/** The funfair: its wheel (x, z, the way it turns, radius), the fence along the road, the middle of its sign. */
export const FUNFAIR = { wheel: [324.6, 6229.4, 0.95, 6.4], fence: [326.4, 6215.4, 331, 6222.6, 337.2, 6232.4], sign: [332.6, 6225.1, 1.01], booth: [330.4, 6233.6, 1.01] };
/** Straw umbrellas on the beach: the first of a row, the step to the next, how many. */
export const STRAW = [[158.8, 6133.4, 14], [155.2, 6137.6, 13], [208.9, 6176.8, 6]].flatMap(([x, z, n]) => Array.from({ length: n }, (_, k) => [x + 4.32 * k, z + 5.76 * k]));

/** The fishing harbour of Νέα Κρήνη: nets along its edge, sheds for gear (all looking to the water), boats hauled out, lamps, rods on the mole, the light at its end. */
const net = (t, out = 3) => [1129 + 0.582 * t + 0.813 * out, 7103 + 0.813 * t - 0.582 * out];
export const NETS = [10, 21, 34, 43, 58, 69, 81, 96, 104, 119, 131, 146].map((t, n) => [...net(t, 2.6 + (n % 3) * 0.7), n]);
export const CRATES = [15, 38, 52, 75, 90, 112, 125, 140].map((t, n) => [...net(t, 3 + (n % 2)), n]);
export const SHEDS = [16, 19.4, 22.8, 26.2, 29.6, 33, 36.4, 39.8, 43.2].map((t, n) => [1168 + 0.553 * t + 0.833 * 4.4, 7086 + 0.833 * t - 0.553 * 4.4, 2.557, n]);
export const HAULED = [[1162, 7101, 0.95, 'caique', 8, 0xf3f1ea, 0x2f6fa8], [1199.5, 7158.5, 0.95, 'caique', 7, 0x2f7f8c, 0x8c2f2a], [1207, 7172, 0.95, 'caique', 6.4, 0xf3f1ea, 0x2f6b4a]];
export const LAMPS = [[1161, 7110], [1183, 7141], [1205, 7172], [1226, 7203], [1150.1, 7078], [1100, 7114], [1050, 7150]];
export const RODS = [20, 34, 61, 92, 118, 150, 176].map((t, n) => [1198 - 0.813 * t + 0.582 * 0.9, 7043 + 0.582 * t + 0.813 * 0.9, -2.192, n]);
export const LIGHT = [1005.6, 7182.8];

/** Κομνηνών, for walkers from Χηλής to the football ground, and what stands along it: a tree and a bench in turn. */
export const KOMNINON = [695, 5423.9, 733.1, 5463.6, 746.9, 5478.1, 751.1, 5484.6, 753.8, 5488.4, 762.5, 5500.7, 769.7, 5510.7, 778.2, 5522.4, 784.4, 5531.2, 796.7, 5549.1, 808.1, 5566.5, 816.8, 5579.2, 832.5, 5602.9, 855.6, 5633.9, 877.9, 5664.3, 895.9, 5686.8, 914.4, 5711, 948.7, 5755.2, 980.1, 5795, 1008.2, 5831.5];
/** Where a street crosses it or it opens on a square: from which metre to which nothing stands. */
export const OPEN = [[0, 95], [178, 189], [356, 369], [412, 425], [462, 475], [506, 530]];
/** Its benches: from which metre to which they stand so many metres to its right. The street is not as wide everywhere, and its line does not run along its middle. */
export const ROW = [[95, 300, 1.8], [300, 369, -0.7], [369, 530, 1]];
/** The cycle track beside it, two metres wide. */
export const TRACKS = [
  [454.8, 5744.1, 457.1, 5741.9, 519.1, 5685.2, 574.7, 5635.4, 577.4, 5633, 623.4, 5588, 626.5, 5584.9, 670.6, 5546.2], [692.7, 5522.3, 730.8, 5493, 753.8, 5488.4, 771.9, 5484.8, 796.8, 5467.3, 812.4, 5456.6, 838.1, 5438],
  [847.9, 5430.9, 853.6, 5426.7, 892, 5398.6, 906.1, 5388, 920.3, 5377.7, 930.4, 5370.2, 940.3, 5365.9, 949.4, 5361.9, 991.9, 5346.9],
];

/** Before the town hall: the memorial of the Pontic Greeks with its three busts, flags, the letter box for Santa; rows of benches and planters: from, to. */
export const MEMORIAL = [691.4, 5538.2, -2.2], FLAGS = [[755.2, 5572], [752.9, 5573.9], [750.6, 5575.8]], POST = [762.5, 5567.4, 0.88];
export const ROWS = [[737, 5601.5, 799, 5567], [758, 5615, 798, 5592.7]];

/** Young trees there. */
export const SHADE = [[741, 5607], [750, 5602], [759.5, 5596.5], [788, 5580.5], [797, 5575.5], [765, 5619], [775, 5613.5], [785, 5608]];

/** Πλατεία Σκρα: the playground, and the stone for the fallen of Καλαμαριά above the sea. */
export const PLAY = { swing: [661.5, 6228.5, 0.7], slide: [679, 6221, 0.7], springs: [[671, 6233.5], [674, 6231], [668.5, 6230.5]], pads: [[661.5, 6228.5, 0.7, 4, 2.6, 0x9c4f43], [679, 6221, 0.7, 4.4, 2.6, 0x3f6f92], [671.3, 6231.6, 0.7, 4, 2.2, 0x5f8a4e]], seats: [[656.5, 6223.6, 0.7], [688, 6227.5, 3.8]] };
export const FALLEN = [603, 6300.4, 2.23];

/** For life.js. */
export const LIFE = {
  cafes: [[790, 5545, 6], [822, 5594, 5], [905, 5699, 4], [452, 6203, 6], [372, 6138, 5], [1302, 7052, 3]],
  hawkers: [[757, 5480, 'koulouri'], [836, 5440, 'brazier'], [560, 6290, 'koulouri'], [700, 5520, 'lottery']],
  flocks: [[775, 5588, 26], [1180, 7120, 20], [560, 6560, 14]],
  dogs: [[1190, 7135], [772, 5600]],
  // whoever has nothing better to do fishes from the mole of Νέα Κρήνη, one or two between the nets
  posts: [{ list: [...RODS.map(([x, z, h]) => [x - 1.15 * Math.cos(h) - 0.35 * Math.sin(h), z - 1.15 * Math.sin(h) + 0.35 * Math.cos(h), h]), [1147.5, 7115.5, 0.3], [1170.4, 7146.3, 2.9]].map((p) => ['guest', ...p, null, 'hold']), x: 1120, from: [7060, 7150], hours: [7, 20.5], many: [7, 3], steps: [] }],
  trees: [[775, 5587, 0.6]], // the fir before the town hall
  strolls: [[[757, 5493], [903, 5697], 'flake'], [[921, 5719.5], [1003, 5825], 'flake']], // over Κομνηνών
};
