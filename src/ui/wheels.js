// Which pedal and which button of a steering wheel is which. Browsers know that of ordinary controllers only: a wheel is a row of axes and a row of buttons, in an order of its own maker's.
// For the common ones we know the order. Everybody else, and whoever wants something else, shows us once: they press the thing, and this browser remembers it (wheel.js is the page for that).
const STORE = 'tarifas-wheel';
export const PEDALS = ['gas', 'brake', 'clutch'], STICK = ['1', '2', '3', '4', '5', '6', 'r']; // the sixth place of a stick is our fifth gear: the cab has no more
const SLACK = 0.04; // of a pedal, which shows a little at rest when it is worn
const NEAR = 0.15; // so close to its rest a pedal has been seen there
const REST = 0.9; // a pedal that nobody has shown us rests at one end of its axis, whichever that is
const MOVED = 0.5, BACK = 0.15; // how far an axis has to go to be meant, and by how much it comes back once the foot lets go
const WAIT = 400; // milliseconds: some pedals press a button too, and that one comes first
const MIDDLE = 0.02, STILL = 300; // an axis that stands exactly in the middle for so many milliseconds rests there: a foot always moves a little
const CROSS = 9; // the axis that is a cross

/** Logitech: the right paddle is 4, the left one 5, and the stick beside it is seven more buttons. */
const LOGITECH = { up: { button: 4 }, down: { button: 5 }, ...Object.fromEntries(STICK.map((g, i) => [g, { button: 12 + i }])) };
const pedals = (gas, brake, clutch) => ({ gas: { axis: gas }, brake: { axis: brake }, ...(clutch && { clutch: { axis: clutch } }) }); // no clutch: it has none, or not every one of them has, and whoever has one shows us
const OLD = { up: { button: 4 }, down: { button: 5 } };
/** The oldest have both pedals on one axis, which rests in the middle: the gas pulls it to one end, the brake to the other. */
const ONE = { gas: { axis: 1, rest: 0, full: -0.95 }, brake: { axis: 1, rest: 0, full: 0.95 } };
const USUAL = { up: { button: 5 }, down: { button: 4 } }; // the right and the left one on the shoulders of a controller, and the paddles of a wheel that calls itself one
/** By the numbers of their makers. The axes are those that Chrome gives them on Windows and on a Mac, where there are always ten with a cross. */
const KNOWN = {
  '046d:c24f': { ...LOGITECH, ...pedals(2, 5, 1) }, '046d:c266': { ...LOGITECH, ...pedals(2, 5, 1) }, // G29, G923 for PlayStation
  '046d:c262': { ...LOGITECH, ...pedals(1, 2, 5) }, '046d:c26e': { ...LOGITECH, ...pedals(1, 2, 5) }, // G920, G923 for Xbox
  '046d:c294': { ...OLD, ...ONE }, '046d:c298': { ...OLD, ...ONE }, '046d:ca04': { ...USUAL, ...ONE }, // Driving Force, which is also what the G25, the G27 and the Driving Force GT say they are without the program of their maker, Driving Force Pro, Formula Vibration
  '046d:ca03': { up: { button: 9 }, down: { button: 8 }, ...ONE }, // MOMO Racing, as a driver has shown us
  '046d:c299': { ...OLD, ...pedals(2, 5, 1) }, '046d:c29b': { ...OLD, ...pedals(2, 5, 1) }, '046d:c29a': { ...OLD, ...pedals(2, 5) }, // G25, G27, Driving Force GT: the last one a driver has shown us, the others are built alike
  ...Object.fromEntries(['b65e', 'b66e', 'b66f', 'b669', 'b677', 'b67f', 'b696'].map((id) => ['044f:' + id, { up: { button: 1 }, down: { button: 0 }, ...pedals(5, 1) }])), // Thrustmaster T500, T300, TX, T150, TMX, T248
  '2f24:010d': { ...USUAL, ...pedals(5, 2), ...Object.fromEntries(STICK.map((g, i) => [g, { button: 16 + i }])) }, // a «Wired Wheel», as a driver has shown us
  '11ff:3245': { ...USUAL, ...pedals(2, 5, 6), ...Object.fromEntries(STICK.map((g, i) => [g, { button: 16 + i }])) }, // PXN V99 and V10, by the presets of other games (docs.librecorsa.org/porting/wheel-hardware). Until 29 Dec 2026 its name told us nothing, so it steered like the stick of a controller: nothing for the first 54°, and then all the more
  '044f:b66a': { up: { button: 5 }, down: { button: 4 }, ...pedals(4, 3) }, '044f:b668': { up: { button: 5 }, down: { button: 4 }, ...pedals(4, 3) }, // T80
};

