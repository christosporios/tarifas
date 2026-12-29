// How the fences round the two campuses in Ζωγράφου look, by the number of their line: those of tools/campus-edge.mjs from 1001, and a few of OpenStreetMap's own.
// base: the wall below, in metres; rail: the railings over it; pillars: posts of the same stone, one to each stretch. See `look` in src/world/yards.js.
const ASHLAR = -3, IRON = 0x24282a, CONCRETE = 0xaaa69b;
const edge = { base: 0.95, wall: 0xd6d3ca, cap: 0xc6c3ba, rail: 1.9, iron: IRON, posts: 3 };
export const LOOKS = {
  1001: { base: 0.8, pic: ASHLAR, wall: 0xc9b483, cap: 0xbdb7a8, rail: 1.4, iron: 0x7a6f63, posts: 3, pillars: 2.15 },
  1002: { base: 0.5, pic: ASHLAR, wall: 0xc0b292, cap: 0xbdb7a8, rail: 1.35, iron: 0x8a8a83, posts: 3 },
  1003: { base: 2.1, wall: CONCRETE, cap: 0x9a968b },
  1004: { base: 0.95, wall: CONCRETE, cap: 0x9a968b, rail: 1.45, iron: IRON, posts: 3 },
  1005: { base: 0.7, wall: 0xd6d3ca, cap: 0xc6c3ba, rail: 1.45, iron: IRON, posts: 3 },
  1007: { base: 0.25, wall: 0xb2aea2, cap: 0xb2aea2, rail: 1.7, iron: 0x343b38, posts: 3 },
  1008: { base: 3.3, wall: 0xc9ab88, cap: 0xb89c7b, rail: 0.7, iron: 0x5a5d5c },
  1009: { base: 1, wall: 0xa9a69c, cap: 0x99968c, rail: 1.3, iron: 0x5b605e, posts: 3 },
  1012: { base: 0.7, pic: ASHLAR, wall: 0xb08a72, cap: 0xa58570 },
  1013: { base: 0.8, wall: 0xb9c7b4, cap: 0xa9b5a4, rail: 1.5, iron: 0x24463a, posts: 3 },
  1014: { base: 0.4, pic: ASHLAR, wall: 0xb8ab93, cap: 0xc2b8a4 },
  // Αλίμου-Κατεχάκη, and the concrete wall beside the gate of the University in Ζωγράφου
  972: edge, 760: edge, 753: edge, 568: { base: 2, wall: 0xb6b2a7, cap: 0xa5a197 },
};
