// Πλατεία Κοραή in Piraeus, across Ηρώων Πολυτεχνείου from the Municipal Theatre, and the flower beds on the other side of its tram. Where everything stands, in world metres; tools/piraeus.mjs builds what is of stone and iron (after a change: node tools/more.mjs, then npm run pieces),
// and `square` lays the rest over the pieces of the map as they come in: slabs, two kiosks, benches and shrubs. The outlines of the lawns are the map's own.
import { CHUNK } from '../../../tools/grid.mjs';
import { lay } from '../../world/grounds.js';

export const BANDSTAND = [-7710, 3681], STATUE = [-7692.5, 3686];
/** A tree of the map where the first kiosk stands. */
export const FELLED = [-7728, 3648, 1.5];
/** The lawns of the square, in walls of pale stone. */
export const STONE_BEDS = [
  [[-7677.2, 3690.2], [-7688.4, 3706.4], [-7684.8, 3708.8], [-7672.6, 3691.5], [-7674.3, 3690.4]], [[-7657.4, 3669.7], [-7661.2, 3667.3], [-7673.6, 3685.5], [-7672.5, 3686.8], [-7672.3, 3689.1], [-7671.1, 3689.8]],
  [[-7728.7, 3654.8], [-7742.1, 3674.4], [-7739, 3676.5], [-7735.5, 3671.1], [-7734.6, 3670.8], [-7725, 3657.1]], [[-7687.9, 3653.5], [-7689, 3655.3], [-7666.4, 3669.7], [-7662.9, 3668.6], [-7675.6, 3660.3], [-7676.3, 3661.3]],
  [[-7701.1, 3643.7], [-7705.6, 3640.8], [-7707.4, 3643.4], [-7690.9, 3654], [-7689.7, 3652.3], [-7701.4, 3644.2]],
];
/** Those before the church, in white marble. */
export const MARBLE_BEDS = [
  [[-7665.5, 3627.7], [-7668.3, 3631.8], [-7645.3, 3646.8], [-7639.6, 3637.1], [-7648.6, 3631.1], [-7652.1, 3632.7], [-7654.2, 3632.6], [-7655.3, 3634.1]], [[-7633.7, 3638.3], [-7630.1, 3640.7], [-7619.2, 3625.3], [-7622.7, 3622.8]],
  [[-7651.9, 3608.4], [-7654.5, 3612.4], [-7644.7, 3619.4], [-7646, 3621.2], [-7645.4, 3622.9], [-7645.6, 3626.7], [-7636.3, 3632.8], [-7630, 3623.2]], [[-7687.7, 3604.6], [-7694.1, 3614], [-7672.3, 3628.8], [-7679.2, 3618], [-7678.1, 3616], [-7678.8, 3614.3], [-7678.4, 3610]],
  [[-7678.5, 3590.2], [-7685.2, 3600.4], [-7675.9, 3606], [-7672.3, 3604.5], [-7670.5, 3604.6], [-7669.3, 3602.7], [-7659.1, 3609.6], [-7656.2, 3605.8]], [[-7635.6, 3589.7], [-7638.5, 3594.1], [-7619.9, 3607.6], [-7616.7, 3603]],
];
export const GLOBES = [[-7685.9, 3600.9], [-7687.4, 3603.9], [-7678.4, 3589.6], [-7694.6, 3614.3], [-7655.6, 3605.7], [-7652.2, 3607.9], [-7639, 3637], [-7633.9, 3638.8]];
/** Metres along the kerb of the avenue, from abreast of the metro southwards. */
export const LANTERNS = [-16, -7, 9, 21], RAILINGS = [[-14, -8], [22, 30]], FLAGS = [-4.5, 19];
/** x, z, which way (see kiosks in chunk.worker.js) and how wide, in hundredths. */
const KIOSKS = [[-7726.5, 3650, 2180, 280], [-7735, 3661.1, 2180, 280]];
const BENCHES = [[-7719, 3676.5, 580], [-7701.5, 3687.5, 580], [-7697, 3657, 3720], [-7683, 3666, 3720], [-7663, 3673.5, 2150], [-7680, 3696, 5290]];
const SLABS = [[-7712, 3632, -7746, 3675, -7722, 3700, -7682, 3712, -7652, 3668], [-7677, 3566, -7705, 3606, -7640, 3651, -7610, 3612]];
const PED = 2, GROUND = 8, BENCH = 5, BUSH = 6, Q = 50;

/** Shrubs inside the walls, every few metres along them, and round the bandstand. */
function shrubs() {
  const out = [];
  for (const [beds, every] of [[STONE_BEDS, 2.6], [MARBLE_BEDS, 3.4]]) for (const r of beds) {
    const c = [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
    r.forEach((a, i) => { const b = r[(i + 1) % r.length], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / every); for (let k = 0; k < n; k++) { const p = [0, 1].map((q) => a[q] + ((b[q] - a[q]) * (k + 0.5)) / n), l = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1; out.push([p[0] + ((c[0] - p[0]) / l) * 0.95, p[1] + ((c[1] - p[1]) / l) * 0.95, 60 + ((i * 7 + k * 13) % 5) * 9]); } });
  }
  for (let k = 0; k < 8; k++) if (k !== 2 && k !== 3) out.push([BANDSTAND[0] + 4.9 * Math.cos((k * Math.PI) / 4), BANDSTAND[1] + 4.9 * Math.sin((k * Math.PI) / 4), 80]);
  return out;
}
/** Changes a piece of the map as it comes in. */
export function square(c, ox, oz) {
  if (ox > -7600 || ox + CHUNK < -7760 || oz > 3720 || oz + CHUNK < 3560) return;
  const mine = ([x, z]) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK, at = ([x, z]) => [Math.round((x - ox) * Q), Math.round((z - oz) * Q)];
  for (const poly of SLABS) lay(c, ox, oz, PED, [GROUND], poly);
  c.s.trees = Int16Array.from([...(c.s.trees || []), ...shrubs().filter(mine).flatMap((b) => [...at(b), BUSH, b[2]])]);
  c.s.stuff = Int16Array.from([...(c.s.stuff || []), ...BENCHES.filter(mine).flatMap((b) => [...at(b), b[2] > 3141 ? b[2] - 6283 : b[2], BENCH])]);
  c.kiosks = [...(c.kiosks || []), ...KIOSKS.filter(mine).map((k) => [...at(k), k[2], k[3]])];
}
