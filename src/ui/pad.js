// A game controller: driving with sticks and triggers, and a button for most of what the keys do.
// A button presses its key for the driver: whatever is open then treats the two alike, and no part of the game has to know that there are controllers.
// While a page with buttons is open (the menu, a card, the black screen) stick and cross choose one, the lower button presses it and the right one goes back.
import { keyFor } from './keys.js';
import { gentle } from './thumb.js';
import { awake } from './touch.js';
import { PEDALS, STICK, Watch, Wheels, marked, steers, usual, wheeled } from './wheels.js';

const IDS = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'l3', 'r3', 'up', 'down', 'left', 'right']; // in the order of the standard: a is the lower one of the four, whatever is printed on it
const KEYS = { a: 'Digit1', b: 'Escape', x: 'KeyH', y: 'KeyC', lb: 'Space', rb: 'ShiftLeft', menu: 'Slash', left: 'KeyZ', right: 'KeyX' };
const HELD = { down: 'KeyY', left: 'KeyX', right: 'KeyZ', l3: 'KeyF', r3: 'KeyG', view: 'KeyV', up: 'KeyJ' }, LONG = 500; // what is pressed as well once a button has been down for so many milliseconds. A cross does not go left and right at once, so for the hazard lights one side is held
const TAPPED = { down: 'KeyR', l3: 'KeyN', r3: 'Digit5', view: 'KeyM', up: 'KeyT' }; // what is pressed when one comes up again before that
const XBOX = { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', view: 'View', menu: 'Menu', ls: 'Ⓛ', rs: 'Ⓡ', l3: 'LS', r3: 'RS', up: '↑', down: '↓', left: '←', right: '→' };
const SONY = { ...XBOX, a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', l3: 'L3', r3: 'R3', view: 'Share', menu: 'Options' };
const PRESSED = { a: '1', b: '2', x: 'H', y: 'C', lb: 'Space', rb: 'Shift', view: 'M', menu: 'Esc', l3: 'N', r3: '5', up: 'T', down: 'R', left: 'Z', right: 'X' }; // the keys for what a button no longer does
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
const HORN = 2; // the button that sounds it, for whoever has not chosen another
const SPARE = { lb: 'a', rb: 'b' }; // where talking and the handbrake go when their buttons change gears: to the two that only answer questions. On a controller whatever else has to make room goes there too, as long as one of them is free
const TRIGGERS = { 6: 'brake', 7: 'gas' }; // of the standard: what they are until somebody has given that to another button
const MUTE = 1500; // milliseconds at the most until a button that has just been shown to us does something again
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
  clutch = null; // how far that pedal is down. null: there is none that we know
  look = null; // [x, y] of the right stick, unless it is at rest
  on = false; // it is what the driver has touched last: the page speaks of its buttons, and not of keys
  names = XBOX;
  hand = false; // whether the driver changes gears, see cab/gears.js. Then some buttons are for that, and no longer for what they do otherwise
  lever = null; // which gear a stick is in: 1 to 5, -1 the reverse, 0 none. null as long as nobody has touched one
  wheels = new Wheels();
  watch = null; // while they show us which pedal or button is which: { what, look, done }
  mute = 0;
  honks = false;
  holds = false; // whether they drive with the steering wheel now. One that only stands there may be turned a little, and would pull the cab of whoever drives with keys to one side
  map = null; // the paper map, once there is one
  also = {};
  busy = [];
  geared = []; // and which of these change gears
  held = {}; // for each button that is down, since when, and the keys that went down with it
  was = new Map(); // for each controller, which of its buttons were down
  /** used(): somebody is there. first(what): once, what kind of controller it is. */
  constructor({ used, first }) {
    Object.assign(this, { used, first });
    const go = () => (cancelAnimationFrame(this.next), this.run());
    addEventListener('gamepadconnected', go);
    if (navigator.getGamepads?.().some?.(Boolean)) go(); // the page has been loaded again
    addEventListener('keydown', (e) => e.isTrusted && (this.show(false), /^(Key[WASD]|Arrow)/.test(e.code) && (this.holds = false)));
    addEventListener('pointerdown', () => this.show(false));
  }
  /** For buttons that depend on what goes on in the game: which key one is at this moment, if not the usual. */
  now() {}
  /** The stick has been moved, to a gear or out of one. */
  put() {}
  /** Whether one of the two that answer has to do that now, or close something. geared: it changes gears otherwise, and only what cannot wait goes before that. */
  asked() {}
  run(now = performance.now()) {
    const some = this.update(now);
    this.next = some && requestAnimationFrame((t) => this.run(t)); // the others pay nothing for it
  }
  /** Reads what is connected. False when nothing is. */
  update(now) {
    const all = [...navigator.getGamepads()].filter((p) => p?.connected), dt = Math.min(0.1, (now - (this.then ?? now)) / 1000);
    this.then = now;
    for (const i of this.was.keys()) if (!all.some((p) => p.index === i)) this.was.delete(i), this.wheels.forget(i);
    if (!document.hasFocus()) return this.rest(), all.length > 0; // it may be playing another game
    if (this.watch || this.mute) return this.learns(all, now), all.length > 0;
    // the one whose button was pressed last. There are keyboards and chairs that say they are controllers, with a button that is always down
    for (const p of all) {
      const down = p.buttons.map((b) => b.pressed), was = this.was.get(p.index), fresh = down.map((d, i) => d && (was ? !was[i] : this.index === undefined)), main = p.index === this.index;
      const { up, down: low, ...has } = this.wheels.of(p, main), gears = [up, low, ...[...STICK, ...PEDALS, 'horn'].map((k) => has[k])].map((b) => b?.button);
      // a stick or pedals of their own, beside the wheel, do not take the wheel's place. And whoever has a wheel may begin with the gas, or with the clutch
      if (!main && (fresh.some((d, i) => d && (this.index === undefined || !gears.includes(i))) || (this.index === undefined && ['gas', 'clutch'].some((k) => this.wheels.of(p, true)[k] && this.wheels.down(p, this.wheels.of(p, true)[k]) > PUSHED)))) this.take(p);
      if (this.hand && !page()) for (const [b, code] of [[up, 'Period'], [low, 'Comma']]) if (b && was && fresh[b.button] && !this.answers(p, b.button)) this.used(), this.send('keydown', code), this.send('keyup', code);
      this.was.set(p.index, down);
    }
    const p = all.find((p) => p.index === this.index);
    if (!p) return this.rest(), (this.index = undefined), (this.clutch = null), all.length > 0;
    this.read(p, now, dt, all);
    return true;
  }
  take(p) {
    this.rest();
    this.index = p.index;
    this.turned(p);
    if (!this.known) (this.known = true), this.first({ id: p.id.slice(0, 80), standard: p.mapping === 'standard' }), awake();
  }
  /** What is on its buttons may be something else now: another controller, or the gears have come or gone. */
  turned(p = [...(navigator.getGamepads?.() || [])].find((p) => p?.index === this.index)) {
    this.also = {}; // what the two that answer do while nobody asks anything
    this.busy = this.geared = []; // its buttons that change gears, or are pedals
    if (!p) return;
    this.wheel = steers(p);
    const has = this.wheels.of(p, true), names = { ...printed(p.id) }, std = p.mapping === 'standard', name = (i) => (std && IDS[i] ? printed(p.id)[IDS[i]] : marked(p, i)), named = (k) => (!has[k] ? '' : !std && has[k].button === usual(p)[k].button ? { up: 'δεξί', down: 'αριστερό' }[k] : name(has[k].button)); // of the two paddles
    if (this.wheel && !std) IDS.forEach((id, i) => (names[id] = i in ROUND ? names[id] : PEDALS.includes({ rt: 'gas', lt: 'brake' }[id]) ? 'πεντάλ' : marked(p, i)));
    const horn = this.horn();
    this.geared = this.hand ? ['up', 'down', ...STICK].map((k) => has[k]?.button).filter((i) => i !== undefined) : [];
    this.busy = [...PEDALS.map((k) => has[k]?.button), ...this.geared].concat(horn ? [HORN, has.horn?.button] : []).filter((i) => i !== undefined && !(i in ROUND && !std));
    const free = (to) => to && !this.busy.includes(IDS.indexOf(to)) && !this.also[to], room = this.busy.map((i) => IDS[i]).filter((id) => id in PRESSED).sort((a, b) => (b in SPARE) - (a in SPARE)); // those two first, each to its own
    for (const id of room) {
      if (std && (id === 'a' || id === 'b') && this.geared.includes(IDS.indexOf(id))) continue; // they go on answering, see `answers`
      const to = free(SPARE[id]) ? SPARE[id] : std && !(id === 'x' && horn) && ['a', 'b'].find(free);
      if (to) (this.also[to] = id), (names[id] = names[to]);
      else names[id] = keyFor(PRESSED[id]);
    }
    if (horn) names.x = horn.p === p ? name(horn.button) : marked(horn.p, horn.button);
    this.names = names;
    for (const [id, name] of Object.entries({ ...names, gu: named('up'), gd: named('down') })) document.body.style.setProperty('--pad-' + id, JSON.stringify(name));
  }
  /** Whether a button of a controller that changes gears is one of the two that answer, and has to do that at this moment. */
  answers(p, i) {
    return p.mapping === 'standard' && this.geared.includes(i) && (IDS[i] === 'a' || IDS[i] === 'b') && !!this.asked(IDS[i], true);
  }
  /** What the buttons of a controller that change gears would do otherwise, for the page: for each { was: its name, now: the button or the key that does it instead }. */
  get moved() {
    const p = [...(navigator.getGamepads?.() || [])].find((p) => p?.index === this.index);
    return p?.mapping === 'standard' ? this.geared.map((i) => IDS[i]).filter((id) => id in PRESSED && id !== 'a' && id !== 'b').map((id) => ({ was: printed(p.id)[id], now: this.names[id] })) : [];
  }
  /** The button that they have chosen for the horn, and on what it is: { p, button }. Nothing if it is where it always is. */
  horn(all = [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected)) {
    for (const p of all) {
      const b = this.wheels.of(p, p.index === this.index).horn;
      if (b) return { p, button: b.button };
    }
  }
  /** They show us which pedal or button is which. what: 'gas', 'brake', 'clutch', 'up', 'down', 'horn', or a place of the stick. done(is): what it was. taken(pedal): they have pressed a trigger that is the gas or the brake, and we go on waiting. null: they do not want to any more. */
  learn(what, done, taken) {
    this.rest();
    this.watch = what && { what, done, taken, is: new Watch(what) };
  }
  learns(all, now) {
    for (const p of all) this.was.set(p.index, p.buttons.map((b) => b.pressed));
    if (!this.watch) return void ((now > this.mute || !all.some((p) => p.buttons.some((b) => b.pressed))) && (this.mute = 0));
    const { what, done, taken, is } = this.watch, got = is.look(all, now);
    if (!got) return;
    const pedal = got.p.mapping === 'standard' && !PEDALS.includes(what) && TRIGGERS[got.is.button];
    if (pedal && !this.wheels.of(got.p, true)[pedal]) return (this.watch.is = new Watch(what)), void taken?.(pedal); // it would do both at once
    this.used();
    if (this.index === undefined) this.take(got.p);
    this.wheels.set(what, got.p, got.is, all, this.index);
    this.watch = null;
    this.mute = now + MUTE; // it is still down, and would press something on this page
    this.turned();
    done({ id: got.p.id.slice(0, 80), ...got.is });
  }
  /** Nobody has shown us anything. gears: only those are as in the beginning, and the rest stays. */
  forget(gears) {
    gears ? this.wheels.usual([...(navigator.getGamepads?.() || [])].filter((p) => p?.connected)) : this.wheels.reset();
    this.turned();
  }
  /** How far a pedal is down, whatever it hangs on. i: which button of the standard it is otherwise. */
  pedal(name, main, all, i) {
    let far = 0, own = false;
    for (const p of all) {
      const b = this.wheels.of(p, p === main)[name];
      if (b) (own = true), (far = Math.max(far, this.wheels.down(p, b)));
    }
    return own ? far : i === undefined ? null : trigger(main.buttons[i]);
  }
  /** Which gear the stick is in. */
  leverAt(main, all) {
    for (const p of all) {
      const has = this.wheels.of(p, p === main), g = STICK.find((g) => p.buttons[has[g]?.button]?.pressed);
      if (g) return g === 'r' ? -1 : Math.min(5, +g);
    }
    return this.lever === null ? null : 0;
  }
  /** What is pressed at this moment, by the names that `learn` has for it: for the page where one sees that it works. */
  get pressed() {
    const all = [...navigator.getGamepads()].filter((p) => p?.connected), main = all.find((p) => p.index === this.index), on = {};
    if (main) for (const [k, i] of [['gas', 7], ['brake', 6], ['clutch']]) on[k] = this.pedal(k, main, all, i);
    for (const p of all) for (const [k, b] of Object.entries(this.wheels.of(p, p === main))) if (!PEDALS.includes(k)) on[k] ||= +!!p.buttons[b.button]?.pressed;
    if (main && !this.horn(all) && !this.busy.includes(HORN)) on.horn = +!!main.buttons[HORN]?.pressed;
    return on;
  }
  /** Whether we know which one that is. Of a steering wheel also before they have touched it. */
  knows(what) {
    const all = [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected), main = all.find((p) => (this.index === undefined ? steers(p) : p.index === this.index));
    if (what === 'horn') return !!this.horn(all) || (!!main && !this.busy.includes(HORN));
    return all.some((p) => this.wheels.of(p, p === main)[what]) || (what !== 'clutch' && PEDALS.includes(what) && main?.mapping === 'standard');
  }
  /** Whether there is a steering wheel, touched or not. */
  get helm() {
    return [...(navigator.getGamepads?.() || [])].some((p) => p?.connected && steers(p));
  }
  /** Whether there is anything to press at all. */
  get any() {
    return [...(navigator.getGamepads?.() || [])].some((p) => p?.connected);
  }
  /** Nobody holds it any more. */
  rest() {
    this.honk(false);
    for (const id of Object.keys(this.held)) this.release(id, true);
    this.gas = this.brake = this.steer = 0;
    this.look = null;
  }
  read(p, now, dt, all = [p]) {
    const at = page(), map = !at && this.map?.open && this.map, [x, up, u = 0, v = 0] = p.axes.map(stick), std = p.mapping === 'standard', y = this.wheel ? 0 : up, still = this.wheel && at?.matches('.helm'); // still: they try their buttons there, see wheel.js. of the others nobody knows what the rest of the axes are: on a steering wheel, the pedals
    if (at !== this.at) (this.at = at), (this.way = this.towards(p)), (this.turn = Infinity); // whoever was steering when it opened has not chosen anything yet
    IDS.forEach((id, i) => {
      const down = pressed(p, i);
      if (down !== (id in this.held)) down ? ((this.busy.includes(i) && !at && !this.answers(p, i)) || still ? (this.held[id] = { at: Infinity, keys: [] }) : this.press(id, at, map, now)) : this.release(id); // on a page all of them are what they always are
      else if (down && now - this.held[id].at > LONG) this.long(id);
    });
    this.gas = this.pedal('gas', p, all, 7);
    this.brake = this.pedal('brake', p, all, 6);
    this.clutch = this.pedal('clutch', p, all);
    const horn = this.horn(all);
    this.honk(!at && !!horn?.p.buttons[horn.button]?.pressed);
    const lever = this.hand ? this.leverAt(p, all) : null;
    if (lever !== this.lever) (this.lever = lever), lever !== null && (this.used(), this.put(lever));
    this.holds &&= !!this.wheel;
    if (this.wheel && (this.gas || this.brake || this.clutch)) this.holds = true;
    this.steer = at || map ? 0 : this.holds ? wheeled(p, p.axes[0]) : x;
    this.look = std && !at && !map && (u || v) ? [u, v] : null;
    if (at) {
      this.choose(at, this.towards(p), now);
      if (std && v) (at.querySelector('.page') || at).scrollBy(0, v * PAN * dt);
    }
    if (map && (x || y || (std && v))) map.push(x * PAN * dt, y * PAN * dt, std ? ZOOM ** (-v * dt) : 1);
    const moved = p.axes.slice(0, std ? 4 : this.wheel ? 1 : 2).some((v) => Math.abs(v) > PUSHED); // a worn one that lies on the table is nobody at the wheel
    if (this.gas || this.brake || this.clutch || moved) this.used();
    if (Object.keys(this.held).length || moved) this.show(true);
  }
  honk(on) {
    if (on === this.honks) return;
    this.honks = on;
    if (on) this.used();
    this.send(on ? 'keydown' : 'keyup', KEYS.x);
  }
  show(on) {
    if (on !== this.on) document.body.classList.toggle('padded', (this.on = on));
  }

  // ---- buttons
  press(id, at, map, now) {
    const as = (!at && !this.asked(id) && this.also[id]) || id, it = (this.held[id] = { as, at: at || (id === 'l3' && Math.abs(this.steer) > SLIPPED) ? Infinity : now, keys: [] }); // who turns the wheel hard pushes that stick in without meaning to
    this.used();
    if (at) return this.act(id, at);
    if (map && (id === 'up' || id === 'down')) return (it.at = Infinity), map.push(0, 0, id === 'up' ? STEP : 1 / STEP); // and not the arrow, which costs half of the fare
    const code = this.now(as) || KEYS[as];
    if (code) this.down(it, code);
  }
  long(id) {
    const it = this.held[id], code = HELD[it.as];
    it.at = Infinity;
    if (code && !Object.values(this.held).some(({ keys }) => keys.includes(code))) this.down(it, code); // unless somebody does press both sides
  }
  /** lost: nobody has let go of it on purpose. */
  release(id, lost) {
    const it = this.held[id];
    delete this.held[id];
    if (TAPPED[it.as] && it.at < Infinity && !lost) this.down(it, TAPPED[it.as]);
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
    const [x = 0, y = 0] = this.wheel ? [p.axes[0]] : p.axes, cross = Object.keys(WAYS).find((id) => pressed(p, IDS.indexOf(id)));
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
    if (id === 'menu' && at.matches('.options')) return this.act('b', at); // the button that has opened it
    if (id !== 'a' && id !== 'menu') return;
    const all = choices(at), here = id === 'a' && all.find((e) => e === document.activeElement), start = all.find((e) => e.matches('.start, .go'));
    if (here || start) return (here || start).click();
    if (id === 'a') this.main(all)?.focus(); // first they see what it is
  }

  /** In the hands: a bump. force: from 0 to 1. */
  shake(force, ms = 60 + force * 240) {
    if (!this.on) return;
    const p = navigator.getGamepads().find((p) => p?.index === this.index);
    p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, force), weakMagnitude: Math.min(1, force * 0.6) })?.catch?.(() => {});
  }
}
