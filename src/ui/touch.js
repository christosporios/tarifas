// Driving with two thumbs: the left one steers by sliding, see thumb.js, the right one has the pedals.
// Dragging anywhere else still turns the head. Everything here is only made on devices without a mouse.
import { ahead, gentle, turned } from './thumb.js';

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
const FREDDO = 'M5.6 8.6h10.8l-1.3 12.9H6.9zM5 5.9h12v1.8H5zM10.6 5V3.4L15.8 1l.7 1.5-4.3 2V5z';
const PALM = 'M10.9 13.7A1.35 1.35 0 0 1 8.3 14.3L5.9 4.9A1.35 1.35 0 0 1 8.5 4.3zM13.3 13.4A1.35 1.35 0 0 1 10.7 13.4L10.4 2.8A1.35 1.35 0 0 1 13 2.8zM15.6 14.3A1.35 1.35 0 0 1 13 13.7L15 3.9A1.35 1.35 0 0 1 17.6 4.5zM17.1 16.2A1.25 1.25 0 0 1 14.9 15L19.4 7A1.25 1.25 0 0 1 21.6 8.2zM10.5 17.1A1.4 1.4 0 0 1 8.7 19.3L2.3 13.9A1.4 1.4 0 0 1 4.1 11.7zM8.2 13.6h9.2l-.7 5.4a4 4 0 0 1-4 3.5h-.6a4.6 4.6 0 0 1-4.3-3.1z';

const TAP = 300; // milliseconds

export class Touch {
  /** on: { horn(down), map(), radio(), smoke(), freddo(), palm(), wheel(end), tap(event): somebody only touched the place for the thumb, which part of the cab is behind } */
  constructor(root, on) {
    this.gas = this.brake = this.steer = 0;
    const box = document.createElement('div');
    box.className = 'pads';
    box.innerHTML = `<div class="wheel" aria-label="Τιμόνι"><b><i></i></b></div>
      <button class="pedal brake" aria-label="Φρένο και όπισθεν"><b>Φρένο</b></button><button class="pedal gas" aria-label="Γκάζι"><b>Γκάζι</b></button>
      <div class="extras"><button data-do="horn" aria-label="Κόρνα">${icon(HORN)}</button><button data-do="map" aria-label="Χάρτης">${icon(MAP)}</button><button data-do="radio" aria-label="Ραδιόφωνο: σταθμός και ένταση">${icon(RADIO)}</button><button data-do="smoke" aria-label="Τσιγάρο">${icon(SMOKE)}</button><button data-do="freddo" aria-label="Φρέντο">${icon(FREDDO)}</button><button data-do="palm" class="with-palm" aria-label="Μούντζα">${icon(PALM)}</button></div>`;
    root.append(box);
    const wheel = box.querySelector('.wheel'), rail = wheel.firstChild, knob = rail.firstChild;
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
    const press = (e, down, move, up) => {
      let finger = null;
      e.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        hold(e, ev);
        finger = ev.pointerId;
        e.classList.add('down');
        down(ev);
      });
      // on the page, not on the button: a finger that could not be held lets go somewhere else
      if (move) addEventListener('pointermove', (ev) => ev.pointerId === finger && move(ev));
      for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (ev) => {
        if (ev.pointerId !== finger) return;
        finger = null;
        e.classList.remove('down');
        up(ev);
      });
      e.addEventListener('contextmenu', (ev) => ev.preventDefault());
    };
    const slide = (e) => {
      if (from !== null) turn(e.clientX);
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
    };
    press(wheel, grab, slide, (e) => {
      (this.steer = 0), (from = null), (knob.style.translate = '');
      if (tap && e.type === 'pointerup' && e.timeStamp - tap.t < TAP) on.tap(e);
    });
    // or an iPhone takes a thumb that comes in from the edge for a wish to leave the page
    wheel.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    press(box.querySelector('.gas'), () => (this.gas = 1), null, () => (this.gas = 0));
    press(box.querySelector('.brake'), () => (this.brake = 1), null, () => (this.brake = 0));
    this.pedal = box.querySelector('.brake');
    this.right = box.querySelector('.gas');
    const act = (n) => box.querySelector(`[data-do=${n}]`);
    press(act('horn'), () => on.horn(true), null, () => on.horn(false));
    press(act('map'), on.map, null, () => {}); // not on a click: with the other thumb on the wheel or the gas there is none
    press(act('smoke'), on.smoke, null, () => {});
    press(act('freddo'), on.freddo, null, () => {});
    press(act('palm'), on.palm, null, () => {});
    act('radio').onclick = on.radio; // this one has to be a click, or iPhones play nothing
  }
  /** What the brake does now: when the cab stands, or already rolls back, it goes backwards. stuck: and that is what the driver needs. */
  back(v, stuck) {
    const to = v < 0.4 ? 'Όπισθεν' : 'Φρένο', b = this.pedal.firstChild;
    if ((v < 0.4 || v > 1) && b.textContent !== to) b.textContent = to; // in between it stays as it is
    this.pedal.classList.toggle('need', stuck);
  }
  /** The gas glows until somebody new has found it. */
  go(on) {
    if (on !== this.glows) this.right.classList.toggle('need', (this.glows = on));
  }
}
