// How somebody gets from the menu to the street: a licence from the city server, or a place in its queue until one is free. And how they lose it.
import { CITY } from '#here';
import { FLAG } from '../actors/others.js';
import { SIGNS, depart } from '../cities/signs.js';
import { BOTH } from './flow.js';
import { ANEW, goOn, leaving } from '../going.js';
import { watched } from './season.js';
import { Sheets } from '../ui/sheet.js';
import { Line } from './line.js';
import { here } from './room.js';
import { Towns, hold, place, twin } from './towns.js';
import { trams } from './tram.js';
import { RIDER } from './riders.js';
import { CARS, PLACES, unpack, unpackCabs } from './wire.js';

const EVERY = 95; // milliseconds: how often the city hears where the cab is
const LOOKS = 1000; // whether the cab looks any different: it seldom does
const ALIVE = 10_000; // and that somebody is at the wheel
const PATIENCE = 4000; // before we admit that nobody answers
const AWAY = 170_000; // without touching anything: a little sooner than the city's own three minutes
const APART = 300_000; // with other streets than the city. After a release its server changes a minute or two later than the site, and two servers of one city not at the same time: that is none of our business
const OLD = 60_000; // after this long we ask again what pass they have
const GAP = 400, SELDOM = 30_000; // milliseconds without news of the other cars that the log should know of, usually it comes every 100, and between two notes of it
const STORE = 'tarifas-city'; // has read what the black screen says

const read = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {}
};

