// The surface of the fast roads round Athens: no manholes and no trenches in the asphalt, and lines that are painted anew before they wear off.
//   node tools/swift.mjs        after motorway, forecourt and apron; may run as often as one likes
//   c/*.bin      `swift` says where such a road runs: [x, z, x, z in 1/50 m, half its width in cm], for surfaces() in src/world/chunk.worker.js; and its `mark`s are of the third kind of wear (materials.js)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { far, whole } from './halfup.mjs';
import { AIRPORT, fast, ROOM } from './motorway.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, ANEW = 12, BESIDE = 4; // metres: before the station the asphalt goes on as far as the wall

/** In parts of no more than 200 m: further out of a piece its numbers do not reach. */
const short = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 200) || 1, at = (t) => a.map((v, q) => v + (b[q] - v) * t); return Array.from({ length: n }, (_, k) => [at(k / n), at((k + 1) / n)]); };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), { all, main } = fast(nav), hash = new Hash(25), sum = { pieces: 0, lines: 0 };
  for (const e of all) for (let k = 1; k < e.pts.length; k++) for (const [a, b] of short(e.pts[k - 1], e.pts[k])) hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { a, b, half: e.hw + (main.has(e) ? ROOM : 0) + (nav.names[e.name]?.[0] === AIRPORT ? BESIDE : 0) });
  const dir = inPublic('attica/c');
  for (const f of fs.readdirSync(dir)) {
    const [i, j] = f.split('.')[0].split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, here = [...new Set(hash.query(ox - 9, oz - 9, ox + CHUNK + 9, oz + CHUNK + 9))], file = `${dir}/${f}`;
    if (!here.length) continue;
    const c = open(file);
    c.s.swift = Int16Array.from(here.flatMap(({ a, b, half }) => [a[0] - ox, a[1] - oz, b[0] - ox, b[1] - oz].map((v) => Math.round(v * Q)).concat(Math.round(half * 100))));
    for (const [key, n] of [['mark', 6], ['markHigh', 8]]) {
      const M = c.s[key]?.slice();
      if (!M) continue;
      for (let k = 0; k < M.length; k += n) {
        const x = ox + (M[k] + M[k + 2]) / 2 / Q, z = oz + (M[k + 1] + M[k + 3]) / 2 / Q;
        if ([...hash.query(x - 1, z - 1, x + 1, z + 1)].some(({ a, b, half }) => far(x, z, a, b) < half)) (M[k + 5] |= ANEW), sum.lines++;
      }
      c.s[key] = M;
    }
    write(file, c), sum.pieces++;
  }
  console.log(JSON.stringify(sum));
}
