// A page that grows out of the button that opens it until it covers the menu, and goes back into it. «Πίσω», Esc, the picture beside it and the browser's own way back all close it. A page with pages of its own in it (options.js) has `up`: then all of these but the picture lead there first.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const corners = ({ left: l, top: t, right: r, bottom: b }) => `polygon(${l}px ${t}px, ${r}px ${t}px, ${r}px ${b}px, ${l}px ${b}px)`;
const fills = (e) => getComputedStyle(e).clipPath; // the shape that style.css gives it, also with four corners
const EASE = 'cubic-bezier(.65, 0, .1, 1)';

export class Sheets {
  /** root: where they are put. under: the menu, out of reach as long as one is open. onShut(): the last one has gone. */
  constructor(root, under, onShut) {
    Object.assign(this, { root, under, onShut, e: null, goes: false, gone: null, up: null }); // gone(): for the page that is open now, once, as soon as it is not
    this.veil = Object.assign(document.createElement('div'), { className: 'veil', onclick: () => this.back(true) });
    addEventListener('popstate', () => {
      if (!this.e || history.state?.sheet === this.mark) return;
      if (!this.up || this.goes) return this.shut();
      history.pushState({ sheet: this.mark }, ''); // that step of the browser's is taken, and the page is still there
      this.rise();
    });
    addEventListener('keydown', (k) => k.key === 'Escape' && this.e && (k.preventDefault(), this.back())); // see whole.js
  }
  /** kind: its look, in style.css. from: the button. One page can lead to another, which lies down over it. */
  show(kind, from, html) {
    const was = this.e, e = (this.e = document.createElement('section'));
    this.left();
    this.up = null;
    e.className = 'sheet ' + kind;
    e.innerHTML = `<button class="back"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8.5 1.5 2 8l6.5 6.5"/></svg>Πίσω</button>${html}`;
    for (const [k, v] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', e.querySelector('h2')?.getAttribute('aria-label') || e.querySelector('h2')?.textContent || '']]) e.setAttribute(k, v);
    this.root.append(this.veil, e);
    this.kind = kind;
    this.under.inert = true;
    if (was) was.inert = true;
    else (this.from = from), history.pushState({ sheet: (this.mark = Math.random()) }, '');
    const back = e.querySelector('.back'), grown = still() ? e.animate([{ opacity: 0 }, { opacity: 1 }], 200) : e.animate([{ clipPath: corners(from.getBoundingClientRect()) }, { clipPath: fills(e) }], { duration: 520, easing: EASE });
    back.onclick = () => this.back();
    back.focus({ preventScroll: true });
    if (was) grown.onfinish = grown.oncancel = () => was.remove();
    return e;
  }
  /** By the same way as the browser would. It takes a moment, and whoever presses twice in it must not leave the game. all: away with it, also from a page within the page. */
  back(all) {
    if (!this.e || this.goes) return;
    if (this.up && !all) return this.rise();
    if (history.state?.sheet !== this.mark) return this.shut();
    this.goes = true;
    history.back();
    const { e } = this;
    setTimeout(() => this.e === e && this.goes && this.shut(), 400); // a form in it may have made steps of its own, and that was one of them
  }
  /** From a page within the page to the one before it. Esc comes here twice, from this file and from main.js: once is enough. */
  rise() {
    const { up } = this;
    this.up = null;
    this.goes = true;
    setTimeout(() => (this.goes = false));
    up();
  }
  left() {
    const { gone } = this;
    this.gone = null;
    gone?.();
  }
  shut() {
    const { e, from } = this;
    this.e = this.kind = this.up = null;
    this.goes = false;
    this.veil.remove();
    this.under.inert = false;
    e.inert = true;
    const goes = from.isConnected && from.checkVisibility?.() !== false && !still() ? e.animate([{ clipPath: fills(e) }, { clipPath: corners(from.getBoundingClientRect()) }], { duration: 360, easing: EASE }) : e.animate([{ opacity: 1 }, { opacity: 0 }], 200);
    goes.onfinish = goes.oncancel = () => e.remove();
    from.focus({ preventScroll: true });
    this.left();
    this.onShut?.();
  }
}
