// «Γκαράζ», for whoever stops before one: which cab one drives, and what is on it. Fetched with its looks when somebody opens it for the first time, and the cab on its stage (stage.js) after that.
// The picture is not in the page: the sheet lets one look through at the game's own canvas, where the workshop is drawn in place of the city. Where there is none the page stands alone.
import { carOf, FITS } from '../game/cars.js';
import { LONG, PRICE } from '../game/deed.js';
import { garage } from '../game/garage.js';
import { own } from '../game/own.js';
import { NAME, says } from '../game/rena.js';
import { bars, Bench, GOODS, TABS } from './bench.js';
import { euro } from './bits.js';
import { turn } from '../side.js';

const GROWN = 560; // milliseconds until the sheet has grown (sheet.js): before that one would look through it at the menu
/** Seats and dashboards are not to be seen from outside: a patch that comes close to what cab/trim.js makes of them. */
const PATCH = {
  seats: { stock: '#2b2d31', cream: '#d8c7a0', red: '#8f1f1b', brown: '#8b5a33', blue: '#28416f', beads: '#c08a4c' },
  dash: { stock: '#26282b', wood: 'repeating-linear-gradient(94deg, #6b3f1f 0 3px, #7d4c27 3px 7px, #5a3318 7px 9px)', carbon: 'repeating-conic-gradient(#17181a 0 25%, #34373b 0 50%) 0 0 / 8px 8px', white: '#e9e6dd' },
};
/** Where the driver looks to see their own seats and dashboard, past the page: by which side of the picture is free. Radians, to the left and up. */
const SEES = { seats: { wide: [-0.62, -0.78], tall: [-0.75, -1.05] }, dash: { wide: [0.02, -0.5], tall: [-0.3, -0.72] }, decor: { wide: [0.1, -0.2], tall: [-0.3, -0.45] } }, NECK = { yaw: [-1.5, 0.9], pitch: [-1.2, 0.2] }, TURNS = 5;
const upright = () => matchMedia('(max-aspect-ratio: 1/1) and (min-height: 521px)').matches;
class Within {
  constructor(kind, from) {
    Object.assign(this, { kind, yaw: 0, pitch: -0.1, look: null }, from && { yaw: from.yaw, pitch: from.pitch });
    [this.ty, this.tp] = SEES[kind][upright() ? 'tall' : 'wide'];
  }
  turn(dt) {
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-dt * TURNS);
    (this.yaw += (this.ty - this.yaw) * k), (this.pitch += (this.tp - this.pitch) * k);
  }
  push(yaw, tip) {
    const kept = (v, [low, high]) => Math.min(high, Math.max(low, v));
    (this.ty = kept(this.ty + yaw, NECK.yaw)), (this.tp = kept(this.tp + tip, NECK.pitch));
  }
}
export const make = (tag, cls = '', text = '', more = {}) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  for (const k in more) e.setAttribute(k, more[k]);
  return e;
};
const arrow = (left) => { const b = make('button', 'next', '', { type: 'button', 'aria-label': left ? 'Το προηγούμενο ταξί' : 'Το επόμενο ταξί' }); b.innerHTML = `<svg viewBox="0 0 10 16" aria-hidden="true"><path d="${left ? 'M8.5 1.5 2 8l6.5 6.5' : 'M1.5 1.5 8 8l-6.5 6.5'}"/></svg>`; return b; };

