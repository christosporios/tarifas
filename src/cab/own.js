// What the driver has bought (game/bought.js) stays with the cab. The brakes and the tyres are felt; what one sees is fetched by those who have any of it, and so is the GPS, and what there is to eat.
import { ROADS } from '#here';
import { bought } from '../game/bought.js';

const SEEN = { tree: 'trinkets', magnet: 'trinkets', dog: 'trinkets', nuts: 'trinkets', leopard: 'dress', fringe: 'dress', doily: 'dress', lights: 'dress' }; // and which file has it
const AGAIN = 20e3; // milliseconds until it asks once more for what did not arrive

export class Own {
  constructor(game, view, load = () => import('./trinkets.js'), guide = () => import('./gps.js'), food = () => import('./souvlaki.js'), wear = () => import('./dress.js')) {
    Object.assign(this, { g: game, view, load, guide, food, wear, trinkets: null, dress: null, gps: null, pita: null, busy: false, later: 0 });
  }
  update(dt, playing) {
    const { car } = this.g, { has } = bought;
    car.brakes = has.has('brakes');
    car.tyres = has.has('tyres');
    const { trinkets, dress } = this, missing = Object.keys(SEEN).find((id) => has.has(id) && !this[SEEN[id]]?.made[id]) || (has.has('gps') && !this.gps && 'gps') || (bought.smells && !this.pita && 'pita');
    if (missing && !this.busy && performance.now() > this.later) void this.fetch(missing);
    trinkets?.update(dt, car, has);
    dress?.update(dt, car, has);
    this.gps?.update(dt, has.has('gps'), playing);
    if (this.listed !== has.has('gps')) document.body.classList.toggle('gps', (this.listed = has.has('gps'))); // its key is in the list of keys
    this.pita?.update(dt, playing); // after the cabin and the other hand
    this.g.map.guide = this.gps?.ready && bought.guided ? this.gps.way : null; // a place on the map can be a destination now
  }
  /** The driver presses the GPS: off, and on again. False when there is none. */
  press() {
    if (!bought.has.has('gps')) return false;
    bought.off = !bought.off;
    bought.save();
    this.gps?.pressed();
    this.g.fares.guided();
    this.g.record.note('gps', { on: !bought.off });
    return true;
  }
  async fetch(id) {
    this.busy = true;
    try {
      if (id === 'gps') {
        const [{ Device }, { BANS }] = await Promise.all([this.guide(), ROADS.bans()]), gps = new Device(this.g, this.view, BANS);
        await gps.make();
        this.gps = gps;
      } else if (id === 'pita') {
        const { cabin } = this.g, pita = new (await this.food()).Pita(this.g, this.view, cabin.crosser.fingers);
        await pita.make();
        this.pita = cabin.eater = pita;
      } else {
        const { cabin } = this.g;
        if (SEEN[id] === 'dress') this.dress ??= new (await this.wear()).Dress(cabin, this.view);
        else this.trinkets ??= new (await this.load()).Trinkets(cabin, this.view);
        await this[SEEN[id]].make(id);
      }
    } catch (e) {
      console.warn('[cab]', e.message);
      this.later = performance.now() + AGAIN;
    }
    this.busy = false;
  }
}
