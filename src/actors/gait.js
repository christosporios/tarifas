// How people walk. Two things make it look right: how often somebody steps follows from how far they have really come, whatever moves them, and
// a foot on the ground stays where it is while the body goes on over it. Hips, knees and feet are worked out from where the feet have to be.
// Lengths are those of the standing figure in people.js, which is 1.75 metres tall.
const HIP = 0.92, KNEE = 0.48, ANKLE = 0.07, THIGH = HIP - KNEE, SHIN = KNEE - ANKLE, LEG = THIGH + SHIN - 0.0003;
const HEEL = -0.06, BALL = 0.11; // where a foot touches the ground, seen from the ankle
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(Math.max(v, a), b), ease = (t) => t * t * (3 - 2 * t);

/** Metres from one footprint to the next at this speed: who walks faster takes longer steps, and more of them. */
export const span = (v, skirt) => clamp(Math.sqrt(0.36 * v), 0.42, 1.15) * (skirt ? 0.8 : 1);

/** Call it after somebody has been moved, once for every picture: their feet follow. phase: where in the two steps they are, stride: how much their limbs swing, reach: how far two steps go. */
export function walk(p, dt) {
  const dx = p.x - (p.wasX ?? p.x), dz = p.z - (p.wasZ ?? p.z), all = Math.hypot(dx, dz), d = all > 2 || !(dt > 0) ? 0 : all; // further than that: they have been put there
  (p.wasX = p.x), (p.wasZ = p.z);
  if (!(dt > 0)) return;
  const v = Math.min(d / dt, 5), size = p.look.size;
  p.pace = (p.pace ?? v) + (v - (p.pace ?? v)) * Math.min(1, dt * 7);
  const far = 2 * span(p.pace, p.look.kind[2] === 1) * size;
  p.stride += ((v > 0.1 ? 1 : 0) - p.stride) * Math.min(1, dt * 8);
  p.reach = far / size;
  // backwards as well. Who has just stopped still puts the foot down
  p.phase += v > 0.1 ? (Math.min(d, 5 * dt) / far) * TAU * (dx * Math.cos(p.h) + dz * Math.sin(p.h) < -0.3 * d ? -1 : 1) : p.stride > 0.05 ? dt * 5 : 0;
}

/** Where the ankle of one foot is, and how the foot is turned (the toes up is positive), seen from under the hip. f: from 0, when the heel comes down, to 1. down: how much of that it is on the ground. */
function foot(f, far, down, s, out) {
  const front = far * down * 0.4, hit = 0.36 * s * Math.min(1, far), off = 1.1 * s * Math.min(1, far); // more of the way is behind the body than ahead of it
  const lay = (g, turn) => { // on the ground, turning over the heel or over the ball of the foot
    const x = front - far * g, c = Math.cos(turn), n = Math.sin(turn), at = turn > 0 ? HEEL : BALL;
    out[0] = (x + at - at * c - ANKLE * n) * s, out[1] = ANKLE * c - at * n, out[2] = turn;
  };
  const turned = (t) => (t < 0.22 ? hit * (1 - ease(t / 0.22)) : t > 0.5 ? -off * ((t - 0.5) / 0.5) ** 2 : 0);
  if (f < down) return lay(f, turned(f / down));
  // through the air: on from where it left, and down to where it will touch, without a jolt at either end
  const u = (f - down) / (1 - down), u2 = u * u, u3 = u2 * u, slope = -far * (1 - down) * s * 0.55;
  lay(down, -off);
  const [x1, y1] = out;
  lay(0, hit);
  const [x0, y0] = out, run = clamp((0.62 - down) / 0.2, 0, 1);
  out[0] = (2 * u3 - 3 * u2 + 1) * x1 + (u3 - 2 * u2 + u) * slope + (3 * u2 - 2 * u3) * x0 + (u3 - u2) * slope;
  out[1] = y1 + (y0 - y1) * ease(u) + (0.075 + 0.17 * run) * s * Math.sin(Math.PI * u ** 0.75);
  out[2] = -off + (off + hit) * ease(clamp(u / 0.75, 0, 1));
}

const at = [0, 0, 0];
/** What the picture needs: thigh and knee of the left leg and of the right one, both ankles, how much lower than standing the body is, how far the right arm swings and how much the elbows bend. */
export function pose(p, out) {
  const s = Math.min(1, p.stride || 0), far = p.reach || 0, run = running(p), down = 0.62 - 0.22 * run, phase = p.phase || 0, f = phase / TAU - 0.25; // the left heel comes down where the right arm is furthest ahead
  out[6] = sink(p);
  for (let k = 0; k < 2; k++) {
    foot((((f + k * 0.5) % 1) + 1) % 1, far, down, s, at);
    const x = at[0], y = HIP + out[6] - at[1], d = Math.min(Math.hypot(x, y), LEG);
    const thigh = Math.atan2(x, y) + Math.acos(clamp((THIGH ** 2 + d * d - SHIN ** 2) / (2 * THIGH * d), -1, 1)), knee = Math.PI - Math.acos(clamp((THIGH ** 2 + SHIN ** 2 - d * d) / (2 * THIGH * SHIN), -1, 1));
    (out[k * 2] = thigh), (out[k * 2 + 1] = knee), (out[4 + k] = at[2] - thigh + knee);
  }
  out[7] = Math.sin(phase) * s * (p.reach === undefined ? 0.5 : Math.min(0.75, far * 0.36));
  out[8] = s * (0.24 + run);
  return out;
}
const running = (p) => clamp(((p.pace || 0) - 1.7) / 1.2, 0, 1);
/** Lowest with both feet on the ground, highest over a straight leg. Whatever somebody wears on the head goes with it. */
export function sink(p) {
  const s = Math.min(1, p.stride || 0), far = Math.min(p.reach || 0, 1.8), run = running(p); // who runs is lowest in the middle of a step
  return -s * (0.004 + far * far * (0.0157 + (0.012 - 0.019 * run) * Math.cos(2 * (p.phase || 0) - Math.PI - 0.6)));
}
