// The slopes of Υμηττός beside its ring road. OpenStreetMap has no woods on many of them, and the map had lawns there, as green as a park: in reality pines stand everywhere between dry bushes, right up to the road (photographs from the air).
//   node tools/hillside.mjs        after everything that paves or plants, before roadside.mjs; works on public/attica as it is, and once
import fs from 'node:fs';
import { CHUNK, Hash, rnd, X0, Z0 } from './geo.mjs';
import { far, Town, whole } from './halfup.mjs';
import { houses } from './lonely.mjs';
import { inTriangles, open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';

const Q = 50, NEAR = 170, APART = 10, TOWN = 20, BESIDE = 4.5, WALL = 5, SHARE = 0.62; // metres from the road that are its slopes, from tree to tree, how many houses a square with gardens has, metres from a street and from a house to a tree, and how many of the places have one
const [PINE, CYPRESS, BUSH] = [2, 3, 6], nav = whole(), walls = houses(new Town()), ring = new Hash(50), names = new Set(), sum = { squares: 0, trees: 0 };
for (const e of nav.edges) if (e && e.cls === 0 && /^Περιφερειακή Υμηττού$/.test(nav.names[e.name]?.[0] || '')) for (let s = 0; s < e.len; s += 20) {
  const [x, z] = nav.at(e, s);
  ring.insert(x, z, x, z, [x, z]);
  for (const u of [-NEAR, 0, NEAR]) for (const v of [-NEAR, 0, NEAR]) names.add(`${Math.floor((x + u - X0) / CHUNK)}_${Math.floor((z + v - Z0) / CHUNK)}`);
}
const near = (x, z) => [...ring.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)].some(([a, b]) => Math.hypot(a - x, b - z) < NEAR);
const free = (x, z) => [...nav.hash.query(x - 16, z - 16, x + 16, z + 16)].every(({ e, k }) => { const d = far(x, z, e.pts[k - 1], e.pts[k]); return d > e.hw + (e.walk || 0) + BESIDE || (e.roof !== undefined && e.up && Math.min(...e.up) < -6 && liftAt(e, e.len / 2) < -6); }) && [...walls.query(x - WALL, z - WALL, x + WALL, z + WALL)].every(([a, b]) => far(x, z, a, b) > WALL);
for (const name of names) {
  const f = inPublic(`attica/c/${name}.bin`);
  if (!fs.existsSync(f)) continue;
  const c = open(f), [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (c.hillside || (c.nb || 0) > TOWN) continue;
  const green = ['grass', 'ground'].map((l) => [c.s[`${l}P`], c.s[`${l}I`]]).filter(([P]) => P?.length), had = c.s.trees || [], trees = [...had], known = new Hash(12);
  for (let k = 0; k < had.length; k += 4) known.insert(ox + had[k] / Q, oz + had[k + 1] / Q, ox + had[k] / Q, oz + had[k + 1] / Q, [ox + had[k] / Q, oz + had[k + 1] / Q]);
  for (let u = 0; u < CHUNK; u += APART) for (let v = 0; v < CHUNK; v += APART) {
    const r = (k) => rnd(Math.round(ox + u), Math.round(oz + v), k), x = ox + u + r(1) * APART, z = oz + v + r(2) * APART, a = (x - ox) * Q, b = (z - oz) * Q;
    if (r(3) > SHARE || a < 20 || b < 20 || a > CHUNK * Q - 20 || b > CHUNK * Q - 20 || !near(x, z) || !green.some(([P, I]) => inTriangles(P, I, a, b)) || !free(x, z) || [...known.query(x - 4, z - 4, x + 4, z + 4)].some(([p, q]) => Math.hypot(p - x, q - z) < 4)) continue;
    const q = r(4), kind = q < 0.58 ? PINE : q < 0.7 ? CYPRESS : BUSH;
    trees.push(Math.round(a), Math.round(b), kind, Math.round((0.7 + 0.5 * r(5)) * 100)), sum.trees++;
  }
  // what was a lawn is dry earth with scrub
  const P = [...(c.s.scrubP || [])], I = [...(c.s.scrubI || [])], n = P.length / 2;
  if (c.s.grassP?.length) { P.push(...c.s.grassP), I.push(...[...c.s.grassI].map((v) => v + n)), delete c.s.grassP, delete c.s.grassI, (c.s.scrubP = Int16Array.from(P)), (c.s.scrubI = Uint16Array.from(I)); }
  (c.s.trees = Int16Array.from(trees)), (c.hillside = 1), write(f, c), sum.squares++;
}
console.log(JSON.stringify(sum));