export class Licence {
  /** move(spot): takes the cab somewhere else, which has to load. on(): the shift begins. off(): it stops for now. buy(what, from, sheets): pays, and says why if that cannot be. */
  constructor(game, door, { move, on, off, buy }) {
    Object.assign(this, { g: game, door, move, on, off, buy });
    this.state = 'out'; // calling, wait, offer, drive
    this.said = this.alive = this.struck = this.looked = 0;
    this.ears = null; // how many others would hear us on the wireless, if the city has said so
    this.channel = undefined; // on which of its channels we are, while there is more than one
    this.third = false; // whether we have the one for those who have driven for long (lib/veterans.ts)
    this.there = 0; // and how many are on the second, while we are on the first
    this.elders = 0; // and on the third, if we have it and are elsewhere
    this.only = null; // who alone may speak on it for now, if we are not one of them: 'paid' or 'closed'
    this.news = this.newsOf = NaN; // when we last heard of the other cars, and how it stood by the city's clock
    this.gapped = -Infinity;
    this.felt = new Map(); // other cabs, and when we last felt them
    this.line = new Line((m) => this.hear(m), (b) => this.bytes(b));
    game.traffic.tell = (m) => this.line.say(m);
    addEventListener(ANEW, () => this.line.say({ t: 'again' }));
    door.onGo = (also) => this.pressed(also);
    door.onBuy = (what) => this.state === 'wait' && this.pay(what);
    door.onCode = (text) => this.code(text);
    door.onBack = (to) => {
      this.line.leave();
      if (!to) return location.reload();
      this.travel(to);
    };
    this.towns = new Towns(() => this.state === 'wait' && !this.last.soon && !this.last.pass, (to) => this.room(to), (free) => this.over(free), (n) => door.streams(n));
    door.onWatch = () => game.hud.onUse?.('twitch queue');
    door.onTown = () => this.state === 'wait' && !this.paying && this.hop(this.towns.to);
    const from = place()?.id;
    if (from) game.record.note('other city', { from }); // they come out of the queue of that one
  }
  /** To the page of another city. */
  travel(to) {
    depart(CITY.id, to), this.g.hud.onUse?.('to ' + to);
    leaving();
    location.href = SIGNS[to].path;
  }
  /** From the wheel to another server of this city, because they ask for it in the menu (ui/other.js). Their place here is free at once. The page loads anew, as there is another street full of cars, and goes on to the road or into the queue there. */
  cross(to) {
    this.g.record.note('other city', { from: here(), to, went: true, twin: true, asked: true });
    this.line.leave();
    goOn();
    leaving();
    location.href = `${SIGNS[to].path}?room=${to}`;
  }
  /** From the queue of one server of this city into that of another, if their turn comes sooner there. The page stays, and the street in it. Not while they pay or read: the city that they pay in keeps a seat for them. */
  over(free) {
    const to = !this.paying && !this.door.chosen && twin(free, here(), this.last.place);
    if (!to) return false;
    this.g.record.note('other city', { from: here(), to, place: this.last.place, went: true, twin: true });
    this.line.over(to);
    return true;
  }
  /** There is room in another city, or only a queue as well, or no other city any more. */
  room(to) {
    if (to?.free || to?.kept) this.g.record.note('other city', { to: to.id, place: this.last.place, ...(to.kept ? { kept: true } : { free: to.free }) });
    if (this.state === 'wait' && !this.door.chosen) this.door.town(to);
  }
  /** Out of the queue and to where there is room, at the wheel without another press. We do not say that we leave: so our place is kept. */
  hop(to) {
    if (!to) return;
    this.g.record.note('other city', { to: to.id, place: this.last.place, went: true, ...(to.queue !== undefined && { queue: to.queue }) });
    hold(to.kept ? null : CITY.id);
    goOn();
    this.travel(to.id);
  }
  /** We have run into another cab, or it into us: its driver should feel it as well. */
  ran({ by, way, force }) {
    const now = performance.now();
    this.felt.set(by.licence, now);
    if (now - this.struck < 300) return;
    this.struck = now;
    this.line.say({ t: 'bump', licence: by.licence, way: way.map((w) => +w.toFixed(2)), force: +force.toFixed(1), seen: Math.round(this.g.clock.frame - by.lag) });
  }
  bumped({ licence, way, force, share, why, last, apart }) {
    const { others, car } = this.g, now = performance.now();
    if (Number.isFinite(share)) this.g.fares.blamed({ licence, force, share, why, last, apart }); // a city from before does not say whose fault it was
    if (!this.started || others.all.get(licence)?.ghost !== false || now - (this.felt.get(licence) || -1e9) < 500) return; // we drive through each other, or have felt this one already
    this.felt.set(licence, now);
    car.bumped(way, force);
  }
  /** The other cars had to do without news for a while: then they roll on, stop, and have to catch up. For the log. now: when what has just come was true, by the city's clock. */
  gap(now) {
    const { traffic, clock, record } = this.g, at = performance.now(), ms = at - this.news, city = now - this.newsOf;
    (this.news = at), (this.newsOf = now);
    if (!(ms > GAP) || this.state !== 'drive' || !traffic.shared || document.hidden || at - this.gapped < SELDOM) return;
    this.gapped = at;
    record.note('gap', { ms: Math.round(ms), city: Math.round(city), page: Math.round(clock.now - clock.frame) });
  }
  bytes(b) {
    const [what] = new Uint8Array(b, 0, 1);
    if (what === PLACES) return this.hear(unpackCabs(b));
    if (what === RIDER) return this.g.followers?.sound(b.slice(1));
    if (what !== CARS) return this.extra?.sound(b.slice(1));
    if (this.state !== 'offer' && this.state !== 'drive') return;
    const news = unpack(b);
    this.gap(news.now), this.g.traffic.hear(news);
  }
  /** From the menu. at: where an old shift stopped, or nothing: then the city says where to begin. */
  open(at = this.at) {
    this.at = at;
    this.state = 'calling';
    this.waited = false;
    this.why = null;
    this.door.calling();
    this.late();
    this.line.known = this.doubted = false; // a page can be open for days, and a code runs out or comes meanwhile
    if (performance.now() - this.g.fares.talk.looked > OLD) this.g.fares.talk.look(true).then(() => this.queued());
    this.line.join();
  }
  /** We are kept waiting, and the page believes that we have a pass: either it is over, and they can buy another one, or the city has not heard of it. */
  async doubt() {
    if (this.doubted) return;
    this.doubted = true;
    const { can } = this.g.fares.talk, now = await this.g.fares.talk.look(true);
    if (now !== can && now.paid) this.line.renew();
    else this.queued();
  }
  /** also: the second of the two buttons. */
  pressed(also) {
    if (this.state === 'out') return this.open();
    if (this.state === 'wait') return also && this.extra?.listen();
    if (this.state === 'offer') return this.take();
  }
  /** Goes to pay, to be in at once. what: the finer one, { fine: true, cents }, or which of the plain ones. The city keeps the place in the queue meanwhile. */
  async pay(what) {
    if (this.paying) return;
    this.paying = what;
    this.paint();
    this.line.say({ t: 'pay', on: true });
    this.g.record.note('pay', this.last.place);
    if (!this.last.pass) this.g.record.note('picked', { pass: what.fine ? 'fine' : what.hours });
    this.wrong = await this.buy(what, this.door.till(what), (this.sheets ??= new Sheets(this.door.e.parentNode, this.door.e)));
    this.paying = null;
    this.line.say({ t: 'pay', on: false }); // their turn may come again
    this.queued();
  }
  /** They have a code: out of the queue and into the city. Says what is wrong with it, if anything is. */
  async code(text) {
    const wrong = await this.g.fares.talk.redeem(text);
    if (!wrong) this.line.renew();
    return wrong;
  }
  get sale() {
    const { passes, fine, plain, paid, apple } = this.g.fares.talk.can;
    if (!passes || paid) return null;
    return { passes, fine, plain, apple, busy: this.paying, wrong: this.wrong };
  }
  late() {
    clearTimeout(this.lateT);
    this.lateT = setTimeout(() => this.state === 'calling' && (this.door.calling(true), this.kept('line')), PATIENCE);
  }
  /** For the notes: they have pressed the button, and it is not the queue that keeps them from the street. */
  kept(why) {
    if (why !== this.why) this.g.record.note('kept out', { why: (this.why = why), ...(why === 'line' && { at: this.line.known ? 'city' : 'web' }) });
  }
  take() {
    if (this.state !== 'offer') return;
    this.line.say({ t: 'take' });
    try {
      localStorage.setItem(STORE, '1');
    } catch {}
  }
  /** Has just pressed the button, and there is nothing to read: only whoever comes with a pass gets its code, once, and a look at the microphone. */
  get knows() {
    return !this.waited && (!this.g.fares.talk.can.paid || !!read());
  }
  /** Where they are going has loaded, or is about to. */
  ready() {
    this.loaded = true;
    if (this.state !== 'offer') return;
    this.door.ready();
  }
  progress(p) {
    this.loaded = false;
    this.done = p;
    if (this.state === 'drive') this.door.loading(p);
    else if (this.state === 'offer') this.door.progress(p);
  }

