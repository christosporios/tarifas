// Tells our own server how a shift goes: how long, which rides, what was said. See app/play. The game never waits for it, except
// that nobody can talk before the shift has been written down (`ready`), and nothing goes wrong here if it fails.
// The notes on how it went, and on the machine, are not taken once somebody has switched them off: see allow.js.
import { CITY } from '#here';
import { allowed, onAllow } from '../allow.js';
import { killed, LEVEL, OPEN } from '../level.js';
import { clean, paced } from '../native.js';
import { APP, arrived, came, friend } from '../ui/where.js';
import { deeds } from './deeds.js';
import { driver } from './driver.js';
import { here } from './room.js';
import { uuid } from '../uuid.js';

const send = async (what, data) => {
  const r = await fetch('play/' + what, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  if (!r.ok) throw new Error(what + ' ' + r.status);
  return r.json();
};
const quiet = (p) => void p.catch((e) => console.warn('[record]', e.message));
/** Left behind only by a page that was killed: see level.js. */
const write = (what) => {
  try {
    what ? sessionStorage.setItem(OPEN, JSON.stringify(what)) : sessionStorage.removeItem(OPEN);
  } catch {}
};
const SAME = 'tarifas-shift';
/** The shift that the page before this one has left to it: { visit, session, secs: how long that had been open, at }. */
const before = (() => {
  try {
    const was = JSON.parse(sessionStorage.getItem(SAME));
    sessionStorage.removeItem(SAME);
    return Date.now() - was.at < 120e3 ? was : null;
  } catch {
    return null;
  }
})();
const LEFT = 'tarifas-left';
/** The page of the game that was here in the same tab before this one, if it went in the ordinary way: { city, secs: how long it had been open, ago: seconds since it went }. */
const prior = (() => {
  try {
    const { at, ...was } = JSON.parse(sessionStorage.getItem(LEFT));
    sessionStorage.removeItem(LEFT);
    return { ...was, ago: Math.round((Date.now() - at) / 100) / 10 };
  } catch {
    return null;
  }
})();
const EVERY = 30e3; // ms between two reports
const FIRST = 60, STEPS = 6; // seconds that are looked at more closely, and how many of the last looks are kept
const ROUTINE = new Set(['trail', 'used', 'speed', 'app half']); // notes that come by the clock: nothing has happened
const MOST = 3000, BATCH = 500, LETTERS = 14e3; // notes in a shift; notes and letters in a report
/** On an iPhone or iPad: what it says about its iOS, and whether its Safari, which draws for every browser there, is one from before 26. Some of them say less than they are, so it is asked what it can do, too. On 25 Dec 2026 older iPhones
    lost their picture at every start, and nobody could tell from Chrome's number which ones those were. */
const ios = (ua) => / OS \d+_\d+/.test(ua) && { ios: ua.match(/ OS (\d+_\d+)/)[1].replace('_', '.'), ...(!globalThis.CSS?.supports?.('anchor-name', '--a') && { elder: true }) };
/** Which browser, roughly: enough to see where the game does not work. */
function browser() {
  const ua = navigator.userAgent, name = ['Edg', 'OPR', 'SamsungBrowser', 'FxiOS', 'Firefox', 'CriOS', 'Chrome', 'Version'].find((n) => ua.includes(n + '/')) || '?';
  return {
    browser: `${name === 'Version' ? 'Safari' : name} ${ua.split(name + '/')[1]?.match(/^\d+/)?.[0] || ''}`.trim(), system: ['Windows', 'Android', 'iPhone', 'iPad', 'Macintosh', 'CrOS', 'Linux'].find((n) => ua.includes(n)) || '?',
    ...ios(ua), app: APP, net: performance.getEntriesByType('navigation')[0]?.nextHopProtocol, size: [innerWidth, innerHeight, +devicePixelRatio.toFixed(2)], from: document.referrer && new URL(document.referrer).host,
  };
}

export class Record {
  constructor(stats) {
    this.stats = stats;
    this.ready = new Promise((ok) => (this.go = ok));
    this.late = null;
    this.secs = this.her = this.km = this.at = 0; // her: of these seconds, those with a ταξιτζού at the wheel
    this.thinned = {}; // of these seconds, those on a lower level of detail than the shift began with
    this.input = performance.now(); // when somebody last touched anything
    this.visit = before?.visit ?? uuid(); // this one time that the page is open, with all its pages if they choose other graphics
    this.log = []; // what happened and has not been sent yet
    this.uses = {};
    this.trail = [];
    this.notes = this.slow = this.trailAt = 0;
    this.known = new Set(); // what has gone wrong so far
    this.hitAt = -9;
    this.total = 0;
    this.since = Date.now();
    onAllow((yes) => {
      if (yes) return;
      this.clear();
      if (globalThis.shell) quiet(send('allow', { visit: this.visit })); // an app tells of a crash before there is a shift, and only by their shifts does the server find what is theirs
    });
    const by = came();
    if (!before) quiet(send('open', by));
    this.note('open', { build: process.env.BUILD, ...browser(), ...(by.sent && { sent: true }), ...(by.via && { via: by.via }), ...(by.friend && { friend: true }), ...(by.left && { left: by.app }), ...(prior && { prior }) });
    if (killed) this.note('killed', killed);
    this.shell();
    this.alive();
    addEventListener('error', (e) => this.fault('page', `${e.message} ${e.filename?.split('?')[0].split('/').pop() || ''}:${e.lineno}:${e.colno}`));
    addEventListener('unhandledrejection', (e) => this.fault('page', e.reason));
    for (const n of ['pointerdown', 'pointermove', 'keydown', 'touchstart']) addEventListener(n, () => (this.input = performance.now()), { passive: true });
    // the last chance to say anything, also when a phone puts the page away
    document.addEventListener('visibilitychange', () => {
      const away = document.visibilityState === 'hidden';
      this.note(away ? 'away' : 'back', away ? this.look?.() : undefined);
      if (away) this.beat(true);
      away ? this.mark(null) : this.alive(); // out of sight a phone may close what it likes
    });
    matchMedia('(orientation: portrait)').addEventListener?.('change', (e) => this.note('turned', { up: e.matches, size: [innerWidth, innerHeight] }));
    addEventListener('pagehide', () => {
      this.note('gone', this.look?.());
      this.beat(true);
      if (this.ride) this.end(this.ride, 'left', null, true);
      this.mark(null);
      try {
        sessionStorage.setItem(LEFT, JSON.stringify({ city: CITY.id, secs: Math.round(performance.now() / 1000), at: Date.now() }));
      } catch {}
    });
  }
  /** Still here, and how full: see killed in level.js. Whoever is killed cannot say any more what it was. */
  alive() {
    if (document.hidden) return;
    const { stage, rides } = this.look?.() ?? {};
    this.mark({ since: this.since, build: process.env.BUILD, city: CITY.id, level: LEVEL, stage, rides, ...(this.films && { film: true }), ...this.full?.(), ...(this.steps && { steps: this.steps, ...this.loads?.(), ...(prior && { prior }) }) });
  }
  /** Every two seconds of the first minute: what is on its way, and how the graphics card fills. Most pages that a phone closes are closed then, on 26 Dec 2026 on one in seven
      iPhones in Thessaloniki, and they cannot send anything any more: the next page tells it. False once the minute is over. */
  step() {
    const at = Math.round(performance.now() / 1000), on = at < FIRST;
    if (on) {
      const { stage } = this.look?.() ?? {}, { geometries, textures, shaders, squares } = this.full?.() ?? {};
      this.steps = [...(this.steps || []), [at, stage, geometries, textures, shaders, squares]].slice(-STEPS);
    } else this.steps = null;
    this.alive();
    return on;
  }
  /** Whether the film of a ride is being drawn, which has been too much for some phones (FILMS in level.js). */
  filming(on) {
    this.films = on;
    if (this.marked) this.alive();
  }
  mark(what) {
    this.marked = what;
    write(what && { ...what, at: Date.now(), last: this.last });
  }

  /** Inside one of our own apps: which one, and how it ended the last time. See src/native.js. */
  shell() {
    const { shell } = globalThis;
    if (!shell) return;
    this.took = [];
    this.own('app', { web: process.env.BUILD, ...shell });
    shell.air = (more) => this.own('app air', more);
    if (!shell.crash) return;
    this.own('app crash', shell.crash);
    const log = this.pack(); // at once: whatever it was may happen again before there is a shift
    if (log) this.pass('log', log);
  }
  own(what, more) {
    const is = clean(what, more);
    if (is) this.note(what, is);
    return is;
  }
  /** What the app has counted since it was last asked, and the pictures as we saw them where it does not say. */
  half() {
    let said;
    try {
      said = globalThis.shell.half?.();
      if (typeof said === 'string') said = JSON.parse(said);
    } catch (e) {
      console.warn('[record]', e.message);
    }
    return this.own('app half', { scale: this.stats.scale, ...paced(this.took.splice(0)), ...said, secs: this.secs });
  }

  // ---- notes for whoever tunes the game. lib/log.ts says what each one means. Never what somebody said: that has its own place.
  clear() {
    this.log = [];
    this.trail = [];
    this.uses = {};
    if (this.took) this.took = [];
  }
  /** Something happened. */
  note(what, more = null) {
    deeds.note(what, more);
    if (allowed() && this.notes++ < MOST) this.log.push([Math.round(this.now * 10) / 10, what, more]);
    if (ROUTINE.has(what)) return;
    this.last = more?.is ? `${what} ${more.is}` : what; // how far they were with paying
    if (this.marked) this.mark(this.marked); // only the time is new: in the middle of something is no moment to ask the game how it is
  }
  /** Seconds since the page was opened. */
  get now() {
    return (before?.secs ?? 0) + performance.now() / 1000;
  }
  /** The page is about to start over because they have chosen other graphics: to us that is still the same visit and the same shift. On 26 Dec 2026 half of all shifts on computers were people trying one level after the other. */
  goesOn() {
    try {
      sessionStorage.setItem(SAME, JSON.stringify({ visit: this.visit, session: this.session ?? before?.session, tutorial: this.session ? this.tutorial : before?.tutorial, secs: this.now, at: Date.now() }));
    } catch {}
  }
  /** Something went wrong. */
  fault(where, e) {
    const why = String(e?.message || e);
    if (this.known.has(why)) return this.use('again: ' + why.slice(0, 60)); // sixty times a second is still one thing
    if (where !== 'page') console.warn(`[${where}]`, why);
    this.known.add(why);
    if (this.known.size <= 40) this.note('fault', { where, why: why.slice(0, 200) });
  }
  /** From here on there is less in the picture: about what this level has. */
  thin(to, scale) {
    this.level = to;
    this.note('thin', { to, scale: Math.round(scale * 100) / 100 });
  }
  /** A button or key, counted. */
  use(id) {
    deeds.use(id);
    if (allowed()) this.uses[id] = (this.uses[id] || 0) + 1;
  }
  /** A bump, once however long it scrapes. */
  hit({ force, kind, way, was, them }, car, input) {
    const now = this.driven;
    if (force < 1.6 || now - this.hitAt < 3) return;
    this.hitAt = now;
    const kmh = (v) => Math.round(Math.abs(v) * 3.6), round = (a) => Math.round((Math.atan2(Math.sin(a), Math.cos(a)) * 18) / Math.PI) * 10, road = car.nav?.under(car, 12, (e) => e.main);
    const [, , ex, ez] = road ? car.nav.at(road.e, road.s, 1) : [], off = ex === undefined ? 0 : Math.asin(Math.max(-1, Math.min(1, (ex * Math.sin(car.h) - ez * Math.cos(car.h)) * Math.sign(ex * Math.cos(car.h) + ez * Math.sin(car.h) || 1))));
    this.note('hit', {
      ...(Number.isFinite(car.x) && { on: [Math.round(car.x), Math.round(car.z), ...(road ? [Math.round((off * 180) / Math.PI)] : [])] }),
      kind, force: +force.toFixed(1), kmh: kmh(car.v),
      ...(way && { was: kmh(was), at: round(Math.atan2(way[1], way[0]) - car.h), foot: input.brake > 0.2 ? 'brake' : input.gas > 0.2 ? 'gas' : '', wheel: Math.round(input.steer * 10) / 10, ...(input.alone && { alone: true }) }),
      ...(them && { them: [kmh(them.v || 0), round((them.h || 0) - car.h), ...(them.kind ? [them.kind] : [])] }),
    });
  }
  /** The next report: as many of the notes as fit. */
  pack() {
    if (!allowed()) return;
    if (this.trail.length) this.note('trail', this.trail.splice(0));
    if (Object.keys(this.uses).length) this.note('used', this.uses), (this.uses = {});
    this.ms = (this.secs > 5 && this.took && this.half()?.ms) || this.stats.ms; // the app for iPhones draws in another engine, and the stats here know nothing of it
    if (this.secs > 5) this.note('speed', { ms: Math.round(this.ms * 10) / 10, slow: this.slow, scale: Math.round(this.stats.scale * 100) / 100, page: [this.stats.page, this.stats.draw, this.stats.calls, this.stats.triangles].map(Math.round), ...(this.stats.every > 1 && { every: this.stats.every }), ...(this.stats.card > 0 && { card: [this.stats.card, this.stats.dots].map((ms) => Math.round(ms * 10) / 10) }) }), (this.slow = 0);
    let size = 0, n = 0;
    while (n < Math.min(this.log.length, BATCH) && size < LETTERS) size += JSON.stringify(this.log[n++]).length;
    return n ? { visit: this.visit, items: this.log.splice(0, n) } : undefined;
  }
  /** car: where it is goes along with every word about the shift. again: it is the one of before that goes on, see goesOn(). done: rides in all, as far as this browser knows. */
  async start(data, car, again, done) {
    this.car = car;
    this.note('start', { hour: data.hour, weather: data.weather, ...(done && { done }) });
    this.session = again ? before?.session : undefined;
    this.tutorial = this.session ? before?.tutorial : undefined; // 'on': their first passenger says how things are done, see host.js
    for (const pause of this.session ? [] : [1000, 3000, 0]) {
      if (await this.enrol(data)) break;
      await new Promise((ok) => setTimeout(ok, pause));
    }
    this.at = performance.now() - EVERY + 3e3; // soon the first time: some pages are gone within half a minute, and without a word
    this.begun = true;
    this.go(!!this.session);
  }
  /** Asks our server for a shift. True: no use asking again at once. late: what to ask with later on, if there is none yet. */
  async enrol(data) {
    this.late = null;
    try {
      const is = await send('start', { ...data, ...(!allowed() && { quality: '', loadMs: 0 }), ...this.place, city: here(), visit: this.visit, by: { ...came(), friend: friend() || undefined } });
      ({ session: this.session, tutorial: this.tutorial, drivers: this.drivers } = is);
      if (!this.session) this.late = data; // its database is away
      arrived();
      return true;
    } catch (e) {
      console.warn('[record]', e.message);
      const no = / 4(03|29)$/.test(e.message);
      if (!no) this.late = data;
      return no;
    }
  }
  /** There was no shift when they began, and so no conversations: on 29 Dec 2026 somebody bought a pass and drove for hours with passengers who did not answer, because our server had not answered in the first four seconds.
      Asked with every report, and when they want to talk. What they have driven until then is in no shift. */
  async again() {
    const data = this.late;
    if (!data || this.session || !this.begun) return; // while it begins it is asked again as it is
    await this.enrol({ ...data, fresh: false }); // no first passenger any more who says how things are done
    if (!this.session) return;
    this.total += this.secs;
    this.secs = this.her = this.km = 0;
    this.thinned = {};
    this.ready = Promise.resolve(true);
    this.note('enrolled', { secs: Math.round(this.total) });
    if (this.ride) this.boards(this.ride);
    this.onLate?.();
  }
  /** Whether somebody has touched anything lately. */
  get there() {
    return performance.now() - this.input <= 180e3;
  }
  /** Seconds that they have driven on this page. */
  get driven() {
    return this.total + this.secs;
  }
  /** Every frame of a shift. Only time that somebody is really there counts, and that by the clock on the wall: what a friend has driven is counted by it (lib/friends.ts), also with three pictures a second. */
  tick(dt, metres) {
    const now = performance.now();
    if (!this.there) return;
    this.secs += dt;
    if (driver.woman) this.her += dt;
    if (this.level) this.thinned[this.level] = (this.thinned[this.level] || 0) + dt;
    this.km += metres / 1000;
    if (dt > 0.05) this.slow++;
    if (dt > 0 && allowed()) this.took?.push(dt);
    if (now - this.trailAt > 5e3) {
      this.trailAt = now;
      if (allowed()) this.trail.push([Math.round(this.now), Math.round(this.car.x), Math.round(this.car.z), Math.round(Math.abs(this.car.v) * 3.6)]);
      this.alive();
    }
    if (now - this.at > EVERY) this.beat();
  }
  beat(last) {
    this.at = performance.now();
    if (!this.session && !last) return void this.again();
    const log = this.pack();
    if (!this.session) return void (log && this.pass('log', log, last)); // somebody who never got to play
    if (last && this.secs < 1 && !log) return;
    const data = { session: this.session, seconds: this.secs, her: this.her, km: this.km, frameMs: allowed() ? (this.ms ?? this.stats.ms) : 0, ...(allowed() && this.level && { thinned: this.thinned }), ...this.place, log, ...(!last && { hear: true }) };
    this.total += this.secs;
    this.secs = this.her = this.km = 0;
    this.thinned = {};
    this.pass('beat', data, last, (r) => (r.friends && this.onFriends?.(r.friends), r.gift && this.onGift?.()));
  }
  /** They have read that they were given a pass: our server says it no more. */
  gifted() {
    this.pass('gifted', {});
  }
  get place() {
    return { x: this.car.x, z: this.car.z };
  }
  /** then: what to do with the answer, if there is still a page to hear it. */
  pass(what, data, last, then) {
    if (last && navigator.sendBeacon?.('play/' + what, new Blob([JSON.stringify(data)], { type: 'application/json' }))) return;
    quiet(send(what, data).then(then));
  }

  /** What our server knows of the way so far, for «Η καριέρα σας», with what it has not heard of yet. Null if nobody answers. */
  async career(q) {
    const is = await send('career', q).catch((e) => void console.warn('[record]', e.message));
    return is?.km === undefined ? null : { ...is, km: is.km + this.km };
  }

  // ---- a ride. R.key is its name on the server, R.talk what was said.
  board(R) {
    this.ride = R;
    R.key = uuid();
    R.from = { t: R.t, km: R.km, lines: R.talk.length }; // a ride that goes on after a break: what came before has been sent
    this.ready.then((on) => on && this.boards(R));
  }
  boards(R) {
    quiet(send('board', { session: this.session, ride: R.key, passenger: R.person?.name || '', voice: R.p.voice || '', tourist: !!R.tourist, destination: R.dest.el }));
  }
  /** then: what to do with the answer, as in pass. */
  end(R, outcome, paid, last, then) {
    this.ride = null;
    if (!this.session || !R.key) return;
    const { t, km, lines } = R.from;
    this.pass('ride', { session: this.session, ride: R.key, outcome, seconds: R.t - t, km: R.km - km, talk: R.talk.slice(lines).slice(-200), ...(paid && { paid }) }, last, then);
  }
}
