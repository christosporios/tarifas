// Written by tools/lanes.mjs. The lanes are those of OpenStreetMap (ODbL)
/** Which way each lane before the lights leads: [number of the street, 1 against the way it is drawn, one figure per lane as in src/game/turns.js, where that is, which light each has if not all the usual one] */
export const LANES = [[13,0,"226",[-363,4]],[23,0,"226",[-33,139]],[25,0,"226",[-223,15]],[28,0,"226",[-441,-122]],[6663,0,"32",[-96,-2475]],[6706,0,"32",[-2936,-2843]],[6730,0,"32",[-2913,-2848]],[6765,0,"32",[-66,-2454]],[6794,0,"32",[-918,-2905]],[6909,0,"32",[1525,-915]],[7068,0,"36",[-1145,-1041]],[11039,0,"22",[-1728,42]],[11592,0,"322",[-940,-2921]]];
/** Junctions with more than the two usual greens: [their number, which light stands for the first and the second of those] */
export const PLANS = [];
/** Their greens: seconds of a whole round, from, to */
export const GREENS = [];
/** Which lights have to be red there before people walk over the end of a street: [street, 1 for its beginning, lights] */
export const WALKS = [];
/** All their posts, in place of those in the pieces of the map: x, z in 1/50 m, where it looks in 1/1000, junction, light, 1 without a post of its own, metres of its arm, which arrow it shows, and the light and the arrow at the end of the arm if those are others */
export const POSTS = [];