export const LOOKS = `
.sheet.garage { --edge: clamp(370px, 35vw, 540px); --slant: 17vh; background: #1a1815; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
.sheet.garage.lit { background: none; }
.veil:has(+ .garage) { background: none; }
#ui.garaged > :not(.sheet, .veil) { opacity: 0 !important; } /* the wheel, the meter and the rest belong to the street */
.garage .back { position: relative; z-index: 2; }
.sheet.garage > .view { position: absolute; inset: 0 0 0 calc(var(--edge) + var(--slant) * .6); width: auto; touch-action: none; cursor: grab; }
.garage .view:active { cursor: grabbing; }
.garage .view:focus-visible { outline: 3px solid var(--cab); outline-offset: -8px; }
.sheet.garage > .board { font-family: var(--game); position: absolute; inset: 0 auto 0 0; width: calc(var(--edge) + var(--slant)); display: flex; flex-direction: column; gap: 14px; padding: calc(clamp(12px, 3.4vh, 34px) + 50px) calc(var(--slant) + 22px) max(18px, env(safe-area-inset-bottom)) var(--in); background: var(--ink); clip-path: polygon(0 0, var(--edge) 0, 100% 100%, 0 100%); }
.garage header { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; }
.garage .music { width: 44px; height: 44px; margin: -12px auto -12px 0; padding: 0; border: 0; background: none; color: inherit; font-size: 21px; cursor: pointer; }
.garage .music[aria-pressed=false] { opacity: .45; text-decoration: line-through; }
.garage .money { font-size: 19px; font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums; }
.garage .says { min-height: 2.8em; font-size: 15px; line-height: 1.4; font-weight: 500; text-wrap: pretty; }
.garage .says b { margin-right: 6px; color: var(--cab); font-weight: 800; }
.garage .tabs { flex: none; display: flex; flex-wrap: wrap; gap: 6px; }
.garage .tabs button { flex: none; min-height: 44px; padding: 4px 12px; border: 0; background: rgba(243,238,224,.14); color: inherit; font-size: 14.5px; font-weight: 700; white-space: nowrap; cursor: pointer; }
.garage .tabs [aria-selected=true] { background: var(--cab); color: var(--ink); }
.garage .tabs button:focus-visible, .garage .picks button:focus-visible { outline-offset: -4px; }
.garage .body { flex: 1; min-height: 0; overflow: hidden auto; scrollbar-width: none; overscroll-behavior: contain; }
.garage .which { display: grid; grid-template-columns: 48px 1fr 48px; align-items: center; text-align: center; }
.garage .which h3 { margin: 0; font-size: 23px; line-height: 1.15; font-weight: 900; letter-spacing: -.02em; }
.garage .which small { display: block; margin-top: 4px; font-size: 13px; font-weight: 500; opacity: .8; letter-spacing: 0; }
.garage .next { width: 48px; height: 56px; padding: 0; border: 0; background: rgba(243,238,224,.14); color: inherit; cursor: pointer; }
.garage .next svg { height: 19px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.garage .bars { display: grid; gap: 9px; margin: 18px 0 0; padding: 0; list-style: none; }
.garage .bars li { display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; font-size: 14.5px; font-weight: 700; }
.garage .bars span { font-weight: 500; opacity: .85; }
.garage .bars .less { opacity: 1; color: #ff9b86; }
.garage .bars i { grid-column: 1 / -1; position: relative; height: 8px; background: rgba(243,238,224,.18); }
.garage .bars i::before { content: ''; position: absolute; inset: 0; background: var(--cab); transform: scaleX(var(--share)); transform-origin: left; transition: transform .3s; }
.garage .bars i::after { content: ''; position: absolute; left: calc(var(--mine) * 100% - 2px); top: -3px; bottom: -3px; width: 3px; background: #f3eee0; }
.garage .bars.lone i::after { display: none; }
.garage .picks { display: grid; }
.garage .picks button { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 10px; border: 0; border-top: 1px solid rgba(243,238,224,.22); background: none; color: inherit; font-size: 16px; font-weight: 700; text-align: left; cursor: pointer; }
.garage .picks span { flex: 1; }
.garage .picks em { font-size: 14px; font-style: normal; font-weight: 600; opacity: .85; white-space: nowrap; }
.garage .picks i { flex: none; width: 30px; height: 30px; box-shadow: inset 0 0 0 1px rgba(243,238,224,.4); }
.garage .picks [aria-pressed=true] { background: var(--cab); color: var(--ink); }
.garage .deal { flex: none; min-height: 88px; }
.garage .deal p { min-height: 1.4em; margin-bottom: 7px; font-size: 14.5px; line-height: 1.4; font-weight: 600; }
.garage .deal button { width: 100%; min-height: 54px; border: 0; background: var(--cab); color: var(--ink); font-size: 20px; font-weight: 900; letter-spacing: -.01em; cursor: pointer; }
.garage .deal button :is(span, small) { display: block; }
.garage .deal button small { margin-top: 1px; font-size: 13px; line-height: 1.2; font-weight: 600; letter-spacing: 0; opacity: .78; }
.garage .deal button:disabled { background: rgba(243,238,224,.14); color: inherit; cursor: default; opacity: .8; }
.garage .deal [hidden] { display: none; }
.sheet.garage.flat > .view { display: none; }
.sheet.garage.flat { background: var(--ink); }
.sheet.garage.flat > .board { width: min(100%, 640px); padding-right: 24px; clip-path: none; }
@media (hover: hover) { .garage :is(.tabs button:not([aria-selected=true]), .next, .picks button:not([aria-pressed=true])):hover { background: rgba(243,238,224,.28); } .garage .deal button:not(:disabled):hover { background: #ffc528; } }
@media (max-aspect-ratio: 1/1) and (min-height: 521px) { /* upright: the cab above, and the rest below it */
  .sheet.garage > .view { inset: 0 0 58%; }
  .sheet.garage > .board { inset: 42% 0 0; width: 100%; gap: 9px; padding: 14px 20px max(12px, env(safe-area-inset-bottom)); clip-path: none; }
  .sheet.garage .back { align-self: flex-start; background: rgba(27,26,23,.75); margin-left: 12px; }
  .sheet.garage h2 { font-size: 28px; }
  .garage .says { min-height: 2.8em; font-size: 14px; }
  .garage .tabs { flex-wrap: nowrap; margin-inline: -20px; padding-inline: 20px; overflow: auto hidden; scrollbar-width: none; overscroll-behavior: contain; }
  .garage .bars { grid-template-columns: 1fr 1fr; gap: 9px 18px; margin-top: 12px; }
  .garage .bars li { font-size: 13px; }
  .garage .bars span { grid-row: 3; grid-column: 1 / -1; min-height: 1.3em; font-size: 12.5px; }
  .garage .deal { display: grid; min-height: 0; }
  .sheet.garage.flat > .board { inset: 60px 0 0; width: 100%; padding-right: 20px; }
}
.garage .own h3 { margin: 0 0 8px; font-size: 21px; font-weight: 900; }
.garage .own p { margin: 0; font-size: 14.5px; line-height: 1.4; font-weight: 500; text-wrap: pretty; }
.garage .own a { margin: 0; color: inherit; }
.garage .own .number b { display: inline-block; margin-bottom: 8px; padding: 3px 12px; background: #ffc400; color: #111; border-left: 12px solid #1b4fb5; font-size: 24px; font-weight: 800; letter-spacing: .04em; }
.garage .own .saved { display: block; position: relative; height: 8px; margin-top: 12px; background: rgba(243,238,224,.18); }
.garage .own .saved::before { content: ''; position: absolute; inset: 0; background: var(--cab); transform: scaleX(var(--share)); transform-origin: left; }
.garage .own label { display: block; margin: 18px 0 6px; font-size: 14.5px; font-weight: 700; }
.garage .own input { width: 100%; box-sizing: border-box; min-height: 48px; padding: 0 14px; border: 0; border-radius: 0; background: #f3eee0; color: #111; font: 700 18px var(--game); }
.garage .own .pair { display: grid; grid-auto-flow: column; grid-template-rows: auto auto; column-gap: 12px; grid-template-columns: 1fr; }
.garage .own .pair.two { grid-template-columns: 104px 1fr; }
.garage .own input:focus-visible { outline: 3px solid var(--cab); outline-offset: 2px; }
@media (max-height: 520px) { /* a phone on its side */
  .sheet.garage { --edge: 50vw; --slant: 9vh; }
  .sheet.garage > .board { gap: 6px; padding-top: 8px; padding-bottom: max(8px, env(safe-area-inset-bottom)); padding-right: calc(var(--slant) + 14px); }
  .garage header { min-height: 40px; align-items: center; padding-left: 142px; } /* beside «Πίσω στο ταξί» */
  .sheet.garage h2 { font-size: 24px; }
  .garage .says { min-height: 0; font-size: 13px; line-height: 1.3; }
  .garage .tabs { flex-wrap: nowrap; margin-right: calc(-1 * var(--slant) * .1); overflow: auto hidden; scrollbar-width: none; overscroll-behavior: contain; }
  .garage .tabs button { min-height: 38px; font-size: 13.5px; }
  .garage .which h3 { font-size: 18px; }
  .garage .next { height: 44px; }
  .garage .bars { grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-top: 8px; }
  .garage .bars li { font-size: 12.5px; }
  .garage .picks button { min-height: 44px; font-size: 14.5px; }
  .garage .deal { display: flex; align-items: center; gap: 12px; min-height: 0; }
  .garage .deal p { flex: 1; min-height: 0; margin: 0; font-size: 13px; line-height: 1.25; }
  .garage .deal button { width: auto; min-width: 46%; min-height: 44px; font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) { .garage .bars i::before { transition: none; } }
`;
let looks;

