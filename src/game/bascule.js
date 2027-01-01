// A bridge whose road opens for a ship, as Tower Bridge does. When, and how far it is open, follows from the time alone, as with the traffic lights
// and the trams, so that every page and the server see the same. Its own lights are green for as long as it stays shut.
import { ROADS } from '#here';
import { rnd } from '../../tools/grid.mjs';

const B = ROADS.bascule || null; // { lights: [[x, z], …], span: [from, to], the middle of the road at both hinges, every: seconds from one opening to the next, more or less; 0 for never }
const own = new Set(); // the groups of lights before it
/** Seconds: amber, until the last car is off, up, open, down, and until the lights are green again. */
export const STEPS = { amber: 3, clear: 19, up: 13, open: 22, down: 13, after: 3 };
export const LASTS = Object.values(STEPS).reduce((s, v) => s + v, 0);
const [F, T] = B?.span || [], LONG = B ? Math.hypot(T[0] - F[0], T[1] - F[1]) : 0, UX = B ? (T[0] - F[0]) / LONG : 0, UZ = B ? (T[1] - F[1]) / LONG : 0;
/** The moving part: where it begins, which way it goes, how long it is. */
export const SPAN = B && { x: F[0], z: F[1], dx: UX, dz: UZ, long: LONG };
/** How far along the moving part a place is, and how far to the side, also before and behind it. */
export const by = (x, z) => [(x - SPAN.x) * SPAN.dx + (z - SPAN.z) * SPAN.dz, (z - SPAN.z) * SPAN.dx - (x - SPAN.x) * SPAN.dz];
/** Is it on the moving part? */
export function onSpan(x, z, wide = 6) {
  if (!SPAN) return false;
  const [s, o] = by(x, z);
  return s > 0 && s < SPAN.long && Math.abs(o) < wide;
}
let asked = null; // when somebody who tries it out has had it opened: on that page alone

/** Takes the lights of a street corner as those of the bridge, if they are. */
export const claim = B ? (x, z, cl) => cl && B.lights.some(([u, w]) => Math.hypot(u - x, w - z) < 12) && own.add(cl) : () => {};
/** Seconds since the lights went amber for the ship that is on now, or less than nothing until the next. */
export function since(t) {
  if (asked !== null && t - asked < LASTS) return t - asked;
  if (!B?.every) return -Infinity;
  const k = Math.floor(t / B.every), from = starts(k);
  return t - from < LASTS ? t - from : t - starts(k + 1);
}
const starts = (k) => k * B.every + rnd(k, 941) * (B.every - LASTS - 60) + 30;
/** The ship that is nearest to the bridge now: seconds since its lights went amber (or until then, less than nothing), and whether she leaves town. Every other one comes in, and lies above the bridge until the next time. */
export function passing(t) {
  if (asked !== null) return [t - asked, true];
  if (!B?.every) return [-Infinity, true];
  const mid = LASTS / 2, k = Math.floor(t / B.every);
  return [k - 1, k, k + 1].map((n) => [t - starts(n), n % 2 === 0]).sort((a, b) => Math.abs(a[0] - mid) - Math.abs(b[0] - mid))[0];
}
export const ask = (t) => void (asked = t);
/** 0 shut, 1 open as far as it goes. */
export function open(t) {
  const s = since(t) - STEPS.amber - STEPS.clear;
  if (s <= 0 || s >= STEPS.up + STEPS.open + STEPS.down) return 0;
  const k = Math.min(1, s / STEPS.up, (STEPS.up + STEPS.open + STEPS.down - s) / STEPS.down);
  return k * k * (3 - 2 * k);
}
/** Nobody may be on the moving part any more, and nobody can get onto it. */
export const shutOff = (t) => { const s = since(t); return s >= STEPS.amber + STEPS.clear && s < LASTS - STEPS.after; };
/** What its lights show, or null if these are none of its own. */
export function bridgeLight(cl, t) {
  if (!own.size || !own.has(cl)) return null;
  const s = since(t);
  return s < 0 || s >= LASTS ? 0 : s < STEPS.amber ? 1 : 2;
}
