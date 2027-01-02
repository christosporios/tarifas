// The streets of London where each house has a colour of its own: Portobello Road and Lancaster Road, the small streets behind Notting Hill Gate, Chelsea's Bywater and Godfrey Street, Chalcot Crescent, Kelly Street,
// and the market end of Camden. The middle of each street as OpenStreetMap has it, in metres, and how many of its small old houses are painted. The colours are of the kind that is there, not those of single houses.
import { rnd } from '../../../tools/grid.mjs';

const NEAR = 24; // metres from the middle of the street to that of a house on it
const ROWS = [
  [0.75, [2680, -122], [2717, -112], [2947, -272], [3056, -396], [3135, -490], [3163, -568], [3191, -657], [3239, -753], [3281, -837], [3330, -926], [3387, -1067], [3434, -1156], [3517, -1229]],
  [0.7, [3727, -665], [3619, -727], [3552, -750], [3483, -770], [3403, -797], [3281, -837], [3113, -901]], [0.8, [3007, -323], [2912, -395]],
  [0.85, [2821, 217], [2690, 169], [2602, 137], [2578, 208], [2565, 250]], [0.85, [2578, 208], [2665, 240], [2751, 270]], [0.85, [2651, 281], [2690, 169]], [0.85, [2730, 184], [2706, 255]], [0.85, [2615, 221], [2640, 151]],
  [0.9, [352, 2172], [313, 2272]], [0.8, [552, 2162], [526, 2306], [532, 2325]], [0.8, [592, 2348], [532, 2325], [499, 2388]],
  [0.8, [-122, -3311], [-215, -3365], [-198, -3393], [-197, -3439]], [0.9, [-1202, -3972], [-1104, -3962], [-1046, -4019]],
  [0.5, [-1201, -3098], [-1157, -3192], [-1125, -3243], [-1067, -3352], [-1033, -3411], [-972, -3478]], [0.6, [-917, -3214], [-996, -3258], [-1089, -3310]],
];
const COLOURS = [0xe9b9b4, 0xf0d58a, 0x9fc3d4, 0xb9d3b0, 0xe8a27c, 0xc9b6d8, 0xf3ecdc, 0x7fa7b8, 0xe7cfa6, 0xd98a86, 0x8fb39a, 0xf6f3ea, 0xe5c04f, 0x6f8fb0];
const off = (x, z, [ax, az], [bx, bz]) => { const u = bx - ax, v = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1))); return Math.hypot(ax + u * t - x, az + v * t - z); };

/** The colour of a small old house whose middle is at x, z; nothing where houses are left as they are. */
export function painted(x, z, seed) {
  const row = ROWS.find(([, ...p]) => p.some((a, i) => i && off(x, z, p[i - 1], a) < NEAR));
  return row && rnd(seed, 871) < row[0] ? COLOURS[Math.floor(rnd(seed, 872) * COLOURS.length)] : undefined;
}
