// What lies on the ground of the FlyOver's building site, for src/world/works.js: where the map's own trees and lamps are gone, hoardings, what is printed on them, huts and heaps.
//   usage: node tools/cities/thessaloniki-works.mjs        writes src/cities/thessaloniki/works-map.js
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NORTH, SOUTH, barrier, middle, outline } from './thessaloniki-flyover.mjs';

const tenth = (v) => Math.round(v * 10) / 10, flat = (r) => r.flatMap(([x, z]) => [tenth(x), tenth(z)]);
const edge = barrier(4, 5.4), A = middle([...SOUTH.near, ...SOUTH.west], SOUTH.east, 10), hut = (s, v, turn = 0) => { const { p, d, n } = A[Math.round(s / 10)]; return [tenth(p[0] + n[0] * v), tenth(p[1] + n[1] * v), Math.round((Math.atan2(d[1], d[0]) + turn) * 100)]; };
const RINGS = [flat([...barrier(20, 5.4).map((e) => e.p), ...SOUTH.east.map((p) => [p[0] + 2, p[1]]).reverse()]), flat(outline(NORTH))];
const LINES = [], BOARDS = [], long = 8.4;
// The road next to the site leads north, so whoever reads a board comes from the south with the site on the right. Each hoarding is turned a little towards them, and has the street on its left.
for (const [k, s] of [[0, 690], [1, 560], [2, 430], [3, 290], [4, 130]]) {
  const { p, n } = edge[Math.min(edge.length - 1, Math.round(s / 4))], way = [n[1], -n[0]], t = 0.42; // way: to the north
  const u = [way[0] * Math.cos(t) + n[0] * Math.sin(t), way[1] * Math.cos(t) + n[1] * Math.sin(t)], a = [p[0] + n[0] * 0.4, p[1] + n[1] * 0.4], e = [a[0] + u[0] * long, a[1] + u[1] * long], out = [u[1], -u[0]];
  LINES.push([0, ...flat([a, e])]), BOARDS.push([k, tenth((a[0] + e[0]) / 2), tenth((a[1] + e[1]) / 2), Math.round(Math.atan2(out[1], out[0]) * 1000)]);
}
const THINGS = [[3, ...hut(612, 2)], [3, ...hut(622, 2.4)], [3, ...hut(655, 2, 0.1)], [4, ...hut(695, 1)], [4, ...hut(480, 1.5)], [3, ...hut(705, 3)], [4, ...hut(60, -9)]];
fs.writeFileSync(fileURLToPath(new URL('../../src/cities/thessaloniki/works-map.js', import.meta.url)),
  `// Written by tools/cities/thessaloniki-works.mjs, as ../athens/works-map.js by tools/works.mjs: the building site of the FlyOver.\nexport const ${Object.entries({ NAMES: [], RINGS, LINES, BOARDS, THINGS, SPRAYS: [] }).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(';\nexport const ')};\n`);
