// What the driver has bought (game/bought.js) stays with the cab. The brakes, the tyres and the engine are felt; what one sees is fetched by those who have any of it, and so is the GPS, and what there is to eat.
import { ROADS } from '#here';
import { bought } from '../game/bought.js';
import { garage } from '../game/garage.js';

const SEEN = { tree: 'trinkets', magnet: 'trinkets', dog: 'trinkets', nuts: 'trinkets', potato: 'trinkets', scent: 'trinkets', pos: 'trinkets', leopard: 'dress', fringe: 'dress', doily: 'dress', lights: 'dress', fan: 'dress' }; // and which file has it
const AGAIN = 20e3; // milliseconds until it asks once more for what did not arrive
const LONG = 30e3; // and for how long nothing else is fetched meanwhile: a connection can go silent for minutes, and an import() on it says nothing
const TELL = 75e3; // after so long without what they have paid for a driver hears that a fresh page has it

export class Own {
  constructor(game, view, load = () => import('./trinkets.js'), guide = () => import('./gps.js'), food = () => import('./souvlaki.js'), sweet = () => import('./bougatsa.js'), wear = () => import('./dress.js'), line = () => import('./trim.js'), lacquer = () => import('./nails.js')) {
    Object.assign(this, { g: game, view, load, guide, food, sweet, wear, line, lacquer, painted: null, better: null, trim: null, lined: 'stock stock false', trinkets: null, dress: null, gps: null, pita: null, pie: null, busy: false, later: {}, missed: {}, told: false });
  }
  update(dt, playing) {
    const { car } = this.g, has = bought.seen;
    car.brakes = has.has('brakes');
    car.tyres = has.has('tyres');
    car.tuned = has.has('engine');
    const { trinkets, dress } = this;
    for (const id in SEEN) if (has.has(id) && !this[SEEN[id]]?.made[id]) this.lacks(id, playing);
    if (has.has('gps') && !this.gps) this.lacks('gps', playing);
    if (bought.smells && !this.pita) this.lacks('pita', playing);
    if (bought.sugary && !this.pie) this.lacks('pie', playing);
    trinkets?.update(dt, car, has);
    dress?.update(dt, car, has);
    this.upholster();
    if (bought.nails !== this.painted) this.lacks('nails');
    this.gps?.update(dt, has.has('gps'), playing);
    if (this.listed !== has.has('gps')) document.body.classList.toggle('gps', (this.listed = has.has('gps'))); // its key is in the list of keys
    this.pita?.update(dt, playing), this.pie?.update(dt, playing); // after the cabin and the other hand
    this.g.map.guide = this.gps?.ready && bought.guided ? this.gps.way : null; // a place on the map can be a destination now
  }
  /** What the garage has put into the cab they are in. better: which one that is, and whether the finer one is on (better.js). */
  upholster() {
    if (!this.better?.id) return;
    const { id, on: finer, tries } = this.better, { seats = 'stock', dash = 'stock' } = tries?.on ?? garage.on[id] ?? {}, want = `${seats} ${dash} ${finer}`;
    this.g.seats = seats; // for whoever sits behind them (sight in admire.js)
    if (want === this.lined) return;
    if (this.trim) this.trim.show({ seats, dash }, finer), (this.lined = want);
    else if (seats === 'stock' && dash === 'stock') this.lined = want;
    else this.lacks('trim');
  }
  /** Something of theirs is not there yet: it is fetched, one at a time. What did not come waits by itself, and holds up nothing else. */
  lacks(id, playing) {
    const now = performance.now();
    if (!this.busy && now > (this.later[id] ?? -1)) void this.fetch(id);
    if (!playing || this.told || now - (this.missed[id] ??= now) < TELL) return;
    this.told = true;
    this.g.hud?.toast('Κάτι που έχετε αγοράσει δεν φόρτωσε. Ανανεώστε τη σελίδα: ό,τι έχετε πληρώσει σας μένει.', 10);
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
  /** And the strip of blue lights, in the same way. A driver who had bought it asked the others how it comes off again (26 Dec 2026). */
  dim() {
    if (!bought.seen.has('lights')) return false;
    bought.dim = !bought.dim;
    bought.save();
    this.g.record.note('lights', { on: !bought.dim });
    return true;
  }
  async fetch(id) {
    this.busy = true;
    let t;
    const failed = (e) => { this.g.record?.fault('cab', `${id}: ${e?.message || e}`), (this.later[id] = performance.now() + AGAIN); };
    const work = this.bring(id), slow = new Promise((go) => { t = setTimeout(go, LONG, true); });
    this.later[id] = Infinity; // nobody asks for the same twice at once: there would be two of it
    try {
      if (await Promise.race([work, slow])) this.g.record?.fault('cab', `${id}: not here after ${LONG / 1000} s`), work.catch(failed);
    } catch (e) {
      failed(e);
    }
    clearTimeout(t);
    this.busy = false;
  }
  async bring(id) {
    if (id === 'gps') {
      const [{ Device }, { BANS }] = await Promise.all([this.guide(), ROADS.bans()]), gps = new Device(this.g, this.view, BANS);
      await gps.make();
      this.gps = gps;
    } else if (id === 'trim') {
      this.trim = new (await this.line()).Trim(this.g.cabin);
    } else if (id === 'nails') {
      const { varnish } = await this.lacquer();
      varnish(this.g.cabin, (this.painted = bought.nails));
    } else if (id === 'pita' || id === 'pie') {
      const { cabin } = this.g, Kind = id === 'pie' ? (await this.sweet()).Pie : (await this.food()).Pita, it = new Kind(this.g, this.view, cabin.crosser.inner);
      await it.make();
      cabin.eaters.push((this[id] = it));
    } else {
      const { cabin } = this.g;
      if (SEEN[id] === 'dress') {
        const { Dress } = await this.wear();
        this.dress ??= new Dress(cabin, this.view); // only now: two of them may have waited for that file
      } else {
        const { Trinkets } = await this.load();
        this.trinkets ??= new Trinkets(cabin, this.view);
      }
      await this[SEEN[id]].make(id);
    }
    delete this.later[id], delete this.missed[id];
  }
}
