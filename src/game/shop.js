// The pages over the street: the menu, and a pass that is bought in the middle of a shift, the same as on the first page. Meanwhile the cab stands and the passenger waits, and afterwards the ride goes on with somebody who hears what one says.
import { CITY } from '#here';
import { career } from '../ui/career.js';
import { PRICE } from './deed.js';
import { own } from './own.js';
import { codePage } from '../ui/code.js';
import { gives } from '../ui/move.js';
import { mates } from '../ui/mates.js';
import { news } from '../ui/news.js';
import { top } from '../ui/top.js';
import { buy } from '../ui/pay.js';
import { Sheets } from '../ui/sheet.js';
import { SIGNS, where } from '../cities/signs.js';
import { STAYS, bought, called } from './bought.js';
import { driver } from './driver.js';
import { here } from './room.js';
import { ODD, deeds } from './deeds.js';
import { AWAY, GUESTS, NAMES } from './guests.js';

const HELD = 1e3; // milliseconds on the gas or at full lock before that closes the page: whoever has just been driving still taps the keys, and one tap used to close what they had wanted to read
const GLANCE = 2.5; // seconds: closed sooner than that nobody has read it
const LONG = 10 * 60e3; // milliseconds: for as long as this whoever pays is there, however still. What they do in Stripe's form we do not see

