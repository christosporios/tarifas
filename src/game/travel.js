// How those who travel get over the road before the terminal: src/street/travellers.js.
const COMES = 24, CLOSE = 7; // metres: so near a car that drives towards them keeps them at the kerb, and so near any that moves

/** How far along its way from a to b somebody is who has gone d metres of it; and whether that is all of it. */
export const step = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return d >= l ? [b[0], b[1], true] : [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l, false]; };
/** Whether a car keeps somebody at the kerb who wants to go from a to b: it is close to their way, or drives towards it. */
export function keeps(a, b, c) {
  const x = (a[0] + b[0]) / 2 - c.x, z = (a[1] + b[1]) / 2 - c.z, d = Math.hypot(x, z), v = Math.abs(c.v || 0);
  if (v < 0.4) return false;
  return d < CLOSE || (d < COMES && Math.cos(c.h) * x + Math.sin(c.h) * z > 0);
}