/** Who made it and what it is, as '046d:c24f'. id: how the browser calls it, each in its own way. */
export function numbers(id) {
  const m = /Vendor: (\w{4}) Product: (\w{4})/i.exec(id) || /^(\w{4})-(\w{4})-/.exec(id);
  return m ? `${m[1]}:${m[2]}`.toLowerCase() : '';
}
/** Whether it is something to steer with, and not a controller or one of those keyboards that say they are one. */
export const steers = ({ id, mapping }) => mapping !== 'standard' && (numbers(id) in KNOWN || /wheel|racing|driving force|fanatec|thrustmaster|moza|simagic|cammus|pxn.?v\d/i.test(id) || /^(0eb7|346e|3670|044f)/.test(numbers(id)));
const SHORT = /^(044f:b66[8a]|046d:(c294|ca0[34])|2f24:010d)$/, PLAY = 0.01, QUICK = 1.5; // the T80 and the oldest ones go round by 200 to 270° and not by 900°, and of the last one we do not know
/** How far the cab's wheel is turned, from -1 to 1. v: how far theirs is. It counts from the first degree, and has no soft middle: that one is for thumbs. On those that go round two and a half times nobody has to turn all of it: a corner is about 220°, in a real cab a little more. */
export function wheeled({ id }, v = 0) {
  const n = numbers(id), far = Math.max(0, Math.abs(v) - PLAY) / (1 - PLAY);
  return Math.sign(v) * Math.min(1, far * (n in KNOWN && !SHORT.test(n) ? QUICK : 1));
}
/** What we take it for as long as nobody has shown us. */
export function usual({ id, mapping, axes }) {
  const is = mapping !== 'standard' && KNOWN[numbers(id)];
  if (!is) return USUAL;
  const { gas, brake, clutch, ...rest } = is;
  return axes.length > CROSS && gas ? is : rest; // elsewhere the axes stand closer together
}

const SIGNS = ['✕', '□', '○', '△', 'δεξί', 'αριστερό', 'R2', 'L2', 'Share', 'Options', 'R3', 'L3']; // on the wheels of Logitech for a PlayStation, by their numbers
/** What stands on button i of a wheel, or which of the paddles it is. Of most we only know the number, which counts from 1, as in the settings of Windows. */
export const marked = ({ id }, i) => (/^046d:c2(4f|66)$/.test(numbers(id)) && SIGNS[i]) || `κουμπί ${i + 1}`;

/** Whether two are one and the same thing. On some wheels both pedals are one axis, each an end of it. */
const same = (a, b) => (b.button !== undefined ? a.button === b.button : a.axis === b.axis && (a.rest === undefined || b.rest === undefined || Math.sign(a.full - a.rest) === Math.sign(b.full - b.rest)));

