// Where the toll stations of Αττική Οδός are, for the bars that rise and the money one pays there (src/street/barriers.js): where tools/plazas.mjs has put them.
//   node tools/tolls.mjs     after plazas.mjs; writes src/cities/athens/tolls-map.js
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { whole } from './halfup.mjs';
import { plazas } from './plazas.mjs';
import { inCity } from './whole.mjs';

export const PRICE = 2.6; // euros, a car, from 1 January 2027
const BAR = 1.9; // metres past the middle of the roof
/** All of them: [x, z of the bar in the middle of the road, which way one drives, how many lanes, metres from one to the next, [the streets it lies in and how far into it each begins], and the rest for `spread`]. */
export const stations = (nav) => plazas(nav).map((p) => {
  const { e, from } = p.edges.findLast(({ from }) => from <= p.booth), [x, z, dx, dz] = nav.at(e, p.booth - from);
  return [+(x + dx * BAR).toFixed(1), +(z + dz * BAR).toFixed(1), +Math.atan2(dz, dx).toFixed(3), p.n, p.apart, p.edges.map(({ e, from }) => [e.i, from]), [p.booth, p.long, p.fin, p.fout, p.g0, p.g1]];
}).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = stations(whole());
  fs.writeFileSync(inCity('tolls-map.js'), `// Written by tools/tolls.mjs: every toll station, as \`stations\` there says.
const ALL = [
${all.map((t) => `  ${JSON.stringify(t)},`).join('\n')}
];
/** As the gates in forecourt-plan.js. toll: euros. pass: the lanes for those with a transponder, a third of them, on the left. zone: the streets in which it lies, and how it opens up (src/game/tolls.js). */
export const TOLLS = ALL.map(([x, z, h, n, wide, edges, [booth, long, fin, fout, g0, g1]]) => ({ at: [x, z], way: [Math.cos(h), Math.sin(h)], lanes: Array.from({ length: n }, (_, k) => (k + 0.5 - n / 2) * wide), wide, deck: 0, toll: ${PRICE}, pass: Array.from({ length: Math.max(1, Math.floor(n / 3)) }, (_, k) => k), zone: { edges, booth, long, fin, fout, g0, g1 } }));
`);
  console.log(all.length, 'stations');
}
