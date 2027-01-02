// Where a street went up (tools/evenly.mjs) the traffic lights on the ground below it are gone (tools/patch.mjs), and whoever waits up there would wait for a light that is not there. This hangs them again:
// across the junction, at the edge of the road up there, where the first at the line sees them. Those of streets on the ground as well.
//   node tools/uplights.mjs        some seconds, and may run as often as one likes. After tools/rehang.mjs, before tools/relight.mjs
import { whole, write } from './halfup.mjs';
import { facing, hang, Pieces, sees, standing } from './middles.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';

const Q = 50, OFF = 0.35, NEAR = 50, ACROSS = 12, LEVEL = 1.5; // stored units per metre; metres: from the edge of the road, as far away a light still counts, how far ahead it is best, and another street so much higher or lower is no neighbour

const nav = whole(), pieces = new Pieces(), count = { stops: 0, up: 0, ground: 0, atLine: 0 };
for (const stop of nav.stops) {
  const [x, z, dx, dz] = nav.at(stop.e, stop.s, stop.dir), high = liftAt(stop.e, stop.s), lights = standing(x, z, pieces).filter((l) => l[3] === stop.cl && Math.hypot(l[0] - x, l[1] - z) < NEAR && facing(nav, stop, l[2]));
  for (const ph of stop.lights || [stop.ph]) {
    if (lights.some((l) => l[4] === ph) || !pieces.within(x, z, x, z).some((p) => p.file.includes('/attica/'))) continue;
    count.stops++;
    /** What is beside a place on this level: how far from the edge of the nearest road, and how high that is. */
    const beside = (u, v) => { let best = [99, high]; for (const { e } of nav.hash.query(u - 12, v - 12, u + 12, v + 12)) { const [d, s] = onStreet(e, u, v), up = liftAt(e, s); if (Math.abs(up - high) < LEVEL && d - e.hw < best[0]) best = [d - e.hw, up]; } return best; };
    let best = null;
    for (let on = 2; on <= 30; on++) for (let o = -16; o <= 16; o += 0.5) {
      const u = x + dx * on - dz * o, v = z + dz * on + dx * o, n = sees(nav, stop, u, v).length;
      if (!n) continue;
      const cost = Math.abs(on - ACROSS) + Math.abs(o) - 12 * n;
      if (best && cost >= best.cost) continue;
      const [edge, up] = beside(u, v);
      if (edge >= OFF - 0.1 && edge <= OFF + 0.45 && !lights.some((l) => Math.hypot(l[0] - u, l[1] - v) < 0.6)) best = { cost, u, v, up };
    }
    if (!best) { const o = stop.e.hw + OFF; (best = { u: x - dz * o, v: z + dx * o, up: high }), count.atLine++; }
    const a = Math.atan2(-dz, -dx), { u, v, up } = best;
    if (Math.abs(up) < 0.25) { hang(pieces, u, v, a, stop.cl, ph), count.ground++; continue; }
    for (const p of pieces.within(u, v, u, v)) {
      const S = p.c.s;
      (S.signals = Int16Array.from([...(S.signals || []), Math.round((u - p.ox) * Q), Math.round((v - p.oz) * Q), Math.round(a * 1000), stop.cl, ph])), (S.signalUp = Int16Array.from([...(S.signalUp || []), Math.round(up * 100)]));
      pieces.changed.add(p);
    }
    count.up++;
  }
}
if (!process.env.DRY) for (const { file, c } of pieces.changed) write(file, c);
console.log('stops without a light:', JSON.stringify(count), 'in', pieces.changed.size, 'pieces');