export class Shop {
  /** root: where the pages go, over everything in it. draws: { renderer, vehicles }, for the cab in the garage, or nothing on machines without real cars. */
  constructor(game, root, draws) {
    Object.assign(this, { g: game, draws });
    this.sheets = new Sheets(root, { set inert(on) { for (const e of root.children) if (!e.matches('.sheet, .veil')) e.inert = on; } }, () => this.shut());
  }
  /** Nothing goes on in the cab until the page is closed. */
  hold() {
    let rested = false, since = 0;
    this.by = 'back';
    const card = (this.g.hud.card = {
      holds: true,
      close: (all) => (this.sheets.e ? this.sheets.back(all) : this.shut()), // the page may still be on its way
      /** Whoever steps on the gas and stays on it has seen enough, but not of a payment. What was held down when it opened does not count, and on a phone the pedals are under the page: what is left there is a thumb on the wheel. */
      free: (driving) => {
        if (!driving) return void ([rested, since] = [true, 0]);
        if (!rested || this.g.touch || /till|helm/.test(this.sheets.kind)) return; // and where one shows which pedal is the gas, that is pressed too
        since ||= performance.now();
        if (performance.now() - since > HELD) (this.by = 'gas'), card.close(true);
      },
    });
    return card;
  }
  /** The menu of the game (ui/options.js), out of the button for it. can: what the server says to whoever could have a pass, or nothing. home(): back to the first page. secs(): for how long they have driven, in all. over(id): to the other server of this city (ui/other.js). */
  menu(from, { can, home, secs, over }) {
    this.hold();
    this.opened = null;
    const { hud, licence, mates, top, fares } = this.g;
    this.then = null;
    this.quiet(hud.options.show(this.sheets, from, { can, home, over: licence.state === 'drive' && over, pass: () => (this.g.fares.talk.can.paid?.until || 0) > this.g.clock.now, map: () => this.map(), rides: fares.done, folk: this.g.followers?.menu, place: top.last?.euros?.me?.[0], shop: (b) => void this.open([b, 'menu']), news: (b) => this.news(b), unread: this.g.updates.unread, career: (b) => this.career(b, secs), top: top.last && ((b) => this.top(b)), mates: licence.state === 'drive' && { open: (b) => this.mates(b), asks: mates.asks, here: mates.here.size }, move: (b) => this.move(b) }));
  }
  /** The map, out of the menu: it opens once the menu is gone. */
  map() {
    const { map, tips, hud } = this.g;
    hud.onUse?.('menu map');
    tips?.used('map');
    this.then = () => map.toggle(true);
    this.sheets.back(true);
  }
  /** Their cabs, from the street. from: the button that it grows out of. */
  async garage(from) {
    const { hud, fares, record, clock } = this.g, card = this.hold();
    this.opened = null;
    const [{ GaragePage }, music] = await Promise.all([import('../ui/garage.js'), import('./tune.js')]).catch(() => [{}]);
    if (hud.card !== card) return; // and they have not waited for it
    if (!GaragePage) return (hud.card = null), hud.toast('Το γκαράζ δεν άνοιξε. Δοκιμάστε σε λίγο.');
    const { talk } = fares, { fine } = talk.can;
    hud.onUse?.('garage');
    this.music = music;
    this.room = new GaragePage(this.sheets, from, {
      fares, pass: () => { const until = talk.can.paid?.fine || 0; return until > clock.now ? until : 0; }, busy: () => !!fares.ride || /boarding|paying/.test(fares.state), note: (what) => record.note('garage', what), sample: (id) => this.g.sound.sample(id),
      finer: talk.price && fine && { name: fine.name, open: (b) => void this.open([b, 'garage'], 'fine') },
      music: this.knob(music, 'garage'),
      stage: this.draws ? async (box) => new (await import('../ui/stage.js')).Stage(this.draws, box, this.g.others?.mine) : null,
    });
    this.room.e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(this.room.e);
  }
  /** Their nails, in a salon before which they stand. It is a page like that of the garage, on a stage of its own. */
  async salon(from) {
    const { hud, fares, record, cabin } = this.g, card = this.hold();
    this.opened = null;
    const [{ SalonPage }, music] = await Promise.all([import('../ui/salon.js'), import('./tune.js')]).catch(() => [{}]);
    if (hud.card !== card) return; // as above
    if (!SalonPage) return (hud.card = null), hud.toast('Το νυχάδικο δεν άνοιξε. Δοκιμάστε σε λίγο.');
    hud.onUse?.('salon');
    this.music = music;
    this.room = new SalonPage(this.sheets, from, {
      fares, goods: bought, woman: driver.woman, note: (what) => record.note('salon', what), done: () => this.g.own?.lacks('nails'), music: this.knob(music, 'salon'),
      stage: this.draws && cabin.hands[0].userData.model ? async (box) => new (await import('../ui/salon-stage.js')).SalonStage(this.draws.renderer, cabin, box) : null,
    });
    this.room.e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(this.room.e);
  }
  /** Whether they are in the garage or the nail salon. The street stands still for as long. */
  get garaged() {
    return !!this.room && !this.room.shut;
  }
  /** The button for that. what: where they are, for the log. */
  knob({ wanted }, what) { return { get on() { return wanted.on; }, turn: () => ((wanted.on = !wanted.on), this.tunes(true), this.g.record.note(what, { music: wanted.on })) }; }
  /** What plays there, unless they have switched it off. */
  tunes(on) {
    const { ctx } = this.g.sound, plays = on && this.music.wanted.on && !!ctx;
    if (plays === !!this.tune) return;
    if (plays) (this.tune = new this.music.Tune(ctx)).start();
    else this.tune.stop(), (this.tune = null);
  }
  /** The stage in the garage, as long as it is there in place of the street. */
  get stage() {
    const { stage } = this.room || {};
    return stage?.on ? stage : null;
  }
  /** The workshop round the cab, for whoever looks out of its windows: see `hall` in stage.js. Nothing on machines without a stage: they see the street, which stands still. */
  hall(car, sky) {
    return this.room?.within ? this.room.stage?.hall(car, sky) ?? null : null;
  }
  /** Where the driver looks while they choose seats or a dashboard: { yaw, pitch, look }, or nothing. */
  get indoors() {
    return this.room?.within ?? null;
  }
  /** What is new in the game, out of the menu. The ride waits for this as well. */
  news(from) {
    const { hud, updates } = this.g, e = news(this.sheets, from, (ids) => updates.read(ids));
    hud.onUse?.('menu news');
    e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(e);
  }
  /** What they have done so far, out of the menu. */
  career(from, secs) {
    const { hud, fares, record, streets } = this.g, { met } = fares.rare;
    const look = () => {
      const { rank, next, good, level } = fares, has = bought.lasting, { from: here } = level;
      return {
        secs: secs(), rides: fares.done, rating: fares.stars.length ? fares.rating : 0, rank: { el: fares.titled, next, share: next && ((good - here) / (next.fares + good - here)).toFixed(3) },
        guests: { met, left: NAMES.filter((id) => !met.includes(id) && !AWAY.includes(id) && !GUESTS[id].quiet && !GUESTS[id].sponsor).map((id) => ({ id, at: !GUESTS[id].goes[CITY.id]?.length && where(Object.keys(GUESTS[id].goes)[0]).replace('σ', 'Σ') })) },
        did: deeds.list, odd: [deeds.odd, ODD.length], cab: { has: has.map(called), left: STAYS.filter((id) => !has.includes(id)).length }, own: own.deed ? { plate: own.deed.plate } : { money: Math.floor(fares.money), price: PRICE }, streets: streets.ready && streets.n > 0 && { n: streets.n, of: streets.of, city: SIGNS[CITY.id].is },
      };
    };
    const e = career(this.sheets, from, { look, names: (id) => GUESTS[id].person.name, onMail: () => hud.onUse?.('career mail'), ask: async () => {
      const is = await record.career({ done: fares.done, deeds: !deeds.whole });
      if (is?.did) deeds.join(is.did);
      return is;
    } });
    if (!own.looked) void own.look();
    hud.onUse?.('menu career');
    e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(e);
  }
  /** The leaderboard, out of the menu. */
  top(from) {
    const { hud, licence, top: is } = this.g, e = top(this.sheets, from, is, () => licence.number);
    hud.onUse?.('menu top');
    e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(e);
  }
  /** Their friends, out of the menu, and the taxis that they could ask. */
  mates(from) {
    const { hud, licence, mates: is, others, car } = this.g, muted = licence.extra?.muted;
    const e = mates(this.sheets, from, { get city() { return here(); }, own: licence.number, around: () => is.around(others.near, car, (n) => n !== licence.number && !muted?.has(n)), room: () => licence.extra?.company, onAir: () => this.air(), onUse: (what) => hud.onUse?.(what) });
    hud.onUse?.('menu mates');
    is.read();
    e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(e);
  }
  /** The wireless on, from the page of their friends. Whoever has not agreed to its rules reads them first, and for that the menu goes. */
  air() {
    const { extra } = this.g.licence;
    if (extra?.agreed) return extra.turn(true);
    this.then = () => extra?.explain();
    this.sheets.back(true);
  }
  /** On to another device, out of the menu. */
  move(from) {
    const { hud } = this.g, e = gives(this.sheets, from, hud.moves, (what) => hud.onUse?.(what));
    hud.onUse?.('menu move');
    e.querySelector('.back').lastChild.textContent = 'Πίσω στο ταξί';
    this.quiet(e);
  }
  /** The keyboard is for the page, but not for «Πίσω», which has it on the first page: here the space bar is for the brake, and would press it. */
  quiet(e) {
    e.tabIndex = -1;
    e.style.outline = 'none';
    e.focus({ preventScroll: true });
  }
  /** The page about the pass. at: what they have pressed, which is also what it grows out of. kind: 'fine' for the dearer one at once. */
  async open([from, at], kind = 'talk') {
    const { hud, fares, record, tips } = this.g, { talk } = fares, menu = /^(options|garage)$/.test(this.sheets.kind);
    if ((hud.card && !menu) || !talk.price) return;
    const card = this.hold();
    this.opened = performance.now();
    record.note('shop', { at, ride: !!fares.ride });
    tips?.knows();
    const { sale } = await import('../ui/sale.js').catch(() => ({}));
    if (hud.card !== card) return; // and they have not waited for it
    if (!sale) return menu || (hud.card = null), hud.toast('Δεν άνοιξε. Δοκιμάστε ξανά σε λίγο.');
    sale(kind, from, this.sheets, talk.can, (id) => hud.onUse?.(id), (what, b) => ((this.since = performance.now()), buy(hud, what, b, this.sheets, { on: 'Πίσω στο ταξί', then: () => this.hears(), late: () => this.hears(), renew: true })));
    const { e } = this.sheets, code = Object.assign(document.createElement('button'), { className: 'to', textContent: 'Έχω κωδικό' });
    code.onclick = () => this.code(code);
    e.querySelector('footer .small').before(code);
    this.quiet(e);
  }
  /** Somebody gave them one, or they have paid on another device. */
  code(from) {
    const { hud, record } = this.g;
    record.use('sale code');
    let got;
    codePage(this.sheets, from, async (text) => {
      const wrong = await hud.onCode(text, true), { talk } = this.g.fares || {};
      if (wrong) return wrong;
      this.by = 'code';
      if (talk) (got = talk.got), (talk.got = null);
      if (got && this.sheets.e) this.then = () => void (got.skip || this.hears()); // they read first what it has brought
      else if (!got?.skip) void this.hears();
    }, undefined, () => got);
  }
  /** They have a pass now: time for the microphone. */
  hears() {
    const { sound, fares } = this.g;
    sound.start(); // Apple Pay may have silenced it
    return fares.talk.asks(fares.ride ? 'Ο πελάτης σάς ακούει. Πείτε του κάτι.' : 'Ο επόμενος πελάτης θα σας ακούει.');
  }
  shut() {
    const { hud, record, touch } = this.g, read = hud.card && this.opened !== null, secs = Math.round((performance.now() - this.opened) / 100) / 10;
    if (read) record.note('shop', { shut: this.by, secs });
    if (read && touch && secs <= GLANCE) hud.glances = (hud.glances || 0) + 1; // what they wanted was to talk, not to read it again
    hud.card = null;
    document.activeElement?.blur(); // the next press of the space bar is for the passenger, not for a button
    const { then } = this;
    this.then = null;
    then?.();
  }
  /** Whether somebody is at the till. */
  get paying() {
    return !!this.sheets.e && this.sheets.kind === 'till' && performance.now() - this.since < LONG;
  }
}
