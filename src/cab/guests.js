// The rare passengers that everybody in Athens knows without ever having met them: what they look like, and what they never put down. src/cab/passenger.js puts them together
// from the same body as everybody else. Who they are and what they say is in src/game/guests.js.
// Numbers count from between the eyes, as there: x forward, y up, z right. Colours are linear.
import * as THREE from 'three';
import { BRIM, THINGS as MORE, costume } from './costumes.js';
import { C, FUR, HEAD, MIDDLE, PROP, TASH, V, dirIn, few, glassIn, inHand, lathe, lerp, line, lock, paint, pipe, place, scalp, skinAt, slab, sm, through, GLOW, STRAND } from './shapes.js';
import { SMALL } from '../level.js';


/** look: as in actors/people.js, for the pavement too. who: over what chance would have made of them. */
const SCULPT = [[-600, -510, 640, 0, 0, 11], [-480, -680, 600, 0, 0, 49], [-350, -860, 530, 0, 0, 27], [-200, -990, 400, 0, -36, -17], [-60, -1130, 0, 0, 15, 0], [-110, -1134, 0, -4, -9, 0], [184, -466, 0, 1, -10, 0], [-566, -47, 693, -8, -17, -1], [149, 466, 196, -10, 3, -1], [-497, -753, 556, 5, 5, -2], [-24, -72, 450, 1, 8, -13], [170, 26, 0, -2, 3, 0], [-76, -763, 347, 5, -10, 0], [-169, 307, 602, -10, -7, 6], [-224, -428, 606, 4, 4, 5], [103, -804, 0, 3, 26, 0], [-634, -465, 653, 10, -38, 6], [26, -417, 402, 2, 2, 8], [147, 159, 313, 10, -2, -4], [-308, -945, 406, -6, 16, -6], [82, -185, 186, -6, -2, -3], [-280, 62, 651, -6, -9, 2], [360, -259, 0, 11, 2, 0], [-98, -1023, 256, 6, -22, 0], [-194, -176, 632, -1, 11, -4], [38, 190, 541, 8, -3, 6], [187, 328, 0, 0, -5, 0], [77, -654, 207, -7, 21, 5], [-416, -313, 670, 1, -6, 2], [191, -385, 199, 10, -17, 14], [-410, -576, 618, 8, -12, 6], [21, 10, 182, -4, -9, -13], [-211, -613, 536, 5, -8, 6], [11, -932, 109, 21, 4, -2], [-32, 389, 510, -9, 2, 5], [-271, -789, 494, 1, 0, -2], [241, -133, 59, 2, 17, 1], [-71, 46, 580, 4, -2, -1], [83, 442, 361, -9, 6, 2], [-71, -1159, 0, -2, -8, 0], [203, -470, 0, -2, -9, 0], [-639, -198, 705, 2, -22, -4], [71, 433, 363, -12, 15, 2], [-378, -874, 512, -3, 16, 2], [-67, -179, 549, 1, 8, -5], [183, 100, 0, 2, 6, 0], [-319, 189, 662, -10, 2, 4], [10, -792, 250, 11, 5, -7], [-253, -545, 620, 4, -4, 0], [155, 463, 0, -7, 7, 0], [90, -190, 192, -3, 10, 1], [-588, -644, 639, 15, -22, -2], [57, 101, 379, 9, -18, -6], [46, -495, 340, 1, -6, 3], [323, -188, 0, 1, 22, 0], [-215, -1035, 341, -1, -5, 2], [143, -757, 0, 1, 22, 0], [-367, -70, 694, -4, 0, -2], [-60, 239, 570, -2, -3, 3], [-421, -328, 695, 6, -10, -4], [-124, -697, 491, 4, -12, 1], [169, 325, 176, -2, -2, -4], [208, -386, 208, 2, -7, 8], [34, -1027, 137, 11, -3, -3], [21, 11, 175, 0, -7, -2], [144, -634, 166, -2, 10, 0], [-139, 56, 625, 2, -6, 1], [-188, -314, 645, 1, 10, -4], [21, -89, 342, 1, 1, -4], [-92, -473, 556, 2, 2, -1], [369, -404, 54, 6, -7, 3], [-331, -714, 590, 2, 0, 2], [44, -268, 362, -2, 8, 0], [-600, -510, 640, 0, 0, -90], [-480, -680, 600, 0, 0, 37], [-350, -860, 530, 0, 0, 18], [-200, -990, 400, 0, -8, -24], [-60, -1130, 0, 0, 37, 0], [-900, -230, 860, 0, -55, 60], [230, -400, 0, -35, 0, 0]];
export const LOOKS = {
  // He has come from the village on a matter that he will not discuss.
  frapes: {
    look: { top: C(0x15151a), legs: C(0x1d1c1f), hair: C(0x918a82), skin: C(0xc48d69), size: 1.03, kind: [1.09, 0, 0, 0] },
    who: {
      shape: { woman: -1.05, oldMan: 0.5, aged: 0.35, heavy: 0.55, fat: 0.5, neckDouble: 0.35, square: 0.6, hump: 0.7, noseWide: 0.4, noseLong: 0.3, noseBig: 0.75, noseDeep: 0.3, cheeks: 0.5, cheekBones: 0.3, jaw: 0.5, chinWide: 0.4, chinLong: -0.4, eyesBig: -0.3, browsOut: 0.7, browsUp: -0.35, browsTilt: -0.3, ears: 0.6, eyeBags: 0.8, eyeFold: 0.7, lips: -0.3, forehead: 0.2 },
      age: 0.7, woman: false, hair: 'under', recede: 0.42, bald: 0, beard: 0.62, wear: 'shirt', scarf: null, under: C(0x15151a), eyes: [0.05, 0.024, 0.012], glasses: null, makeup: 0, lipstick: null, brows: 0.9, seed: 7.3,
      tash: true, comb: { thick: 0.017, front: 0.012, wide: 0.0055, n: 270 }, holds: 'glass', beside: 'crook', smile: -0.22,
    },
  },
  // Two hundred thousand people see everything she does. None of them is in the cab.
  influencer: {
    look: { top: C(0xf0dfe0), legs: C(0xd9cfc6), hair: C(0xb98a55), skin: C(0xe0ae8a), size: 0.95, kind: [0.875, 1, 0, 0] },
    who: {
      shape: { woman: 1.1, thin: 0.35, taper: 0.55, lips: 0.85, mouthWide: 0.1, cheekBones: 0.9, cheeks: -0.2, noseWide: -0.5, noseTip: 0.6, noseBig: -0.35, hump: -0.3, eyesBig: 0.4, eyesTilt: 0.9, browsUp: 0.7, browsTilt: 0.35, chinWide: -0.4, jaw: -0.3, forehead: 0 },
      age: 0, woman: true, hair: 'under', recede: 0, bald: 0, beard: 0, wear: 'coat', scarf: null, under: C(0x16141a), eyes: [0.10, 0.15, 0.16], glasses: null, makeup: 1.5, lipstick: C(0xb0525c), brows: 1.05, seed: 21.4,
      fur: true, waves: { n: 260, long: 0.30 }, holds: 'phone', hand: 0.042, smile: 0.12,
    },
  },
  // Fourteen flats, and he sleeps at his mother's.
  airbnb: {
    look: { top: C(0x1b2740), legs: C(0x8a7f6c), hair: C(0x2b1d13), skin: C(0xd39c76), size: 1.0, kind: [1.04, 0, 0, 0] },
    who: {
      shape: { woman: -0.95, oldMan: 0.12, heavy: 0.2, fat: 0.15, square: 0.35, long: 0.2, hump: 0.2, noseLong: 0.4, noseTip: 0.3, cheekBones: 0.5, jaw: 0.4, chinOut: 0.5, eyesBig: 0.55, browsUp: 0.8, browsTilt: 0.1, mouthWide: 0.9, ears: 0.3, eyeBags: 0.1, eyeFold: -0.5, lips: -0.1 },
      age: 0.28, woman: false, hair: 'under', recede: 0.35, bald: 0, beard: 0.92, trim: 0.4, wear: 'vest', scarf: null, under: C(0xe8e6e0), eyes: [0.085, 0.07, 0.03], glasses: 'sun', perched: 0.86, frames: C(0x9a5a22), lenses: C(0xe08a2a), makeup: 0, lipstick: null, brows: 0.95, seed: 33.8,
      comb: { thick: 0.008, front: 0.004, wide: 0.0045, n: 250 }, holds: 'keys', smile: 0.5, wide: 0.45,
    },
  },
  // The boy is forty-three. The feta is from this year.
  // He has pressed the suit for this, and bought a new folder.
  kyrios: {
    look: { top: C(0x23283a), legs: C(0x20242f), hair: C(0xc9c6c0), skin: C(0xd2a183), size: 0.99, kind: [1.05, 0, 0, 0] },
    who: {
      shape: { woman: -0.95, oldMan: 0.75, aged: 0.6, fat: 0.25, round: 0.35, long: 0.1, hump: 0.2, noseLong: 0.3, noseBig: 0.35, noseWide: 0.3, cheekBones: 0.2, cheeks: 0.45, jaw: 0.1, chinWide: 0.3, eyesBig: 0.45, browsUp: 0.65, browsTilt: 0.4, mouthWide: 0.4, ears: 0.7, eyeBags: 0.6, eyeFold: 0.3, lips: -0.3 },
      age: 0.95, woman: false, hair: 'crop', recede: 0.75, bald: 0.35, beard: 0, wear: 'jacket', scarf: null, under: C(0xf4f2ec), eyes: [0.07, 0.10, 0.13], glasses: 'round', makeup: 0, lipstick: null, brows: 0.9, seed: 52.3,
      wears: ['tie'], cuffs: 0.020, holds: 'folder', smile: 0.25, wide: 0.25,
    },
  },
  pateras: {
    look: { top: C(0x5a4a38), legs: C(0x4a3d2f), hair: C(0xb9b5ae), skin: C(0xc8926d), size: 0.985, kind: [1.07, 0, 0, 0] },
    who: {
      shape: { woman: -1.0, oldMan: 0.85, aged: 0.8, thin: 0.15, long: 0.25, hump: 0.45, noseLong: 0.6, noseBig: 0.55, noseWide: 0.2, cheekBones: 0.5, cheeks: 0.1, jaw: 0.1, chinOut: 0.1, eyesBig: 0.25, browsUp: 0.55, browsTilt: 0.75, mouthWide: 0.5, ears: 1.0, eyeBags: 0.7, eyeFold: 0.5, lips: -0.4 },
      age: 1, woman: false, hair: 'crop', recede: 0.2, bald: 0, beard: 0.42, wear: 'jacket', scarf: null, wrap: C(0x6b6a68), under: C(0xf1efe8), eyes: [0.10, 0.12, 0.13], glasses: null, makeup: 0, lipstick: null, brows: 1.0, seed: 41.7,
      wears: ['cap', 'tie', 'tin'], cuffs: 0.022, holds: 'cv', smile: 0.38, wide: 0.3,
    },
  },
  // She knew that you would look.
  astrologos: {
    look: { top: C(0x4a1f86), legs: C(0x2a1450), hair: C(0x6f1d10), skin: C(0xd9a27e), size: 0.965, kind: [0.89, 1, 0, 0] },
    who: {
      shape: { woman: 1.0, oldWoman: 0.4, aged: 0.3, heavy: 0.4, fat: 0.25, round: 0.45, lips: 0.6, mouthWide: 0.5, cheekBones: 0.8, cheeks: 0.35, noseLong: 0.25, noseTip: 0.3, eyesBig: 0.6, eyesTilt: 0.5, browsUp: 1.0, browsTilt: 0.35, chinWide: 0.1, jaw: 0, eyeBags: 0.1, eyeFold: 0.1 },
      age: 0.38, woman: true, hair: 'under', recede: 0, bald: 0, beard: 0, wear: 'tee', scarf: null, wrap: C(0x5b2a9e), under: C(0x5b2a9e), eyes: [0.09, 0.15, 0.10], glasses: null, makeup: 1.6, lipstick: C(0xa8062e), brows: 1.15, seed: 12.9,
      waves: { n: 190, long: 0.19, under: true }, wears: ['turban', 'hoops', 'stars', 'amulet', 'rings'], cuffs: 0.008, holds: 'chart', hand: 0.042, smile: 0.2, wide: 0.55,
    },
  },
  // Kilometre thirty-one, for the third time.
  marathonios: {
    look: { top: C(0x1464c8), legs: C(0x15161a), hair: C(0x4a4038), skin: C(0xdd9678), size: 1.0, kind: [1.05, 0, 0, 0] },
    who: {
      shape: { woman: -0.95, oldMan: 0.3, aged: 0.35, thin: 0.75, long: 0.5, hump: 0.3, noseLong: 0.5, noseTip: -0.2, cheekBones: 0.9, cheeks: -0.7, jaw: 0.2, chinLong: 0.3, eyesBig: 0.5, browsUp: 0.7, browsTilt: 0.7, mouthWide: 0.4, ears: 0.6, eyeBags: 0.6, eyeFold: 0.1, lips: 0 },
      age: 0.45, woman: false, hair: 'crop', recede: 0.5, bald: 0, beard: 0.34, wear: 'tee', scarf: null, under: C(0x1464c8), eyes: [0.075, 0.032, 0.014], glasses: null, makeup: 0, lipstick: null, brows: 0.95, seed: 27.1,
      wears: ['band', 'sweat', 'bib', 'foil', 'watch'], foil: 0xe9b04a, drop: C(0xd9b8a8), holds: 'banana', smile: -0.05, wide: 0.6,
    },
  },
  // Live from the back seat, where nothing has happened yet.
  reporter: {
    look: { top: C(0xf2b705), legs: C(0x22262e), hair: C(0x3a2115), skin: C(0xdaa482), size: 0.96, kind: [0.90, 1, 0, 0] },
    who: {
      shape: { woman: 1.0, thin: 0.2, taper: 0.3, lips: 0.35, mouthWide: 0.35, cheekBones: 0.6, noseTip: 0.4, noseBig: -0.1, eyesBig: 0.7, eyesTilt: 0.2, browsUp: 0.8, browsTilt: 0.6, chinWide: -0.1, jaw: 0, forehead: 0.1 },
      age: 0.06, woman: true, hair: 'under', recede: 0, bald: 0, beard: 0, wear: 'hood', scarf: null, under: C(0xf2b705), eyes: [0.075, 0.05, 0.02], glasses: null, makeup: 0.9, lipstick: C(0x9c3a40), brows: 0.95, seed: 18.2, wet: 0.62,
      waves: { n: 90, long: 0.105, to: 1.25, flat: 0.45 }, wears: ['hood', 'neck'], cuffs: 0.008, coat: C(0xf2b705), holds: 'mic', hand: 0.042, smile: -0.12, wide: 0.75,
    },
  },
  // You have the confidence of the board.
  proedros: {
    look: { top: C(0xb98d55), legs: C(0x1a1b20), hair: C(0x17110d), skin: C(0xc9906a), size: 1.0, kind: [1.06, 0, 0, 0] },
    who: {
      shape: { woman: -1.0, oldMan: 0.5, aged: 0.5, thin: 0.7, long: 0.55, hump: 0.6, noseLong: 0.5, noseDeep: 0.4, noseBig: 0.2, cheekBones: 0.7, cheeks: -0.5, jaw: -0.1, chinOut: 0.3, chinWide: -0.3, eyesBig: -0.1, browsUp: 0.2, browsTilt: -0.3, mouthWide: 0.5, ears: 0.5, eyeBags: 0.4, lips: -0.5 },
      age: 0.62, woman: false, hair: 'under', recede: 0.5, bald: 0, beard: 0.22, wear: 'coat', thick: 0.034, scarf: null, wrap: C(0x2e1a0e), ruff: true, under: C(0x121216), eyes: [0.06, 0.03, 0.015], glasses: 'sun', frames: C(0xb58a3a), lenses: C(0x4a2208), makeup: 0, lipstick: null, brows: 0.9, seed: 9.4,
      comb: { thick: 0.010, front: 0.003, wide: 0.0042, n: 260 }, wears: ['roll', 'cigar', 'chain'], cuffs: 0.020, holds: 'phones', smile: 0.1,
    },
  },
  // He would like to know how you keep up with the town hall.
  dimotis: {
    look: { top: C(0xe9e7e1), legs: C(0x26304a), hair: C(0x1a130f), skin: C(0xc4875d), size: 1.0, kind: [1.0, 0, 0, 0] },
    who: {
      shape: { woman: -0.8, taper: 0.5, thin: 0.5, hump: 0.05, noseLong: -0.5, noseWide: 0.2, noseBig: 0.1, noseTip: 0.35, cheekBones: 0.5, cheeks: -0.35, jaw: -0.5, chinWide: 0.4, eyesBig: 0.6, eyesOut: 0.97, browsUp: -0.5, browsOut: 0.2, browsTilt: -0.1, mouthWide: 0.75, ears: 0.3, lips: 0.3 },
      age: 0.02, woman: false, sculpt: { wide: 0.03, at: SCULPT }, hair: 'mop', recede: 0, bald: 0, beard: 0, wear: 'tee', short: 0.36, slim: 0.79, arms: 0.88, scarf: null, under: C(0xe9e7e1), eyes: [0.034, 0.016, 0.009], glasses: null, makeup: 0.7, lipstick: null, brows: 0, seed: 15.6,
      mop: { n: 1150, long: 0.064, high: 0.030, wide: 0.0065, front: 420 }, thickBrows: true, wears: ['print'], smile: 0.12, wide: 0.15,
    },
  },
  // His foot has already braked.
  veteranos: {
    look: { top: C(0x4a2a18), legs: C(0x3b3a3d), hair: C(0xb4b0aa), skin: C(0xc68e6a), size: 1.0, kind: [1.1, 0, 0, 0] },
    who: {
      shape: { woman: -1.0, oldMan: 0.75, aged: 0.6, heavy: 0.6, fat: 0.6, neckDouble: 0.5, round: 0.35, square: 0.25, hump: 0.35, noseWide: 0.35, noseLong: 0.35, noseBig: 0.6, cheeks: 0.5, cheekBones: 0.3, jaw: 0.2, chinWide: 0.2, eyesBig: 0.1, browsUp: 0.3, browsTilt: 0.25, mouthWide: 0.4, ears: 0.8, eyeBags: 0.8, eyeFold: 0.6, lips: -0.2 },
      age: 0.85, woman: false, hair: 'under', recede: 0.4, bald: 0, beard: 0.12, wear: 'jacket', scarf: null, under: C(0xc9d3dc), eyes: [0.075, 0.045, 0.02], glasses: 'thin', frames: C(0x54565a), makeup: 0, lipstick: null, brows: 0.9, seed: 36.2,
      tash: 'short', comb: { thick: 0.014, front: 0.006, wide: 0.0048, n: 270 }, cuffs: 0.012, holds: 'beads', knees: 0.72, wears: ['belt'], reaches: true, smile: 0.3,
    },
  },
  // Twenty-two degrees at home this morning. He has dressed for that.
  kyprios: {
    look: { top: C(0x8fc1d9), legs: C(0xb9a88a), hair: C(0x1c1410), skin: C(0xb97f58), size: 1.02, kind: [1.08, 0, 0, 0] },
    who: {
      shape: { woman: -1.0, oldMan: 0.15, heavy: 0.5, fat: 0.45, neckDouble: 0.25, round: 0.5, square: 0.3, noseWide: 0.35, noseLong: 0.15, noseBig: 0.4, cheeks: 0.55, cheekBones: 0.3, jaw: 0.35, chinWide: 0.35, eyesBig: 0.3, browsOut: 0.3, browsUp: 0.45, browsTilt: 0.2, mouthWide: 0.8, ears: 0.4, eyeBags: 0.3, eyeFold: 0.1, lips: 0.1 },
      age: 0.32, woman: false, hair: 'under', recede: 0.2, bald: 0, beard: 0.55, trim: 0.5, wear: 'shirt', scarf: null, under: C(0x8fc1d9), eyes: [0.05, 0.026, 0.012], glasses: 'sun', perched: 0.86, frames: C(0x15151a), lenses: C(0x1d2a36), makeup: 0, lipstick: null, brows: 1.05, seed: 44.6,
      comb: { thick: 0.012, front: 0.008, wide: 0.0048, n: 270 }, holds: 'halloumi', smile: 0.5, wide: 0.3,
    },
  },
  // She has asked him whether he wants to come. He did.
  efterpi: {
    look: { top: C(0x3c5a4a), legs: C(0x3a3733), hair: C(0xc9c3ba), skin: C(0xdca98a), size: 0.95, kind: [0.9, 0, 0, 0] },
    who: {
      shape: { woman: 1.0, oldWoman: 0.65, aged: 0.4, thin: 0.2, round: 0.25, noseLong: 0.25, noseTip: 0.2, cheekBones: 0.5, cheeks: 0.3, eyesBig: 0.5, eyeFold: 0.3, eyeBags: 0.3, browsUp: 0.5, browsTilt: 0.1, mouthWide: 0.5, lips: 0.2, chinWide: -0.05, jaw: 0 },
      age: 0.6, woman: true, hair: 'set', recede: 0, bald: 0, beard: 0, wear: 'jumper', scarf: C(0xa3262a), under: C(0xe6ddcc), eyes: [0.075, 0.06, 0.03], glasses: 'round', frames: C(0x6b3a1e), makeup: 0.5, lipstick: C(0xa8484a), brows: 0.8, seed: 51.3,
      hand: 0.042, smile: 0.45, wide: 0.35,
    },
  },
  // It is still early.
  dionysis: {
    look: { top: C(0x642c1f), legs: C(0x2d3648), hair: C(0x3b2b20), skin: C(0xd09a78), size: 1.01, kind: [1.05, 0, 0, 19] },
    who: {
      shape: { woman: -0.95, oldMan: 0.1, long: 0.55, round: 0.35, fat: 0.18, forehead: 0.45, hump: 0.1, noseLong: 0.35, noseWide: 0.3, noseTip: 0, noseBig: 0.25, cheekBones: 0, cheeks: 0.35, jaw: 0.2, chinWide: 0.4, chinLong: 0.3, eyesBig: 0.9, eyeFold: 0, eyeBags: 0.15, browsOut: 0.3, browsTilt: 0.1, mouthWide: 0, lips: -0.05, ears: 0.3 },
      age: 0.2, woman: false, hair: 'crop', recede: 0.7, bald: 0, beard: 0, stubble: [0.85, 0.3], wear: 'zip', thick: 0.012, scarf: null, under: C(0x1b202b), tee: C(0x0b0c0f), eyes: [0.055, 0.026, 0.013], glasses: null, makeup: 0, lipstick: C(0xa9705f), brows: 0.6, seed: 29.6, bristles: true,
      ruffled: { n: 820, long: 0.030, high: 0.017, wide: 0.0034, side: 0.7, tuft: 14 },
      zip: { collar: 0.048, falls: 1.6, pocket: [-0.034, -0.187] }, wears: ['zipper'], holds: 'mobile', smile: -0.26, shut: 0.04, wide: 0.05,
    },
  },
};

