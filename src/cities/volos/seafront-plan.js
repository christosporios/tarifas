// The sea front of Volos, from the quay of the fishing boats below the town hall to the mouth of the Άναυρος, in metres east and south of Άγιος Νικόλαος. Outlines, lawns and paths are OpenStreetMap's. What lies and stands on
// them was read off photographs: volosinfo.gr 2018 to 2025 (from the air and from the ground), Wikimedia Commons 2005 to 2020. They show what there is and in what order from the houses to the water, not where each lamp or palm
// is: those stand at even distances here. How many tables, and who fishes or sits by the water, is ours.
import { along, legs } from './squares-build.js';

/** The edge of the old quay along Αργοναυτών, from the notch where the Argo used to float to the footbridge. */
export const EDGE = [-304.1, 148.2, 130.5, 414.1];
const [{ a: START, r: WAY, l: LONG }] = legs(EDGE);
/** So many metres along that edge, and so many from the water towards the houses. */
export const quay = (s, v) => [START[0] + WAY[0] * s + WAY[1] * v, START[1] + WAY[1] * s - WAY[0] * v];
const line = (s0, s1, v) => [...quay(s0, v), ...quay(s1, v)], SEA = Math.PI / 2, LAND = -SEA;
/** The streets that come down to the quay between the cafés: where, along the edge. */
export const MOUTHS = [92, 172, 208, 251, 318, 379, 446];
const open = (s, r = 4.2) => MOUTHS.every((m) => Math.abs(m - s) > r);

/** The quay of the fishing boats, from the brook to the port, and the edge of the walk beside the park of Άγιος Κωνσταντίνος. */
export const FISHERS = [[-806, -143.4, -662.5, -142.6, -619, -92.3, -618.8, -47.2], [-614.9, -41.8, -477.8, 42.5]], KORDONI = [204, 362.7, 228.8, 377.9, 527.6, 567.6];
const GREY = 'sett', CREAM = [0xe9dfc6, 0xe3d6ba, 0xeee8da];

