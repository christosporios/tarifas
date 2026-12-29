// The gearbox. By itself it is automatic, and only heard and seen on the dials. Whoever wants to change gears by hand switches that on in the menu, and then has R, N and 1 to 5:
// by keys, by the paddles or the stick of a steering wheel, or with a thumb. There is no clutch: the foot is lifted by itself for the moment that a change takes, and the engine never dies.
// Unless they have a pedal for it on their steering wheel and switch that on too: then no gear goes in without it, and the engine dies as in any car. See `clutched`.
// Changing well is as fast as the automatic one, and never faster, so that nobody has to do it for the money.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const GEARS = 5, REVERSE = -1;
const AT = [30, 52, 78, 108, 170]; // km/h of each gear at 5,000 turns
const SEVEN = [29, 54, 81, 112, 146, 188, 235]; // and of the automatic one, which has seven, as a Škoda Octavia 1.6 TDI
export const RED = 6; // thousand turns: where the red begins on the dial, and the engine pulls no more
const LOW = 1.7, WEAK = 4.6; // thousand turns: below the first it hardly pulls, past the second a little less
const START = [1, 0.55, 0.28, 0.16, 0.09]; // how much of its pull each gear has with the engine all the way down
const MORE = [1.08, 1.1, 1.07, 1.02, 1]; // times the pull of the automatic one, for what is lost while one changes
export const CHANGE = 0.16; // seconds that a change takes
const TOO_MUCH = 6.7; // thousand turns: a gear that would turn the engine faster than that does not go in
const HOLDS = 0.28, LEAST = 1.1; // how hard the engine holds the cab back with the foot off the gas, in m/s² for each thousand turns above so many
const SCREAMS = 5; // m/s²: and at the most when the stick has been put into a gear that is far too low
const STOOD = 1.5; // m/s: only below that does the reverse go in
const BACK = 7, BACKS = 2.6; // m/s, m/s²: how fast it goes backwards, as with the automatic one
const SOON = [4.3, 1.35]; // thousand turns: when the dial says that it is time to change up or down

const STORE = 'tarifas-gears', CLUTCH = 'tarifas-clutch';
/** Whether they change gears by hand. Only this browser knows. */
export const hand = {
  get on() {
    try {
      return localStorage.getItem(STORE) === 'hand';
    } catch {
      return false; // no storage: automatic, as ever
    }
  },
  set on(is) {
    try {
      localStorage.setItem(STORE, is ? 'hand' : 'auto');
    } catch {}
  },
  /** And whether with the clutch pedal of their steering wheel. */
  get clutch() {
    try {
      return localStorage.getItem(CLUTCH) === 'on';
    } catch {
      return false;
    }
  },
  set clutch(is) {
    try {
      localStorage.setItem(CLUTCH, is ? 'on' : 'off');
    } catch {}
  },
};

/** How fast the engine turns in a gear, in thousands. v: metres a second. revs: see TUNES in drive.js. */
export const turns = (gear, v, revs = 1) => (gear > 0 ? ((Math.abs(v) * 3.6) / AT[gear - 1]) * 5 * revs : gear < 0 ? ((Math.abs(v) * 3.6) / 26) * 5 * revs : 0);
/** What is left of the engine's pull in a gear at so many turns, from 0 to about 1. */
export function pulls(gear, rpm) {
  if (gear < 1 || rpm >= RED) return 0;
  const low = clamp(rpm / LOW, 0, 1), from = START[gear - 1];
  return MORE[gear - 1] * (from + (1 - from) * low * low) * (1 - 0.25 * clamp((rpm - WEAK) / (RED - WEAK), 0, 1));
}
/** Whether a gear goes in at this speed. */
export const fits = (gear, v, revs) => (gear < 0 ? Math.abs(v) < STOOD : turns(gear, v, revs) < TOO_MUCH);

/** One gear up (1) or down (-1), as with paddles. Returns whether it went in, or null if there is none. */
export function shift(car, by) {
  const to = car.gear + by;
  return to > GEARS || to < REVERSE ? null : fits(to, car.v, car.tune.revs) && put(car, to);
}
/** Into this gear, as with a stick: that one goes wherever the hand puts it, but not into the reverse while the cab rolls. Returns whether it is in. */
export function put(car, gear) {
  if (gear === car.gear) return true;
  if (gear < 0 && !fits(gear, car.v)) return false;
  car.gear = gear;
  car.changing = CHANGE;
  return true;
}

/** What engine and gearbox do to the cab when somebody changes by hand, in m/s². full: what the automatic one would pull with. */
export function geared(car, dt, gas, full) {
  const { gear, v } = car, back = Math.sign(v);
  if (car.changing > 0) return (car.changing -= dt), 0;
  if (!gear) return 0;
  if (gear < 0) return v > -BACK ? -gas * BACKS : 0;
  if (v < -0.4) return gas && 7; // rolls backwards: it catches itself, as the automatic one does
  const rpm = turns(gear, v, car.tune.revs), over = Math.max(0, rpm - RED);
  return full * pulls(gear, rpm) - back * ((1 - gas) * HOLDS * Math.max(0, Math.min(rpm, RED) - LEAST) + Math.min(SCREAMS, over * 4));
}
/** What the rev counter goes to. */
export function revved(car, gas) {
  const { gear, v, tune } = car;
  if (!gear || (car.changing > 0 && gear < 2)) return 0.82 + gas * 4.9;
  const rpm = turns(gear, v, tune.revs);
  if (rpm >= RED) return RED + 0.2 * Math.sin((car.beat = (car.beat || 0) + 0.9)); // it is let go and taken back, many times a second
  return Math.max(0.82, rpm + (gas ? 0.4 : 0) + (Math.abs(v) < 1.5 ? gas * 1.1 : 0));
}

