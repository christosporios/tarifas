// When aeroplanes land and take off on the runway of a city, and where each is then: numbers only. Drawn by src/street/flights.js.
export const EVERY = 160, TOUCH = 100, ROLL = 152; // seconds: from one to the next, when the one that lands has its wheels down, and when the other lets go of its brakes
const VREF = 70, GLIDE = Math.tan((3 * Math.PI) / 180), SLOW = 2, TAXI = 14; // m/s, the slope one comes in on, m/s²
export const DOWN = 400; // metres from the threshold to where the wheels touch
const PUSH = 2.3, OFF = 78, CLIMB = 11, R = 60, ACROSS = 180, ON = 70; // m/s², m/s, m/s upwards; metres: how tight one turns, from the runway to the taxiway beside it, and where the take-off starts
const OUT = (VREF - TAXI) / SLOW, EXIT = DOWN + ((VREF + TAXI) / 2) * OUT, TURN = (Math.PI / 2) * R, WAY = 2 * TURN + ACROSS - 2 * R, GONE = 90; // seconds on the taxiway until it is out of sight behind the others
const LIFT = OFF / PUSH, UPON = ON + (OFF * LIFT) / 2;

/** From the runway to the taxiway, or back: q metres along that bend: [along, to the left, heading to the left]. */
function bend(q) {
  if (q < TURN) { const a = q / R; return [Math.sin(a) * R, (1 - Math.cos(a)) * R, a]; }
  if (q < WAY - TURN) return [R, R + q - TURN, Math.PI / 2];
  if (q < WAY) { const a = (q - WAY + TURN) / R; return [R * Math.cos(a), ACROSS - R + Math.sin(a) * R, Math.PI / 2 + a]; }
  return [-(q - WAY), ACROSS, Math.PI];
}
/** Where the one that lands is, t seconds after its wheels touch: along the runway from the threshold, to its left, height, which way it looks (to the left), its nose up; gear: wheels out. Null when there is none. */
export function landing(t) {
  if (t < -TOUCH || t > OUT + WAY / TAXI + GONE) return null;
  if (t < 0) { const b = -t; return { s: DOWN + VREF * t, left: 0, up: b > 6 ? VREF * GLIDE * (b - 2.2) : 0.225 * b * b + 0.97 * b, turn: 0, nose: b > 6 ? 0.045 : 0.045 + 0.04 * (1 - b / 6), gear: true, v: VREF, power: 0.35 }; }
  if (t < OUT) return { s: DOWN + VREF * t - (SLOW / 2) * t * t, left: 0, up: 0, turn: 0, nose: 0.085 * Math.max(0, 1 - t / 3), gear: true, v: VREF - SLOW * t, power: t > 2 && t < 14 ? 0.8 : 0.15 };
  const [s, left, turn] = bend((t - OUT) * TAXI);
  return { s: EXIT + s, left, up: 0, turn, nose: 0, gear: true, v: TAXI, power: 0.12 };
}
/** The same for the one that leaves, t seconds after it lets go of its brakes. */
export function leaving(t) {
  const wait = 6, came = WAY / TAXI, y = t - LIFT;
  if (t < -wait - came - 40 || t > LIFT + 75) return null;
  if (t < 0) { // it comes along the taxiway from behind and turns on to the runway: the same bend, seen from its other end
    const q = Math.max(0, -t - wait) * TAXI, [s, left, turn] = bend(q);
    return { s: ON - s, left, up: 0, turn: -turn, nose: 0, gear: true, v: -t > wait ? TAXI : 0, power: t > -4 ? 0.7 : 0.12 };
  }
  if (y < 0) return { s: ON + (PUSH / 2) * t * t, left: 0, up: 0, turn: 0, nose: 0.16 * Math.max(0, 1 + y / 3), gear: true, v: PUSH * t, power: 1 };
  return { s: UPON + OFF * y, left: 0, up: CLIMB * (y - 2.5 * (1 - Math.exp(-y / 2.5))), turn: 0, nose: 0.16 + 0.05 * Math.min(1, y / 4), gear: y < 7, v: OFF, power: 1 };
}
/** Who is in the air or on the runway at a time in seconds: [which flight, what of it]. */
export function aloft(now) {
  const n = Math.floor(now / EVERY), out = [];
  for (let k = n - 1; k <= n + 1; k++) {
    const t = now - k * EVERY, a = landing(t - TOUCH), b = leaving(t - ROLL);
    a && out.push([k * 2, a]), b && out.push([k * 2 + 1, b]);
  }
  return out;
}

