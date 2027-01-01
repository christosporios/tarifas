// Written by tools/lanes.mjs. The lanes are those of OpenStreetMap (ODbL)
/** Which way each lane before the lights leads: [number of the street, 1 against the way it is drawn, one figure per lane as in src/game/turns.js, where that is, which light each has if not all the usual one] */
export const LANES = [[2572,0,"32",[1149,-1273]],[2605,0,"222",[1142,-1241]],[4267,0,"00",[-916,1610],[3,3]],[4293,0,"00",[-926,1581],[3,3]],[4326,0,"114",[-903,1590],[5,5,5]],[4329,0,"3264",[-938,1596],[4,4,4,4]],[5692,0,"32",[538,1887]],[8894,0,"22",[-1495,3516]],[10624,0,"2244",[2057,-2943]],[10851,0,"26",[2885,-3900]],[11255,0,"22",[3052,-4145]],[11265,0,"22",[3072,-4140]],[11516,0,"32",[3192,-4054]],[18340,0,"15",[2038,-2936]]];
/** Junctions with more than the two usual greens: [their number, which light stands for the first and the second of those] */
export const PLANS = [[45,[3,5]]];
/** Their greens: seconds of a whole round, from, to */
export const GREENS = [[80,0,26],[80,30,50],[80,54,75]];
/** Which lights have to be red there before people walk over the end of a street: [street, 1 for its beginning, lights] */
export const WALKS = [[4267,0,[3]],[4296,1,[3]],[4293,0,[3]],[4280,1,[3]],[4329,0,[4]],[4279,1,[4]],[4326,0,[5]]];
/** All their posts, in place of those in the pieces of the map: x, z in 1/50 m, where it looks in 1/1000, junction, light, 1 without a post of its own, metres of its arm, which arrow it shows, and the light and the arrow at the end of the arm if those are others */
export const POSTS = [[-45611,80406,1734,45,3,0,0,0],[-46876,80164,-2963,45,4,0,4,0],[-46751,79470,-2963,45,4,0,0,0],[-46485,78990,-1413,45,3,0,0,0],[-45287,79215,-40,45,5,0,3.25,0],[-45265,79759,-40,45,5,0,0,0],[-45501,79797,2009,45,3,0,0,0],[-46192,80212,-2628,45,4,0,0,0],[-46587,79453,-924,45,3,0,0,0],[-45078,79761,2924,45,4,0,0,0],[-46256,80214,-1785,45,3,0,0,0],[-46067,79217,-150,45,5,0,0,0]];