export const SEAFRONT = {
  /** Αργοναυτών: slabs with a darker way along the middle, a row of lamps and masts near the water, palms among the awnings. */
  quay: {
    own: [...quay(-2, 0), ...quay(-2, 11), ...quay(38, 20), ...quay(60, 39), ...quay(498, 38.5), 165, 326, 200, 340, 204, 362.7, 184.5, 362.7, 167.7, 369.3, 157.6, 378.8, 135.6, 417.3, 130.5, 414.1],
    paved: [
      ['stone', ...quay(-6, 0), ...quay(-6, 42), ...quay(509.5, 42), ...quay(509.5, 0)],
      ['stone', 130.5, 414.1, 135.6, 417.3, 157.6, 378.8, 163.6, 372.2, 173.6, 366, 190, 361.8, 204, 362.7, 199, 338, 176, 324, 150, 322, 123, 352],
    ],
    bands: [['sett', 3.4, ...line(62, 470, 14)], ['marble', 0.16, ...line(62, 470, 10.4)], ['marble', 0.16, ...line(62, 470, 17.6)], ['marble', 0.12, ...line(-2, 505, 4.4)]],
    lights: [[line(4, 500, 4.4), 19, 0, 'cap']],
    masts: [70, 134, 198, 262, 326, 390, 454].map((s, k) => [...quay(s + 6, 4.4), 9.5, k % 2 === 0]),
    seats: [[line(20, 440, 3), 24, 0, SEA]],
    bins: along(line(32, 452, 3), 48).map(([x, z]) => [x, z]),
    trees: [
      ...along(line(66, 440, 21), 27).filter(([x, z]) => open((x - START[0]) * WAY[0] + (z - START[1]) * WAY[1], 5)).map(([x, z], k) => (k % 3 === 2 ? [x, z, 8, 34] : [x, z, 4, 118])),
      [158, 341, 4, 100], [170, 338.5, 8, 32], [181, 341, 4, 92], [172, 346, 6, 110], [164, 347.5, 6, 100], // the island where Παπαστράτος and Αργοναυτών meet
    ],
    /** Awnings in three rows before the cafés, side by side like one roof. */
    parasols: [23.6, 27.7, 31.8].flatMap((v, row) => Array.from({ length: 98 }, (_, k) => 64 + k * 4.1).filter((s) => open(s) && s < 462 && (row !== 0 || Math.floor(s / 23) % 4 !== 1)).map((s) => [...quay(s, v), CREAM[Math.floor(s / 23) % 3], Math.atan2(WAY[1], WAY[0])])),
  },
  /** Below the town hall: grey cobbles, the red strip of the bicycles, small boats with their stern to the stone. */
  fishers: {
    own: [-812, -143, -662, -142.2, -618.6, -92, -618.4, -47, -614.5, -41.4, -477.4, 43, -470.5, 36, -601, -45, -610.5, -56, -610.5, -96, -658, -149.5, -812, -150.5],
    paved: [[GREY, -812, -143, -662, -142.2, -657.8, -151, -812, -152], [GREY, -662, -142.2, -618.6, -92, -609, -97, -657.8, -151], [GREY, -618.6, -92, -618.4, -47, -606, -48, -609, -97], [GREY, -618.4, -47, -614.5, -41.4, -477.4, 43, -470, 33, -606, -48]],
    bands: [...FISHERS.map((l) => ['marble', 0.45, ...inland(l, 0.5)]), ['brick', 0.85, ...inland(FISHERS[0], 4.4)], ['brick', 0.85, ...inland([-618.8, -47.2, ...FISHERS[1]], 4.4)], ...[3.4, 5.4].flatMap((v) => [['marble', 0.07, ...inland(FISHERS[0], v)], ['marble', 0.07, ...inland([-618.8, -47.2, ...FISHERS[1]], v)]])],
    lights: FISHERS.map((l) => [inland(l, 2), 26, 0, 'hat']),
    seats: FISHERS.map((l) => [inland(l, 2.1), 34, 0, LAND]),
    bins: FISHERS.flatMap((l) => along(inland(l, 2.1), 45).map(([x, z, r]) => [x + r[0] * 7, z + r[1] * 7])),
  },
  /** The lawns opposite the gate of the port, with short palms; the bronze Argo stands in the eastern one, at the crossing of its paths (tools/cities/volos-grounds.mjs). */
  gate: {
    own: [-477, 16, -386, 72, -320, 112, -352, 108, -372, 104, -404, 84, -398, 72, -420, 71, -441, 60, -455, 47, -470, 24],
    paved: [],
    bands: [['stone', 0.9, -388, 73, -376, 101], ['stone', 0.9, -372, 80.6, -382, 83, -395, 87.5]],
    trees: [[-465, 26, 8, 24], [-456, 33, 4, 62], [-448, 41, 8, 26], [-438, 46, 4, 70], [-428, 53, 8, 24], [-420, 60, 4, 60], [-411, 62, 8, 27], [-391, 76, 8, 22], [-393, 79, 8, 20], [-374, 87, 4, 58], [-366, 90, 8, 24], [-358, 96, 4, 66], [-349, 97.5, 8, 22], [-341, 102, 8, 25], [-386, 90, 6, 90], [-378, 95, 6, 80], [-368, 97, 6, 95], [-452, 40, 6, 90], [-433, 57, 6, 85], [-443, 51, 6, 95], [-424, 64, 6, 80]],
    seats: [[[-392, 85.6, -384, 83], 5, -1.5, SEA]],
  },
  /** The platform in the notch, where Jason has stood since November 2025. */
  berth: {
    own: [-332.8, 131.1, -340, 143.4, -312.2, 161.2, -304.1, 148.2],
    paved: [['stone', -333.5, 129.5, -340, 143.4, -312.2, 161.2, -302, 145]],
  },
  /** Along the park, το κορδόνι: a wide pale walk, tall lamps on the side of the sea, benches with the pines behind them. */
  kordoni: {
    own: [204, 362.7, 199, 341.4, 555.8, 568.8, 566, 575, 580, 591, 566, 614, 552, 606, 543, 607, 541, 586, 527.6, 567.6, 228.8, 377.9],
    paved: [['stone', 204, 362.7, 199, 338, 550, 565.5, 527.6, 567.6, 228.8, 377.9], ['stone', 527.6, 567.6, 550, 565.5, 582, 589, 560, 624, 541.2, 617.7, 544.1, 600.5, 541.8, 587.7, 536.2, 576.8]],
    bands: [['marble', 0.4, ...inland(KORDONI, 0.45)]],
    lawns: [[552.2, 584.5, 554, 593.8, 555.2, 595.9, 557.1, 596.5, 559, 596.4, 561.1, 595.2, 565.8, 587.1, 557.9, 581.8, 554.9, 581]],
    lights: [[inland(KORDONI, 1.6), 20, 0, 'hat']],
    seats: [[inland([228.8, 377.9, 527.6, 567.6], 9.6), 22, 0, SEA], [inland([228.8, 377.9, 527.6, 567.6], 2.2), 44, 0, SEA]],
    bins: along(inland([228.8, 377.9, 527.6, 567.6], 9.8), 44).map(([x, z, r]) => [x + r[0] * 12, z + r[1] * 12]),
    trees: [[558, 589, 4, 105], [561, 591.5, 6, 100], [555.5, 586, 6, 90]],
  },
  /** Round Άγιος Κωνσταντίνος. */
  church: {
    own: [560, 624, 582, 589, 619, 629, 611, 641, 592, 670, 582, 688, 568.3, 692.5, 515.4, 658.7, 541.2, 617.7],
    paved: [['stone', 541.2, 617.7, 560, 624, 582, 589, 610, 640, 580, 688, 568.3, 692.5, 515.4, 658.7]],
    lawns: [[587.8, 595.3, 574.9, 616.3, 608.6, 637.2, 614, 629.7], [549.9, 658, 581.7, 677.5, 587.1, 669.1, 572.4, 659.8, 569.9, 663.6, 553.1, 652.8]],
    lights: [[[519, 656.6, 543, 619], 14, 0, 'hat'], [[570, 691, 520, 659], 17, 0, 'hat']],
    seats: [[[522, 655, 544, 621], 9, 0, LAND], [[572, 690, 523, 658.5], 13, 0, SEA]],
    trees: [[585, 603, 2, 110], [592, 612, 5, 130], [600, 622, 2, 105], [581, 613, 6, 100], [606, 631, 3, 100], [557, 659.5, 6, 100], [565, 664, 4, 95], [575, 669, 6, 110], [582, 670, 8, 30]],
  },
};
/** The front of Αγριά: a strip of red paving between the road and the sea, with a tub of flowers at every step along the kerb, mulberries, lamps with two arms and the tables of the fish tavernas; then the small harbour of Σουτραλί, with
 *  its concrete, a lawn and more tables. After Mapillary, 2025 (the strip) and 2023 (the harbour). */
