// Runs a cab along every lane of a city and says what it would hit: houses, landmarks, the walls of ramps and cuttings. What counts is what the game stops a cab with (`collide` in src/cab/drive.js), not what is drawn.
//   CITY_ID=london node tools/clear-way.mjs [how many to list]
// src/cities/london/clear.test.js asks it too.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Nav } from '../src/game/nav.js';
import { CITY } from '#here';
import * as G from './geo.mjs';
import { readHeights } from './gentle.mjs';
import { whole } from './whole.mjs';

const Q = 1 / 50, R = 0.88, TALL = 1.6, LEVEL = 0.6, STEP = 1.5;
const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array, u1: Uint8Array };

/** Every wall: [ax, az, bx, bz, from, to, what]. from: metres above the sea, or null for what stands on the ground. */
export function solids(map) {
  const walls = [];
  for (const f of readdirSync(map + 'c')) {
    const b = readFileSync(`${map}c/${f}`), n = b.readUInt32LE(0), { s } = JSON.parse(b.subarray(4, 4 + n)), [i, j] = f.split('.')[0].split('_').map(Number), ox = G.X0 + i * G.CHUNK, oz = G.Z0 + j * G.CHUNK;
    const get = (k) => { if (!s[k]) return []; const A = T[s[k][0]], at = b.byteOffset + 4 + n + s[k][1]; return new A(b.buffer.slice(at, at + s[k][2] * A.BYTES_PER_ELEMENT)); };
    const B = get('bld'), V = get('rails');
    for (let p = 0; p < B.length; ) {
      const style = B[p], seed = B[p + 3], rings = B[p + 5];
      p += 6;
      for (let r = 0; r < rings; r++) {
        const m = B[p++];
        for (let k = 0; k < m; k++) if (!r) { const q = p + ((k + 1) % m) * 3; walls.push([ox + B[p + k * 3] * Q, oz + B[p + k * 3 + 1] * Q, ox + B[q] * Q, oz + B[q + 1] * Q, null, 0, `house ${seed}${style === 6 ? ' (modelled)' : ''}`]); }
        p += m * 3;
      }
    }
    for (let k = 0; k < V.length; k += 6) walls.push([ox + V[k] * Q, oz + V[k + 1] * Q, ox + V[k + 2] * Q, oz + V[k + 3] * Q, V[k + 4] * Q, V[k + 5] * Q, 'ramp']);
  }
  for (const l of JSON.parse(readFileSync(map + 'landmarks.json'))) for (const w of l.solid || []) walls.push([...w.slice(0, 4), null, 0, l.name || 'landmark']);
  return walls;
}

/** What a cab hits on the lanes: [{ what, street, x, z, metres, deep }], the worst first. H: the ground. */
export function hits(nav, walls, H, side = 0) {
  const hash = new G.Hash(12), found = new Map();
  for (const w of walls) hash.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w);
  for (const e of nav.edges) {
    if (e.cls >= 6) continue;
    const n = e.up ? e.up.length - 1 : 0, lift = (s) => { if (!n) return 0; const f = (s / e.len) * n, k = Math.min(n - 1, Math.floor(f)); return e.up[k] + (e.up[k + 1] - e.up[k]) * (f - k); };
    const lanes = [...(e.fwd || []), ...(e.bwd || []).map((v) => -v)];
    for (let s = 0.5; s < e.len; s += STEP) {
      const [px, pz, u, v] = nav.at(e, s, 1), up = lift(s), g = H(px, pz);
      for (const o of lanes) {
        const x = px - v * o, z = pz + u * o;
        for (const w of hash.query(x - R, z - R, x + R, z + R)) {
          if (w[4] === null ? Math.abs(up) > LEVEL : g + up + TALL < w[4] || g + up > w[5]) continue;
          const dx = w[2] - w[0], dz = w[3] - w[1], t = Math.min(1, Math.max(0, ((x - w[0]) * dx + (z - w[1]) * dz) / (dx * dx + dz * dz || 1))), deep = R - side - Math.hypot(x - w[0] - dx * t, z - w[1] - dz * t);
          if (deep <= 0) continue;
          const key = `${e.i} ${w[6]}`, had = found.get(key) || { what: w[6], street: nav.names[e.name]?.[0] || '-', e: e.i, x: 0, z: 0, up: 0, metres: 0, deep: 0, last: -1 };
          if (had.last !== s) (had.last = s), (had.metres += STEP);
          if (deep > had.deep) Object.assign(had, { deep, x: Math.round(x), z: Math.round(z), up: +up.toFixed(1) });
          found.set(key, had);
        }
      }
    }
  }
  return [...found.values()].sort((a, b) => b.deep * 3 + b.metres - a.deep * 3 - a.metres);
}

if (process.argv[1]?.endsWith('clear-way.mjs')) {
  const { graph, places, stops } = whole(), nav = new Nav().read(graph, places, stops), map = fileURLToPath(new URL(`../public/${CITY.id}/map/`, import.meta.url));
  const all = hits(nav, solids(map), G.makeHeight(readHeights(`${map}height.bin`)), +process.env.EASY || 0);
  console.log(all.length, 'on', new Set(all.map((h) => h.e)).size, 'streets');
  for (const h of all.slice(0, +process.argv[2] || 40)) console.log(h.deep.toFixed(2), `${h.metres} m`, h.street, `${h.x},${h.z}`, `up ${h.up}`, h.what);
}
