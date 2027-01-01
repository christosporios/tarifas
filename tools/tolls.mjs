// Where the toll stations of Αττική Οδός are, for the bars that rise and the money one pays there (src/street/barriers.js): out of the pieces of the map, where tools/motorway.mjs has put them.
//   node tools/tolls.mjs     after motorway.mjs; writes src/cities/athens/tolls-map.js
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { KINDS } from '../src/world/motorway.js';
import { open } from './patch.mjs';
import { inCity, inPublic } from './whole.mjs';

export const PRICE = 2.6; // euros, a car, from 1 January 2027
const BAR = 1.9; // metres past the middle of the roof
/** All of them: [x, z of the bar in the middle of the road, which way one drives, how many lanes, metres from one to the next]. */
export function stations() {
  const out = [];
  for (const f of fs.readdirSync(inPublic('attica/c'))) {
    const W = open(inPublic(`attica/c/${f}`)).s.way || [], [i, j] = f.slice(0, -4).split('_').map(Number);
    for (let k = 0; k < W.length; k += 8) if (W[k + 4] === KINDS.TOLL) {
      const a = [X0 + i * CHUNK + W[k] / 50, Z0 + j * CHUNK + W[k + 1] / 50], b = [X0 + i * CHUNK + W[k + 2] / 50, Z0 + j * CHUNK + W[k + 3] / 50], l = Math.hypot(b[0] - a[0], b[1] - a[1]), way = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      out.push([+(a[0] + way[0] * BAR).toFixed(1), +(a[1] + way[1] * BAR).toFixed(1), +Math.atan2(way[1], way[0]).toFixed(3), W[k + 5], W[k + 6] / 100]);
    }
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = stations();
  fs.writeFileSync(inCity('tolls-map.js'), `// Written by tools/tolls.mjs: [x, z, heading, lanes, metres from lane to lane] of every toll station, where its bars are.\nconst ALL = ${JSON.stringify(all)};\n/** As the gates in forecourt-plan.js. toll: euros. pass: the lanes for those with a transponder, the left half. */\nexport const TOLLS = ALL.map(([x, z, h, n, wide]) => ({ at: [x, z], way: [Math.cos(h), Math.sin(h)], lanes: Array.from({ length: n }, (_, k) => (k + 0.5 - n / 2) * wide), wide, deck: 0, toll: ${PRICE}, pass: Array.from({ length: Math.max(1, Math.floor(n / 2)) }, (_, k) => k) }));\n`);
  console.log(all.length, 'stations');
}
