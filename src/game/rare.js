// Who the rare passengers are is in guests.js. Here: which ride is one of theirs, and how it goes.
import { CITY } from '#here';
import { LOOKS } from '../cab/guests.js';
import { LEFT } from './updates.js';
import { means } from './answers.js';
import { AWAY, GUESTS, NAMES, arrived, heard, opening, opens, says, where } from './guests.js';
import { plain } from './out.js';
import { lucky } from './pita.js';
import { raised } from './decks.js';
import { AIR, RULES } from './wire.js';
import { open } from './workshop.js';

export const OFTEN = 1 / 10; // of all who wait at the kerb, until this player has met them all. One in five while there were three of them; with eight in Athens the owner wants them rarer. A city may have a share of its own: `guests` in its city.js
export const PAID = 1 / 120; // of all who wait, while an advertiser has a passenger here whom this player has not met yet (`sponsor` in guests.js): as rare as one of the twelve others is in Athens, and the same in every city, for the owner wants few to meet them. Each comes once
const LINGERS = 20; // seconds that the link of such a one stays after the ride: at the wheel hardly anybody opens it
const MET = 'tarifas-guests'; // kept in the browser, for all cities together: each comes once
const GIFT = 'tarifas-gift', DAY = 86400e3, NEVER = 9e15; // from when on whoever leaves a pass may come again to a driver who has met them and got none, in ms since 1970
const REACH = [3300, 5500], MORE = 150; // metres to where they go, as the crow flies, for a beginner and for the others; and what the cab may still come closer while they wait
const FIRST = 13, LEAST = 15, MOST = 50, SEIZED = 8; // seconds until the first thing they say on the way, and between two: spread over the way that is left. What waits for its moment may follow sooner
const NEAR = 200, PACE = 7; // metres before the end where they fall silent, and metres a second that a cab makes with lights and all
const BEND = 0.9, AFTER = 5, SETTLES = 3; // radians: what counts as a turn, for so many seconds after it, and how fast the heading before it is forgotten
const STRAY = 200; // metres of way that a wrong turn has cost, before it counts as one
const HARD = -6, LATELY = 3; // m/s² of braking that whoever sits there feels in their foot, and for how many seconds it is worth a word
const SOON = 3.5; // seconds that it takes to say that a light will change
const SHOWS = 2.6, RESTS = 18; // seconds that whoever sits in front points at the road, and until they do it again unasked
const AGAIN = 45; // seconds until the same is said to another crash
const STILL = 0.5, SLOWS = 7, WALKS = 2.5; // m/s: below this a cab stands, from this on it is coming to a stop if the light is red, and creeping up in the queue is not yet driving on
const PURSE = 9; // seconds to choose how one is paid. Whoever says nothing gets money

const keep = (what, text) => {
  try {
    localStorage.setItem(what, text);
  } catch {}
};

/** Whether they have said that they are 18: whoever has agreed to the rules of the wireless has (page() in wireless.js). */
const adult = () => {
  try {
    return JSON.parse(localStorage.getItem(AIR))?.rules === RULES;
  } catch {
    return false;
  }
};

