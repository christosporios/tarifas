// «Νυχάδικο», for whoever stops before one (game/salons.js): which colour the driver's nails get and which picture, seen on their own hands before they pay. It wears the page of the garage (garage.js) in other colours.
// What one only looks at is nowhere but in here. What is paid for stays until the next time, and taking it off costs nothing.
import { paint } from '../cab/nails.js';
import { plate } from '../cab/hands.js';
import { ARTS, COLOURS, cost, FINGERS, five, has, put, same } from '../game/nails.js';
import { euro } from './bits.js';
import { FAKE, LOOKS, make } from './garage.js';

const GROWN = 560, WIDE = 92; // milliseconds as in garage.js, and pixels across a nail on a button
export const NAME = 'Βίκυ';
/** What she says. Nothing in it has to know whether a man or a woman drives. */
export const SAYS = {
  enter: ['Καθίστε. Τα χέρια στο τραπέζι, το τιμόνι έξω.', 'Περάστε. Ραντεβού δεν έχετε, αλλά κανείς δεν έχει.', 'Δώστε μου το χέρι. Το άλλο, που δεν αλλάζει ταχύτητες.'],
  colour: ['Σας πάει. Το λέω σε όλους, αλλά εδώ ισχύει.', 'Ωραίο. Και στο φανάρι φαίνεται.', 'Αυτό το φόρεσε μια νύφη και δύο νταλικέρηδες.', 'Τολμηρό. Για ταξί, δηλαδή.'],
  art: ['Μην κουνηθείτε. Ούτε να γελάσετε.', 'Το κάνω με πινέλο τρεις τρίχες. Τις μετράω κάθε πρωί.', 'Σε όλα το ίδιο το κάνουν μόνο οι ανιψιοί μου.'],
  taxi: ['Ταξί στα νύχια, νύχια στο ταξί. Το σκέφτεστε κι εσείς.', 'Το έκανα ελεύθερο. Μη σας κάνουν νόημα στα χέρια.'],
  meter: ['Γράφει 3,58. Από εκεί και πάνω είναι δικό σας θέμα.', 'Αυτό τουλάχιστον δεν το πειράζει κανείς.'],
  eye: ['Φτου φτου. Για τις λακκούβες δεν πιάνει.', 'Ματάκι στο τιμόνι. Ας σας κοιτάνε όσο θέλουν.'],
  done: ['Έτοιμα. Μην ακουμπήσετε τίποτα για πέντε λεπτά. Ούτε το τιμόνι.', 'Με γεια. Στη μούντζα θα φαίνονται τέλεια.', 'Στεγνώνουν. Κόρνα με τον αγκώνα για σήμερα.'],
  off: ['Τα έβγαλα. Θα ξανάρθετε, όλοι ξανάρχονται.', 'Καθαρά. Σαν να μη γνωριστήκαμε ποτέ.'],
  poor: ['Δεν φτάνουν. Κάντε μια κούρσα, εδώ είμαι ως τις εννιά.', 'Λείπουν κάτι ευρώ. Σας κρατάω το χρώμα.'],
};
const pick = (group, last) => { const left = SAYS[group].filter((l) => l !== last); return left[Math.floor(Math.random() * left.length)]; };

/** What somebody does in there, without the page. goods: bought.js. */
export class Chair {
  constructor({ fares, goods, note = () => {} }) { Object.assign(this, { fares, goods, note, look: { colour: '', art: '', ...goods.nails } }); }
  get price() { return cost(this.goods.nails, this.look); }
  /** The one large button: { text, off, why, price }. */
  get offer() {
    const { look, price } = this, now = this.goods.nails, short = Math.max(0, Math.ceil(price - this.fares.money));
    if (same(look, now)) return { text: now ? 'Τα έχετε ήδη' : 'Διαλέξτε χρώμα ή σχέδιο', off: true, price: 0, why: 'Μένουν ώσπου να τα αλλάξετε.' };
    if (!price) return { text: !look.colour && !look.art ? 'Ξεβάψτε τα' : look.art ? 'Κρατήστε τα έτσι' : 'Βγάλτε το σχέδιο', off: false, price, why: 'Δωρεάν.' };
    return { text: `Βάψτε τα, ${price} €`, off: short > 0, short, price, why: short ? `Σας ${short === 1 ? 'λείπει' : 'λείπουν'} ${short} €.` : 'Πληρώνεται από τις κούρσες σας.' };
  }
  /** Presses it. Returns what she says about that. */
  press() {
    const { off, short, price } = this.offer, on = this.look.colour || this.look.art;
    if (off) return short ? 'poor' : null;
    if (price) this.fares.spend(price, `Νυχάδικο: −${price} €`);
    this.goods.paint(on ? this.look : null);
    this.note({ ...(on && { nails: [...new Set(five(this.look).map((n) => n.join(':')))].join() }), euros: price });
    return on ? 'done' : 'off';
  }
}