// ---------------------------------------------------------------- the arm that holds it: the left one, which the headrest does not hide
const ELBOW = V(-0.045, -0.455, -0.212), WRIST = V(0.171, -0.530, -0.1354), REST = WRIST.clone().sub(ELBOW).normalize();
/** The left hand as it lies in the lap: along the fingers, towards the thumb, and out of the palm. */
const HAND = new THREE.Matrix4().makeBasis(V(0.7460, -0.6321, 0.2096), V(0.2508, 0.5583, 0.7908), V(-0.6169, -0.5374, 0.5750));
const LIPS = V(0.026, -0.0645, -0.002);
/** arm: where the forearm points. fingers: where they do, with the thumb on top. bend: where in the hand they begin to close, and round what radius. */
const GRIPS = {
  glass: { arm: V(0.50, 0.83, 0.20), fingers: V(0.50, 0, 0.86), thumb: V(0.03, 1, 0.02), bend: [0.052, 0.040], up: V(0.02, 0.02, 0) },
  banana: { arm: V(0.50, 0.83, 0.20), fingers: V(0.50, 0, 0.86), thumb: V(0.03, 1, 0.02), bend: [0.052, 0.040], up: V(0.02, 0, -0.040) },
  sheet: { arm: V(0.60, 0.77, 0.20), fingers: V(0.10, 0.42, 0.90), thumb: V(0.10, 0.90, -0.42), bend: [0.118, 0.016], up: V(0.02, 0.02, -0.030) },
  phone: { arm: V(0.60, 0.77, 0.20), fingers: V(0.10, 0.42, 0.90), thumb: V(0.10, 0.90, -0.42), bend: [0.118, 0.016], up: V(0.02, 0.02, 0) },
  lap: { arm: V(0.92, 0.16, 0.16), fingers: V(0.42, 0.30, 0.86), thumb: V(0.30, 0.84, -0.42), bend: [0.118, 0.016], up: V(0, 0, 0) },
  beads: { arm: V(0.90, 0.32, 0.20), fingers: V(0.45, 0.10, 0.88), thumb: V(0.02, 1, -0.25), bend: [0.064, 0.024], up: V(0, 0.015, 0) },
  pet: { arm: V(0.92, 0.20, 0.25), fingers: V(0.05, -0.05, 1), thumb: V(0.10, 0.98, 0), bend: [0.066, 0.056], up: V(0.105, 0.118, -0.005) },
  keys: { arm: V(0.40, 0.90, 0.16), fingers: V(0.40, 0.22, 0.89), thumb: V(0.02, 1, -0.25), bend: [0.064, 0.024], up: V(0.05, 0.10, -0.075) },
};
/** Where the left arm of somebody beside the driver goes when it is to be seen by who looks ahead: arm as above, up: how far the elbow comes along, for the upper arm swings forward too. shows: towards the road. braces: against the dashboard. */
const REACH = { shows: { arm: V(0.92, 0.42, -0.12), up: V(0.29, 0.17, -0.03) }, braces: { arm: V(0.95, 0.27, -0.10), up: V(0.29, 0.17, -0.02) } };
/** What else is held in one of these ways. */
const LIKE = { mic: 'glass', cv: 'sheet', folder: 'sheet', halloumi: 'sheet', chart: 'sheet', phones: 'phone', mobile: 'lap' };
const turnOf = (q) => { const a = 2 * Math.acos(Math.min(1, Math.abs(q.w))), s = Math.sin(a / 2) || 1, k = (q.w < 0 ? -1 : 1) * (a / s); return V(q.x * k, q.y * k, q.z * k); };

