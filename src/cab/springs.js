// What the road does to the body of the cab. The wheels follow the road, and the body stands on them on springs: it sinks into a dip, comes up after it and settles, and over a crest it goes on for a
// moment where it was going. There it gets light, and on a sharp one the wheels leave the ground. On an even road, uphill too, nothing of this moves.
// This is only how the ride looks and feels: where the cab is, how it pulls, turns and brakes is in drive.js and knows nothing of it.
const G = 9.81;
export const HALF = 1.35; // metres from the middle to an axle
const STEP = 1 / 240; // seconds: the same small steps at any frame rate
const HEAVE = [52, 8], NOD = [66, 10], SWAY = [100, 13]; // springs and dampers: up and down, nose and tail, side to side. The body gives way once and has settled: with less damping it floats like a boat
const ROOM = 0.1, STOP = 400; // metres that the springs give way before the rubber stops, and how hard those are
const FAST = { y: 2.4, p: 1, r: 0.8 }; // m/s and radians a second: no bump sets it going faster. That is half a second in the air at the most: nobody wants to fly for long
const STEEP = 0.32; // no street is steeper, see tools/gentle.mjs
const LOST = 1.5; // metres in one picture: that is no bump but another place
// Streets on a map are smoother than in life: most bumps would move a real cab by a centimetre, and nobody would see it. So small ones show more than they do, and big ones no more than these.
const MORE = 2, MOST = { up: 0.42, down: 0.13, nod: 0.085, sway: 0.06 }; // metres and radians
const shown = (v, most) => (v * MORE) / (1 + (Math.abs(v) * MORE) / most);
const SOFT = 16; // how fast that comes, and the driver's seat follows, a second

export class Springs {
  constructor() { this.set(0, 0, 0); }

  /** At rest on the road. nose, tail: how high it is under the axles. side: how much it rises to the right, in radians. */
  set(nose, tail, side) {
    Object.assign(this, { nose, tail, side });
    this.slopes = null; // how much each of these three has changed with every metre: that shows when the cab moves
    this.y = this.p = this.r = this.vy = this.vp = this.vr = 0; // how far the body is from where it would be at rest: up, nose up, right side up
    this.extra = { up: 0, nod: 0, sway: 0 }; // what one sees beyond that
    this.up = this.nod = this.sway = 0; // and both together
    this.push = 0; // what the seat does to the driver beyond their weight, m/s²
    this.seat = 0; // and how far that presses them into it, metres
    this.air = 0; // seconds since a wheel has touched the road
    this.thud = 0; // how hard the body has just come down on the stops, m/s
  }

  /** The road under the axles is now so high, without a kerb. step: how much of a kerb each of them has just gone up or down. moved: metres since the last time. */
  update(dt, nose, tail, side, step = [0, 0], moved = 1) {
    if (!(dt > 0)) return;
    if (dt >= 1 || !(Math.abs(nose - this.nose) + Math.abs(tail - this.tail) < LOST)) return this.set(nose, tail, side);
    // what no slope can explain is a step in the road, like a kerb: the wheels are up at once, and the body stays where it was
    const most = STEEP * moved + 0.002, jump = (to, from) => to - from - Math.min(most, Math.max(-most, to - from));
    const jn = jump(nose, this.nose), jt = jump(tail, this.tail), js = jump(side, this.side);
    if (moved > 1e-4) {
      // the body goes on as fast as it went up or down, so where the road turns down it comes up from it, and the other way round. Only bumps count: not that the cab brakes on a hill
      const { slopes: was } = this, v = moved / dt, now = [nose - this.nose - jn, tail - this.tail - jt, side - this.side - js].map((d) => d / moved);
      if (was) {
        const [a, b, r] = now.map((k, i) => (k - was[i]) * v);
        const hold = (k, v) => Math.min(FAST[k], Math.max(-FAST[k], v));
        (this.vy = hold('y', this.vy - (a + b) / 2)), (this.vp = hold('p', this.vp - (a - b) / 2 / HALF)), (this.vr = hold('r', this.vr - r));
      }
      this.slopes = now;
    }
    Object.assign(this, { nose, tail, side });
    const E = this.extra, up = (jn + step[0] + jt + step[1]) / 2, nod = (jn + step[0] - jt - step[1]) / 2 / HALF, less = 1 - 1 / MORE;
    (this.y -= up / MORE), (this.p -= nod / MORE), (this.r -= js / MORE); // and a step is as high as it is
    (E.up -= up * less), (E.nod -= nod * less), (E.sway -= js * less);
    this.thud = 0;
    const n = Math.max(1, Math.round(dt / STEP)), d = dt / n, soon = 1 - Math.exp(-SOFT * d);
    for (let i = 0; i < n; i++) {
      const lift = HEAVE[0] * this.y + HEAVE[1] * this.vy, turn = (NOD[0] * this.p + NOD[1] * this.vp) * HALF;
      const [a, b] = [1, -1].map((k) => {
        const low = -this.y - k * this.p * HALF - ROOM;
        if (low > 0 && low < 0.02) this.thud = Math.max(this.thud, -this.vy - k * this.vp * HALF);
        return Math.max(0, G - lift - k * turn) + Math.max(0, low) * STOP; // a spring only pushes: a wheel that hangs carries nothing
      });
      const up = (a + b) / 2 - G;
      this.air = a + b > 0 ? 0 : this.air + d;
      this.vy += up * d;
      this.vp += ((a - b) / 2 / HALF) * d;
      this.vr -= (SWAY[0] * this.r + SWAY[1] * this.vr) * d;
      this.y += this.vy * d, this.p += this.vp * d, this.r += this.vr * d;
      this.push += (up - this.push) * soon;
      E.up += (shown(this.y, this.y > 0 ? MOST.up : MOST.down) - this.y - E.up) * soon;
      E.nod += (shown(this.p, MOST.nod) - this.p - E.nod) * soon;
      E.sway += (shown(this.r, MOST.sway) - this.r - E.sway) * soon;
    }
    (this.up = this.y + E.up), (this.nod = this.p + E.nod), (this.sway = this.r + E.sway);
    this.seat = Math.min(0.03, Math.max(-0.03, this.push * 0.004));
  }
}