  hear(m) {
    const { door, g } = this;
    if (m.t === 'cabs') {
      if (g.traffic.shared) trams()?.told(m.trams, m.now / 1000); // as long as the cars are our own, so are the trams
      return g.clock.heard(m.now), g.others.hear(m, g.car), door.cabs(m.cabs);
    }
    if (m.t === 'set') return (this.ears = m.ears ?? this.ears), (this.only = m.listen), (this.channel = m.inside ? 4 : m.third ?? m.channel ?? (m.room ? 1 : undefined)), (this.third = !!m.third), (this.there = m.channel && this.channel === 1 ? m.there ?? this.there : 0), (this.elders = this.third && this.channel !== 3 ? m.elders ?? this.elders : 0), this.more(m.radio || 0), this.extra?.band(this.channel, this.third, !!m.channel, m.room), this.extra?.rooms(!!m.rooms, m.wrong), this.extra?.show(), m.marks !== undefined && this.extra?.mark(m.marks, m.ranks), m.thanks && this.extra?.thanks(), m.swap && this.extra?.swap(m.swap), m.told && this.extra?.told(m.told), m.cut && this.extra?.cut(m.cut), m.cuts && this.extra?.cuts(m.cuts), m.roomy && this.extra?.roomy(m.roomy), m.apart && g.others.part(m.apart); // in here, not as word of its own: a page from before would take that for somebody who speaks
    if (m.t === 'up') return clearTimeout(this.cutT), clearTimeout(this.lateT), this.state === 'calling' && door.calling(), g.hud.cut(false), this.paying && this.line.say({ t: 'pay', on: true }), this.extra?.again();
    if (m.t === 'down') return this.down();
    if (m.t === 'warn') return g.hud.warn(m.secs);
    if (m.t === 'wait') {
      if (this.state === 'drive') this.stop();
      if (m.soon) this.kept('restart');
      else if (!this.waited) g.record.note('queue', { place: m.place, of: m.of, eta: m.eta, ...(m.pass && { pass: true }) });
      (this.state = 'wait'), (this.waited ||= !m.soon), (this.last = m);
      if (g.fares.talk.can.paid && !m.soon) this.doubt();
      this.still();
      void this.towns.watch();
      return this.paint();
    }
    if (m.t === 'offer') return this.offer(m);
    if (m.t === 'ad') return g.onair.hear(m);
    if (m.t === 'rider') return g.followers?.hear(m);
    if (m.t === 'new') return g.updates.hear(m.list), this.queued();
    if (m.t === 'seat' || m.t === 'back') {
      (this.dial = false), (this.goal = this.rated = null), (this.looks = undefined); // whoever has just let us in knows nothing of our radio, nor of our passenger and our stars
      if (m.t === 'seat') g.top?.begin();
      g.followers?.again();
      g.mates?.begin(m.t === 'seat');
      if (g.fares.talk.can.paid) g.fares.talk.changed(); // or what they have
      if (m.t === 'back' && this.state !== 'drive' && !this.moved) this.go(this.at || (m.at ? { x: m.at[0], z: m.at[1], h: m.at[2] } : null)); // the page was loaded again meanwhile
      return this.drive(m.licence, m.t === 'back');
    }
    if (m.t === 'out') {
      if (this.state === 'drive') this.stop();
      else this.kept(m.why);
      this.state = 'out';
      g.fares.talk.check(null);
      if (m.why === 'old') void g.newer?.look(); // its page says more, and has the button
      return door.out(m.why === 'refund' && this.g.fares.talk.can.paid?.free ? 'code' : m.why, m.until, m.kept, m.next, m.who);
    }
    if (m.t === 'map') return this.streets(m.streets);
    if (m.t === 'tail') return g.street.wheels.hear(m);
    if (m.t === 'stands') return g.street.piatsa.hear(m);
    if (m.t === 'top') return g.top.hear(m);
    if (m.t === 'fits') return g.others.dress(m);
    if (m.t === 'deeds') return g.others.letter(m);
    if (m.t === 'mates') return g.mates.hear(m), this.extra?.show(); // the friend who speaks may have a name now
    if (m.t === 'bump') return this.bumped(m);
    if (m.t === 'fault') return g.fares.blamed(m);
    this.extra?.hear(m);
  }
  /** The city has said which streets it has. If they are not ours for a while, that is noted, once: nobody does anything about it yet. */
  streets(theirs) {
    const ours = this.g.nav?.map;
    if (!ours || theirs === ours) return clearTimeout(this.apart), void (this.apart = null);
    this.apart ??= setTimeout(() => this.g.record.note('map', { ours: ours.slice(0, 8), city: theirs.slice(0, 8) }), APART);
  }
  /** Something an admin can switch on while the city runs. Its code is only fetched then. since: when, or 0. */
  async more(since) {
    if (since === this.since) return;
    this.since = since;
    if (this.door.chosen) this.door.close(); // they were reading about it
    this.extra?.close();
    this.extra = null;
    if (since) {
      const { default: Extra } = await import('./wireless.js').catch((e) => (console.warn('[city]', e.message), {}));
      if (!Extra || this.since !== since) return;
      this.extra = new Extra(this, since);
      if (this.started) this.extra.begin();
      this.still();
    }
    this.paint();
    if (this.state === 'offer' && this.loaded) this.ready();
  }
  /** Who was listening in the menu goes on listening in the queue. */
  still() {
    if (!this.hears || !this.extra || this.state !== 'wait') return;
    this.hears = false;
    this.extra.tune(true);
  }
  /** The black screen anew, with whatever there is to say now. */
  paint() {
    const { door, extra } = this, { talk } = this.g.fares, offer = this.state === 'offer';
    talk.check(offer && !this.knows ? door.ear : null); // time to see whether the microphone works
    if (this.state === 'wait') return door.chosen ? undefined : door.waiting(this.last, extra?.waiting, this.sale, !!talk.can.paid, this.g.updates.next, this.towns.to, talk.can.brings, !!this.line.first, talk.got);
    if (!offer || this.knows) return;
    door.offer(this.offered, this.paid, talk.can.paid?.code, talk.plain, !!read(), talk.got);
    if (!this.loaded) door.progress(this.done || 0);
    door.hurry(this.left);
  }
  queued() {
    if (this.state === 'wait') this.paint();
  }
  /** Somebody speaks on the wireless, or it was switched on or off. */
  air() {
    if (this.state === 'wait') this.door.air(this.extra?.waiting);
  }
  /** A page that has to be read first, over the street, the queue or the menu. then(yes): what they have chosen. If their turn comes meanwhile that goes before it. */
  explain(page, then) {
    const { door, g: { record } } = this;
    const from = performance.now();
    record.use('air rules');
    record.note('rules'); // with nothing after it, they have left there
    door.choice(page, (also) => {
      record.note('rules', { yes: !also, secs: +((performance.now() - from) / 1000).toFixed(1) });
      if (!also) record.use('air agreed');
      door.close();
      this.queued();
      then(!also);
    });
  }
  offer({ licence, secs, spawn, until }) {
    const again = this.state === 'offer', { door, g } = this;
    if (this.state === 'drive') this.stop(); // away for so long that the old licence is gone, and there is another one
    this.state = 'offer';
    this.until = secs === null ? null : performance.now() + secs * 1000;
    if (!again) {
      g.record.note('offer', { new: !read(), queued: !!this.waited });
      this.offered = licence;
      this.paid = until;
      this.paint();
      if (!this.moved) this.go(this.at || { road: spawn });
      if (this.waited) g.sound.toot(0), door.call(true);
      if (this.knows) return this.take();
      if (this.loaded) this.ready();
    }
    door.hurry(this.left);
  }
  get left() {
    return this.until === null ? null : Math.max(0, Math.round((this.until - performance.now()) / 1000));
  }
  /** Once only: whoever loses the licence and gets another one goes on from where the cab stands. */
  go(spot) {
    this.moved = true;
    if (spot) this.progress(0), this.move(spot);
  }
  /** The licence is theirs. They may have taken it before the street was there: in a tab nobody looks at nothing loads, and the offer does not wait for it. */
  drive(licence, back) {
    const { door, g } = this;
    g.others.start(licence);
    this.number = licence;
    g.cabin?.carry(licence); // or in begin(), if there is no cab yet
    if (this.state === 'drive') return; // only the line had been cut
    this.state = 'drive';
    hold(null);
    g.hud.warn(null);
    this.started = false;
    if (this.loaded) this.begin();
    else door.show('calling', { head: back ? 'Επιστρέφετε στο ταξί σας…' : 'Πάμε στο ταξί σας…' }), door.loading(this.done || 0);
  }
  begin() {
    this.started = true;
    this.g.cabin?.carry(this.number);
    this.g.others.soft = Math.max(this.g.others.soft, 5);
    this.door.close();
    this.g.fares.talk.check(null);
    this.g.fares.talk.got = null; // they have read what their code brought
    this.on();
    this.extra?.begin();
  }
  stop() {
    this.started = false;
    this.g.traffic.alone();
    this.extra?.stop();
    this.g.hud.warn(null);
    this.off();
  }
  down() {
    const { door, g } = this;
    if (this.state === 'drive') return void (this.cutT = setTimeout(() => (g.others.clear(), g.hud.cut(true)), 1500)); // a moment without the others is not worth a word
    if (this.state === 'out') return;
    this.state = 'calling'; // the place in the queue is kept for a minute
    door.calling(true);
  }

