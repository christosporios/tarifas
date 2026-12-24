// What moves about a vehicle besides the whole of it: the wheels turn, those in front steer, and the body dips and leans on its springs.
import { BASE } from '../game/flow.js';
import { turn } from './track.js';

export const SPRUNG = 70; // metres: further away nobody sees what the body does on its springs, or where the front wheels point
/** The body of a car on its springs, and where its front wheels point: all of it follows from how it moves. */
export function sway(c, dt) {
  const v = c.v || 0, b = (c.body ??= { h: c.h, v, a: 0, dip: 0, roll: 0, down: 0, out: 0, steer: 0 }), t = Math.min(dt, 0.1);
  if (!(t > 0)) return b;
  const rate = Math.max(-1.5, Math.min(1.5, turn(c.h - b.h) / dt)), soft = 0.007; // radians for every metre per second and second: twice what a real one gives
  b.a += (Math.max(-6, Math.min(6, (v - b.v) / dt)) - b.a) * Math.min(1, t * 9);
  b.down += ((-b.a * soft - b.dip) * 70 - b.down * 8) * t;
  b.out += ((v * rate * soft - b.roll) * 70 - b.out * 8) * t;
  (b.dip += b.down * t), (b.roll += b.out * t);
  if (v > 0.4) b.steer += (Math.max(-0.55, Math.min(0.55, Math.atan((BASE[c.kind] * rate) / Math.max(v, 1)))) - b.steer) * Math.min(1, t * 8); // whoever stops in a bend leaves them as they are
  (b.h = c.h), (b.v = v);
  return b;
}
export const STIFF = { dip: 0, roll: 0, steer: 0 };

// All of it goes to the shader in the two numbers that say whether its lamps are lit, or every instance would need another attribute: the parked cars as well, that never do any of it.
const STEER = 400, SWAY = 3000, MOST = 127, WIDE = 256;
const whole = (v, k) => Math.max(-MOST, Math.min(MOST, Math.round(v * k)));
/** The first two numbers of iState. Radians: to the right, nose down, and to the left as in a bend to the right. */
export const pack = (lights, brake, steer, dip, roll) => [lights + 2 * Math.round(steer * STEER), brake + 2 * (whole(dip, SWAY) + WIDE * whole(roll, SWAY))];
export const TURNS = {
  normal: `vec3 objectNormal = normal; bool rolls = abs(hub.z) > .5;
    float cs = cos(iState.z), sn = sin(iState.z), ahead = rolls && hub.x > 0. ? floor(iState.x * .5) / ${STEER}. : 0., cd = cos(ahead), sd = sin(ahead);
    float both = floor(iState.y * .5), roll = floor((both + ${WIDE / 2}.) / ${WIDE}.), dip = (both - ${WIDE}. * roll) / ${SWAY}.; roll /= ${SWAY}.;
    if (rolls) objectNormal.xy = mat2(cs, -sn, sn, cs) * objectNormal.xy, objectNormal.xz = mat2(cd, sd, -sd, cd) * objectNormal.xz;
    else objectNormal += vec3(dip * normal.y, roll * normal.z - dip * normal.x, -roll * normal.y);`,
  // before anything else, and after everything else
  wheels: `if (rolls) transformed.xy = mat2(cs, -sn, sn, cs) * (transformed.xy - hub.xy), transformed.z -= hub.z, transformed.xz = mat2(cd, sd, -sd, cd) * transformed.xz, transformed += hub;`,
  body: `if (!rolls) { vec3 q = transformed - vec3(0., .35, 0.); transformed += vec3(dip * q.y, roll * q.z - dip * q.x, -roll * q.y); }`,
  state: 'vec4(mod(iState.xy, 2.), iState.zw)',
};
