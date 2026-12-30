export const VOICE: Record<string, string> = { anna: 'SXis7Zh2pKqhz6qTddlt', chrysa: '4hx4668A4ljDTKS4m5oV', stavros: '3NIJOdpOh5ailCXf4Qmi', miltiadis: 'YjbHBTWH8WkGAhNrkp0i', sloane: 'lrfe24jkwfbITko9bwYN',
  // the rare passengers, each their own: src/game/guests.js. Voices of the library, like the others, and nobody's in particular, but for the last one
  frapes: 'yIu7mbQog7oMPZBvUQA2', influencer: 'ZvNtavtkYB5WSlSIOcoj', airbnb: 'BbaKfkUxNfvcfAmNo76e',
  pateras: 'QpnXVbX7RkmUGDwpJh5v', astrologos: 'T6NabghTdZ1K1TRF4KuA', marathonios: 'aiLoXPalsEy9XgwZza9g', reporter: '7smwXrU3C1PfaspIIUZB', proedros: 'ejJ1ETWS2ohLMMeCu1H3', dimotis: 'TN3alZndDSA8GYZSOf3r',
  dionysis: 'GvXntkkvGHDtn2Hp7pLG' };
/** A real person's, who makes this game too, and lends it for the lines that were recorded and heard beforehand and for answers under the rules of roles.ts. So the server records nothing in it by itself, and of what a page sends it reads out only directions (directions.ts). */
export const LENT = new Set(['dionysis']);
/** Those that can answer. */
export const LIVE = Object.keys(VOICE);
/** They speak as one writes: «από την Αθήνα», and not «απ’ την Αθήνα». */
export const CAREFUL = new Set(['reporter']);
export const SPEAKS = 'eleven_v4_turbo'; // another one has to read everything anew: lib/takes.ts
export const RATE = 24000; // of the live voice, as in src/game/talk.js