export class Rare {
  constructor(fares) {
    this.f = fares;
    this.met = JSON.parse(localStorage.getItem(MET) || '[]');
    this.gone = new Set(); // whose passengers have been here since the page was opened: `guest pack`
  }
  /** The passengers of advertisers who may come now. Our server knows who that is, whom they have met and until when (lib/packs.ts). */
  get sponsors() {
    return (this.f.g.record?.sponsors ?? []).filter((s) => GUESTS[s.guest]?.sponsor && !AWAY.includes(s.guest) && !this.gone.has(`${s.guest} ${s.pack}`) && !(s.until <= Date.now()) && (!s.adults || adult()));
  }
  /** Who of them stands there now, instead of anybody else: the start of a hailer, or nothing. at: where that is. paying: the luck of the advertisers' own. */
  next(at, luck = Math.random(), paying = Math.random()) {
    const { f } = this;
    if (!f.done || f.stranger) return;
    const paid = this.sponsors.filter(({ guest: id }) => !f.hail.some((p) => p.guest === id) && f.g.sound.recorded(heard(id, GUESTS[id].mum), id) && this.places(id, at).length);
    // whoever tries one from /admin/packs (src/trying.js) meets them at once
    if (paid.length && (paying < PAID || globalThis.trying)) {
      const s = paid[Math.floor(Math.random() * paid.length)];
      return { ...this.stands(s.guest), sponsor: s }; // goes along with them: when they get in, the package may be over
    }
    const often = (CITY.guests ?? OFTEN) * (lucky(f.g.clock.now) ? 2 : 1); // after the coin of a vasilopita. Those of advertisers, above, stay as rare as they are
    if (luck > often) return;
    const can = NAMES.filter((id) => !GUESTS[id].sponsor && !AWAY.includes(id) && (!this.met.includes(id) || this.again(id)) && !f.hail.some((p) => p.guest === id) && f.g.sound.recorded(heard(id, GUESTS[id].mum), id) && this.places(id, at).length), guest = can[Math.floor((luck / often) * can.length)];
    return guest && this.stands(guest);
  }
  /** Somebody tries one from /admin/packs (src/trying.js): of those who stood there before our server had said who may come, nobody stays, and that one waves a little further on. */
  tried() {
    const { f } = this;
    if (!globalThis.trying || !this.sponsors.length) return;
    for (const p of [...f.hail]) f.drop(p);
    for (let i = 0; i < 20 && !f.hail.length; i++) f.addHailer(50, 170, true);
  }
  /** The start of a hailer. */
  stands(guest) {
    const { woman, old } = GUESTS[guest].person;
    return { guest, voice: guest, woman, old, tourist: !!GUESTS[guest].english, look: { ...LOOKS[guest].look, guest } };
  }
  /** Whether this one still has something for the driver: a pass, for whoever has none now. */
  again(id) {
    return !!GUESTS[id].gift && !this.f.talk.can?.paid && Date.now() > +(localStorage.getItem(GIFT) || 0);
  }
  /** Where this one may want to go from there: rows of places.json, in no order. all: if none is within reach, the nearest that is a ride at all. */
  places(id, { x, z }, all) {
    const { g: { nav }, rank, least } = this.f, far = (q) => Math.hypot(q[2] / 10 - x, q[3] / 10 - z);
    const goes = nav.places.famous.filter((q) => GUESTS[id].goes[CITY.id]?.includes(q[0]) && far(q) > least + (all ? 0 : MORE) && !raised(nav.edges[q[4]], q[2] / 10, q[3] / 10));
    for (const [to, en, , ...at] of GUESTS[id].doors?.[CITY.id] ?? []) if (Math.hypot(at[0] - x, at[1] - z) > least + (all ? 0 : MORE)) { const [a, b, c, d] = at.map((m) => Math.round(m * 10)); goes.push([to, en, a, b, null, c, d, 34]); }
    const near = goes.filter((q) => far(q) < REACH[+(rank > 0)]).sort(() => Math.random() - 0.5);
    return near.length || !all ? near : goes.sort((a, b) => far(a) - far(b)).slice(0, 1);
  }
  /** The street of such a place, as soon as the streets round it are here: a door of their own (guests.js) is found by its name. */
  street(id, [to, , x, z, i]) {
    if (i !== null) return i;
    const { nav } = this.f.g, name = GUESTS[id].doors[CITY.id].find((d) => d[0] === to)[2];
    return nav.nearest(x / 10, z / 10, 25, (e) => e.main && nav.names[e.name]?.[0] === name)?.e.i;
  }
  /** How they ask for it: see `known` in fares.js. */
  asks(id, to) {
    const [ask, again] = [[opening(id, to), opens(id, to)], [where(id, to), heard(id, where(id, to))]];
    return GUESTS[id].english ? { forms: undefined, ask, again } : { forms: [ask[0]], again: [again[0], ''] };
  }
  /** One of them has got in. was: the same ride, before the page was closed. */
  board(R, was) {
    const { f } = this, id = R.p.guest;
    R.rare = was?.rare ?? { said: [], at: FIRST, h: f.g.car.h, hint: Math.random() };
    if (!was && GUESTS[id].sponsor) {
      const { pack, name = '', link = '', small = '' } = R.p.sponsor ?? {};
      R.rare.ad = { name, link, small }; // goes along when the page is opened anew: whoever sits there is still an advert
      this.gone.add(`${id} ${pack}`);
      const { record } = f.g;
      if (record.sponsors) record.sponsors = record.sponsors.filter((s) => s.guest !== id || s.pack !== pack); // also for the page after this one, if they choose other graphics
    }
    this.sign(R);
    if (was) return;
    if (!GUESTS[id].sponsor) {
      this.met = [...new Set([...this.met, id])];
      keep(MET, JSON.stringify(this.met));
    }
    if (GUESTS[id].gift) keep(GIFT, Date.now() + DAY); // until the server has said more
    f.g.record.note('guest', { who: id });
    const { crash, road } = GUESTS[id];
    f.g.sound.preload([crash, ...(road[0].call ? road[0].call.map((c) => c[1]) : [says(road[0])])].map((l) => heard(id, l)), id);
  }
  /** Says on the screen, from the door on, that this one is an advert, and whose. */
  sign(R) {
    clearTimeout(this.signs);
    this.f.g.hud.sponsor?.(R.rare?.ad ?? null, () => this.f.g.record.opened(R));
  }
  /** They are out. Whoever wants to know more has a moment for it now. */
  left(R) {
    if (!R.rare?.ad) return;
    clearTimeout(this.signs);
    this.f.g.hud.parted?.();
    this.signs = setTimeout(() => this.f.g.hud.sponsor?.(null), LINGERS * 1000);
  }
  /** A new game. */
  forget() {
    this.met = [];
    localStorage.removeItem(MET);
  }
  /** Who they are, for those who talk to them. */
  person(R) {
    return GUESTS[R.p.guest].person;
  }
  /** A line as the rest of the game has them: in Greek, and in English if that is what they speak. */
  both(R, el) {
    const id = R.p.guest;
    return [el, GUESTS[id]?.english ? heard(id, el) : '']; // a couple (pair.js) asks its questions here too, and is none of them
  }
  say(R, line, aside) {
    return this.f.say(...this.both(R, line), undefined, aside);
  }

