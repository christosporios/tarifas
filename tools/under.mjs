// A house under a raised road: its roof stays under the road. Measured from the air it is as high as the road above it, and a guess may be too high as well, and then the edge of the roof lies across the lanes.
import { pointInRing } from './grid.mjs';
import { liftAt } from '../src/game/decks.js';

const THICK = 1.3, LOW = 2.2, STEP = 3; // metres: from the road down to where there is room for a roof, no house is lower than this, and from one place that we look at to the next

/** Makes the houses ({ rings, height }) lower that are too high for the road over them. Returns how many. H: how high the ground is. */
export function under(nav, H, houses) {
  const done = new Set(), hash = new Map(), key = (x, z) => Math.floor(x / 50) + '_' + Math.floor(z / 50);
  for (const b of houses) {
    const xs = b.rings[0].map((p) => p[0]), zs = b.rings[0].map((p) => p[1]), [x0, z0, x1, z1] = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], foot = Math.min(...b.rings[0].map(([x, z]) => H(x, z)));
    for (let i = Math.floor(x0 / 50); i <= Math.floor(x1 / 50); i++) for (let j = Math.floor(z0 / 50); j <= Math.floor(z1 / 50); j++) { const k = i + '_' + j; hash.has(k) || hash.set(k, []); hash.get(k).push({ b, foot }); }
  }
  for (const e of nav.edges) {
    if (!e?.cum || !e.up || e.cls > 8) continue;
    for (let s = 0; s <= e.len; s += STEP) {
      const up = liftAt(e, s);
      if (up < LOW) continue;
      const [x, z, dx, dz] = nav.at(e, s);
      for (const o of [-0.9, -0.45, 0, 0.45, 0.9]) {
        const at = [x - dz * o * e.hw, z + dx * o * e.hw];
        for (const { b, foot } of hash.get(key(...at)) || []) {
          const room = Math.max(LOW, H(...at) + up - THICK - foot);
          if (b.height > room && pointInRing(...at, b.rings[0])) (b.height = Math.floor(room * 10) / 10), done.add(b);
        }
      }
    }
  }
  return done.size;
}
