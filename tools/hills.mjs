// Makes src/cities/<id>/hills/shape.bin, the form of the mountains round the city, out of data/raw/hills.f32 (python tools/fetch-hills.py):
//   [CITY_ID=thessaloniki] node tools/hills.mjs      three seconds
// A point is worth a triangle more if one would see that it is missing: the further away it is from where one can drive the more may be wrong with it, and what no street sees at all may be
// wrong altogether. The pictures that lie over it have all the small folds.
import fs from 'node:fs';
import { CITY } from '#here';
import { ATTICA, CELL, CENTRE, DYTIKA, SOUTH, WEST } from './geo.mjs';
import { ground as groundOf } from './whole.mjs';
import { PLACE } from './cities/index.mjs';
import { brimmed, ENDS, fold, outlines, HALF, NET, place, settle, unfold, walk, WIDE } from '../src/world/hills-shape.js';

const { ridges: FINE = 0.0036 } = PLACE, LEAST = 11.5, UNSEEN = 0.06, ROUGH = 1.8; // so many metres wrong for each metre away, but always so many; and how much of a mistake counts where nobody looks; and how many times as much may be wrong where the map goes on round Athens, for its own ground is there for whoever comes near
const at = (f) => new URL('../' + f, import.meta.url), N = NET + 1, raw = fs.readFileSync(at(`data/raw/${CITY.files}hills.f32`)), h = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + N * N * 4));
const box = ({ x0, z0, nx, nz }) => [x0, z0, x0 + (nx - 1) * CELL, z0 + (nz - 1) * CELL], FIRST = [CENTRE, WEST].filter(Boolean).map(box), more = [SOUTH, DYTIKA].filter(Boolean).map(box), PARTS = ATTICA.filter((s) => !s.bare), SHEETS = [...FIRST, ...more, ...PARTS.map(box)];
const outside = (sheets, x, z) => Math.min(...sheets.map(([x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))));
const has = (sheets) => (x, z) => sheets.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

/** Which points some street of the city sees: from the roofs of a net of places, along rays all round. */
function seen() {
  const out = new Uint8Array(N * N), wide = new Uint8Array(N * N), TURNS = 2400, step = place(1) - place(0), near = (v) => Math.round((v + HALF) / step);
  const [x0, z0, x1, z1] = SOUTH ? PARTS.length ? [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...SHEETS.map((s) => s[k])) + (k < 2 ? 250 : -250)) : [DYTIKA ? -10500 : -9000, -6500, 5200, 13000] : SHEETS[0];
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
function mistakes(view, sheets, ends, ground, rough = 1) {
  const E = new Float32Array(N * N), there = has(sheets), brims = (ends[0].round ? ends : [ends]).map(brimmed), brim = (x, z) => brims.some((is) => is(x, z)), y = h.map((v, k) => settle(place(k % N), v, place(Math.floor(k / N)), there, ground, brim)), all = [];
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
    E[k] = Math.max(E[k], (off / Math.max(FINE * (outside(sheets, x, z) + 1500), LEAST) / rough) * (view[k] ? 1 : UNSEEN));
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

// Whoever drives has the centre, and the southern and the western suburbs or one of them or none, and then what lies round these, or a part of it: it has to be right with all of these
const small = groundOf(false), wide = DYTIKA && groundOf(), view = seen();
const ways = [[FIRST, ENDS[0], small], ...(SOUTH ? [[[...FIRST, box(SOUTH)], ENDS.at(-1), small]] : []), ...(DYTIKA ? [[[...FIRST, box(DYTIKA)], WIDE[0], wide], [[...FIRST, ...more], WIDE[1], wide]] : []), ...(PARTS.length ? [PARTS, ...PARTS.map((s) => [s])] : []).map((round) => [[...FIRST, ...more, ...round.map(box)], outlines([CENTRE, SOUTH, WEST, DYTIKA, ...round].filter(Boolean)), wide, ROUGH])];
const E = ways.map((way) => mistakes(view, ...way)).reduce((a, b) => a.map((e, k) => Math.max(e, b[k])));
const file = fold((i, j) => h[j * N + i], (a, b, m) => E[m[1] * N + m[0]] > 1);
fs.mkdirSync(at(`src/cities/${CITY.id}/hills/`), { recursive: true });
fs.writeFileSync(at(`src/cities/${CITY.id}/hills/shape.bin`), file);
const { points, sides } = unfold(file.buffer);
console.log(`${points.length / 3} points, ${sides.map((s) => s.length / 3).join(' + ')} triangles, ${(file.length / 1024).toFixed(1)} KB; streets see ${Math.round((view.reduce((n, v) => n + v, 0) / view.length) * 100)}% of the land`);
