// Driving with two thumbs: the left one steers by sliding, see thumb.js, the right one has the pedals.
// Dragging anywhere else still turns the head. Everything here is only made on devices without a mouse.
import { Feet, ahead, gentle, onto, stalk, turned } from './thumb.js';

export const TOUCH = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
/** Whether the phone's own list of apps and people takes this file. */
export const sends = (file) => !!TOUCH && !!navigator.canShare?.({ files: [file] });
if (TOUCH) document.body.classList.add('touch');

/** Goes on hearing from a finger that slides off the button. Browsers refuse while the pointer is locked. */
export function hold(button, { pointerId }) {
  try {
    button.setPointerCapture(pointerId);
  } catch {}
}

let lit = false;
/** The screen does not go dark halfway through a story: neither a thumb that rests nor a controller counts as somebody being there. */
export function awake() {
  if (lit) return;
  lit = true;
  const wake = () => navigator.wakeLock?.request('screen').catch(() => {});
  wake();
  document.addEventListener('visibilitychange', () => !document.hidden && wake());
}

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const HORN = 'M3 10v4h4l6 5V5L7 10H3zm13.5 2a4 4 0 0 0-2-3.4v6.8a4 4 0 0 0 2-3.4zm-2-8v2.1a6.2 6.2 0 0 1 0 11.8V20a8.2 8.2 0 0 0 0-16z';
const MAP = 'M9 4 3 6.2V20l6-2.2 6 2.2 6-2.2V4l-6 2.2L9 4zm.8 2.2 4.4 1.6v10l-4.4-1.6v-10z';
const RADIO = 'M6.5 7 17 3.2l.6 1.6L11.4 7H20a1.6 1.6 0 0 1 1.6 1.6v9.8A1.6 1.6 0 0 1 20 20H4a1.6 1.6 0 0 1-1.6-1.6V8.6A1.6 1.6 0 0 1 4 7h2.5zM8 10.2a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6zm5.6.6v1.8h5.4v-1.8h-5.4zm0 3.4V16h5.4v-1.8h-5.4z';
const SMOKE = 'M2 15.4h13.4v3.4H2zm14.8 0h1.9v3.4h-1.9zm3.3 0H22v3.4h-1.9zM16.9 13.4c0-3.4-3.6-2.7-3.6-5.3 0-1.8 1.5-2.2 1.5-4.1h1.9c0 2.7-1.5 2.8-1.5 4 0 1.2 3.6 1 3.6 5.4z';
const WINDOW = 'M2 19V9l6-5h14v15H2zm2-2h16V6H9l-5 4v7zm1-2v-3l14-4v7H5z';
const FREDDO = 'M5.6 8.6h10.8l-1.3 12.9H6.9zM5 5.9h12v1.8H5zM10.6 5V3.4L15.8 1l.7 1.5-4.3 2V5z';
const PALM = 'M10.9 13.7A1.35 1.35 0 0 1 8.3 14.3L5.9 4.9A1.35 1.35 0 0 1 8.5 4.3zM13.3 13.4A1.35 1.35 0 0 1 10.7 13.4L10.4 2.8A1.35 1.35 0 0 1 13 2.8zM15.6 14.3A1.35 1.35 0 0 1 13 13.7L15 3.9A1.35 1.35 0 0 1 17.6 4.5zM17.1 16.2A1.25 1.25 0 0 1 14.9 15L19.4 7A1.25 1.25 0 0 1 21.6 8.2zM10.5 17.1A1.4 1.4 0 0 1 8.7 19.3L2.3 13.9A1.4 1.4 0 0 1 4.1 11.7zM8.2 13.6h9.2l-.7 5.4a4 4 0 0 1-4 3.5h-.6a4.6 4.6 0 0 1-4.3-3.1z';

const LEFT = 'M11.5 4 3 12l8.5 8v-5H21V9h-9.5z', RIGHT = 'M12.5 4 21 12l-8.5 8v-5H3V9h9.5z', HAZARD = 'M12 2.6 22.6 21H1.4L12 2.6zm0 4.6L5.2 18.8h13.6L12 7.2zm0 3.5 3.7 6.2H8.3L12 10.7z';

const MENU = 'M4 6h16v2.4H4zm0 4.8h16v2.4H4zm0 4.8h16V18H4z';

const DOTS = 'M7.3 12a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0zm7 0a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0zm7 0a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0z', PARK = 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM9 7h3.6a3.2 3.2 0 0 1 0 6.4H11V17H9zm2 1.8v2.8h1.5a1.4 1.4 0 0 0 0-2.8z';
/** What stands behind the three dots: what to press, its picture and its name. In the words of the page, because nobody has to know the pictures by heart. */
const REST = [['radio', RADIO, 'Ράδιο'], ['freddo', FREDDO, 'Φρέντο'], ['smoke', SMOKE, 'Τσιγάρο'], ['palm', PALM, 'Μούντζα'], ['hand', PARK, 'Χειρόφρενο'], ['hazard', HAZARD, 'Αλάρμ'], ['window', WINDOW, 'Παράθυρο'], ['menu', MENU, 'Μενού']];