/** Closes the hand and turns it, as it lies in the lap, so that it is right once the arm is up. first: the first point of the hands. Gives back how to build into it, and how the arm moves. */
export function grip(who, P, first, isLeft) {
  const G = GRIPS[LIKE[who.holds] || who.holds], up = new THREE.Quaternion().setFromUnitVectors(REST, G.arm.clone().normalize()), down = up.clone().invert();
  const f = G.fingers.clone().normalize(), n = f.clone().cross(G.thumb).normalize(), a = n.clone().cross(f), hand = new THREE.Matrix4().makeRotationFromQuaternion(down).multiply(new THREE.Matrix4().makeBasis(f, a, n)).setPosition(WRIST);
  const from = HAND.clone().setPosition(WRIST).invert(), [b0, R] = G.bend, p = V(), stub = V();
  let some = 0;
  /** From where a point of the hand is while it lies there, to where it is once the hand has closed. */
  const close = (p) => {
    const thumb = sm(0.045, 0.066, p.y) * sm(0.084, 0.072, p.x), far = Math.max(0, p.x - b0), w = far / R, r = R - p.z;
    const spread = 0.040 + (p.y - 0.040) * (1 - 0.42 * sm(0.07, 0.12, p.x)); // fingers that hold something lie side by side
    const x = far ? b0 + r * Math.sin(w) : p.x, z = far ? R - r * Math.cos(w) : p.z;
    const t = Math.max(0, p.y - 0.045), v = -Math.min(2.6, t / (R + 0.006)), q = R + 0.004 - p.z; // the thumb goes round the other side
    return p.set(lerp(x, b0 - 0.004 + q * Math.sin(v), thumb), lerp(spread, 0.050 + 0.42 * t + (p.x - 0.05) * 0.9, thumb), lerp(z, R - q * Math.cos(v), thumb)).applyMatrix4(hand);
  };
  for (let i = first * 3; i < P.length; i += 3) if (isLeft(i / 3)) {
    p.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(from);
    const bends = sm(-0.006, 0.036, p.x); // the wrist
    close(p);
    (P[i] = lerp(P[i], p.x, bends)), (P[i + 1] = lerp(P[i + 1], p.y, bends)), (P[i + 2] = lerp(P[i + 2], p.z, bends));
    if (bends < 0.2) stub.add(p.fromArray(P, i)), some++;
  }
  stub.divideScalar(some || 1);
  const held = turnOf(up), G2 = { hand, close, R, b0, down: V(0, -1, 0).applyQuaternion(down), elbow: ELBOW, up: G.up, wrist: stub, held };
  if (who.reaches) G2.reach = Object.fromEntries(Object.entries(REACH).map(([k, { arm, up }]) => [k, { turn: turnOf(new THREE.Quaternion().setFromUnitVectors(REST, arm.clone().normalize())), up }]));
  if (who.holds === 'glass') { // the straw reaches the mouth when the arm turns a little further
    const tip = V(...STRAW.at(-1)).applyMatrix4(glassIn(G2)).sub(ELBOW).applyQuaternion(up), way = new THREE.Quaternion().setFromUnitVectors(tip.clone().normalize(), LIPS.clone().sub(ELBOW).sub(G.up).normalize());
    G2.sip = turnOf(way.multiply(up));
  }
  return G2;
}
/** How far it is from the cuff to each point of a sleeve, by the way along the cloth, which does not lead across to the belly. side: -1 left, 1 right. */
export function sleeve(P, tris, side) {
  const next = new Map(), at = new Map(), heap = [], d = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]);
  for (const t of tris) for (let k = 0; k < 3; k++) for (const o of [t[(k + 1) % 3], t[(k + 2) % 3]]) if (P[t[k] * 3 + 2] * side > 0.02) (next.get(t[k]) || next.set(t[k], []).get(t[k])).push(o);
  for (const i of next.keys()) if (Math.hypot(P[i * 3] - WRIST.x, P[i * 3 + 1] - WRIST.y, P[i * 3 + 2] * -side - WRIST.z) < 0.055) at.set(i, 0), heap.push(i);
  while (heap.length) {
    const i = heap.shift(), g = at.get(i);
    if (g < 0.58) for (const j of next.get(i) || []) if (g + d(i, j) < (at.get(j) ?? 9) - 1e-6) at.set(j, g + d(i, j)), heap.push(j);
  }
  return at;
}
/** How far a point of the sleeve goes along with the forearm, by how far it is from the cuff. */
export const goes = (g) => (g === undefined ? 0 : sm(0.29, 0.15, g));
/** The end of the left sleeve fits round the wrist, and inside the cuff that cuff() puts there. end: how far along the arm it may reach, from the wrist: a thick one would show beyond the cuff. */
export function tuck(P, left, { wrist }, end = 1) {
  const p = V(), q = V();
  for (const [i, g] of left) if (g < 0.09) {
    p.fromArray(P, i * 3).sub(wrist);
    const s = p.dot(REST), r = q.copy(REST).multiplyScalar(s).sub(p).length(), k = Math.min(1, lerp(0.031, 0.043, sm(0, 0.09, g)) / r);
    p.lerp(q, 1 - k).addScaledVector(REST, Math.min(0, end - s)).add(wrist).toArray(P, i * 3);
  }
}
/** A head of its own, where the shapes that everybody shares are not enough. at: a row of places on the right half, [forward, up, aside, and how far it moves in each of these], in tenths of a millimetre. wide: how far round it each of them reaches. The left half is the same. */
export function* sculpt(P, { at, wide }) {
  const q = 2 * (wide * 1e4) ** 2;
  for (let i = 0, done = 0; i < P.length; i += 3) {
    if (P[i + 1] < -0.2) continue;
    if (++done % 700 === 0) yield;
    const x = P[i] * 1e4, y = P[i + 1] * 1e4, z = P[i + 2] * 1e4, d = [0, 0, 0];
    for (const [a, b, c, da, db, dc] of at) for (const s of c ? [1, -1] : [1]) {
      const w = Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - s * c) ** 2) / q);
      (d[0] += w * da), (d[1] += w * db), (d[2] += w * dc * s);
    }
    for (let c = 0; c < 3; c++) P[i + c] += d[c] * 1e-4;
  }
}
/** Thinner arms: every point comes closer to the middle of the arm at that place. all: as in sleeve(). */
export function slimmer(P, all, much) {
  const STEP = 0.03, rings = new Map(), p = V();
  for (const [i, g] of all) { const k = Math.round(g / STEP), q = rings.get(k) || rings.set(k, { sum: V(), n: 0 }).get(k); q.sum.add(p.fromArray(P, i * 3)), q.n++; }
  for (const [i, g] of all) {
    const k = Math.floor(g / STEP), a = rings.get(k) || rings.get(k + 1), b = rings.get(k + 1) || a, mid = a.sum.clone().divideScalar(a.n).lerp(b.sum.clone().divideScalar(b.n), g / STEP - k);
    p.fromArray(P, i * 3).lerp(mid, (1 - much) * sm(0.04, 0.10, g) * sm(0.54, 0.40, g)).toArray(P, i * 3);
  }
}
/** Arms without sleeves: the cloth lies close to the forearm. all: how far up it each point is, side: as in sleeve(). wide: how much wider than such an arm. */
export function strip(P, all, side, wide = 1) {
  const from = V(ELBOW.x, ELBOW.y, ELBOW.z * -side), way = V(WRIST.x, WRIST.y, WRIST.z * -side).sub(from), long = way.length(), p = V(), q = V();
  way.normalize();
  for (const [i, g] of all) if (g < 0.24) {
    p.fromArray(P, i * 3).sub(from);
    const past = wide > 1 ? Math.max(0, p.dot(way) - long) : 0, s = p.addScaledVector(way, -past).dot(way), r = q.copy(way).multiplyScalar(s).sub(p).length(), k = Math.min(1, (wide * lerp(0.0255, 0.043, sm(0, 0.15, Math.max(0, long - s)))) / r);
    p.lerp(q.copy(way).multiplyScalar(s), (1 - k) * sm(0.24, 0.16, g)).add(from).toArray(P, i * 3);
  }
}
const CUFF = 9;
const HAND_A = V().setFromMatrixColumn(HAND, 1).projectOnPlane(REST).normalize(), HAND_N = REST.clone().cross(HAND_A);
/** skin: where in the picture of the face the hands have their colour from. Whoever reaches forward is seen from beside, where the shirt would come through the jacket: there only its end is a shirt. */
export function cuff(out, who, { wrist }, skin) {
  const a = V(0, 1, 0).cross(REST).normalize(), b = REST.clone().cross(a), wide = who.fur ? 1.25 : who.wear === 'zip' ? 1.12 : 1, long = who.cuffs || 0, shirt = who.wear === 'vest' || long;
  out.grid(out.smooth([[-0.100, 0.041], [-0.064, 0.0405], [-0.061, 0.0385], [-0.035, 0.0355], [-0.010, 0.0330], [-0.006, 0.0317], [-0.008, 0.0295], [-0.020, 0.024]].map(([s, r], i) => Array.from({ length: 21 }, (_, k) => {
    const w = (k / 20) * Math.PI * 2;
    return { p: wrist.clone().addScaledVector(REST, i > 2 ? s + long : s).addScaledVector(a, Math.cos(w) * r * wide).addScaledVector(b, Math.sin(w) * r * wide * 0.92).toArray(), part: [CUFF, i > 5 ? 0.3 : 1, (shirt && (i > 2 || !who.reaches)) || (who.wear === 'zip' && i > 3) ? 1 : 0, 0.02 * k] };
  }))), false, 0, 1);
  out.grid(out.smooth([[-0.06, 1], [-0.03, 1], [-0.008, 1.02], [0.008, 1], [0.019, 0.82], [0.026, 0.5], [0.028, 0.02]].map(([s, r]) => Array.from({ length: 15 }, (_, k) => { // the wrist, which bends further than the hand reaches
    const w = (k / 14) * Math.PI * 2;
    return { p: wrist.clone().addScaledVector(REST, s).addScaledVector(HAND_A, Math.cos(w) * r * 0.0255).addScaledVector(HAND_N, Math.sin(w) * r * 0.0185).toArray(), part: [0.5, 0.85, ...skin] };
  }))), false, 0, 1);
}

