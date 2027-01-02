// Small things worth knowing, one at a time and only while nothing else is going on.
// Only what one would not find out alone, or miss: a button that is in sight needs no line, and every key is in the menu (ui/options.js).
// Whatever the driver already uses is never explained, and nothing is said twice.

import { bought } from './bought.js';

// el: with a keyboard, touch: with thumbs (without a line there is no tip for them), pad: with a controller, its button (ui/pad.js) and the line, when: only if it is of use now, first: also on the first ride of all, which has its own signs
// times: said in so many shifts, and not in one only
const TIPS = [
  { id: 'dark', key: 'G', el: 'Το GPS είναι σβηστό, με αυτό ανοίγει', touch: 'Το GPS είναι σβηστό. Πατήστε το για να ανοίξει', pad: ['r3', 'Το GPS είναι σβηστό, κρατήστε πατημένο τον δεξιό μοχλό'], times: 3, when: () => dark() }, // switched off by a thumb, it looks like a thing that has gone
  { id: 'sideways', touch: 'Με το κινητό στο πλάι βλέπετε περισσότερο δρόμο', when: () => innerHeight > innerWidth }, // an iPhone does not turn the page by itself
  { id: 'dots', touch: 'Ράδιο, φρέντο, τσιγάρο και όλα τα άλλα: πίσω από τις τρεις τελείες' }, // each had a button of its own over the street until 31 Dec 2026
  { id: 'look', key: 'Κλικ', el: 'Κοιτάτε γύρω με το ποντίκι', touch: 'Σύρετε το δάχτυλο για να κοιτάξετε γύρω', pad: ['rs', 'Κοιτάτε γύρω'] },
  { id: 'way', key: 'Space', el: 'Ρωτήστε τον πελάτη «από πού πάμε;»', touch: 'Πατήστε «Μιλήστε» και ρωτήστε «από πού πάμε;»', pad: ['lb', 'Ρωτήστε τον πελάτη «από πού πάμε;»'], first: true, when: ({ fares: { ride, talk } }) => talk.on && !talk.plain && ride?.t > 25 && !ride.asks && !ride.host },
  { id: 'address', key: 'R', el: 'Ακούτε ξανά πού πάτε', touch: 'Πατήστε το χαρτάκι για να ακούσετε ξανά πού πάτε', pad: ['down', 'Ακούτε ξανά πού πάτε'], when: (g) => g.fares.ride?.t > 25 },
  { id: 'radio', key: 'N', el: 'Ραδιόφωνο', pad: ['l3', 'Ραδιόφωνο, πατήστε τον αριστερό μοχλό'] },
  { id: 'map', key: 'M', el: 'Χάρτης', pad: ['view', 'Χάρτης'] },
  { id: 'gps', key: 'G', el: 'Σβήνει και ανοίγει το GPS', touch: 'Πατήστε το GPS για να σβήσει, και ξανά για να ανοίξει', pad: ['r3', 'Σβήνει και ανοίγει το GPS, κρατήστε πατημένο τον δεξιό μοχλό'], when: (g) => bought.guided && g.fares.ride?.t > 25 },
];
const dark = () => bought.has.has('gps') && bought.off;
const KEYS = { KeyN: 'radio', ShiftLeft: 'hand', ShiftRight: 'hand', KeyQ: 'glance', KeyE: 'glance', KeyB: 'glance', KeyR: 'address', KeyM: 'map', KeyH: 'horn', KeyZ: 'flash', KeyX: 'flash' }; // also those without a tip: the log counts them
const COUNTED = [...new Set([...Object.values(KEYS), ...TIPS.map((t) => t.id), 'volume', 'smoke'])];
const FIRST = 40, SOON = 6, EVERY = 80, STORE = 'tarifas-tips';
const PRESSED = 9; // seconds that the way to a pass stands there
const RIDES = 3; // the button for it says so in words with so many passengers. After them a phone has only the small one, and with a keyboard there is none until they bring something up or the space bar is pressed
const PUSHED = 1.4, BACK = 3; // seconds of gas that lead nowhere before we say how to back out, and how many times we say it
const PUSHES = 8, HELP = 25, JAM = 75, ATHWART = 4, ROOM = 8; // seconds of trying to get out of one place, and seconds since the first touch, before somebody helps. In a queue it may just be a red light, but not behind somebody who has stood across our way for ATHWART seconds. Metres: as far as that is one place, for between a tree and a lorry there is room to go back and forth
const INSIDE = 3; // seconds in a house