export const FAKE = 'ψεύτικα λεφτά του παιχνιδιού'; // under every price that one is about to pay: nobody should think of their own money
export class GaragePage {
  /** sheets, from: as everywhere (sheet.js). fares, pass, busy, note, sample: for the bench. finer: { name, open(from) } where the finer pass is for sale. stage(box): brings the cab on its stage, or nothing on machines without. */
  constructor(sheets, from, { fares, pass, busy, note, sample, finer, stage, music }) {
    looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
    Object.assign(this, { sheets, finer, stage: null, shut: false, within: null, up: false, tried: false }); // up: the stage can be shown. tried: and there is none
    const bench = (this.bench = new Bench({ garage, fares, pass, busy, note, sample })), e = (this.e = sheets.show('garage', from, '<div class="view"></div><div class="board"><header><h2>Γκαράζ</h2><p class="money"></p></header></div>'));
    const board = e.querySelector('.board');
    this.view = e.querySelector('.view'), this.money = e.querySelector('.money');
    this.plays(music);
    this.words = make('p', 'says', '', { role: 'status' }), this.words.append(make('b', '', NAME), (this.line = make('span')));
    this.tabs = make('div', 'tabs', '', { role: 'tablist', 'aria-label': 'Τι αλλάζετε' });
    this.tabs.append(...TABS.filter(([id]) => id !== 'decor' || bench.decor.length).map(([id, name]) => Object.assign(make('button', '', name, { type: 'button', role: 'tab', id: `garage-${id}`, 'aria-controls': 'garage-body' }), { is: id, onclick: () => this.goes(id) })));
    this.body = make('div', 'body', '', { id: 'garage-body', role: 'tabpanel' });
    this.deal = make('div', 'deal'), this.why = make('p', '', '', { role: 'status' }), this.button = make('button', '', '', { type: 'button' });
    this.button.onclick = () => this.press();
    this.deal.append(this.why, this.button), board.append(this.words, this.tabs, this.body, this.deal);
    e.addEventListener('keydown', (k) => this.key(k));
    this.drags();
    sheets.gone = () => this.leaves();
    if (!own.looked) void own.look().then(() => !this.shut && ((bench.says ||= own.deed?.text || ''), bench.tab === 'own' ? this.open('own') : this.shows())); // bought on another device, perhaps
    this.say('enter');
    this.open(TABS[0][0]);
    this.ready = this.lights(stage);
  }
  /** The button for the music, which says what it is at, and not what a press would do. */
  plays(music) {
    if (!music) return;
    const b = make('button', 'music', '♫', { type: 'button', 'aria-label': 'Μουσική' }), tell = () => b.setAttribute('aria-pressed', String(music.on));
    b.onclick = () => (music.turn(), tell());
    tell(), this.money.before(b);
  }
  /** The stage comes when it can: until then, and without it, everything here works. */
  async lights(bring) {
    const since = performance.now(), { root } = this.sheets;
    try {
      this.stage = (await bring?.(() => this.view.getBoundingClientRect())) || null;
      if (this.shut) return this.leaves();
      if (!this.stage) return (this.tried = true), this.sees();
      await this.stage.show(this.bench.look);
      await new Promise((ok) => setTimeout(ok, Math.max(0, GROWN - (performance.now() - since))));
      if (this.shut) return;
      this.up = true;
      this.shows();
    } catch (e) {
      console.warn('[garage]', e.message);
      this.stage?.drop(), (this.stage = null);
      this.tried = true, this.up = false;
      if (!this.shut) this.sees();
    }
  }
  leaves() {
    (this.shut = true), (this.within = null);
    this.stage?.drop(), (this.stage = null);
    this.sheets.root.classList.remove('garaged'), this.e.classList.remove('lit');
  }
  shows() {
    const { look, kind } = this.bench;
    this.sees();
    if (this.within) return void (this.within.look = look), this.view.setAttribute('aria-label', 'Το ταξί από μέσα. Κοιτάτε γύρω με τα βέλη.');
    const ahead = () => this.bench.tab === 'car' && this.up && this.stage?.ahead(this.bench.beside);
    this.stage?.show(look, this.bench.tab === 'own' ? 'own' : this.bench.tab === 'panel' ? this.bench.trial : kind).then(ahead).catch((e) => console.warn('[garage]', e.message)); // the one before stays there
    for (const [k, v] of [['role', 'img'], ['tabindex', '0'], ['aria-label', `${carOf(look.car).name}. Το γυρίζετε με τα βέλη.`]]) this.view.setAttribute(k, v);
  }
  /** Which picture there is behind the page: the cab in the workshop, or the same workshop from the driver's seat for what is only to be seen from in there. Machines without a stage have the street outside the windows then. */
  sees() {
    const { bench, stage } = this, { inside, tab: kind } = bench, lit = !this.shut && (inside || this.up);
    if (!inside) this.within = null;
    else if (this.within?.kind !== kind) this.within = new Within(kind, this.within);
    const on = this.up && !inside;
    if (stage && on !== !!stage.on) (stage.on = on), (stage.size = ''); // the street had the canvas meanwhile, in a size of its own
    this.sheets.root.classList.toggle('garaged', lit), this.e.classList.toggle('lit', lit), this.e.classList.toggle('flat', !lit && this.tried);
  }
  say(group) {
    if (group) this.line.textContent = this.said = says(group, this.said);
  }
  open(tab) {
    this.bench.open(tab);
    for (const b of this.tabs.children) {
      const on = b.is === tab;
      b.setAttribute('aria-selected', String(on)), (b.tabIndex = on ? 0 : -1);
      if (on) b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
    this.body.setAttribute('aria-labelledby', `garage-${tab}`);
    this.body.replaceChildren(...(tab === 'car' ? this.car() : tab === 'decor' ? this.decor() : tab === 'panel' ? this.panel() : tab === 'own' ? this.owned() : GOODS[tab] ? this.goods() : this.fits()));
    this.body.scrollTop = 0;
    this.tell(), this.shows();
  }
  /** Another tab, and what she says of that: not of the wheels while one looks at the seats. */
  goes(tab) {
    const { driven } = this.bench;
    if (tab !== this.bench.tab) this.say(tab !== 'panel' ? driven : this.bench.panels.length ? 'panel' : 'clean');
    this.open(tab);
  }
  /** What can have changed with any press, without a new button in place of the one that has the focus. */
  tell() {
    const { bench } = this, { offer } = bench;
    this.money.textContent = euro(bench.fares.money);
    this.fresh?.();
    const pass = offer?.does === 'pass', none = pass && !this.finer;
    this.why.textContent = pass ? `Δώρο με το ${this.finer?.name || 'Ταρίφας Excellence'}.${none ? ' Τώρα δεν δίνεται.' : ''}` : offer?.why || '';
    this.button.hidden = !offer?.does || none;
    if (!this.button.hidden) this.button.replaceChildren(make('span', '', offer.text), ...(offer.price ? [make('small', '', FAKE)] : [])), (this.button.disabled = !!offer.off);
    if (bench.tab !== 'decor') this.body.querySelector?.('.picks [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' }); // the button takes some of the room
  }
  car() {
    const { bench } = this, which = make('div', 'which'), h = make('h3'), name = make('span'), years = make('small'), list = make('ul', 'bars'), [left, right] = [true, false].map(arrow);
    (left.onclick = () => this.step(-1)), (right.onclick = () => this.step(1));
    h.setAttribute('aria-live', 'polite'), h.append(name, years), which.append(left, h, right);
    const rows = bars(bench.shown, bench.driven).map((b) => { const li = make('li', '', b.name), says = make('span'), bar = make('i', '', '', { 'aria-hidden': 'true' }); li.append(says, bar), list.append(li); return { says, bar }; });
    this.fresh = () => {
      const { shown, driven } = bench, car = carOf(shown);
      (name.textContent = car.name), (years.textContent = car.years);
      list.className = shown === driven ? 'bars lone' : 'bars';
      bars(shown, driven).forEach((b, i) => {
        const { says, bar } = rows[i];
        (says.textContent = shown === driven ? '' : b.words), (says.className = b.by < 0 ? 'less' : '');
        bar.style.setProperty('--share', b.share.toFixed(3)), bar.style.setProperty('--mine', b.mine.toFixed(3));
      });
    };
    return [which, list];
  }
  fits() {
    const { bench } = this, { kind } = bench, list = make('div', 'picks', '', { role: 'group', 'aria-label': FITS[kind].name });
    const all = garage.all(kind).map(([id, name, price]) => {
      const b = make('button', '', '', { type: 'button' }), tells = make('em'), patch = PATCH[kind]?.[id];
      if (patch) { const i = make('i', '', '', { 'aria-hidden': 'true' }); (i.style.background = patch), b.append(i); }
      b.append(make('span', '', name), tells), list.append(b);
      b.onclick = () => (this.say(bench.pick(id)), this.tell(), this.shows());
      return { id, price, b, tells };
    });
    this.fresh = () => {
      const { worn, trial } = bench;
      for (const { id, price, b, tells } of all) (tells.textContent = id === worn ? 'Πάνω στο ταξί' : garage.owns(kind, id) ? 'Δικό σας' : `${price} €`), b.setAttribute('aria-pressed', String(id === (trial || worn)));
    };
    return [list];
  }
  /** What is for every cab, and the horns: the same list, but nothing of it is to be seen on the stage. */
  goods() {
    const { bench } = this, list = make('div', 'picks', '', { role: 'group', 'aria-label': GOODS[bench.tab].name }), horns = bench.tab === 'horn';
    const all = bench.wares.map(([id, name, price]) => {
      const b = make('button', '', '', { type: 'button' }), tells = make('em');
      b.append(make('span', '', name), tells), list.append(b);
      b.onclick = () => (this.say(bench.pick(id)), this.tell());
      return { id, price, b, tells };
    });
    this.fresh = () => {
      for (const { id, price, b, tells } of all) (tells.textContent = !bench.hasWare(id) ? `${price} €` : horns && id !== bench.goods.horn ? 'Δική σας' : bench.goods.away.has(id) ? 'Στο συρτάρι' : 'Στο ταξί'), b.setAttribute('aria-pressed', String(id === bench.trial));
    };
    return [list];
  }
  /** What crashes have left on the cab: a side goes from the list once it is put right. */
  panel() {
    const { bench } = this, list = make('div', 'picks', '', { role: 'group', 'aria-label': 'Φανοποιός' });
    let shown;
    this.fresh = () => {
      const all = bench.panels, now = all.join();
      if (now !== shown) (shown = now), list.replaceChildren(...all.map(([id, name, what, price]) => {
        const b = Object.assign(make('button', '', '', { type: 'button' }), { is: id });
        b.append(make('span', '', name), make('em', '', `${what}, ${price} €`));
        b.onclick = () => (this.say(bench.pick(id)), this.tell(), this.shows());
        return b;
      }));
      for (const b of list.children) b.setAttribute('aria-pressed', String(b.is === bench.trial));
    };
    return [list];
  }
  /** Their decorations: each is in the cab or it is not, so several of them can be pressed. */
  decor() {
    const { bench } = this, list = make('div', 'picks', '', { role: 'group', 'aria-label': 'Στολίδια' });
    const all = bench.decor.map(([id, name]) => {
      const b = make('button', '', '', { type: 'button' }), tells = make('em');
      b.append(make('span', '', name), tells), list.append(b);
      b.onclick = () => (this.say(bench.stows(id)), this.tell());
      return { b, tells };
    });
    this.fresh = () => bench.decor.forEach(([, , on], i) => ((all[i].tells.textContent = on ? 'Στο ταξί' : 'Στο συρτάρι'), all[i].b.setAttribute('aria-pressed', String(on))));
    return [list];
  }
  /** They read it before anything of theirs stands there. */
  lists(text) {
    const p = make('p', '', text);
    return p.append(make('a', '', 'Μόνιμες πινακίδες', { href: '/pinakides', target: '_blank' }), make('span', '', '.')), p;
  }
  /** A cab of their own. Everybody can write on the door and see it, whoever has one can have it stay there. */
  owned() {
    const { bench } = this, { deed } = bench.own, box = make('div', 'own'), field = make('input', '', '', { id: 'garage-door', maxlength: LONG, autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' }), label = make('label', '', deed ? 'Τι θα γράφει η πόρτα' : 'Όνομα ή παρατσούκλι', { for: 'garage-door' });
    box.append(make('h3', '', deed ? 'Το ταξί σας' : 'Το δικό σας ταξί'));
    if (deed) { const p = make('p', 'number'); p.append(make('b', '', deed.plate)), box.append(p, this.lists(deed.pick ? 'Διαλέγετε τα ψηφία της μία φορά. Ό,τι βάλετε μπαίνει, μαζί με κούρσες, χιλιόμετρα και άλλα από το παιχνίδι σας, και στις ' : 'Δική σας για πάντα, σε κάθε πόλη. Ό,τι γράφει η πόρτα μπαίνει, μαζί με κούρσες, χιλιόμετρα και άλλα από το παιχνίδι σας, και στις ')); }
    else { const i = make('i', 'saved', '', { 'aria-hidden': 'true' }); box.append(this.lists('Με πινακίδα για πάντα δική σας, και το όνομα ή το παρατσούκλι σας στην πόρτα. Μπαίνουν, μαζί με κούρσες, χιλιόμετρα και άλλα από το παιχνίδι σας, και στις '), i), i.style.setProperty('--share', Math.min(1, bench.fares.money / PRICE).toFixed(3)); }
    const types = (field, what, does) => {
      field.value = bench[what];
      field.oninput = () => ((bench[what] = field.value), (bench.no = ''), this.tell(), this.shows());
      for (const t of ['keydown', 'keyup']) field.addEventListener(t, (k) => { // letters, and not the wheel or the tabs
        if (k.key === 'Escape') return;
        k.stopPropagation();
        if (t === 'keydown' && k.key === 'Enter' && !k.isComposing) k.preventDefault(), field.blur(), does && bench.offer?.does === does && this.press(); // nobody buys with it, nor is a plate chosen for good
      });
    };
    const pair = make('div', 'pair');
    if (!deed || deed.pick) {
      const digits = make('input', 'digits', '', { id: 'garage-digits', maxlength: 4, inputmode: 'numeric', autocomplete: 'off', placeholder: deed ? deed.plate.slice(-4) : '4 ψηφία', enterkeyhint: 'done' });
      types(digits, 'digits'), pair.append(make('label', '', 'Πινακίδα', { for: 'garage-digits' }), digits), pair.classList.add('two');
    }
    types(field, 'says', 'letter'), pair.append(label, field), box.append(pair), (this.fresh = null);
    return [box];
  }
  async owns() {
    const { bench } = this, going = bench.owns();
    this.tell();
    const said = await going;
    if (this.shut) return;
    if (said) this.say(said);
    if (bench.tab !== 'own') return this.tell(), this.shows();
    if (said === 'mine' || said === 'plate') this.open('own'); // it has other fields now
    else this.tell(), this.shows();
    this.e.focus({ preventScroll: true });
  }
  step(by) {
    this.say(this.bench.step(by));
    this.tell(), this.shows();
  }
  press() {
    const { bench } = this;
    if (bench.offer?.does === 'pass') return this.finer?.open(this.button);
    if (/^(deed|plate|letter)$/.test(bench.offer?.does)) return void this.owns();
    this.say(bench.press());
    this.tell(), this.shows();
    if (this.button.hidden || this.button.disabled) this.e.focus({ preventScroll: true }); // what had it is gone, and the keys go on working
  }
  /** The arrows are for the page and not for the pedals, which would close it (shop.js). */
  key(k) {
    if (!/^Arrow/.test(k.key)) return;
    k.stopPropagation();
    const by = { ArrowLeft: -1, ArrowRight: 1 }[k.key];
    if (!by) return;
    k.preventDefault();
    if (k.target === this.view) return this.push(by * 0.25);
    const at = [...this.tabs.children].indexOf(k.target);
    if (at < 0) return this.step(by);
    const next = this.tabs.children[(at + by + this.tabs.children.length) % this.tabs.children.length];
    this.goes(next.is), next.focus();
  }
  push(yaw, tip = 0) { this.within ? this.within.push(yaw * 0.4, tip) : this.stage?.push(yaw, tip); }
  drags() {
    const { view } = this;
    let at = null;
    view.addEventListener('pointerdown', (p) => { (at = [p.clientX, p.clientY]), view.setPointerCapture?.(p.pointerId); });
    view.addEventListener('pointermove', (p) => {
      if (!at) return;
      this.push(turn() * (p.clientX - at[0]) * 0.009, (p.clientY - at[1]) * 0.004), (at = [p.clientX, p.clientY]);
    });
    for (const end of ['pointerup', 'pointercancel']) view.addEventListener(end, () => (at = null));
  }
}