/** What the small buttons do, for the page that says how one plays (options.js). */
export const DOES = [[LEFT, 'Φλας αριστερά'], [RIGHT, 'Φλας δεξιά'], [HORN, 'Κόρνα'], [MAP, 'Χάρτης'], [DOTS, 'Όλα τα παρακάτω'], [RADIO, 'Ραδιόφωνο, σταθμός και ένταση'], [FREDDO, 'Φρέντο, μια γουλιά'], [SMOKE, 'Τσιγάρο'], [PALM, 'Μούντζα'], [PARK, 'Χειρόφρενο'], [HAZARD, 'Αλάρμ'], [WINDOW, 'Παράθυρο']].map(([d, does]) => [icon(d), does]);

const PLUS = 'M10.6 4h2.8v6.6H20v2.8h-6.6V20h-2.8v-6.6H4v-2.8h6.6z', MINUS = 'M4 10.6h16v2.8H4z';

const TAP = 300; // milliseconds

export class Touch {
  /** on: { horn(down), map(), radio(), smoke(), window(), freddo(), palm(), gear(by), hand(), dots(): what is behind them was opened, menu(button), wheel(end), slid(): a thumb went from one pedal to the other, flash(side): an indicator, -1, 1 or 0 for both, tap(event): somebody only touched the place for the thumb, which part of the cab is behind } */
  constructor(root, on) {
    this.gas = this.brake = this.steer = 0;
    const box = document.createElement('div');
    box.className = 'pads';
    box.innerHTML = `<div class="wheel" aria-label="Τιμόνι"><b><i></i></b><div class="stalk"><button aria-label="Φλας αριστερά">${icon(LEFT)}</button><button aria-label="Φλας δεξιά">${icon(RIGHT)}</button></div></div>
      <button class="pedal brake" aria-label="Φρένο και όπισθεν"><b>Φρένο</b></button><button class="pedal gas" aria-label="Γκάζι"><b>Γκάζι</b></button>
      <button class="park" data-do="free" aria-label="Λύστε το χειρόφρενο" hidden><b>P</b></button>
      <div class="gears"><button data-do="up" aria-label="Ταχύτητα πάνω">${icon(PLUS)}</button><output aria-label="Ταχύτητα"></output><button data-do="down" aria-label="Ταχύτητα κάτω">${icon(MINUS)}</button></div>
      <button class="round horn" data-do="horn" aria-label="Κόρνα">${icon(HORN)}</button><button class="round chart" data-do="map" aria-label="Χάρτης">${icon(MAP)}</button><button class="round dots" data-do="dots" aria-label="Περισσότερα" aria-expanded="false">${icon(DOTS)}</button>
      <div class="drawer" hidden>${REST.map(([does, d, name]) => `<button data-do="${does}">${icon(d)}<span>${name}</span></button>`).join('')}</div>`;
    root.append(box);
    const wheel = box.querySelector('.wheel'), rail = wheel.firstChild, knob = rail.firstChild;
    this.lamps = [...wheel.querySelectorAll('.stalk button')];
    let from = null, room = 0, tap = null; // where the thumb went down, how far the knob can go, and since when a finger that has not moved is there
    const turn = (x) => {
      const v = turned(x, from);
      this.steer = gentle(v);
      knob.style.translate = `${v * room}px 0`;
    };
    const grab = (e) => {
      const r = rail.getBoundingClientRect(), near = 14; // thumbs are not that exact
      const drawn = e.clientY > r.top - near && e.clientX > r.left - near && e.clientX < r.right + near;
      room = (r.width - knob.offsetWidth) / 2;
      from = ahead(e.clientX, drawn ? r.left + r.width / 2 : null);
      on.wheel(from !== e.clientX);
      tap = drawn ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp };
      turn(e.clientX);
    };
    const held = []; // for each of these buttons: lets go of it
    /** many: each finger on it counts for itself. Otherwise the last one that came has it. */
    const press = (e, down, move, up, many) => {
      const fingers = new Set(), off = (ev) => {
        if (!fingers.delete(ev.pointerId)) return;
        if (!fingers.size) e.classList.remove('down');
        up(ev);
      };
      held.push(() => [...fingers].forEach((pointerId) => off({ pointerId })));
      e.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        hold(e, ev);
        if (!many) fingers.clear();
        fingers.add(ev.pointerId);
        e.classList.add('down');
        down(ev);
      });
      // on the page, not on the button: a finger that could not be held lets go somewhere else
      if (move) addEventListener('pointermove', (ev) => fingers.has(ev.pointerId) && move(ev));
      for (const n of ['pointerup', 'pointercancel']) addEventListener(n, off);
      e.addEventListener('contextmenu', (ev) => ev.preventDefault());
    };
    const slide = (e) => {
      if (from !== null) turn(e.clientX);
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
    };
    press(wheel, grab, slide, (e) => {
      (this.steer = 0), (from = null), (knob.style.translate = '');
      if (!tap || e.type !== 'pointerup' || e.timeStamp - tap.t >= TAP) return;
      // they stand where the thumb steers, and a thumb that stays or slides there does: only a tap is for them
      const side = stalk(tap.x, tap.y, this.lamps.map((b) => b.getBoundingClientRect()));
      if (side === null) on.tap(e);
      else on.flash(side);
    });
    // or an iPhone takes a thumb that comes in from the edge for a wish to leave the page
    wheel.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    // one thumb has both, and presses the one that it slides onto
    const pedals = { gas: (this.right = box.querySelector('.gas')), brake: (this.pedal = box.querySelector('.brake')) }, feet = new Feet();
    const foot = () => {
      for (const p in pedals) pedals[p].classList.toggle('down', !!(this[p] = +feet.on(p)));
    };
    for (const came in pedals) press(pedals[came], (e) => (feet.put(e.pointerId, came), foot()), (e) => {
      const to = onto(e.clientX, e.clientY, { gas: pedals.gas.getBoundingClientRect(), brake: pedals.brake.getBoundingClientRect() }, feet.at(e.pointerId));
      if (to === feet.at(e.pointerId)) return;
      if (to !== came) on.slid();
      feet.put(e.pointerId, to), foot();
    }, (e) => (feet.lift(e.pointerId), foot()), true);
    // A phone does not always tell the page that a finger has gone, and the cab would drive on by itself. So once no finger is left on the glass, or nobody sees the page, nothing is held
    const none = () => held.forEach((off) => off());
    for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => e.touches.length || none(), { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden && none());
    const act = (n) => box.querySelector(`[data-do=${n}]`);
    press(act('horn'), () => on.horn(true), null, () => on.horn(false));
    press(act('map'), on.map, null, () => {}); // not on a click: with the other thumb on the wheel or the gas there is none
    // Behind the dots: open until something in there or beside it is pressed. On letting go, or the finger would press what is under it by then
    const rest = box.querySelector('.drawer'), dots = act('dots'), open = (is) => ((rest.hidden = !is), dots.setAttribute('aria-expanded', is), box.classList.toggle('open', is));
    press(dots, () => (open(rest.hidden), rest.hidden || on.dots()), null, () => {});
    addEventListener('pointerdown', (e) => rest.hidden || rest.contains(e.target) || dots.contains(e.target) || open(false), true);
    for (const [does, run] of [['window', on.window], ['smoke', on.smoke], ['freddo', on.freddo], ['palm', on.palm], ['hand', on.hand], ['hazard', () => on.flash(0)]]) press(act(does), () => {}, null, (e) => e.type === 'pointerup' && (open(false), run()));
    press(act('up'), () => on.gear(1), null, () => {}); // with the other thumb on the wheel, too
    press((this.lower = act('down')), () => on.gear(-1), null, () => {});
    press((this.parks = act('free')), on.hand, null, () => {});
    (this.pulls = act('hand')), (this.both = act('hazard'));
    this.shows = box.querySelector('output');
    act('radio').onclick = () => (open(false), on.radio()); // this one has to be a click, or iPhones play nothing
    const menu = act('menu'); // and this one, or the finger would press what has just opened under it. With the other thumb on the wheel or the gas there is none
    menu.onclick = () => (open(false), on.menu(dots));
    menu.onpointerup = (e) => e.isPrimary || (open(false), on.menu(dots));
  }
  /** What the brake does now: when the cab stands, or already rolls back, it goes backwards. stuck: and that is what the driver needs. gear: what they are in, if they change by hand. Then the way back is a gear, and the brake only brakes. */
  back(v, stuck, gear) {
    if (gear !== undefined && gear !== this.gear) this.shows.textContent = gear > 0 ? gear : gear ? 'R' : 'N';
    this.gear = gear;
    this.lower.classList.toggle('need', stuck && gear > -1);
    if (gear !== undefined) (stuck = false), (v = 1.1);
    const to = v < 0.4 && !this.parked ? 'Όπισθεν' : 'Φρένο', b = this.pedal.firstChild;
    if ((v < 0.4 || v > 1) && b.textContent !== to) b.textContent = to; // in between it stays as it is
    this.pedal.classList.toggle('need', stuck);
  }
  /** The handbrake is behind the dots, and over the brake in red for as long as it is on. */
  park(on) {
    if (on === this.parked) return;
    this.parks.hidden = !(this.parked = on);
    this.pulls.setAttribute('aria-pressed', on);
  }
  /** Which of the indicators is on, and whether its lamp is lit just now: as in game/flash.js. */
  flash(side, lit) {
    if (side === this.side && lit === this.lit) return;
    Object.assign(this, { side, lit });
    this.lamps.forEach((b, i) => {
      const on = side === 2 || side === (i ? 1 : -1);
      b.setAttribute('aria-pressed', on);
      b.classList.toggle('lit', on && lit);
    });
    this.both.setAttribute('aria-pressed', side === 2);
  }
  /** The gas glows until somebody new has found it. */
  go(on) {
    if (on !== this.glows) this.right.classList.toggle('need', (this.glows = on));
  }
}