  /** Every frame. */
  update() {
    const { car, clock, fares, moutza, others, record, sound } = this.g, now = performance.now();
    if (this.state === 'drive' && !this.started && this.loaded) this.begin();
    if (this.state === 'offer' && this.until !== null && this.left !== this.shown) this.door.hurry((this.shown = this.left));
    this.horn ||= !!sound.h;
    this.palm ||= !!moutza?.out;
    this.extra?.update();
    if (this.state !== 'drive' || !this.started || !this.line.up) return;
    if (record.input > this.alive && now - this.alive > ALIVE) (this.alive = now), this.line.say({ t: 'alive' });
    if (sound.tuned !== this.dial) this.line.say({ t: 'dial', on: (this.dial = !this.dial) }); // the car's radio: who has it on, and not at nothing, hears the adverts
    const { start, dest } = fares.ride || {};
    if (this.goal !== (dest || null)) (this.goal = dest || null), this.line.say({ t: 'ride', ...(dest && { from: [start.x, start.z], to: [dest.px, dest.pz], name: dest.el }) }); // for the map in /admin. Another one, too, when its street has closed
    if (now - this.said < EVERY) return;
    this.said = now;
    const n = Math.min(30, fares.stars.length), mean = +fares.rating.toFixed(2), rated = `${n} ${mean}`;
    if (rated !== this.rated) (this.rated = rated), this.line.say({ t: 'stars', n, mean }); // for the leaderboard: the books know only what passengers left who paid
    if (now - this.looked > LOOKS) this.look(now);
    const turn = this.g.flash.side || (Math.abs(car.steer) > 0.2 && Math.abs(car.v) < 9 ? Math.sign(car.steer) : 0); // who does not touch the stalk still shows where they turn
    this.line.say([+car.x.toFixed(2), +car.z.toFixed(2), +car.h.toFixed(3), +car.v.toFixed(2), (fares.ride && FLAG.ride) | (car.braking && FLAG.brake) | ((turn < 0 || turn === BOTH) && FLAG.left) | (turn > 0 && FLAG.right) | (this.horn && FLAG.horn) | (this.palm && FLAG.palm), Math.round(clock.frame), ...(Math.abs(car.gaze - car.h) > 0.3 ? [+car.gaze.toFixed(2)] : [])]);
    this.horn = this.palm = false;
  }
  /** What our cab looks like, if that is new to the city. */
  look(now) {
    this.looked = now;
    const looks = this.g.looks?.() ?? 'null';
    const dents = this.g.dents?.told || 0;
    if (looks !== this.looks || dents !== this.dents) (this.looks = looks), (this.dents = dents), this.line.say({ t: 'fit', fit: JSON.parse(looks), ...(dents && { dents }) });
  }
  get away() {
    const { clock, record } = this.g;
    return Math.min(performance.now() - record.input, clock.frame - watched(clock.frame)) > AWAY;
  }
}