const KERB = [5086, 2292.3, 5110, 2289.3, 5150, 2288.8, 5180, 2290.6, 5215, 2294.6, 5250, 2301.3, 5282, 2307.8], COAST = [5086.3, 2294.2, 5106.8, 2297.2, 5150, 2299.7, 5177.1, 2304.7, 5196.7, 2310.1, 5214.6, 2315.9, 5224.4, 2311.6, 5250, 2313.9, 5270.7, 2316.4, 5281, 2318], HARBOUR = [5386.1, 2435, 5392.2, 2443.7, 5410.6, 2470.2, 5428, 2497, 5442.8, 2525, 5451, 2540.5];
const flip = (flat) => Array.from({ length: flat.length / 2 }, (_, k) => flat.slice(flat.length - 2 - k * 2, flat.length - k * 2)).flat();
SEAFRONT.agria = {
  own: [...KERB, ...flip(COAST)],
  paved: [['brick', ...KERB, ...flip(COAST)]],
  bands: [['marble', 0.35, ...inland(COAST.slice(6), 0.5)]],
  rows: [[KERB.slice(4), 8.6, 2.6, 1, 78]],
  boxes: along(KERB, 3.4, 0.75).filter((_, k) => k % 7 !== 6).map(([x, z, r]) => [x, z, Math.atan2(r[1], r[0])]),
  lights: [[KERB.slice(4), 27, 1.5, 'hooks']],
  parasols: [...along([5158, 2300, 5177, 2303.2, 5196, 2307.6, 5207, 2311], 4.3, -2.2), ...along([5164, 2293.6, 5190, 2297.8, 5207, 2300.4], 4.3, 2.4), ...along([5232, 2310.4, 5262, 2313.2], 4.3, -0.6)].map(([x, z, r], k) => [x, z, k % 9 < 5 ? 0xe6dcc6 : 0xd8c39c, Math.atan2(r[1], r[0])]),
  bins: [[5146, 2292], [5222, 2300.5], [5276, 2307.6]],
};
SEAFRONT.soutrali = {
  own: [5390, 2432, 5399, 2428, 5420, 2468, 5441, 2508, 5457, 2541, ...flip(HARBOUR.slice(2))],
  paved: [['stone', 5388, 2434, 5399.5, 2426, 5422, 2468, 5441, 2508, 5457, 2541, ...flip(HARBOUR.slice(2))]],
  beds: [{ ring: [5400, 2443, 5405, 2441.5, 5413, 2457, 5408.5, 2460], high: 0.25, stone: 0xc4beb0 }],
  lights: [[inland(HARBOUR.slice(2), 1.4), 21, 0, 'hat']],
  trees: [[5403.5, 2447, 5, 135], [5409, 2456, 7, 150], [5418, 2474.5, 1, 85], [5424.6, 2489, 1, 90], [5442, 2520, 1, 80], [5443.6, 2524, 4, 85]],
  parasols: along([5424.8, 2482.5, 5443.6, 2516.5], 4.3, 0).map(([x, z, r]) => [x, z, 0xe9e3d4, Math.atan2(r[1], r[0])]),
  boxes: [[5414.6, 2466, 1], [5432.7, 2500.8, 1.1], [5448, 2531, 1.1]], seats: [[inland(HARBOUR.slice(2, 8), 2.6), 18, 0, SEA]],
};
/** The quays with an edge of dressed stone in Αγριά. */
export const AGRIA = [COAST.slice(6), HARBOUR];
/** A line, so many metres to the left of whoever goes along it: with the water on the right, towards the houses. */
export function inland(flat, v) {
  const L = legs(flat);
  return [...L.map((e, k) => { const f = L[k - 1] || e, n = [e.r[1] + f.r[1], -e.r[0] - f.r[0]], q = (2 * v) / (n[0] ** 2 + n[1] ** 2); return [e.a[0] + n[0] * q, e.a[1] + n[1] * q]; }), [L.at(-1).b[0] + L.at(-1).r[1] * v, L.at(-1).b[1] - L.at(-1).r[0] * v]].flat();
}

