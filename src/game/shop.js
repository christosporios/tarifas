// A pass, bought in the middle of a shift: the same pages as behind the menu, over the street. Meanwhile the cab stands and the passenger waits, and afterwards the ride goes on with somebody who hears what one says.
import { codePage } from '../ui/code.js';
import { buy } from '../ui/pay.js';
import { Sheets } from '../ui/sheet.js';

const HELD = 1e3; // milliseconds on the gas or at full lock before that closes the page: whoever has just been driving still taps the keys, and one tap used to close what they had wanted to read
const GLANCE = 2.5; // seconds: closed sooner than that nobody has read it
const LONG = 10 * 60e3; // milliseconds: for as long as this whoever pays is there, however still. What they do in Stripe's form we do not see

export class Shop {
  /** root: where the pages go, over everything in it. */
  constructor(game, root) {
    this.g = game;
    this.sheets = new Sheets(root, { set inert(on) { for (const e of root.children) if (!e.matches('.sheet, .veil')) e.inert = on; } }, () => this.shut());
  }
  /** at: what they have pressed, which is also what the page grows out of. */
  async open([from, at]) {
    const { hud, fares, record, tips } = this.g, { talk } = fares;
    if (hud.card || !talk.price) return;
    let rested = false, since = 0;
    this.opened = performance.now();
    this.by = 'back';
    const card = (hud.card = {
      holds: true, // nothing goes on in the cab until it is closed
      close: () => (this.sheets.e ? this.sheets.back() : this.shut()), // the page may still be on its way
      /** Whoever steps on the gas and stays on it has seen enough, but not of a payment. What was held down when it opened does not count, and on a phone the pedals are under the page: what is left there is a thumb on the wheel. */
      free: (driving) => {
        if (!driving) return void ([rested, since] = [true, 0]);
        if (!rested || this.g.touch || this.sheets.kind === 'till') return;
        since ||= performance.now();
        if (performance.now() - since > HELD) (this.by = 'gas'), card.close();
      },
    });
    record.note('shop', { at, ride: !!fares.ride });
    tips?.knows();
    const { sale } = await import('../ui/sale.js').catch(() => ({}));
    if (hud.card !== card) return; // and they have not waited for it
    if (!sale) return (hud.card = null), hud.toast('Δεν άνοιξε. Δοκιμάστε ξανά σε λίγο.');
    sale('talk', from, this.sheets, talk.can, (id) => hud.onUse?.(id), (what, b) => ((this.since = performance.now()), buy(hud, what, b, this.sheets, { on: 'Πίσω στο ταξί', then: () => this.hears(), late: () => this.hears(), renew: true })));
    const { e } = this.sheets, code = Object.assign(document.createElement('button'), { className: 'to', textContent: 'Έχω κωδικό' });
    code.onclick = () => this.code(code);
    e.querySelector('footer .small').before(code);
    e.tabIndex = -1;
    e.style.outline = 'none';
    e.focus({ preventScroll: true }); // and not «Πίσω», which has it in the menu: here the space bar is for the brake, and would press it
  }
  /** Somebody gave them one, or they have paid on another device. */
  code(from) {
    const { hud, record } = this.g;
    record.use('sale code');
    codePage(this.sheets, from, async (text) => {
      const wrong = await hud.onCode(text, true);
      if (!wrong) (this.by = 'code'), void this.hears();
      return wrong;
    });
  }
  /** They have a pass now: time for the microphone. */
  hears() {
    const { sound, fares } = this.g;
    sound.start(); // Apple Pay may have silenced it
    return fares.talk.asks(fares.ride ? 'Ο πελάτης σάς ακούει. Πείτε του κάτι.' : 'Ο επόμενος πελάτης θα σας ακούει.');
  }
  shut() {
    const { hud, record, touch } = this.g, secs = Math.round((performance.now() - this.opened) / 100) / 10;
    if (hud.card) record.note('shop', { shut: this.by, secs });
    if (hud.card && touch && secs <= GLANCE) hud.glances = (hud.glances || 0) + 1; // what they wanted was to talk, not to read it again
    hud.card = null;
    document.activeElement?.blur(); // the next press of the space bar is for the passenger, not for a button
  }
  /** Whether somebody is at the till. */
  get paying() {
    return !!this.sheets.e && this.sheets.kind === 'till' && performance.now() - this.since < LONG;
  }
}
