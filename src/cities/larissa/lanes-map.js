// Written by tools/lanes.mjs. The lanes are those of OpenStreetMap (ODbL)
/** Which way each lane before the lights leads: [number of the street, 1 against the way it is drawn, one figure per lane as in src/game/turns.js, where that is, which light each has if not all the usual one] */
export const LANES = [[6646,0,"32",[-1082,2299]],[6705,0,"11",[-1616,-2836]],[6803,0,"26",[-476,694]],[6829,0,"32",[-1066,2263]],[7187,0,"22",[-2152,1919]],[7722,0,"32",[-909,-1867]],[7740,0,"32",[-887,-1849]],[10003,0,"44",[-1230,636]],[11810,0,"26",[559,755]],[12343,0,"22",[-128,-21]]];
/** Junctions with more than the two usual greens: [their number, which light stands for the first and the second of those] */
export const PLANS = [];
/** Their greens: seconds of a whole round, from, to */
export const GREENS = [];
/** Which lights have to be red there before people walk over the end of a street: [street, 1 for its beginning, lights] */
export const WALKS = [];
/** All their posts, in place of those in the pieces of the map: x, z in 1/50 m, where it looks in 1/1000, junction, light, 1 without a post of its own, metres of its arm, which arrow it shows, and the light and the arrow at the end of the arm if those are others */
export const POSTS = [];