  // ---- on the way
  update(R, d, dt) {
    const { f } = this, { car, sound } = f.g, S = R.rare, G = GUESTS[R.p.guest], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const bend = wrap(car.h - S.h);
    if (Math.abs(bend) > BEND) {
      S.bend = R.t;
      if (G.front && R.t > (R.shows ?? -RESTS) + RESTS) R.shows = R.t + SHOWS;
    }
    S.h += bend * Math.min(1, dt / SETTLES);
    if (car.accel < HARD) S.brake = R.t;
    if (f.talk.busy) S.at = Math.max(S.at, R.t + 8); // the two of them have something to talk about
    if (G.halts && this.freezes(R, G, d)) return;
    if (S.call?.length) return this.phone(R);
    if (d < NEAR || !open(f, R)) return;
    const hints = G.road.filter((l) => l.hint), hint = hints[Math.floor((S.hint ?? 0) * hints.length)], last = G.road.find((l) => says(l) === S.said.at(-1))?.about;
    const left = G.road.filter((l) => (!l.hint || l === hint) && !S.said.includes(says(l)) && (!l.in || l.in === CITY.id)), c = this.sees(R, S), other = (q) => !last || q.about !== last;
    const l = (S.said.length && R.t > S.last + SEIZED && left.find((q) => q.when?.(c) && other(q))) || (R.t >= S.at && (left.find((q) => !q.when && other(q)) || left.find((q) => !q.when)));
    if (!l) return;
    const text = says(l);
    S.said.push(text);
    S.last = R.t;
    S.at = R.t + Math.min(MOST, Math.max(LEAST, (R.left - NEAR) / PACE / left.length));
    if (l.call) (S.call = [...l.call]), this.phone(R);
    else this.say(R, text);
    if (l.shows) R.shows = R.t + SHOWS;
    if (l.ask) this.question(R, l);
    else if (S.said.length === 1 && f.talk.price && !f.g.first.on && f.talk.offers(15, true)) f.g.record.note('pass', { at: 'question' }); // it is now that one would want to answer
    const next = left.find((q) => q !== l && !q.when);
    if (next) sound.preload((next.ask ? [next.ask, ...next.answers.map((a) => a[1])] : next.call ? next.call.map((c) => c[1]) : [says(next)]).map((l) => heard(R.p.guest, l)), R.p.voice);
  }
  /** The next line of a talk on the telephone, once nobody else speaks. It is all in their voice's recordings, also what the other one says. */
  phone(R) {
    const { f } = this, S = R.rare;
    if (f.hush > 0 || f.talk.busy || f.queue.length) return;
    const [who, line] = S.call.shift();
    this.say(R, line);
    if (who) {
      const [el, en] = this.both(R, line);
      f.g.hud.subtitle(`${who}: ${en || el}`, undefined, 0, en && en !== el && el); // a raven says the same in both
    }
    S.at = Math.max(S.at, R.t + SEIZED);
  }
  /** A statue at a red light: the first half of a sentence as the cab comes up to it, then nothing at all, and the other half once it drives on. True while there is nothing else to say. */
  freezes(R, { halts }, d) {
    const { f } = this, S = R.rare, v = Math.abs(f.g.car.v), stands = v < STILL;
    R.frozen = stands && f.stopFor > 0.2 && f.hush <= 0.4 && !f.talk.busy && !f.asking; // he finishes the word that he is at, and answers who speaks to him
    if (S.half !== undefined) {
      if (stands || (v < WALKS && f.red()) || !open(f, R)) return true;
      const line = halts[S.half][1];
      (S.half = undefined), (S.last = R.t), (S.at = Math.max(S.at, R.t + SEIZED));
      this.say(R, line);
      return true;
    }
    S.halts ??= 0;
    if (S.halts < halts.length && S.said.length && !stands && v < SLOWS && f.red(1) && R.t > S.last + SEIZED / 2 && d > NEAR && open(f, R)) {
      S.half = S.halts++;
      this.say(R, halts[S.half][0]);
      f.g.sound.preload([heard(R.p.guest, halts[S.half][1])], R.p.voice);
      return true;
    }
    return stands;
  }
  /** What the lines go by that wait for their moment. */
  sees(R, S) {
    const { f } = this;
    return {
      ...f.scene(), turned: R.t - S.bend < AFTER, astray: R.left > R.best + STRAY,
      braked: R.t - S.brake < LATELY && !(S.hit > S.brake - LATELY), // a wall brakes hard too, and has a line of its own
      get changes() { return f.stopFor > 1 && f.red() && !f.red(SOON); }, // looks for the light only for whoever has a line about it
    };
  }
  /** what: ask, answers, yes or first and second, as in guests.js. then(i): what comes of it. */
  question(R, { answers, yes, first, second }, then, more) {
    const hears = (text, says) => {
      if (yes) return means(yes)(text, says);
      const t = [plain(text), ...(text.match(/\d+/g) || [])].join(' ');
      return says.some((s) => plain(s) === t) ? plain(says[0]) === t : first.test(t) ? true : second.test(t) ? false : undefined;
    };
    R.ask = Object.assign(answers.map(([mine, reply], i) => [this.both(R, mine), then && !more.replies ? [] : [this.both(R, reply)], 0, () => then?.(i)]), { to: R.p.guest, hears, late: then ? 0 : 30, ...more });
  }
  /** What they say to a crash, or nothing if they have just said it. */
  crash(R) {
    if (R.rare.hit + AGAIN > R.t) return null;
    R.rare.hit = R.t;
    return this.both(R, GUESTS[R.p.guest].crash);
  }
  /** Directions, as this one gives them. What is their own comes with the first of them only, and he who whispers whispers all of them. */
  way(R, lines) {
    const { way: [before, after], whispers } = GUESTS[R.p.guest], once = !R.rare.way, own = (l) => (once && l ? [this.both(R, l)] : []);
    R.rare.way = true;
    return [...own(before), ...lines.map(([el, ...more], i) => [whispers && !i ? `[whispers] ${el}` : el, ...more]), ...own(after)];
  }
  /** The arrow has been asked for, which needs no words. They have some. */
  arrow(R) {
    const [before, after] = GUESTS[R.p.guest].way;
    if (!(before || after) || R.rare.way || !open(this.f, R)) return;
    R.rare.way = true;
    this.say(R, before || after);
  }
  here(R) {
    return this.both(R, arrived(R.p.guest, R.dest.el));
  }
  /** For whatever else has to be said. */
  mum(R) {
    const { mum, again } = GUESTS[R.p.guest];
    return this.both(R, again && (R.rare.odd = !R.rare.odd) === false ? again : mum);
  }

