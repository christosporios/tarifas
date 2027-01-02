// The passes in the queue as a choice with one button under it, and not as three buttons: a trial on 28 and 29 December 2026, and since then for everybody (the owner's word).
import { lasts, upTo } from '../game/lasts.js';
import { esc } from './bits.js';
import { TICKET, write } from './finer.js';
import { euros, MOVES, once, REAL, WAY } from './pay.js';

/** Whether this browser can pay with Apple Pay in Stripe's form, which stands in a frame there: that takes Safari 17, the first one that knows a popover. */
const apple = () => {
  try {
    return 'popover' in HTMLElement.prototype && !!globalThis.ApplePaySession?.canMakePayments();
  } catch {
    return false;
  }
};
/** Only when it changes, or a press on a link in it would be lost. */
const put = (e, html) => {
  if (e.is !== html) e.innerHTML = e.is = html;
};
const id = (p) => (p.fine ? 'fine' : String(p.hours));
/** What there is to choose from, the dearest first, and which one is chosen before they touch anything: a price that is only for them, or else the first. */
export function choices({ passes = [], fine }) {
  const list = [...(fine ? [{ ...fine, fine: true }] : []), ...passes.toReversed()];
  return { list, first: list.find((p) => p.was) || list[0] };
}

/** What every pass brings. plain: the passengers do not talk to them yet, so that comes with it as well, and for how many answers each of the passes in list is good. Each of the others fits on one line of a phone. */
export const brings = (plain, list) => [
  '<b>Μπαίνετε αμέσως,</b> χωρίς ουρά',
  ...(plain ? ['<b>Μιλάτε με τους πελάτες,</b> κι απαντούν', upTo(list), '<b>Έξτρα λεφτά</b> για κάθε καλή ιστορία'] : []),
];

export class Pick {
  /** onBuy(what): as in pay.js. */
  constructor(onBuy) {
    this.e = Object.assign(document.createElement('div'), { className: 'pick', hidden: true });
    this.e.innerHTML = `<h3>Με κάθε πάσο</h3><ul></ul><p class="wrong" role="alert"></p><div class="of" role="radiogroup" aria-label="Πάσο"></div><button class="pay"><b></b><span></span></button><p class="once"></p><p class="small"></p><p class="friends"></p>`;
    [this.gets, this.wrong, this.of, this.pay, this.once, this.small, this.friends] = ['ul', '.wrong', '.of', '.pay', '.once', '.small', '.friends'].map((s) => this.e.querySelector(s));
    this.pay.onclick = () => this.is && onBuy(this.is.fine ? { fine: true, cents: this.is.cents } : this.is);
  }
  /** sale: as in door.js, or nothing. friends: the other way to a pass, in HTML. The buttons stay the same ones for as long as what they offer does, or a press would be lost whenever the queue moves. */
  show(sale, friends) {
    const { list, first } = choices(sale || {});
    this.e.hidden = !list.length;
    if (!list.length) return;
    const key = JSON.stringify(list);
    if (key !== this.key) {
      this.key = key;
      this.list = list;
      this.of.innerHTML = list.map((p) => (p.fine ? TICKET.replace('<button ', `<button role="radio" data-id="${id(p)}" `) : `<button class="plain" role="radio" data-id="${id(p)}"><b>${esc(lasts(p.hours))}</b>${p.was ? `<s>${euros(p.was)}</s>` : ''}<em>${euros(p.cents)}</em></button>`)).join('');
      write(this.of.querySelector('.fine'), sale.fine, false, true);
      if (sale.fine?.adds) this.of.querySelector('.fine i').textContent = `${sale.fine.adds}.`;
      for (const b of this.of.children) b.onclick = () => this.choose(this.list.find((p) => id(p) === b.dataset.id));
      this.choose(list.find((p) => this.own && id(p) === id(this.own)) || first, true);
    }
    const { busy } = sale;
    put(this.gets, brings(sale.plain, list).map((s) => `<li>${s}</li>`).join(''));
    put(this.wrong, sale.wrong || '');
    put(this.friends, friends || '');
    for (const b of [...this.of.children, this.pay]) b.disabled = !!busy;
    this.pay.lastChild.textContent = busy ? 'Ανοίγει…' : euros(this.is.cents);
    const says = `${sale.apple && apple() ? 'Με Apple Pay ή κάρτα. ' : ''}${REAL[0].toUpperCase()}${REAL.slice(1)}. ${WAY} ${MOVES} <a href="/oroi" target="_blank">Όροι</a>`;
    put(this.small, says);
    put(this.once, once(this.is)); // the queue may last past midnight
  }
  /** itself: nobody has touched it. */
  choose(p, itself) {
    this.is = p;
    if (!itself) this.own = p;
    for (const b of this.of.children) b.setAttribute('aria-checked', b.dataset.id === id(p));
    this.pay.firstChild.textContent = 'Μπείτε τώρα';
    this.pay.lastChild.textContent = euros(p.cents);
    put(this.once, once(p));
  }
}
