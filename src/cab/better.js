// Which cab they are in (src/game/garage.js), and the finer one, which comes and goes with its pass (src/game/fine.js). Who has none pays a few comparisons a picture for it, and never loads the rest.
import { MAKES } from '../actors/makes.js';
import { carOf, GIFT } from '../game/cars.js';
import { garage } from '../game/garage.js';
import { TUNES } from './drive.js';

const AGAIN = 20e3; // milliseconds until it asks once more for what did not arrive
const makeOf = (id) => MAKES.indexOf(carOf(id).name.split(' ')[0].toUpperCase());

export class Better {
  constructor(game, view, load = () => import('./fine.js'), of = garage) {
    Object.assign(this, { g: game, view, load, of, on: false, busy: false, extras: null, later: 0, bought: false, id: null, make: MAKES.indexOf('SKODA'), tries: null });
  }
  /** Whether the hours of the extras still run, by the city's clock. */
  get due() {
    return (this.g.fares.talk.can.paid?.fine || 0) > this.g.clock.now;
  }
  /** Nobody sits in the back and the cab stands: nothing about it changes in the middle of a ride. */
  get free() {
    return !this.g.fares.ride && Math.abs(this.g.car.v) < 0.5;
  }
  /** shown: its page is open in the menu, with the cab behind it, so the cab looks as with the pass as long as one looks. */
  update(dt, shown = false) {
    const { car } = this.g, owned = this.due, due = owned || shown;
    if (owned) this.of.runs(this.g.fares.talk.can.paid.fine, this.g.clock.now);
    const id = this.of.now(owned);
    if (owned || !this.on) this.bought = owned;
    if (id !== this.id && (!this.id || this.free || (owned && !this.on))) this.id = id;
    const { tune, thirst } = carOf(this.id);
    (car.tune = tune ?? TUNES.fine), (car.thirst = thirst); // the pass makes no car better: only its own is, and what else it brings is in every cab
    if ((due ? !this.on : this.on && this.free) && !this.busy && performance.now() > this.later) void this.turn(due);
    this.badge(this.tries?.car ?? (shown && this.on && !owned ? GIFT : this.id)); // tries: what they look at in the garage from the driver's seat, { car, on } as garage.look has it
    if (this.on) this.extras?.update(dt, car);
  }
  /** Whose it is, on the wheel. The rest of its cabin, and the star on the bonnet, follow from `shows` (inside.js). */
  badge(id) {
    if (id === this.shows) return;
    this.shows = id;
    this.g.cabin.wears?.(id);
    const make = makeOf(id);
    if (make !== this.make) this.g.cabin.make?.((this.make = make));
  }
  async turn(on) {
    this.busy = true;
    try {
      if (on && !this.extras) {
        const { Extras } = await this.load();
        this.extras = await new Extras(this.g.cabin).ready(this.view);
      }
      this.extras?.show(on);
      if (!on && this.on && this.bought) this.g.hud?.toast(this.extras.over, 6);
      this.bought &&= on;
      this.on = on;
    } catch (e) {
      this.g.record?.fault('cab', `finer: ${e.message}`);
      this.later = performance.now() + AGAIN;
    }
    this.busy = false;
  }
}