// ---------------------------------------------------------------- things

const STRAW = [[-0.012, 0.02, 0.006], [0.010, 0.150, -0.005], [0.015, 0.181, -0.008], [0.013, 0.194, -0.002], [0.004, 0.207, 0.016], [-0.004, 0.217, 0.034]];
const THINGS = {
  /** It is drawn by itself, for it moves: src/actors/pets.js */
  pet() {},
  ...MORE,
  /** A frappé, whatever he says it is. */
  glass(out, G) {
    const m = glassIn(G), low = C(0x2c1408), mid = C(0x4d2811), high = C(0x7d4b24), foam = C(0xc79a66), top = C(0xe3bd8b), glass = C(0xaebcc0);
    lathe(out, m, [[0, 0.001, glass, 0.05], [0, 0.0255, glass, 0.05], [0.004, 0.0268, glass, 0.05], [0.0075, 0.0268, low, 0.06], [0.05, 0.0295, low, 0.06], [0.090, 0.0318, mid, 0.06], [0.120, 0.0334, high, 0.06], [0.1245, 0.0336, foam, 0.1], [0.150, 0.0349, top, 0.12], [0.1555, 0.0352, top, 0.06], [0.1560, 0.0353, glass, 0.04], [0.1580, 0.0352, glass, 0.04], [0.1590, 0.0345, glass, 0.04], [0.1575, 0.0337, glass, 0.05], [0.1545, 0.0335, top, 0.9]], 26);
    const wob = (r, w) => 0.155 + 0.0105 * (1 - (r / 0.0335) ** 2) + 0.0018 * Math.sin(w * 5 + r * 300) + 0.0012 * Math.sin(w * 9 - r * 500); // foam that stands higher than the glass
    out.grid(out.smooth([0.0335, 0.028, 0.02, 0.011, 0.0005].map((r) => Array.from({ length: 27 }, (_, i) => { const w = (i / 26) * Math.PI * 2; return { p: V(Math.cos(w) * r, wob(r, w), Math.sin(w) * r).applyMatrix4(m).toArray(), part: [PROP + 0.85, ...paint(top, 0.92 + 0.12 * Math.sin(w * 7 + r * 900))] }; }))), false, 0, 1);
    const red = C(0xc4161c), white = C(0xf4f1ea), c = through(STRAW.map((p) => V(...p))), N = 26, pts = [];
    for (let i = 0; i < N; i++) for (const e of [0.02, 0.98]) pts.push(c.getPointAt((i + e) / N).toArray());
    pipe(out, m, pts, 0.0036, (i) => ((i >> 1) % 2 ? red : white), 8, 0.3);
  },
  /** Its screen shines on her face, and on its back there is more glitter than telephone. */
  phone(out, G) {
    const at = inHand(G, [0.082, 0.072, 0.0165]), long = dirIn(G, [0.0, 1, 0]), m = place(at, dirIn(G, [1, 0, 0]), long), pink = C(0xe0488c), black = C(0x060608), rim = C(0xf3c1d6);
    slab(out, m, [0.0385, 0.081, 0.0105], 0.011, C(0xcfe0ff), pink, [0, 0.12], [GLOW, PROP]); // front: towards her
    const back = (x, y, z = -0.0058) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    slab(out, back(0.017, 0.055), [0.018, 0.020, 0.004], 0.007, rim, rim);
    for (const [x, y] of [[0.0095, 0.063], [0.0095, 0.047], [0.0245, 0.055]]) lathe(out, back(x, y, -0.0075).multiply(flat), [[0, 0.0072, rim, 0.1], [0.0025, 0.0070, rim, 0.1], [0.0026, 0.0056, black, 0.02], [0.0022, 0.0001, black, 0.02]], 14);
    lathe(out, back(0, -0.022, -0.0055).multiply(flat), [[0, 0.0165, rim, 0.15], [0.003, 0.0165, rim, 0.15], [0.0042, 0.0150, C(0xffffff), 0.1], [0.0042, 0.0001, C(0xffd9e8), 0.1]], 20); // what she holds it by, when she remembers
    // the ring of light, clipped on top and turned to her
    const ring = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.099, -0.001)), W = 30, r = 0.031;
    for (const [z, c, slot, k] of [[0.0025, C(0xfff4e6), GLOW, 0.0052], [-0.0022, C(0xf6f3f1), PROP, 0.0060]]) pipe(out, ring, Array.from({ length: W + 1 }, (_, i) => [Math.cos((i / W) * Math.PI * 2) * r, Math.sin((i / W) * Math.PI * 2) * r, z]), k, c, 8, 0.3, slot);
    pipe(out, ring, [[0, -r, 0], [0, -r - 0.012, 0]], 0.006, C(0xf6f3f1), 8);
    G.light = ring.elements.slice(12, 15);
  },
  /** Amber, and nobody has ever counted them. They hang in front of the fingers and swing out from there, or the driver beside would see them from their edge. */
  beads(out, G) {
    const at = inHand(G, [G.b0 + 0.016, 0.050, -0.020]), down = G.down, ahead = dirIn(G, [0, 0, -1]), side = ahead.addScaledVector(down, -ahead.dot(down)).normalize(), m = place(at, side, down.clone().negate());
    const amber = C(0xb8620f), cord = C(0x3a1408), N = 17, loop = through([[0, 0.004], [0.022, -0.012], [0.031, -0.040], [0.025, -0.065], [0.016, -0.072], [0.007, -0.065], [0.001, -0.040], [0, -0.014], [0, 0.004]].map(([x, y]) => V(x, y, 0)));
    pipe(out, m, Array.from({ length: 25 }, (_, i) => loop.getPointAt(i / 24).toArray()), 0.0008, cord, 5, 0.6);
    for (let i = 0; i < N; i++) {
      const u = (i + 1) / (N + 1), p = loop.getPointAt(u), t = loop.getTangentAt(u), on = m.clone().multiply(place(p, V(0, 0, 1), t));
      lathe(out, on, [[-0.0040, 0.0004], [-0.0030, 0.0032], [0, 0.0045], [0.0030, 0.0032], [0.0040, 0.0004]].map(([h, r]) => [h, r, amber, 0.06]), 8);
    }
    const end = m.clone().multiply(new THREE.Matrix4().makeTranslation(0.016, 0, 0));
    lathe(out, end, [[-0.080, 0.0008, amber, 0.06], [-0.078, 0.0042, amber, 0.06], [-0.073, 0.0036, amber, 0.06], [-0.072, 0.0006, amber, 0.06]], 8);
    pipe(out, end, [[0, -0.079, 0], [0, -0.090, 0], [0, -0.100, 0]], (i) => [0.0012, 0.0030, 0.0040][i], cord, 7, 0.9);
  },
  /** One for each flat, and two that nobody remembers. */
  keys(out, G, r) {
    const down = G.down, side = dirIn(G, [1, 0, 0]).addScaledVector(down, -dirIn(G, [1, 0, 0]).dot(down)).normalize(), front = down.clone().cross(side), at = inHand(G, [G.b0 + 0.016, 0.050, -0.017]);
    const steel = C(0xb9bcc0), brass = C(0xc79a3f), tags = [0xd8232a, 0x1f6fd6, 0xf2b705, 0x1d9a50, 0xff7a1a, 0x8a3fc0, 0xf3f0e6].map(C), hoop = place(at.clone().addScaledVector(down, 0.018), side, down);
    pipe(out, hoop, Array.from({ length: 29 }, (_, i) => [Math.cos((i / 28) * 6.2832) * 0.024, Math.sin((i / 28) * 6.2832) * 0.024, 0]), 0.0017, steel, 6, 0.12);
    const N = few(14);
    for (let i = 0; i < N; i++) {
      const w = lerp(-1.05, 1.05, (i + 0.5) / N), hang = V().addScaledVector(down, 1).addScaledVector(side, w * 0.62 + (r() - 0.5) * 0.12).addScaledVector(front, (r() - 0.5) * 0.55).normalize();
      const on = at.clone().addScaledVector(down, 0.018 + Math.cos(w) * 0.024).addScaledVector(side, Math.sin(w) * 0.024), face = front.clone().applyAxisAngle(hang, (r() - 0.5) * 2.2), m = place(on, face.clone().cross(hang), hang.clone()), col = r() < 0.5 ? steel : brass, put = (y) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0));
      if (i % 3 === 1) { // a plastic tag with the name of a flat on it
        slab(out, put(0.030), [0.0115, 0.021, 0.004], 0.006, tags[i % tags.length], tags[i % tags.length], [0.35, 0.35]);
        slab(out, put(0.032), [0.0082, 0.0125, 0.0052], 0.003, C(0xf4f1e8), C(0xf4f1e8), [0.7, 0.7]);
      } else {
        slab(out, put(0.0125), [0.0115, 0.0115, 0.0024], 0.012, i % 5 === 0 ? tags[(i + 2) % tags.length] : col, i % 5 === 0 ? tags[(i + 2) % tags.length] : col, [0.15, 0.15]);
        slab(out, put(0.040), [0.0038, 0.0185, 0.0020], 0.002, col, col, [0.12, 0.12]);
        for (const y of [0.044, 0.050, 0.055]) slab(out, put(y).multiply(new THREE.Matrix4().makeTranslation(0.0042, 0, 0)), [0.0024, 0.0016, 0.0018], 0.001, col, col, [0.12, 0.12]);
      }
    }
  },
};
export const hold = (out, who, G, r) => THINGS[who.holds](out, G, r);

