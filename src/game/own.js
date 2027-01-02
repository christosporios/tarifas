// A cab of the driver's own, as far as the page knows (deed.js says what it is, lib/deeds.ts keeps it). Our server gives out the plate and has the text checked; the game money for it is taken here, where all of it is, and only when the server says that the cab is new.
import { CITY } from '#here';
import { barred, figures, lettering, PLATE, PRICE, WHY } from './deed.js';
import { VETERAN } from './saved.js';

const STORE = 'tarifas-own';
const send = async (data) => {
  const r = await fetch('play/deed', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  if (r.status === 429) return { no: 'many' };
  if (!r.ok) throw new Error('deed ' + r.status);
  return r.json();
};
const NO = { ...WHY, rank: 'Οι κούρσες σας δεν έχουν φτάσει ακόμη όλες σε εμάς. Δοκιμάστε ξανά μετά την επόμενη.', none: WHY.late };
NO.money = NO.rank;

/** told: the garage says that whatever they put there stands on /pinakides (ui/garage.js, `owned`). A page from before that did not say so does not send it. */
export class Own {
  /** ask: how our server is asked. */
  constructor(ask = send) {
    this.ask = ask, this.deed = null, this.looked = false;
    try { this.has(JSON.parse(localStorage.getItem(STORE))); } catch {}
  }
  has(deed) {
    this.deed = PLATE.test(deed?.plate) ? { plate: deed.plate, text: lettering(deed.text) || '', ...(deed.shut && { shut: true }), ...(deed.pick && { pick: true }) } : null;
  }
  keep(deed) {
    this.has(deed);
    try { this.deed ? localStorage.setItem(STORE, JSON.stringify(this.deed)) : localStorage.removeItem(STORE); } catch {}
  }
  /** What our server knows, once for each page: they may have bought it on another device, and an admin may have taken the text off. */
  async look() {
    if (this.looked) return;
    this.looked = true;
    try { this.keep((await this.ask({ city: CITY.id })).deed); } catch (e) { (this.looked = false), console.warn('[own]', e.message); }
  }
  /** How many good rides are missing before one can be bought. */
  far(fares) { return Math.max(0, VETERAN - fares.good); }
  async #asks(data, then) {
    try {
      const is = await this.ask({ city: CITY.id, ...data });
      if (is.deed) this.keep(is.deed), then?.(is);
      return is.deed ? null : NO[is.no] || NO.late;
    } catch (e) {
      return console.warn('[own]', e.message), data.buy ? 'Δεν έγινε. Τα λεφτά σας είναι στη θέση τους. Δοκιμάστε ξανά σε λίγο.' : NO.late;
    }
  }
  /** The plate that they would have with these figures, for the cab in the garage. Zeros: no real one has them. */
  plate(digits) { return `${this.deed?.plate.slice(0, 3) || 'TA' + CITY.plates.cabs[0]}-${figures(digits) || '0000'}`; }
  /** With these figures on its plate and this name on its doors. Returns why it did not work, or null. */
  buy(fares, digits, text) {
    if (this.far(fares) || fares.money < PRICE) return Promise.resolve(NO.late);
    return this.#asks({ buy: true, digits, text, told: true }, (is) => is.new && fares.spend(PRICE, `Δικό σας ταξί: −${PRICE} €`));
  }
  /** Other figures for the plate of one that they have: once, if it came by chance. */
  pick(digits) { return this.#asks({ digits, told: true }); }
  write(text) {
    const is = lettering(text);
    return is === null ? Promise.resolve(NO.signs) : this.#asks({ text: is, told: true });
  }
}
/** Why these figures cannot stand on a plate, or ''. */
export const wrong = (digits) => { const is = figures(digits); return is === null ? WHY.digits : barred(is) ? WHY.barred : ''; };
export const own = new Own();
