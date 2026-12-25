// A game controller: driving with sticks and triggers, and a button for most of what the keys do.
// A button presses its key for the driver: whatever is open then treats the two alike, and no part of the game has to know that there are controllers.
// While a page with buttons is open (the menu, a card, the black screen) stick and cross choose one, the lower button presses it and the right one goes back.
import { gentle } from './thumb.js';
import { awake } from './touch.js';

const IDS = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'l3', 'r3', 'up', 'down', 'left', 'right']; // in the order of the standard: a is the lower one of the four, whatever is printed on it
const KEYS = { a: 'Digit1', b: 'Escape', x: 'KeyH', y: 'KeyC', lb: 'Space', rb: 'ShiftLeft', view: 'KeyM', menu: 'Slash', r3: 'KeyG', up: 'KeyT', down: 'KeyR', left: 'KeyZ', right: 'KeyX' };
const HELD = { left: 'KeyX', right: 'KeyZ', l3: 'KeyF' }, LONG = 500; // what is pressed as well once a button has been down for so many milliseconds. A cross does not go left and right at once, so for the hazard lights one side is held
const TAPPED = { l3: 'KeyN' }; // what is pressed when one comes up again before that
const XBOX = { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', view: 'View', menu: 'Menu', ls: 'Ⓛ', rs: 'Ⓡ', l3: 'LS', r3: 'RS', up: '↑', down: '↓', left: '←', right: '→' };
const SONY = { ...XBOX, a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', l3: 'L3', r3: 'R3', view: 'Share', menu: 'Options' };
const NINTENDO = { ...XBOX, a: 'B', b: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', l3: 'Ⓛ', r3: 'Ⓡ', view: '−', menu: '+' };
/** What is printed on its buttons. id: how the browser calls it. Those that we do not know mostly have the letters of the Xbox. */
export const printed = (id) => (/dualsense|0ce6/i.test(id) ? { ...SONY, view: 'Create' } : /054c|dualshock|playstation|^wireless controller/i.test(id) ? SONY : /057e|nintendo|switch|joy-?con|^pro controller/i.test(id) ? NINTENDO : XBOX);

const DEAD = 0.12, SLACK = 0.04, PUSHED = 0.5; // of a stick, of a trigger: what they show at rest when they are worn. And how far a stick is pushed by somebody who means it
/** A stick, from -1 to 1: gentle around the middle, as a thumb on glass is. */
const stick = (v = 0) => gentle((Math.sign(v) * Math.max(0, Math.abs(v) - DEAD)) / (1 - DEAD));
const ROUND = { 12: 0, 13: 4, 14: 6, 15: 2 }; // the cross, by its numbers in the standard: eighths of a turn from the top
/** Whether a button is down. On one that is not of the standard, such as most steering wheels, a cross is the tenth axis, which goes round from -1, in eight steps, and is out of range at rest. The buttons with the numbers of a cross are something else there: gears, which stay down. */
const pressed = (p, i) => (p.mapping === 'standard' || !(i in ROUND) ? !!p.buttons[i]?.pressed : Math.abs((p.axes[9] + 1) * 3.5 - ROUND[i]) < 0.2);
const trigger = (b) => ((b?.value || 0) < SLACK ? 0 : b.value);
const SLIPPED = 0.3; // of the wheel
const WAIT = 420, AGAIN = 150; // milliseconds: a direction that is held goes on to the next button
const PAN = 900, ZOOM = 1.8, STEP = 1.4; // of the map: pixels a second, times larger in a second, and with one press

/** The pages, uppermost first, that are for choosing and not for driving. */
const PAGES = ['.scold', '.broken', '.sheet:not([inert])', '.door.on', '.menu:not(.off)', '.spot.on'];
const page = () => PAGES.reduce((e, s) => e || document.querySelector(s), null);
const choices = (page) => [...page.querySelectorAll('a[href], button')].filter((e) => !e.disabled && e.offsetWidth && getComputedStyle(e).visibility === 'visible');

const WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
/** The nearest of all that lies that way, or undefined. from and all: boxes, { left, top, right, bottom }. What is not straight ahead counts as further away. */
export function beside(from, all, way) {
  const [x] = WAYS[way], gap = (a, b, c, d) => Math.max(0, a - d, c - b);
  const starts = { right: (r) => r.left - (from.left + from.right) / 2, left: (r) => (from.left + from.right) / 2 - r.right, down: (r) => r.top - (from.top + from.bottom) / 2, up: (r) => (from.top + from.bottom) / 2 - r.bottom }[way];
  let best, least = Infinity;
  for (const r of all) {
    const on = starts(r);
    if (r === from || on < 0) continue;
    const far = [gap(r.left, r.right, from.left, from.right), gap(r.top, r.bottom, from.top, from.bottom)], [ahead, aside] = x ? far : far.reverse(), d = ahead + aside * 2 + on * 0.05;
    if (d < least) (least = d), (best = r);
  }
  return best;
}

export class Pad {
  gas = 0;
  brake = 0;
  steer = 0;
  look = null; // [x, y] of the right stick, unless it is at rest
  on = false; // it is what the driver has touched last: the page speaks of its buttons, and not of keys
  names = XBOX;
  map = null; // the paper map, once there is one
  held = {}; // for each button that is down, since when, and the keys that went down with it
  was = new Map(); // for each controller, which of its buttons were down
  /** used(): somebody is there. first(what): once, what kind of controller it is. */
  constructor({ used, first }) {
    Object.assign(this, { used, first });
    const go = () => (cancelAnimationFrame(this.next), this.run());
    addEventListener('gamepadconnected', go);
    if (navigator.getGamepads?.().some?.(Boolean)) go(); // the page has been loaded again
    addEventListener('keydown', (e) => e.isTrusted && this.show(false));
    addEventListener('pointerdown', () => this.show(false));
  }
  /** For buttons that depend on what goes on in the game: which key one is at this moment, if not the usual. */
  now() {}
  run(now = performance.now()) {
    const some = this.update(now);
    this.next = some && requestAnimationFrame((t) => this.run(t)); // the others pay nothing for it
  }
  /** Reads what is connected. False when nothing is. */
  update(now) {
    const all = [...navigator.getGamepads()].filter((p) => p?.connected), dt = Math.min(0.1, (now - (this.then ?? now)) / 1000);
    this.then = now;
    for (const i of this.was.keys()) if (!all.some((p) => p.index === i)) this.was.delete(i);
    if (!document.hasFocus()) return this.rest(), all.length > 0; // it may be playing another game
    // the one whose button was pressed last. There are keyboards and chairs that say they are controllers, with a button that is always down
    for (const p of all) {
      const down = p.buttons.map((b) => b.pressed), was = this.was.get(p.index);
      if (p.index !== this.index && down.some((d, i) => d && (was ? !was[i] : this.index === undefined))) this.take(p);
      this.was.set(p.index, down);
    }
    const p = all.find((p) => p.index === this.index);
    if (!p) return this.rest(), (this.index = undefined), all.length > 0;
    this.read(p, now, dt);
    return true;
  }
  take(p) {
    this.rest();
    this.index = p.index;
    this.names = printed(p.id);
    for (const [id, name] of Object.entries(this.names)) document.body.style.setProperty('--pad-' + id, JSON.stringify(name));
    if (!this.known) (this.known = true), this.first({ id: p.id.slice(0, 80), standard: p.mapping === 'standard' }), awake();
  }
  /** Nobody holds it any more. */
  rest() {
    for (const id of Object.keys(this.held)) this.release(id, true);
    this.gas = this.brake = this.steer = 0;
    this.look = null;
  }
  read(p, now, dt) {
    const at = page(), map = !at && this.map?.open && this.map, [x, y, u = 0, v = 0] = p.axes.map(stick), std = p.mapping === 'standard'; // of the others nobody knows what the rest of the axes are: on a steering wheel, the pedals
    if (at !== this.at) (this.at = at), (this.way = this.towards(p)), (this.turn = Infinity); // whoever was steering when it opened has not chosen anything yet
    IDS.forEach((id, i) => {
      const down = pressed(p, i);
      if (down !== (id in this.held)) down ? this.press(id, at, map, now) : this.release(id);
      else if (down && now - this.held[id].at > LONG) this.long(id);
    });
    this.gas = trigger(p.buttons[7]);
    this.brake = trigger(p.buttons[6]);
    this.steer = at || map ? 0 : x;
    this.look = std && !at && !map && (u || v) ? [u, v] : null;
    if (at) {
      this.choose(at, this.towards(p), now);
      if (std && v) (at.querySelector('.page') || at).scrollBy(0, v * PAN * dt);
    }
    if (map && (x || y || (std && v))) map.push(x * PAN * dt, y * PAN * dt, std ? ZOOM ** (-v * dt) : 1);
    const moved = p.axes.slice(0, std ? 4 : 2).some((v) => Math.abs(v) > PUSHED); // a worn one that lies on the table is nobody at the wheel
    if (this.gas || this.brake || moved) this.used();
    if (Object.keys(this.held).length || moved) this.show(true);
  }
  show(on) {
    if (on !== this.on) document.body.classList.toggle('padded', (this.on = on));
  }

  // ---- buttons
  press(id, at, map, now) {
    const it = (this.held[id] = { at: at || (id === 'l3' && Math.abs(this.steer) > SLIPPED) ? Infinity : now, keys: [] }); // who turns the wheel hard pushes that stick in without meaning to
    this.used();
    if (at) return this.act(id, at);
    if (map && (id === 'up' || id === 'down')) return map.push(0, 0, id === 'up' ? STEP : 1 / STEP); // and not the arrow, which costs half of the fare
    const code = this.now(id) || KEYS[id];
    if (code) this.down(it, code);
  }
  long(id) {
    const it = this.held[id], code = HELD[id];
    it.at = Infinity;
    if (code && !Object.values(this.held).some(({ keys }) => keys.includes(code))) this.down(it, code); // unless somebody does press both sides
  }
  /** lost: nobody has let go of it on purpose. */
  release(id, lost) {
    const it = this.held[id];
    delete this.held[id];
    if (TAPPED[id] && it.at < Infinity && !lost) this.down(it, TAPPED[id]);
    for (const code of it.keys) this.send('keyup', code);
  }
  down(it, code) {
    it.keys.push(code);
    this.send('keydown', code);
  }
  send(what, code) {
    dispatchEvent(new KeyboardEvent(what, { code, key: code === 'Escape' ? code : '' }));
  }

  // ---- pages
  /** Which way the cross or the left stick points. */
  towards(p) {
    const [x = 0, y = 0] = p.axes, cross = Object.keys(WAYS).find((id) => pressed(p, IDS.indexOf(id)));
    return cross || (Math.max(Math.abs(x), Math.abs(y)) < PUSHED ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up');
  }
  choose(at, way, now) {
    if (way === this.way && !(way && now > this.turn)) return;
    this.turn = now + (way === this.way ? AGAIN : WAIT);
    this.way = way;
    if (way) this.go(at, way);
  }
  go(at, way) {
    const all = choices(at), here = all.find((e) => e === document.activeElement);
    if (!here) return this.main(all)?.focus();
    const boxes = new Map(all.map((e) => [e.getBoundingClientRect(), e])), [from] = [...boxes].find(([, e]) => e === here);
    boxes.get(beside(from, [...boxes.keys()], way))?.focus();
  }
  /** What most people press there. */
  main(all) {
    return all.find((e) => e.matches('.start, .go')) || all.find((e) => !e.matches('.back')) || all[0];
  }
  act(id, at) {
    if (id === 'b') return this.send('keydown', 'Escape'), this.send('keyup', 'Escape');
    if (id !== 'a' && id !== 'menu') return;
    const all = choices(at), here = id === 'a' && all.find((e) => e === document.activeElement), start = all.find((e) => e.matches('.start, .go'));
    if (here || start) return (here || start).click();
    if (id === 'a') this.main(all)?.focus(); // first they see what it is
  }

  /** Tyres that slide, a little at a time, and never instead of a bump that is still felt. slip: of the car. */
  slide(slip) {
    if (slip > 0.7 && !(performance.now() < this.shaken)) this.shake(Math.min(0.25, 0.05 + (slip - 0.7) * 0.15), 100);
  }
  /** In the hands: a bump. force: from 0 to 1. */
  shake(force, ms = 60 + force * 240) {
    if (!this.on) return;
    this.shaken = performance.now() + ms;
    const p = navigator.getGamepads().find((p) => p?.index === this.index);
    p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, force), weakMagnitude: Math.min(1, force * 0.6) })?.catch?.(() => {});
  }
}
