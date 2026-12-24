// The lights that a wet street mirrors (gleam.js): where they hang, and how bright they are.
export const LAMP = 6; // metres of reach: what has more is a street lamp, and the rest is a window or a kiosk
export const SHOWN = [[0.08, 5, 1.5], [6, 2.4, 0.05], [7, 0.1, 0.04]]; // green, amber, red

/** How high a light hangs over the pavement, from how far it reaches (see glows in chunk.worker.js). */
export const height = (reach) => (reach > 8 ? 8.6 : reach > 6.5 ? 7 : reach > LAMP ? 5.6 : 1.9);

/** What a car shows to somebody at (x, z): [x, z, height, r, g, b] for each light, written to out. Close by there are two of them, further off one will do. */
export function carLights(c, x, z, out = []) {
  out.length = 0;
  if (!(c.lights > 0.1 || c.brake > 0.1)) return out;
  const cs = Math.cos(c.h), sn = Math.sin(c.h), dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || 1, ahead = (dx * cs + dz * sn) / d, front = ahead > 0;
  const k = front ? 150 * (c.lights ?? 0) * ahead ** 3 : 9 * ((c.lights ?? 0) * 0.5 + (c.brake ?? 0) * 1.6) * Math.min(1, -ahead * 1.6), end = (c.len / 2 + 0.1) * (front ? 1 : -1);
  if (k < 0.5) return out;
  const pair = d < 34 && c.hw > 0.5, w = pair ? c.hw * 0.72 : 0, share = pair ? k : 2 * k;
  for (const s of pair ? [-1, 1] : [0]) out.push([c.x + cs * end - sn * w * s, c.z + sn * end + cs * w * s, front ? 0.66 : 0.8, ...(front ? [share, share * 0.93, share * 0.78] : [share, share * 0.03, share * 0.015])]);
  return out;
}