  // ---- at the end
  /** Whether they may pay with something else than money. */
  trades(R) {
    return !!GUESTS[R.p.guest].pays?.swap;
  }
  /** The cab has arrived: is there still something to settle? They ask once, and wait for the answer. */
  settles(R) {
    const { f } = this, { pays } = GUESTS[R.p.guest], S = R.rare;
    if (!pays || S.pays !== undefined || R.out) return false;
    if (!S.asked) {
      S.asked = true;
      f.hold(false, true);
      f.queue.length = 0;
      this.say(R, pays.ask);
      this.question(R, pays, (i) => (S.pays = i), { silent: 0, secs: PURSE, replies: !!GUESTS[R.p.guest].bye });
    } else if (!R.ask && !f.asking) S.pays = 0; // they drove on, or the page was closed
    return S.pays === undefined;
  }
  /** What the receipt says of it. free: nothing was paid, in money. */
  ends(R) {
    const { pays, bye, stars, tip, gift } = GUESTS[R.p.guest], i = R.rare.pays ?? 0, free = !!pays?.swap && i === 1;
    return { bye: this.both(R, bye ?? pays.answers[i][1]), stars, tip: tip ?? 0, free, line: `${R.p.guest}${+free}`, then: gift && ((is) => this.gives(R.p.guest, is?.gift)) };
  }
  /** What the server says of the pass that this one leaves, a moment after the ride: see Given in lib/gift.ts. Only who gets it hears of it. */
  async gives(id, is) {
    const { f } = this, { gift } = GUESTS[id];
    if (!is) return;
    f.g.record.note('gift', { is });
    if (is === 'made' || is === 'had' || is === 'off') keep(GIFT, NEVER);
    else if (is === 'has') keep(GIFT, 0); // on another day, when that one is over
    if (is !== 'made') return;
    while (f.hush > 0 && !f.ride) await new Promise((ok) => setTimeout(ok, 100)); // they say goodbye first
    if (!f.ride) f.show(gift), (f.hush = Math.max(f.hush, f.g.sound.say(gift, id) + 0.4));
    await f.g.hud.onPaid?.(true); // the city hears of it too, and says when it is over
    f.g.updates?.tell(LEFT);
  }
}