export class Wheels {
  constructor() {
    this.seen = new Map(); // for each pedal, by what it hangs on: where it rests, once it has been seen there
    try {
      this.mine = JSON.parse(localStorage.getItem(STORE)) || {};
    } catch {
      this.mine = {};
    }
  }
  /** What is what on this one. main: it is the one that they drive with. Of anything else only what they have shown us counts. */
  of(p, main) {
    const mine = this.mine[p.id];
    if (!main) return mine || {};
    const is = usual(p);
    if (!mine) return is;
    const left = PEDALS.filter((k) => is[k] && !mine[k] && !Object.values(mine).some((b) => same(b, is[k]))); // whoever has shown us only their horn drives with the pedals that we know, also those that we did not know that day
    return left.length ? { ...mine, ...Object.fromEntries(left.map((k) => [k, is[k]])) } : mine;
  }
  /** How far a pedal is down, from 0 to 1. A browser says 0 for every axis that has not moved yet, which is half way down: so a pedal counts from when it has been seen at rest. */
  down(p, { button, axis, rest, full }) {
    if (button !== undefined) return p.buttons[button]?.value || 0;
    const v = p.axes[axis] ?? 0, key = `${p.index} ${axis} ${rest}`;
    if (!this.seen.has(key)) {
      if (rest === undefined ? Math.abs(v) < REST : Math.abs(v - rest) > NEAR) return 0;
      this.seen.set(key, rest ?? Math.sign(v));
    }
    const from = this.seen.get(key), to = full ?? -from, u = (v - from) / (to - from);
    return u < SLACK ? 0 : Math.min(1, u);
  }
  /** It is no longer there. */
  forget(index) {
    for (const key of this.seen.keys()) if (key.startsWith(index + ' ')) this.seen.delete(key);
  }
  /** They have shown us which one it is. all: what is connected. It is that one now, and nothing else, and what it has been before it is no longer. */
  set(what, p, is, all, main) {
    for (const q of all) {
      const has = { ...this.of(q, q.index === main) }, was = has[what], other = { up: 'down', down: 'up' }[what];
      delete has[what];
      if (q === p) {
        for (const k in has) if (same(has[k], is)) k === other && was && q.mapping === 'standard' ? (has[k] = was) : delete has[k]; // up and down of a controller change places
        has[what] = is;
      }
      if (q === p || this.mine[q.id] || q.index === main) this.mine[q.id] = has;
    }
    this.save();
  }
  /** The gears are where they usually are, on all that is connected. What they have shown us besides stays, but not on those buttons. */
  usual(all) {
    for (const p of all) {
      const mine = this.mine[p.id];
      if (!mine) continue;
      const { gas, brake, clutch, horn, ...gears } = usual(p), kept = Object.entries(mine).filter(([k, b]) => ![...STICK, 'up', 'down'].includes(k) && !Object.values(gears).some((g) => same(g, b)));
      if (kept.length) this.mine[p.id] = { ...gears, ...Object.fromEntries(kept) };
      else delete this.mine[p.id];
    }
    this.save();
  }
  /** As if they had never shown us anything. */
  reset() {
    this.mine = {};
    this.save();
  }
  save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(this.mine));
    } catch {} // no storage: until the page is closed
  }
}

/** Watches what somebody presses until it is clear which one they mean. what: a pedal, or a gear. */
export class Watch {
  constructor(what) {
    this.pedal = PEDALS.includes(what);
    this.from = new Map();
  }
  /** all: what is connected. Returns { p, is } once it knows. */
  look(all, now) {
    for (const p of all) {
      const was = this.from.get(p.index);
      if (!was) {
        this.from.set(p.index, { axes: [...p.axes], last: [...p.axes], since: p.axes.map(() => now), far: p.axes.map(() => 0), down: p.buttons.map((b) => b.pressed) });
        continue;
      }
      if (this.pedal) for (const [i, v] of p.axes.entries()) {
        if (!i || i === CROSS) continue; // that is the wheel itself
        if (was.last[i] === 0 && Math.abs(v) > REST) (was.axes[i] = v), (was.far[i] = 0); // it has only now said where it is
        if (was.last[i] !== v) was.since[i] = now;
        was.last[i] = v;
        const off = v - was.axes[i], still = now - was.since[i] >= STILL, end = Math.abs(was.axes[i]) > REST;
        // it was down when we first saw it, or went down at once, and what we took for its rest was the other end
        if (end && still && Math.abs(v) < MIDDLE) return { p, is: { axis: i, rest: 0, full: Math.sign(was.axes[i]) * 0.95 } };
        if (Math.abs(off) > Math.abs(was.far[i])) was.far[i] = off;
        else if (end && !still && Math.abs(was.axes[i] + was.far[i]) < MIDDLE) continue; // half way down, or let go: which of the two shows as soon as it stands still
        else if (Math.abs(was.far[i]) > MOVED && Math.abs(off) < Math.abs(was.far[i]) - BACK) return { p, is: { axis: i, rest: round(was.axes[i]), full: round(was.axes[i] + was.far[i] * 0.95) } }; // whoever presses it all the way gets all of it, also with a tired foot
      }
      p.buttons.forEach((b, i) => {
        if (b.pressed && !was.down[i]) this.button ??= { p, is: { button: i }, at: now };
        was.down[i] = b.pressed;
      });
      if (this.pedal && was.far.some((f) => Math.abs(f) > MOVED)) this.button = null, (this.moves = true);
    }
    if (this.button && !(this.pedal && this.moves) && now - this.button.at >= (this.pedal ? WAIT : 0)) return this.button;
    return null;
  }
}
const round = (v) => Math.round(v * 100) / 100;