/** For life.js, as in ../thessaloniki/seafront-plan.js. Tables along the walls of the cafés: a point near the wall, which way the street goes, how many in a row, how many rows. */
export const TERRACES = [70, 84, 104, 120, 136, 152, 188, 224, 238, 266, 282, 298, 334, 350, 366, 394, 410, 426].map((s, k) => [...quay(s, 36.5).map((v) => Math.round(v * 10) / 10), Math.round(Math.atan2(WAY[1], WAY[0]) * 100) / 100, 5 + (k % 3), 1]);
/** Who is at the edge of the quay: x, z, which way to the water, and 1 for somebody with a rod. */
export const SHORE = [
  ...[12, 13, 57, 58, 97, 139, 140, 181, 224, 225, 263, 303, 304, 345, 391, 392, 433, 434.6].map((s, k) => [...quay(s, 0.35), Math.atan2(WAY[0], -WAY[1]), +(k % 5 === 4)]),
  ...[40, 41, 86, 131, 132, 176, 177.5, 221, 266, 267, 312, 330].map((s, k) => { const [{ a, r }] = legs([228.8, 377.9, 527.6, 567.6]); return [a[0] + r[0] * s + r[1] * 0.35, a[1] + r[1] * s - r[0] * 0.35, Math.atan2(r[0], -r[1]), +(k % 3 === 2)]; }),
].map((p) => p.map((v) => Math.round(v * 100) / 100));
/** `moor` and `small` for the boats in tools/cities/volos.mjs: along Αργοναυτών yachts lie with their stern to the quay, which the map does not know as a harbour, and below the town hall the boats are those of fishermen. */
export const MOORED = [[[-300, 130], [150, 405], [120, 450], [-320, 180]]], SMALL = [[-700, -60, 190]];