// ---- with a clutch
const IDLE = 0.82, FREE = 4.9; // thousand turns: what it does by itself, and how much the gas adds with nothing to turn
const DOWN = 0.7, UP = 0.3; // how far the pedal is down when the engine is all apart from the wheels, and when it is all one with them. Between the two it slips
const DIES = 0.5; // thousand turns
const WILLING = 5, TIED = 14, TIGHT = 60; // how fast the engine goes where the gas wants it, and where the wheels want it: far more so once those are as fast as it is
const SLIPS = 2.6; // m/s²: what a clutch that slips pulls with in the first, also without gas: so whoever lets it up slowly rolls off
const STARTS = 0.25; // seconds with the pedal down until a dead engine runs again. It does that by itself, as in cars that stop at the lights
export const HELD = 3; // m/s²: how hard a dead engine holds the cab when it is in gear

/** How much of the engine gets to the wheels, from 0 to 1. */
export const grips = ({ clutch }) => (clutch === null ? 1 : clamp((DOWN - clutch) / (DOWN - UP), 0, 1));
/** Where the clutch pedal is, from 0 to 1. null: there is none, or they do without. */
export function foot(car, to) {
  const from = car.clutch;
  car.clutch = to;
  if ((from === null) === (to === null)) return;
  car.stalled = false, car.wants = null;
  if (to !== null) (car.engine = Math.max(IDLE, turns(car.gear, car.v, car.tune.revs))), Math.abs(car.v) < STOOD && loose(car);
  else if (!car.gear) car.gear = car.lever ?? 1;
}
/** Out of gear, or it would die at once. What the stick is in goes in with the first press of the pedal. */
export function loose(car) {
  car.gear = 0, car.wants = car.lever || null;
  car.engine = IDLE, car.stalled = false;
}
/** They want another gear: one up or down (by), or this one (to). Out of gear it always goes, into one only with the clutch down. Returns whether it went in, or null if there is none. */
export function change(car, by, to) {
  const next = to ?? car.gear + by;
  if (next > GEARS || next < REVERSE) return null;
  const free = car.clutch === null || car.clutch >= DOWN || !next || next === car.gear, went = free && (to === undefined ? shift(car, by) : put(car, to));
  if (!free && to !== undefined) car.gear = 0; // the hand has taken the stick out of the other one all the same
  car.wants = car.clutch !== null && to !== undefined && !went ? to : null;
  return went;
}
/** The stick was put into a gear without the clutch: with it, it goes in after all. Returns whether it just has. */
export function slidesIn(car) {
  if (car.wants === null || car.clutch === null || car.clutch < DOWN || !put(car, car.wants)) return false;
  car.wants = null;
  return true;
}
/** As `geared`, for whoever has a clutch. It never pulls harder than without one. car.engine: how fast that turns, in thousands. */
export function clutched(car, dt, gas, full) {
  const { gear } = car, pull = geared(car, dt, gas, full), k = gear ? grips(car) : 0;
  if (car.stalled) {
    car.engine = Math.max(0, car.engine - 4 * dt);
    car.start = car.clutch >= DOWN ? car.start + dt : 0;
    if (car.start > STARTS) (car.stalled = false), (car.engine = 1.2), (car.told = 'runs');
    return 0;
  }
  const v = gear < 0 ? -car.v : car.v, wheels = v > 0 ? turns(gear, v, car.tune.revs) : 0, low = gear > 0 ? START[gear - 1] : 1;
  const own = WILLING * (1 - k * 0.6 * (1 - low)), tied = k * k * (TIED + TIGHT * clamp((wheels - 0.7) * 2, 0, 1)), both = own + tied;
  car.engine += (((IDLE + gas * FREE) * own + wheels * tied) / both - car.engine) * (1 - Math.exp(-both * dt));
  if (k && car.engine < DIES) return (car.stalled = true), (car.start = 0), (car.told = 'died'), 0;
  const slip = car.changing > 0 ? 0 : SLIPS * k * low * clamp((car.engine - wheels) * 2, 0, 1);
  if (gear < 0) return car.v > -BACK ? Math.min(pull * k, -slip) : 0;
  return pull > 0 ? Math.max(pull * k, slip) : pull * k + slip;
}

/** The automatic one changes: with a light foot early, at full gas it lets the engine pull to 4,100 turns and goes back down for more. It is only heard and seen, and pulls the same in every gear. Returns what the rev counter goes to. */
export function automatic(car, dt, gas) {
  const v = Math.abs(car.v), at = () => ((v * 3.6) / SEVEN[car.gear - 1]) * 5;
  if (v < 1 || car.gear < 1) car.gear = 1;
  else if ((car.changing -= dt) < -0.25) {
    const now = at(), to = now > 2.6 + 1.5 * gas && car.gear < SEVEN.length ? 1 : now < 1.2 + 0.8 * gas && car.gear > 1 ? -1 : 0;
    if (to) (car.gear += to), (car.changing = 0.2);
  }
  return Math.max(0.82 + (car.gear === 1 ? gas * 0.8 : 0), at() * car.tune.revs);
}

/** What stands on the small screen between the dials: D3, or 3 for whoever changes by hand, with an arrow when it is time to. */
export function reads({ manual, gear, v, tune }, gas) {
  if (!manual) return v < -0.3 || gear < 0 ? 'R' : 'D' + Math.max(1, gear); // also in the film of a ride, which does not know who has changed them
  if (gear < 1) return gear ? 'R' : 'N';
  const rpm = turns(gear, v, tune.revs);
  return gear + (rpm > SOON[0] && gear < GEARS && gas ? '▲' : rpm < SOON[1] && gear > 1 ? '▼' : '');
}