/** The moustache. It came into the cab before him. short: it ends with the mouth, hangs instead of curling up, and stays under a nose that comes down as far as his. */
function* tash(out, skin, r, short) {
  const mid = skin(0, -0.048).near, LINE = short ? [[-0.003, -0.0580], [0.008, -0.0585], [0.017, -0.0600], [0.026, -0.0630], [0.033, -0.0670]] : [[-0.003, -0.0490], [0.012, -0.0525], [0.026, -0.0588], [0.041, -0.0612], [0.0545, -0.0568], [0.0650, -0.0455], [0.0700, -0.0325], [0.0680, -0.0205], [0.0615, -0.0150]];
  const thick = (t) => (short ? 0.0088 : 0.0142) * (0.80 + 0.20 * sm(0, 0.22, t)) * (1 - 0.965 * sm(0.36, 1, t) ** 0.85);
  for (const s of [-1, 1]) {
    const C = through(LINE.map(([z, y], i) => V(skin(s * Math.min(z, 0.050), short ? -0.0625 : Math.max(y, -0.0600), short ? 0.005 : 0.016).x + 0.0042 + 0.0055 * sm(0.045, 0.066, z) - (i > 7 ? 0.003 : 0), y, s * z)));
    const frame = (t) => { const u = Math.min(1, Math.max(0, t)), c = C.getPointAt(u), d = C.getTangentAt(u), o = V(1, 0, s * 0.4 * sm(0, 0.4, u)); o.addScaledVector(d, -o.dot(d)).normalize(); return [c, o, d.clone().cross(o).multiplyScalar(s)]; };
    out.grid(out.smooth(Array.from({ length: 22 }, (_, i) => { const t = i / 21, [c, o, u] = frame(t), k = thick(t) * 0.88; return Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * Math.PI * 2; return { p: c.clone().addScaledVector(o, Math.cos(a) * k * 0.8).addScaledVector(u, Math.sin(a) * k).toArray(), part: [STRAND + 0.45, TASH + 0.4, 0.6 * Math.cos(a * 3), t * 0.4], along: 1, from: mid }; }); })), false);
    const N = few(125);
    for (let i = 0; i < N; i++) {
      if (i % 30 === 29) yield;
      const loose = i % 11 === 5, t0 = Math.max(0, 0.70 * (i / N) ** 1.15 - 0.04), long = lerp(0.30, 0.46, r()), a = r() * Math.PI * 2, big = loose ? 1.12 + 0.35 * r() : lerp(0.9, 1.06, r()), swirl = (r() - 0.5) * (loose ? 1.4 : 0.5), pts = [], away = [], w = loose ? 0.0007 : lerp(0.0017, 0.0028, r()), n = SMALL ? 5 : 8;
      for (let k = 0; k <= n; k++) {
        const u = k / n, t = t0 + long * u, [c, o, q] = frame(t), b = a + swirl * u, R = thick(t) * big * (0.70 + 0.30 * sm(0, 0.25, u)) * (loose ? 1 : 1 - 0.25 * sm(0.7, 1, u)), n1 = o.multiplyScalar(Math.cos(b)).addScaledVector(q, Math.sin(b)).normalize();
        c.addScaledVector(n1, R), (c.x -= Math.max(0, -Math.cos(b)) * R * 0.3);
        c.y -= 0.0050 * sm(0.34, 0.05, t) * u * Math.max(0.2, -Math.sin(b)); // over the lip, as it should
        pts.push(c), away.push(n1.clone().add(V(0.35, 0.1, 0)).normalize());
      }
      lock(out, pts, away, (k) => w * (1 - 0.75 * k * k) * (0.12 + 0.88 * sm(0, 0.38, k)), { kind: TASH, tone: r(), shade: 0.62 + 0.38 * Math.max(0, Math.cos(a) * 0.5 + Math.sin(a) * 0.5), seed: r(), from: mid });
    }
  }
}
/** Brows that have seen everything and are not saying. */
function brows(out, skin, r) {
  const arch = [[0.006, 0.0125], [0.016, 0.0155], [0.030, 0.0190], [0.040, 0.0185], [0.054, 0.0125]];
  for (const s of [-1, 1]) for (let i = 0, N = few(80); i < N; i++) {
    const z = lerp(0.007, 0.049, i / N), y = line(arch, z) - 0.003 + (r() - 0.5) * 0.0085 * (1 - 0.5 * sm(0.03, 0.05, z)), { x, near } = skin(s * z, y, 0.007), side = sm(0.004, 0.02, z), l = 0.011 + 0.007 * r(), c = V(x - 0.0006, y, s * z);
    const way = V(0.55 - 0.15 * side, 0.85 - 0.70 * side + (r() - 0.5) * 0.4, s * (0.25 + 0.9 * side)).normalize();
    lock(out, [0, 0.35, 0.7, 1].map((k) => c.clone().addScaledVector(way, l * k).add(V(-0.0034 * k * k, -0.0018 * k * k, 0))), [V(0.9, 0.4, 0.2 * s).normalize()], (k) => 0.0012 * (1 - 0.7 * k), { kind: TASH, tone: 0.55 * r(), shade: 0.8, seed: r(), from: near });
  }
}
/** Straight, dark and close together, and as broad as a finger. */
function thickBrows(out, skin, r) {
  const low = [[0.015, 0.0060], [0.030, 0.0090], [0.046, 0.0120], [0.062, 0.0050]], high = [[0.015, 0.0135], [0.030, 0.0180], [0.046, 0.0200], [0.062, 0.0065]];
  for (const s of [-1, 1]) for (let i = 0, N = few(330); i < N; i++) {
    const z = lerp(0.0155, 0.056, (i + r()) / N), up = r(), y = lerp(line(low, z), line(high, z), up), { x, near } = skin(s * z, y, 0.007), side = sm(0.012, 0.030, z), l = lerp(0.006, 0.010, r()), c = V(x + 0.0014 + 0.0022 * sm(0.034, 0.018, z), y, s * z);
    const way = V(0.16, lerp(0.95, lerp(0.35, -0.45, up), side) - 0.35 * sm(0.044, 0.056, z), s * (0.2 + 0.9 * side)).normalize();
    lock(out, [0, 0.35, 0.7, 1].map((k) => c.clone().addScaledVector(way, l * k).add(V(0.0010 * Math.sin(k * 3) - 0.0022 * k * k * side, 0, 0))), [V(1, 0.3, 0.3 * s).normalize()], (k) => 0.0008 * (1 - 0.7 * k), { kind: TASH, tone: 0.5 * r(), shade: 0.75, seed: r(), from: near });
  }
}
/** Of a beard of a few days the hairs that stand out from the rest, on the upper lip and under the lower one, and brows without an edge. The rest of it is painted (uStubble in passenger.js). */
function bristles(out, skin, r) {
  const hair = (z, y, way, l, w, tone) => {
    const { x, near } = skin(z, y, 0.006), c = V(x + 0.0004, y, z), o = V(1, 0.1, z * 12).normalize();
    lock(out, [0, 0.35, 0.7, 1].map((k) => c.clone().addScaledVector(way, l * k).addScaledVector(o, 0.0011 * Math.sin(k * 2.4))), [o], (k) => w * (1 - 0.7 * k), { kind: HEAD, tone, shade: 0.85, seed: r(), from: near });
  };
  for (const s of [-1, 1]) {
    for (let i = 0, N = few(110); i < N; i++) { const z = 0.028 * ((i + r()) / N), y = -0.0495 - 9 * z * z - 0.0055 * r() ** 1.5; hair(s * z, y, V(0.12, -0.95, s * (0.15 + z * 14)).normalize(), lerp(0.0035, 0.0055, r()), 0.00034, r()); }
    for (let i = 0, N = few(40); i < N; i++) hair(s * 0.013 * r(), lerp(-0.0845, -0.096, r()), V(0.2, -0.95, s * 0.2 * r()).normalize(), lerp(0.003, 0.005, r()), 0.00032, r());
    for (let i = 0, N = few(260); i < N; i++) {
      const u = (i + r()) / N, z = lerp(0.0150, 0.0570, u), thick = 0.0052 * sm(0, 0.18, u) * (1 - 0.92 * sm(0.45, 1, u)), y = line([[0.015, 0.0105], [0.030, 0.0138], [0.044, 0.0158], [0.057, 0.0110]], z) + (r() - 0.5) * 2 * thick;
      hair(s * z, y, V(0.1, 0.55 - 0.75 * sm(0, 0.6, u), s * (0.35 + 0.6 * sm(0, 0.3, u))).normalize(), lerp(0.005, 0.008, r()), 0.00028, 0.1 + 0.5 * r());
    }
  }
}
/** Hair combed straight back from the forehead. thick: how high it lies, front: how much higher at the front. */
function* combed(out, { thick, front, wide, n }, reach, edge, r) {
  for (let i = 0, N = few(n); i < N; i++) {
    if (i % 25 === 24) yield;
    const b = lerp(-1.12, 1.12, (i * 0.618034) % 1), dir = (f) => V(Math.cos(f) * Math.cos(b), Math.sin(f) * Math.cos(b), Math.sin(b));
    let f0 = -0.2;
    while (f0 < 1.5) { const d = dir(f0); if (edge(d.clone().multiplyScalar(reach(d)).add(MIDDLE)) > -0.001) break; f0 += 0.04; }
    const u = (i / N) ** 1.35, first = u < 0.12, f = f0 + (first ? 0 : u * (3.0 - f0)), long = lerp(0.85, 1.25, r()), n1 = SMALL ? 6 : 10, pts = [], away = [], w = wide * lerp(0.75, 1.25, r()), T = thick * lerp(0.75, 1.08, r()) + front * sm(1.0, 0.2, f - f0) * sm(1.0, 0.5, Math.abs(b)), drift = (r() - 0.5) * 0.10;
    for (let k = 0; k <= n1; k++) {
      const q = k / n1, d = dir(f + long * q);
      d.z += drift * q, d.normalize();
      pts.push(d.clone().multiplyScalar(reach(d) + 0.0008 + T * sm(-0.02, 0.42, q) * (1 - 0.45 * sm(0.55, 1, q))).add(MIDDLE)), away.push(d);
    }
    if (pts.some((p) => p.y < 0.030 && Math.abs(p.z) > 0.064 && p.x > -0.128 && p.x < -0.044)) continue; // the ear is there
    lock(out, pts, away, (k) => w * (0.2 + 0.8 * sm(0, 0.35, k)) * (1 - 0.55 * k * k), { kind: HEAD, tone: r(), shade: (k) => 0.55 + 0.45 * sm(0, 0.3, k), seed: r() });
  }
}
/** Dark curls that no comb has seen today: each lock leaves the head, turns over and rolls up, and those in front fall on the forehead. high: how far off the head they turn, wide: how wide each is. */
function* mop(out, { n, long, high, wide, front: more }, reach, edge, r) {
  for (let i = 0, N = few(n), all = N + few(more); i < all; i++) {
    if (i % 25 === 24) yield;
    const up = i < N ? lerp(-0.55, 1, ((i + r()) / N) ** 0.8) : lerp(0.36, 0.62, r()), a = i < N ? i * 2.39996 : lerp(-0.85, 0.85, (i - N + r()) / (all - N)), flat = Math.sqrt(1 - up * up), d = V(Math.cos(a) * flat, up, Math.sin(a) * flat), root = d.clone().multiplyScalar(reach(d)).add(MIDDLE);
    if (edge(root) < 0.002) continue;
    const front = sm(0.1, 0.8, d.x) * sm(0.045, 0.016, edge(root)), way = V((r() - 0.5) * 1.6 + 0.5 * front, -0.55 - 0.3 * front, (r() - 0.5) * 1.6 + 0.5 * d.z);
    way.addScaledVector(d, -way.dot(d)).normalize();
    const side = d.clone().cross(way), l = long * lerp(0.7, 1.2, r()) * lerp(0.6, 1, sm(-0.2, 0.5, up)), H = high * lerp(0.55, 1.15, r()) * lerp(0.45, 1, sm(-0.1, 0.6, up)), turns = lerp(3.2, 5.6, r()), s = r() < 0.5 ? -1 : 1, coil = lerp(0.005, 0.009, r()), n1 = SMALL ? 7 : 12, w = wide * lerp(0.7, 1.3, r()), pts = [], away = [];
    for (let k = 0; k <= n1; k++) {
      const q = k / n1, ph = q * turns, on = root.clone().addScaledVector(way, l * q * 0.8 + coil * Math.sin(ph)).addScaledVector(side, s * coil * (1 - Math.cos(ph)) * 0.8).sub(MIDDLE), o = on.clone().normalize(), h = 0.001 + H * Math.sin(Math.min(1, q * 1.5) * 1.57) * (1 - 0.35 * q * q) + 0.35 * coil * Math.sin(ph * 1.3);
      pts.push(o.clone().multiplyScalar(reach(o) + Math.max(0.0025, h)).add(MIDDLE)), away.push(o.addScaledVector(way, 0.5 * Math.sin(ph)).normalize());
    }
    if (pts.some((p) => p.y < 0.012 && Math.abs(p.z) > 0.064 && p.x > -0.128 && p.x < -0.044)) continue; // the ear is there
    lock(out, pts, away, (k) => w * (0.35 + 0.65 * sm(0, 0.3, k)) * (1 - 0.6 * k * k), { kind: HEAD, tone: r(), shade: (k) => 0.45 + 0.55 * sm(0, 0.5, k), seed: r() });
  }
}
/** Short hair that a hand has gone through: it stands up from the forehead and leans to one side, and lies close above the ears. long: each lock, high: how far off the head on top, side: how much of it leans to the right. tuft: so many in front, on the right, that stand up by themselves. */
function* ruffled(out, { n, long, high, wide, side, tuft = 0 }, reach, edge, r) {
  for (let i = 0, N = few(tuft); i < N; i++) {
    const d = V(0.62 + 0.16 * r(), 0.72, 0.30 + 0.20 * r()).normalize(), root = d.clone().multiplyScalar(reach(d)).add(MIDDLE), l = 0.030 * lerp(0.6, 1.1, r()), way = V(0.10 + 0.3 * (r() - 0.5), 1.0, 0.55 + 0.5 * r()).normalize();
    lock(out, [0, 0.25, 0.5, 0.75, 1].map((k) => root.clone().addScaledVector(way, l * k).add(V(0, -0.010 * k * k, 0.012 * k * k))), [V(1, 0.4, 0.3).normalize()], (k) => wide * 0.6 * (1 - 0.75 * k), { kind: HEAD, tone: r(), shade: (k) => 0.6 + 0.4 * k, seed: r() });
  }
  for (let i = 0, N = few(n); i < N; i++) {
    if (i % 25 === 24) yield;
    const up = lerp(-0.45, 1, ((i + r()) / N) ** 0.75), a = i * 2.39996, flat = Math.sqrt(1 - up * up), d = V(Math.cos(a) * flat, up, Math.sin(a) * flat), root = d.clone().multiplyScalar(reach(d)).add(MIDDLE), in_ = edge(root);
    if (in_ < 0.008) continue;
    const top = sm(0.035, 0.085, root.y), front = sm(0.45, 0.85, d.x) * top, way = V(lerp(-0.35, 0.45, front), lerp(-0.9, 0.35, top), top * side).add(V((r() - 0.5) * 1.1, (r() - 0.5) * 0.4, (r() - 0.5) * 1.1));
    way.addScaledVector(d, -way.dot(d)).normalize();
    const l = long * lerp(0.42, 1, top) * lerp(0.7, 1.2, r()), H = lerp(0.0035, high, top) * lerp(0.6, 1.15, r()) * lerp(0.55, 1, sm(0, 0.02, in_)) * (1 + 0.25 * front), n1 = SMALL ? 5 : 8, w = wide * lerp(0.6, 1.2, r()), pts = [], away = [];
    for (let k = 0; k <= n1; k++) {
      const q = k / n1, o = root.clone().addScaledVector(way, l * q).sub(MIDDLE).normalize();
      pts.push(o.clone().multiplyScalar(reach(o) + 0.001 + H * Math.sin(q * lerp(1.9, 1.45, top))).add(MIDDLE)), away.push(o.addScaledVector(way, -0.5 * top).normalize());
    }
    if (pts.some((p) => p.y < 0.030 && Math.abs(p.z) > 0.064 && p.x > -0.128 && p.x < -0.044)) continue; // the ear is there
    lock(out, pts, away, (k) => w * (0.3 + 0.7 * sm(0, 0.3, k)) * (1 - 0.7 * k * k), { kind: HEAD, tone: r(), shade: (k) => 0.5 + 0.5 * sm(0, 0.4, k), seed: r() });
  }
}
/** Hair with a middle parting that has been to the hairdresser this morning, for the video. */
function* waves(out, { n, long, to = 3.05, flat = 1, under }, reach, chest, r) {
  for (let i = 0, N = few(n); i < N; i++) {
    if (i % 20 === 19) yield;
    const s = i % 2 ? 1 : -1, a = ((i * 0.618034) % 1) ** 1.25, al = lerp(0.86, to, a), layer = r(), n1 = SMALL ? 12 : 17, w = lerp(0.0065, 0.0105, r()), pts = [], away = [], end = -long + 0.05 * (r() - 0.5) - 0.05 * a, turn = al * 2.2 + r() * 0.7, out1 = lerp(0.004, 0.020 * flat, layer);
    const root = V(lerp(0.074, -0.05, a), lerp(0.060, 0.10, sm(0, 0.4, a)), s * 0.0035).normalize(), leave = V(Math.cos(al) * 0.95, -0.22, s * Math.sin(al)).normalize(), angle = Math.acos(root.dot(leave));
    for (let k = 0; k <= n1; k++) {
      const q = k / n1, up = Math.min(1, q / 0.42), d = root.clone().multiplyScalar(Math.sin((1 - up) * angle)).addScaledVector(leave, Math.sin(up * angle)).divideScalar(Math.sin(angle)), R = reach(d) + 0.0015 + (out1 + 0.008 * flat + 0.013 * flat * sm(0.45, 0, Math.abs(al - 1.45)) * sm(0.5, 0.85, up)) * sm(0, 0.35, up) + 0.004 * layer, p = d.clone().multiplyScalar(R).add(MIDDLE), o = d.clone();
      if (q > 0.42) {
        const t = (q - 0.42) / 0.58, wave = 0.0185 * flat * sm(0, 0.35, t), y = lerp(p.y, end, t), ph = turn + t * 8.5;
        o.set(Math.cos(al), 0.05, s * Math.sin(al)).normalize();
        p.addScaledVector(o, (0.010 + wave * Math.sin(ph)) * sm(0, 0.2, t)), (p.z += s * wave * 0.5 * Math.cos(ph)), (p.y = y);
        if (al < 1.6) p.x = lerp(p.x, Math.max(p.x, chest(p.z, y) + 0.012 + 0.012 * layer), sm(-0.13, -0.18, y));
        o.applyAxisAngle(V(0, 1, 0), 0.7 * Math.cos(ph) * s);
      }
      if (under) p.sub(MIDDLE).multiplyScalar(lerp(1, (reach(p.clone().normalize()) + 0.002) / p.length(), sm(-0.006, 0.012, p.y + MIDDLE.y - BRIM(Math.atan2(p.z, p.x))))).add(MIDDLE); // it goes in below the turban
      if (flat < 1) p.z *= lerp(1, 0.66, sm(-0.03, -0.11, p.y)); // and stays inside a hood
      pts.push(p), away.push(o);
    }
    lock(out, pts, away, (k) => w * (0.5 + 0.5 * sm(0, 0.2, k)) * (1 - 0.5 * sm(0.8, 1, k)), { kind: HEAD, tone: r(), shade: (k) => lerp(0.5, 1, layer) * (0.7 + 0.3 * sm(0, 0.2, k)), seed: r(), along: (k) => 1 - 0.8 * sm(0.5, 1, k) });
  }
}
/** A coat that no animal has died for. It says so on her page. whole: or only its collar, on somebody who does not say. */
function* fur(out, P, N, tris, thick, r, left, collar, open, above, arm, whole) {
  const area = [], p = V(), n = V();
  let all = 0;
  if (whole) for (const [a, b, c] of tris) {
    const at = [0, 1, 2].map((k) => (P[a * 3 + k] + P[b * 3 + k] + P[c * 3 + k]) / 3), A = V().fromArray(P, a * 3), k = V().fromArray(P, b * 3).sub(A).cross(V().fromArray(P, c * 3).sub(A)).length();
    area.push((all += k * (open(at) ? 0 : 1) * (0.35 + 0.65 * sm(-0.62, -0.35, at[1])) * (at[0] > -0.16 ? 1 : 0.2)));
  }
  const tuft = (long, wide, lift, fall = V(0, -1, 0).lerp(arm.down, lift)) => {
    const way = n.clone().addScaledVector(fall, 0.45 + 0.6 * r()).add(V((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7)).normalize(), w = wide * lerp(0.8, 1.2, r()), away = n.clone().add(V(0, 0.35, 0)).normalize();
    lock(out, [0, 0.45, 1].map((k) => p.clone().addScaledVector(way, long * k).addScaledVector(n, 0.006 * Math.sin(k * 3)).add(V(0, -0.007 * k * k, 0))), [away], (k) => w * (1 + 0.25 * k), { kind: FUR, tone: r(), shade: (k) => 0.35 + 0.65 * k, seed: r(), along: 0, lift });
  };
  for (let i = 0, M = whole ? few(1800) : 0; i < M; i++) {
    if (i % 100 === 99) yield;
    const at = ((i + r()) / M) * all;
    let lo = 0, hi = area.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (area[m] < at) lo = m + 1; else hi = m; }
    const T = tris[lo], u = Math.sqrt(r()), v = r();
    p.set(0, 0, 0), n.set(0, 0, 0);
    T.forEach((q, k) => { const w = [1 - u, u * (1 - v), u * v][k]; p.addScaledVector(V().fromArray(P, q * 3), w), n.addScaledVector(V().fromArray(N, q * 3), w); });
    n.normalize(), p.addScaledVector(n, thick * 0.6);
    tuft(lerp(0.020, 0.034, r()), 0.0067, goes(left.get(T[0])));
  }
  yield;
  // the collar: a sausage of it round the neck, that comes forward to the opening
  const C = collar[0].length, ring = Array.from({ length: C }, (_, c) => { const q = collar.map((row) => row[c]).find((q) => above(q.p) < 0) || collar.at(-1)[c]; return [V(...q.p), V(...q.n).setY(0).normalize()]; });
  const place = (a, w) => { const c = a * C, k = Math.floor(c), [p0, o0] = ring[k % C], [p1, o1] = ring[(k + 1) % C], o = o0.clone().lerp(o1, c - k).normalize(), big = 0.021 * (0.6 + 0.4 * sm(0.05, 0.16, Math.min(a, 1 - a))), e = o.clone().multiplyScalar(Math.cos(w)).add(V(0, Math.sin(w), 0)); return [p0.clone().lerp(p1, c - k).addScaledVector(o, 0.018).add(V(0, 0.006, 0)).addScaledVector(e, big), e]; };
  out.grid(out.smooth(Array.from({ length: 41 }, (_, i) => Array.from({ length: 11 }, (_, k) => ({ p: place(lerp(0.055, 0.945, i / 40), (k / 10) * 6.2832)[0].toArray(), part: [CUFF, 0.8, whole ? 0 : 2, 0] })))), false, 0.1);
  for (let i = 0, M = few(520); i < M; i++) {
    const [at, e] = place(lerp(0.052, 0.948, r()), lerp(-1.4, 3.6, r()));
    p.copy(at).addScaledVector(e, -0.002), n.copy(e);
    tuft(lerp(0.018, 0.030, r()), 0.006, 0);
  }
  for (let i = 0, M = whole ? few(150) : 0; i < M; i++) { // and the cuff
    const w = r() * 6.2832, a = V(0, 1, 0).cross(REST).normalize(), b = REST.clone().cross(a);
    n.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)), p.copy(arm.wrist).addScaledVector(REST, lerp(-0.090, -0.008, r())).addScaledVector(n, 0.038);
    tuft(0.026, 0.0062, 1, REST);
  }
}
/** What he leans on when there is no cab. */
function crook(out) {
  const wood = C(0x5a3417), pts = [[0.10, -1.05, -0.335], [0.02, -0.6, -0.345], [-0.055, -0.15, -0.352], [-0.083, 0.02, -0.352], [-0.090, 0.075, -0.350], [-0.084, 0.118, -0.334], [-0.070, 0.142, -0.306], [-0.054, 0.138, -0.274], [-0.044, 0.112, -0.254], [-0.044, 0.080, -0.250], [-0.050, 0.062, -0.256]], c = through(pts.map((p) => V(...p)));
  pipe(out, new THREE.Matrix4(), Array.from({ length: 46 }, (_, i) => c.getPoint(i < 8 ? i / 26 : lerp(8 / 26, 1, (i - 8) / 37)).toArray()), 0.0115, (i) => wood.clone().multiplyScalar(0.8 + 0.4 * Math.abs(Math.sin(i * 2.3))), 9, 0.42, PROP, { lift: 0 });
}
/** Everything that grows on them, or looks as if. front: the points of the face. skull, collar: nets on them. edge: how far above the hairline. */
export function* grow(out, who, { P, N, front, cloth, thick, fit, left, r, skull, collar, edge, open, above, arm }) {
  if (who.tash) { const skin = skinAt(P, front); yield* tash(out, skin, r, who.tash === 'short'); brows(out, skin, r); }
  if (who.thickBrows) thickBrows(out, skinAt(P, front), r);
  if (who.bristles) bristles(out, skinAt(P, front), r);
  yield;
  if (who.comb) yield* combed(out, who.comb, scalp(skull), edge, r);
  if (who.ruffled) yield* ruffled(out, who.ruffled, scalp(skull), edge, r);
  if (who.mop) yield* mop(out, who.mop, scalp(skull), edge, r);
  if (who.waves) { const on = [...new Set(cloth.flat())].filter((i) => P[i * 3] > -0.1), C = skinAt(P, on); yield* waves(out, who.waves, scalp(skull), (z, y) => C(z, y, 0.012).x + thick, r); }
  if (who.fur || who.ruff) yield* fur(out, P, N, cloth, thick, r, left, collar, open, above, arm, who.fur);
  if (who.beside === 'crook') crook(out);
  yield* costume(out, who, { P, N, front, cloth, thick, fit, left, r, reach: scalp(skull), collar, above, arm });
}