const OURS = `
.sheet.garage.salon { --cab: #f58fbd; --ink: #2a0d23; background: #2a0d23; }
.sheet.garage.salon.lit { background: none; }
.salon .row { flex: none; display: flex; gap: 6px; justify-content: space-between; }
.salon .row .tabs { flex-wrap: nowrap; margin: 0; padding: 0; }
.salon .row select { min-width: 0; min-height: 44px; padding: 4px 10px; border: 0; border-radius: 0; background: rgba(243,238,224,.14); color: inherit; font: inherit; font-size: 14.5px; font-weight: 700; cursor: pointer; }
.salon .row option { background: #2a0d23; color: #f3eee0; }
.salon .row select:focus-visible { outline: 3px solid #fff; outline-offset: -4px; }
.salon .spots { margin: 0 0 8px; font-size: 13.5px; line-height: 1.35; }
.salon .nails { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 6px; }
.salon .nails button { display: grid; justify-items: center; align-content: start; gap: 5px; min-height: 96px; padding: 9px 2px 7px; border: 0; background: rgba(243,238,224,.1); color: inherit; font-size: 12.5px; line-height: 1.15; font-weight: 700; cursor: pointer; }
.salon .nails canvas { width: 34px; height: 50px; border-radius: 48% 48% 42% 42% / 46% 46% 20% 20%; box-shadow: inset 0 0 0 1px rgba(255,255,255,.2), 0 1px 4px rgba(0,0,0,.4); }
.salon .nails [aria-pressed=true] { background: var(--cab); color: var(--ink); }
.salon .nails button:focus-visible { outline: 3px solid #fff; outline-offset: -4px; }
@media (hover: hover) { .salon .nails button:not([aria-pressed=true]):hover { background: rgba(243,238,224,.24); } .garage.salon .deal button:not(:disabled):hover { background: #ffb3d3; } }
@media (max-height: 520px) { .salon .nails { grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); } .salon .nails button { min-height: 78px; padding-top: 6px; font-size: 11.5px; } .salon .nails canvas { width: 27px; height: 40px; } }
`;
let looks;