export class Tips {
  constructor(game, touch) {
    this.g = game;
    this.list = touch ? TIPS.filter((t) => t.touch).map((t) => ({ ...t, key: undefined, el: t.touch })) : TIPS.filter((t) => t.el);
    this.wait = dark() ? SOON : FIRST;
    this.pushed = this.inside = this.look = this.out = 0;
    this.touch = !!touch;
    this.told = new Set(); // on this shift
    try {
      this.seen = JSON.parse(localStorage.getItem(STORE)) || {};
    } catch {
      this.seen = {};
    }
  }
  /** The driver did this, by key or otherwise: no need to explain it. */
  used(what) {
    const id = KEYS[what] || what;
    if (!COUNTED.includes(id)) return;
    this.g.record.use(id);
    if (this.seen[id]) return;
    this.seen[id] = 1;
    this.save();
  }
  update(dt) {
    const { fares, first, hud } = this.g;
    if ((this.wait -= dt) > 0 || hud.busy || fares.talk.busy || fares.hush > 0 || fares.queue.length || fares.state === 'paying' || fares.state === 'leaving') return;
    const tip = this.list.find((t) => (t.first || !first.on) && !this.told.has(t.id) && !(this.seen[t.id] >= (t.times || 1)) && (!t.when || t.when(this.g)));
    if (!tip) return (this.wait = first.on ? 20 : 5);
    this.told.add(tip.id);
    this.g.record.note('tip', tip.id);
    this.seen[tip.id] = (this.seen[tip.id] || 0) + 1;
    this.save();
    this.wait = EVERY + Math.random() * 40;
    this.say(tip.key, tip.el, tip.pad);
  }
  say(key, text, [button, line] = []) {
    if (this.g.pad?.on && button) this.g.hud.tip('', line, button);
    else this.g.hud.tip(key, text);
  }
  /** Whether the nose is against a tree or a wall while the driver steps on the gas, from 0 to 1. Newcomers used to give up there: nothing said that the brake also goes backwards. */
  blocked(dt, gas, brake = 0) {
    const { car, record } = this.g, was = this.pushed;
    this.pushed = gas < 0.8 || Math.abs(car.v) > 0.5 || (car.manual && (car.gear < 1 || car.stalled || car.clutch > 0.3)) ? 0 : was + dt;
    const held = this.pushed >= PUSHED;
    this.indoors(dt);
    this.beyond(dt);
    this.trapped(dt, held, gas >= 0.8 || (brake >= 0.8 && car.v < 0.4));
    if (!held) return false;
    if (was < PUSHED) {
      const say = !(this.seen.back >= BACK);
      record.note('blocked', { told: say, ...(car.against && { by: car.against }) });
      if (say) {
        this.seen.back = (this.seen.back || 0) + 1;
        this.save();
        if (car.manual) this.say(!this.touch && ',', this.touch ? 'Κολλήσατε; Κατεβάστε με το − ως το R, και γκάζι' : 'Κολλήσατε; Κατεβάστε ως το R, και γκάζι', ['gd', 'Κολλήσατε; Κατεβάστε ως το R, και γκάζι']);
        else if (this.g.pad?.holds) this.g.hud.tip('', 'Κολλήσατε; Πατήστε το φρένο δύο φορές γρήγορα, και πάτε όπισθεν');
        else this.say(!this.touch && 'S', this.touch ? 'Κολλήσατε; Κρατήστε το «Όπισθεν»' : 'Κολλήσατε; Με αυτό πάτε όπισθεν', ['lt', 'Κολλήσατε; Με αυτό πάτε όπισθεν']);
      }
    }
    return true;
  }
  /** In somebody's living room, however they got there: from in there no street can be reached, and nobody has to try first. */
  indoors(dt) {
    const { car, fares, record } = this.g;
    if ((this.look -= dt) > 0) return;
    this.look = 1;
    if (!car.indoors || fares?.state === 'boarding' || fares?.state === 'paying') return void (this.inside = 0);
    if (++this.inside < INSIDE) return;
    this.inside = 0;
    const at = [car.x, car.z].map(Math.round), free = this.g.free('house');
    record.note('freed', { by: 'house', free, at });
    if (free) this.pushedOut();
    else this.look = 20;
  }
  /** Where the map ends, which nobody sees from behind the wheel: at once, for a few metres further there is no ground. */
  beyond(dt) {
    const { car, fares, record } = this.g;
    if ((this.out -= dt) > 0 || !this.g.ended?.(car.x, car.z) || fares?.state === 'boarding' || fares?.state === 'paying') return;
    const at = [car.x, car.z].map(Math.round), free = this.g.free('map');
    record.note('freed', { by: 'map', free, at });
    if (free) this.pushedOut('Εδώ τελειώνει ο χάρτης. Δύο περαστικοί σάς γύρισαν στην πόλη');
    else this.out = 5;
  }
  pushedOut(says = 'Δύο περαστικοί σάς έσπρωξαν ως τον δρόμο') {
    this.trap = null;
    this.pushed = 0;
    this.g.hud.toast(says, 5);
  }
  /** Still there after all that, and still trying, forwards or backwards: somebody helps. A cab between a tree and a lorry is never quite still, and never pushes for long: so only the place counts, and that it keeps touching something.
      held: the gas leads nowhere, which on a slope is so without touching anything. */
  trapped(dt, held, tries) {
    const { car, fares, nav, record } = this.g, by = car.against;
    if (this.trap && Math.hypot(car.x - this.trap.x, car.z - this.trap.z) > ROOM) this.trap = null;
    if (!this.trap && !held && !by) return;
    const trap = (this.trap ??= { x: car.x, z: car.z, since: 0, tried: 0, athwart: 0, solid: null });
    trap.since += dt;
    if (tries) trap.tried += dt;
    if (by) trap.by = by;
    if (by && by !== 'car') trap.solid = by;
    if (by === 'car' && car.across) trap.athwart += dt;
    if (!(held || by) || !tries || trap.tried < PUSHES || trap.since < HELP || fares?.state === 'boarding' || fares?.state === 'paying') return;
    const jam = trap.by === 'car' && !trap.solid && !nav?.offRoad(car.x, car.z); // nobody queues on the pavement, or against a tree
    if (jam && trap.athwart < ATHWART && trap.since < JAM) return;
    const free = this.g.free(jam ? 'car' : trap.solid);
    record.note('freed', { by: trap.solid || trap.by, free, secs: Math.round(trap.since), ...(jam && trap.athwart >= ATHWART && { across: true }) });
    if (!free) return void (trap.tried = 0); // and once more in a while
    this.pushedOut(jam ? 'Ένας τροχονόμος σάς έβγαλε από το μποτιλιάρισμα' : undefined);
  }
  /** The talk key or button, pressed without a pass: nobody hears them, and with a passenger in the cab it says what that takes. Many press it to brake: so it opens nothing by itself. */
  unheard(talk) {
    const { record } = this.g;
    record.use('talk without a pass');
    if (!talk.offers(PRESSED) || this.told.has('pass')) return;
    this.told.add('pass');
    record.note('pass', { at: this.touch ? 'button' : 'key' }); // once a shift
  }
  /** Without a pass: whether this passenger is one of the first few, with whom the button says in words that one can talk to them. */
  shows(R) {
    if (R.button === undefined && (R.button = !(this.seen.pass >= RIDES))) {
      this.seen.pass = (this.seen.pass || 0) + 1;
      this.save();
    }
    return R.button;
  }
  /** They have opened the page about it, so they know: the next passenger does not have it. */
  knows() {
    this.seen.pass = RIDES;
    this.save();
  }
  save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(this.seen));
    } catch {}
  }
}
