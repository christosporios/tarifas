// Makes src/cities/<id>/hills/shape.bin, the form of the mountains round the city, out of data/raw/hills.f32 (python tools/fetch-hills.py):
//   [CITY_ID=thessaloniki] node tools/hills.mjs      three seconds
// A point is worth a triangle more if one would see that it is missing: the further away it is from where one can drive the more may be wrong with it, and what no street sees at all may be
// wrong altogether. The pictures that lie over it have all the small folds.
import fs from 'node:fs';
import { CITY } from '#here';
import { CELL, CENTRE, central, makeHeight, SOUTH } from './geo.mjs';
import { PLACE } from './cities/index.mjs';
import { brimmed, ENDS, fold, HALF, NET, place, settle, unfold, walk } from '../src/world/hills-shape.js';

const { ridges: FINE = 0.003 } = PLACE, LEAST = 10.5, UNSEEN = 0.06; // so many metres wrong for each metre away, but always so many; and how much of a mistake counts where nobody looks
const at = (f) => new URL('../' + f, import.meta.url), N = NET + 1, raw = fs.readFileSync(at(`data/raw/${CITY.files}hills.f32`)), h = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + N * N * 4));
const box = ({ x0, z0, nx, nz }) => [x0, z0, x0 + (nx - 1) * CELL, z0 + (nz - 1) * CELL], SHEETS = [CENTRE, SOUTH].filter(Boolean).map(box);
const outside = (sheets, x, z) => Math.min(...sheets.map(([x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))));
const has = (sheets) => (x, z) => sheets.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

/** How high the city's own ground is, and beyond its edge as high as at the edge: as in the game. */
const own = (name) => { const b = fs.readFileSync(at(`public/${CITY.files}${name}/height.bin`)); return Float32Array.from(new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), (v) => v / 10); };
const centre = makeHeight(own('map')), suburbs = SOUTH && makeHeight(own('south'), SOUTH), ground = (x, z) => (suburbs && !central(x, z) ? suburbs : centre)(x, z);

/** Which points some street of the city sees: from the roofs of a net of places, along rays all round. */
function seen() {
  const out = new Uint8Array(N * N), wide = new Uint8Array(N * N), TURNS = 2400, step = place(1) - place(0), near = (v) => Math.round((v + HALF) / step);
  const [x0, z0, x1, z1] = SOUTH ? [-9000, -6500, 5200, 13000] : SHEETS[0];
  for (let x = x0; x <= x1; x += 1500)
    for (let z = z0; z <= z1; z += 1500) {
      const ground = h[near(z) * N + near(x)];
      if (ground <= 1 || !has(SHEETS)(x, z)) continue;
      for (let a = 0; a < TURNS; a++) {
        const c = Math.cos((a / TURNS) * 2 * Math.PI), s = Math.sin((a / TURNS) * 2 * Math.PI);
        for (let r = 300, most = -1; r < 43000; r += 100) {
          const i = near(x + c * r), j = near(z + s * r), k = j * N + i;
          if (i < 0 || j < 0 || i > NET || j > NET) break;
          const slope = (h[k] - ground - 40 - (r * r) / 14.8e6) / r; // the earth is round
          if (slope > most - 0.0008 && slope > -0.004 && h[k] > 1) out[k] = 1;
          most = Math.max(most, slope);
        }
      }
    }
  for (let j = 1; j < NET; j++) for (let i = 1; i < NET; i++) for (let k = 0; k < 9; k++) wide[j * N + i] |= out[(j + Math.floor(k / 3) - 1) * N + i + (k % 3) - 1];
  return wide;
}

/** The worst mistake inside every triangle that could be left whole, in what is allowed there; kept at the middle of its long side. */
function mistakes(view, sheets) {
  const E = new Float32Array(N * N), there = has(sheets), brim = brimmed(ENDS[sheets.length - 1]), y = h.map((v, k) => settle(place(k % N), v, place(Math.floor(k / N)), there, ground, brim)), all = [];
  const go = (a, b, c) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) < 2) return;
    all.push([a, b, c, m]);
    go(c, a, m), go(b, c, m);
  };
  walk(() => false, go);
  all.sort((p, q) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) - Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1])); // the small ones first
  for (const [a, b, c, m] of all) {
    const k = m[1] * N + m[0], x = place(m[0]), z = place(m[1]), line = (y[a[1] * N + a[0]] + y[b[1] * N + b[0]]) / 2;
    const off = there(x, z) ? Math.max(0, line - (h[k] - 2)) : Math.abs(line - y[k]); // under the city it only has to stay there
    E[k] = Math.max(E[k], (off / Math.max(FINE * (outside(sheets, x, z) + 1500), LEAST)) * (view[k] ? 1 : UNSEEN));
    // one corner that lies low because of the brim, and one behind it that lies high: it would come through the brim
    const high = (p) => y[p[1] * N + p[0]] > ground(place(p[0]), place(p[1])) - 0.5;
    if ([a, b, c, m].some((p) => !there(place(p[0]), place(p[1])) && brim(place(p[0]), place(p[1]))) && [a, b, c].some(high)) E[k] = 2;
    const [deep, out] = [(p) => y[p[1] * N + p[0]] < -50, (p) => !there(place(p[0]), place(p[1]))].map((is) => [a, b, c].some(is));
    if (deep && out) E[k] = 2; // from under the city to outside in one go: that would be a ditch, and one would see the sea in it
    // and those of its halves, or there would be cracks
    for (const [p, q] of [[c, a], [b, c]]) if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1) E[k] = Math.max(E[k], E[((p[1] + q[1]) / 2) * N + (p[0] + q[0]) / 2]);
  }
  return E;
}

const view = seen(), without = mistakes(view, SHEETS.slice(0, 1)), E = mistakes(view, SHEETS).map((e, k) => Math.max(e, without[k])); // with the southern suburbs, and before they come
const file = fold((i, j) => h[j * N + i], (a, b, m) => E[m[1] * N + m[0]] > 1);
fs.mkdirSync(at(`src/cities/${CITY.id}/hills/`), { recursive: true });
fs.writeFileSync(at(`src/cities/${CITY.id}/hills/shape.bin`), file);
const { points, sides } = unfold(file.buffer);
console.log(`${points.length / 3} points, ${sides.map((s) => s.length / 3).join(' + ')} triangles, ${(file.length / 1024).toFixed(1)} KB; streets see ${Math.round((view.reduce((n, v) => n + v, 0) / view.length) * 100)}% of the land`);
