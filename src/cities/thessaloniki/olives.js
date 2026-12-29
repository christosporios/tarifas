// The row of old olive trees on the lawn before the shop halls of the Fair, Αγγελάκη. The map has other trees there, too few and too tall. The game has no olive: a small privet comes nearest, low, evergreen and without fruit.
import { CHUNK, rnd } from '../../../tools/geo.mjs';

const PRIVET = 8, FIRST = 388, LAST = 552, APART = 11.5; // metres; counted on photographs of 2026
/** Where the halls end towards the street. */
const front = (z) => 1086.7 - (z - 382.8) * 0.1035;
const ROW = Array.from({ length: Math.floor((LAST - FIRST) / APART) + 1 }, (_, k) => { const z = FIRST + k * APART + rnd(k, 1, 77) * 2; return [front(z) - 8 - rnd(k, 2, 77) * 1.5, z, 78 + Math.round(rnd(k, 3, 77) * 18)]; });

/** Changes a piece of the map as it comes in. */
export function tend(c) {
  if (c.ox > front(FIRST) || c.ox + CHUNK < front(LAST) - 16 || c.oz > LAST || c.oz + CHUNK < FIRST) return;
  const T = [...(c.s.trees || [])], kept = T.filter((_, k) => { const q = k - (k % 4), x = c.ox + T[q] / 50, z = c.oz + T[q + 1] / 50; return z < FIRST - 3 || z > LAST + 3 || x > front(z) + 1 || x < front(z) - 14; });
  const mine = ROW.filter(([x, z]) => x >= c.ox && x < c.ox + CHUNK && z >= c.oz && z < c.oz + CHUNK);
  c.s.trees = Int16Array.from([...kept, ...mine.flatMap(([x, z, size]) => [Math.round((x - c.ox) * 50), Math.round((z - c.oz) * 50), PRIVET, size])]);
}