export class SalonPage {
  /** sheets, from: as everywhere (sheet.js). woman: whose hands. done(): they have other nails now. stage(box): brings their hands onto the table, or nothing on machines without. */
  constructor(sheets, from, { fares, goods, woman, note, done, stage, music }) {
    looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS + OURS }));
    Object.assign(this, { sheets, woman, done, stage: null, shut: false, within: null, tab: 'colour', finger: null }); // within: one never looks out of the cab in here, as in the garage
    this.chair = new Chair({ fares, goods, note });
    const e = (this.e = sheets.show('garage salon', from, '<div class="view"></div><div class="board"><header><h2>Νυχάδικο</h2><p class="money"></p></header></div>')), board = e.querySelector('.board');
    this.view = e.querySelector('.view'), this.money = e.querySelector('.money');
    for (const [k, v] of [['role', 'img'], ['aria-label', 'Τα χέρια σας στο τραπέζι. Τα γυρίζετε με τα βέλη.'], ['tabindex', '0']]) this.view.setAttribute(k, v);
    if (music) { const b = make('button', 'music', '♫', { type: 'button', 'aria-label': 'Μουσική' }), tell = () => b.setAttribute('aria-pressed', String(music.on)); (b.onclick = () => (music.turn(), tell())), tell(), this.money.before(b); }
    this.words = make('p', 'says', '', { role: 'status' }), this.words.append(make('b', '', NAME), (this.line = make('span')));
    this.tabs = make('div', 'tabs', '', { role: 'tablist', 'aria-label': 'Τι αλλάζετε' });
    this.tabs.append(...[['colour', 'Χρώμα'], ['art', 'Σχέδιο']].map(([id, name]) => Object.assign(make('button', '', name, { type: 'button', role: 'tab', id: `salon-${id}`, 'aria-controls': 'salon-body' }), { is: id, onclick: () => this.open(id) })));
    this.which = make('select', '', '', { 'aria-label': 'Σε ποια νύχια' });
    this.which.append(...['Όλα τα νύχια', ...FINGERS].map((name, i) => make('option', '', name, { value: String(i - 1) })));
    this.which.onchange = () => ((this.finger = +this.which.value < 0 ? null : +this.which.value), this.open(this.tab));
    const row = make('div', 'row');
    row.append(this.tabs, this.which), (this.hint = make('p', 'spots', 'Μπαίνει στον παράμεσο και στον αντίχειρα, το γαλλικό σε όλα. Για άλλο νύχι διαλέξτε δάχτυλο πάνω δεξιά.'));
    this.body = make('div', 'body', '', { id: 'salon-body', role: 'tabpanel' });
    this.deal = make('div', 'deal'), this.why = make('p', '', '', { role: 'status' }), this.button = make('button', '', '', { type: 'button' });
    this.button.onclick = () => this.press();
    this.deal.append(this.why, this.button), board.append(this.words, row, this.body, this.deal);
    e.addEventListener('keydown', (k) => this.key(k));
    this.drags();
    sheets.gone = () => this.leaves();
    this.say('enter'), this.open('colour');
    this.ready = this.lights(stage);
  }
  /** The stage comes when it can: until then, and without it, everything here works. */
  async lights(bring) {
    const since = performance.now();
    try {
      this.stage = (await bring?.(() => this.view.getBoundingClientRect())) || null;
      if (this.shut) return this.leaves();
      if (!this.stage) return void this.e.classList.add('flat');
      this.stage.show(this.chair.look), await this.stage.make();
      await new Promise((ok) => setTimeout(ok, Math.max(0, GROWN - (performance.now() - since))));
      if (this.shut) return;
      (this.stage.on = true), this.sheets.root.classList.add('garaged'), this.e.classList.add('lit');
    } catch (e) {
      console.warn('[salon]', e.message);
      this.stage?.drop(), (this.stage = null);
      if (!this.shut) this.e.classList.add('flat');
    }
  }
  leaves() {
    this.shut = true;
    this.stage?.drop(), (this.stage = null);
    this.sheets.root.classList.remove('garaged'), this.e.classList.remove('lit');
  }
  say(group) { if (group) this.line.textContent = this.said = pick(group, this.said); }
  open(tab) {
    this.tab = tab;
    for (const b of this.tabs.children) { const on = b.is === tab; b.setAttribute('aria-selected', String(on)), (b.tabIndex = on ? 0 : -1); }
    this.body.setAttribute('aria-labelledby', `salon-${tab}`);
    const list = make('div', 'nails', '', { role: 'group', 'aria-label': tab === 'art' ? 'Σχέδιο' : 'Χρώμα' });
    this.all = [['', tab === 'art' ? 'Χωρίς' : 'Όπως ήταν'], ...(tab === 'art' ? ARTS : COLOURS)].map(([id, name]) => {
      const b = make('button', '', '', { type: 'button' }), c = make('canvas', '', '', { 'aria-hidden': 'true' });
      b.append(c, make('span', '', name)), list.append(b);
      b.onclick = () => this.pick(id);
      const [colour] = five(this.chair.look)[this.finger ?? 0], look = tab === 'art' ? { colour, art: id } : { colour: id, art: '' }, { high } = plate(this.woman, 0), g = ((c.width = WIDE), (c.height = Math.round(WIDE * 1.47)), c.getContext?.('2d'));
      if (g) g.translate(0, (c.height - high * WIDE) / 2), g.scale(WIDE, WIDE), g.save(), g.scale(1, 1), paint(g, look, this.woman, 0, high), g.restore();
      return { id, b };
    });
    this.body.replaceChildren(...(tab === 'art' && this.finger === null ? [this.hint] : []), list), (this.body.scrollTop = 0), this.tell();
  }
  pick(id) {
    this.chair.look = put(this.chair.look, this.finger, this.tab, id);
    if (id) this.say(SAYS[id] ? id : this.tab);
    this.stage?.show(this.chair.look), this.tell();
  }
  /** What can have changed with any press, without a new button in place of the one that has the focus. */
  tell() {
    const { chair } = this, { text, off, why, price } = chair.offer;
    this.money.textContent = euro(chair.fares.money), (this.why.textContent = why);
    for (const { id, b } of this.all) b.setAttribute('aria-pressed', String(has(chair.look, this.finger, this.tab, id)));
    this.button.replaceChildren(make('span', '', text), ...(price ? [make('small', '', FAKE)] : [])), (this.button.disabled = off);
  }
  press() {
    const said = this.chair.press();
    this.say(said), this.tell();
    if (said === 'done' || said === 'off') this.done?.();
    if (this.button.disabled) this.e.focus({ preventScroll: true }); // what had it is gone, and the keys go on working
  }
  /** The arrows are for the page and not for the pedals, which would close it (shop.js). */
  key(k) {
    if (!/^Arrow/.test(k.key)) return;
    if (k.target === this.which) return k.stopPropagation(); // the list of fingers knows what to do with them
    k.stopPropagation(), k.preventDefault();
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[k.key];
    if (k.target === this.view) return this.stage?.push(/Left|Right/.test(k.key) ? by * 0.15 : 0, /Left|Right/.test(k.key) ? 0 : by * 0.1);
    if ([...this.tabs.children].includes(k.target)) { const next = this.tabs.children[this.tab === 'art' ? 0 : 1]; return this.open(next.is), next.focus(); }
    const at = this.all.findIndex(({ id }) => has(this.chair.look, this.finger, this.tab, id)), { id, b } = this.all[(at + by + this.all.length) % this.all.length];
    this.pick(id), b.scrollIntoView?.({ block: 'nearest' });
  }
  drags() {
    const { view } = this;
    let at = null;
    view.addEventListener('pointerdown', (p) => { (at = [p.clientX, p.clientY]), view.setPointerCapture?.(p.pointerId); });
    view.addEventListener('pointermove', (p) => { if (at) this.stage?.push((p.clientX - at[0]) * 0.005, (p.clientY - at[1]) * 0.004), (at = [p.clientX, p.clientY]); });
    for (const end of ['pointerup', 'pointercancel']) view.addEventListener(end, () => (at = null));
  }
}
