// The grounds of Πανεπιστημιούπολη: pines and scrub round the schools, their courts and car parks. One of the `sites` of Athens (ground.js); the buildings are in tools/panepistimio.mjs.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { bound, here, inside, lay, meets } from '../../world/grounds.js';
import { BUSHES, CARS, COURTS, EARTH, PARKS, TREES, VIEW } from './campus-grounds-map.js';

const Q = 1 / 50, PED = 2, PINE = 2, BUSH = 6, THICKET = 7, AREA = bound(EARTH.flat());

export function tend(c, i, j, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (!meets(AREA, ox, oz)) return;
  for (const [to, from, list] of [['scrub', ['ground', 'forest'], EARTH], [PED, ['ground', 'forest', 'scrub'], COURTS], ['lot', ['ground', 'forest', 'scrub', 'ped'], PARKS]]) for (const p of list) if (meets(bound(p), ox, oz)) lay(c, ox, oz, to, from, p);
  const own = (list, n, f) => { const out = []; for (let k = 0; k < list.length; k += n) if (here(list[k], list[k + 1], ox, oz)) f(out, Math.round((list[k] - ox) / Q), Math.round((list[k + 1] - oz) / Q), list.slice(k + 2, k + n), k / n); return out; };
  // a phone draws every second tree and every fourth bush, and one sort of those: each sort is drawn by itself there
  const trees = own(TREES, 4, (out, x, z, [kind, size], n) => { if (fine || n % 2) out.push(x, z, kind, size); }), bushes = own(BUSHES, 3, (out, x, z, [size], n) => { if (fine || !(n % 4)) out.push(x, z, fine && n % 5 ? THICKET : BUSH, size * 10); });
  const cars = own(CARS, 4, (out, x, z, [h, id]) => out.push(x, z, Math.round(h * 1000), id)), old = [], T = c.s.trees || [];
  for (let k = 0; k < T.length; k += 4) { const x = ox + T[k] * Q, z = oz + T[k + 1] * Q; if (T[k + 2] > PINE + 1 || rnd(x, z, 8) < 0.33 || !VIEW.some((p) => inside(p, x, z))) old.push(T[k], T[k + 1], T[k + 2], T[k + 3]); }
  if (old.length < T.length || trees.length || bushes.length) c.s.trees = Int16Array.from([...old, ...trees, ...bushes]);
  if (cars.length) c.raised = new Set(Array.from({ length: cars.length / 4 }, (_, k) => `${cars[k * 4]},${cars[k * 4 + 1]}`)), c.s.cars = Int32Array.from([...(c.s.cars || []), ...cars]);
}
