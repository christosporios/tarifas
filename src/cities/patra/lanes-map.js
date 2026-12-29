// Written by tools/lanes.mjs. The lanes are those of OpenStreetMap (ODbL)
/** Which way each lane before the lights leads: [number of the street, 1 against the way it is drawn, one figure per lane as in src/game/turns.js, where that is, which light each has if not all the usual one] */
export const LANES = [[2572,0,"32",[1149,-1273]],[2605,0,"222",[1142,-1241]],[5692,0,"32",[538,1887]],[8894,0,"22",[-1495,3516]],[10624,0,"2244",[2057,-2943]],[10851,0,"26",[2885,-3900]],[11255,0,"22",[3052,-4145]],[11265,0,"22",[3072,-4140]],[11516,0,"32",[3192,-4054]],[18340,0,"15",[2038,-2936]]];
/** Junctions with more than the two usual greens: [their number, which light stands for the first and the second of those] */
export const PLANS = [];
/** Their greens: seconds of a whole round, from, to */
export const GREENS = [];
/** Which lights have to be red there before people walk over the end of a street: [street, 1 for its beginning, lights] */
export const WALKS = [];
/** All their posts, in place of those in the pieces of the map: x, z in 1/50 m, where it looks in 1/1000, junction, light, 1 without a post of its own, metres of its arm, which arrow it shows, and the light and the arrow at the end of the arm if those are others */
export const POSTS = [];
