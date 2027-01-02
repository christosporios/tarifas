// The line to the city server (server/index.ts): one WebSocket, which calls again by itself whenever it is cut.
import { CITY } from '#here';
import { doorOf } from '../cities/signs.js';
import { keep, leave as gone, wanted } from './room.js';
import { friend } from '../ui/where.js';

/** At home each city has a port of its own. */
const address = (city) => { const { path, port } = doorOf(city); return location.protocol === 'https:' ? `wss://${location.host}${path}` : `ws://${location.hostname}:${port}${path}`; };
const SOON = 300, LATER = 5000; // milliseconds between two tries
const SILENT = 7000; // the city says something every second. After this long without a word the line is dead, whatever the browser thinks: a phone that slept, or went from one network to another
const RINGS = 10_000; // how long a call may ring
const HUNG = 2500; // how long we wait for the web to say who we are, before we call the city without it
const FRESH = 60_000; // how long its answer is good for if it was asked for before anybody called
const MOVED = 1012; // what it hangs up with when there is a new city server: that one is there already, and knows us
const BLINK = 1500; // milliseconds: a cut that was announced and is over by then is not worth a word
const REFUSED = 3; // tries without ever getting through, and we ask who we are once more
const STRAIGHT = 4000; // how long a call to the city's own machine may ring before we go by the front
const TWICE = 2, AVOID = 300_000; // so many calls there in a row that did not get through, and for so long we go by the front
/** Where the city itself answers, if the web has said that it has a door of its own and given us what to show there (lib/straight.ts). */
const straight = (city, host, me) => `wss://${host}${doorOf(city).path}?who=${encodeURIComponent(me)}`;

/** Only the web can say who we are, whether we have paid, on which server of this city there is room, and whether we go in front of those who wait because a friend has sent us. */
export async function ask() {
  const r = await fetch('/talk/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ friend: friend() || undefined, at: CITY.id, room: wanted() }), signal: AbortSignal.timeout?.(RINGS) });
  if (r.status === 429) return { crowd: true };
  if (!r.ok) throw new Error('join ' + r.status);
  return r.json();
}
let asked = null;
/** The button has been pressed and the game is still loading: asks already now, over a connection that has just brought something. By the time there is a street to drive on
    it may have gone silent without breaking, and the browser goes on asking over it (src/files.js). There is no other way for this question, as the others go without cookies. */
export function identify() {
  asked = { at: performance.now(), answer: ask() };
  asked.answer.catch(() => {}); // whoever calls hears of it, and asks again
}

export class Line {
  /** hear(m): everything the city says, and { t: 'up' } and { t: 'down' }. bytes(b): what it sends that is not words. what: 'join', or 'listen' for somebody who stays outside. city: that of the page, and the first one on a page that is in none, like /admin. n: which channel of the wireless, for whoever stays outside. */
  constructor(hear, bytes, what = 'join', city = CITY.id, n = 1) {
    this.what = what;
    this.n = n;
    this.city = city;
    this.hear = hear;
    this.bytes = bytes;
    this.on = this.up = false;
    this.tries = 0;
    this.asks = null; // who says who we are, if it is not the web's usual word: for the pages of /admin (badged in desk.js)
    this.kept = null; // what was said while we were on our way to the new server
    const look = () => this.look();
    setInterval(look, 1000);
    addEventListener('online', look);
    document.addEventListener('visibilitychange', () => document.hidden || (this.on && !this.up && !this.ws ? this.call() : look()));
  }
  /** Whether anybody is still there. Asked twice: a page that was busy loading may have words lying about that it has not read yet. */
  look() {
    if (!this.ws || performance.now() - this.heard < (this.up ? SILENT : RINGS)) return void (this.doubt = false);
    if (this.doubt) this.ended(this.ws);
    else this.doubt = true;
  }
  join() {
    if (this.on) return;
    this.on = true;
    this.tries = 0;
    if (this.what === 'join' && wanted()) this.room(wanted()); // where to call if the web does not answer
    this.call();
  }
  /** Something about us has changed, like a code: calls again, and asks the web first who we are. The city keeps the place meanwhile. */
  renew() {
    this.known = false;
    this.asking = asked = null; // what is on its way is about who we were
    if (this.ws) this.ended(this.ws);
    else if (this.on) this.call();
  }
  /** Hangs up for good. */
  leave() {
    this.say({ t: 'leave' });
    this.stop();
    if (this.what === 'join') gone();
  }
  /** To another server of the same city, out of this queue and into that one. */
  over(city) {
    this.say({ t: 'leave' });
    this.stop();
    this.room(city);
    this.join();
  }
  /** Where we call from now on. A ticket is only good where it was given. */
  room(city) {
    if (city !== this.city) (this.city = city), (this.ticket = undefined);
    keep(city);
  }
  stop() {
    this.on = this.up = false;
    this.ticket = undefined;
    this.kept = null;
    clearTimeout(this.later);
    clearTimeout(this.hung);
    const { ws } = this;
    this.ws = null;
    ws?.close();
  }
  say(m) {
    if (this.up) this.ws.send(JSON.stringify(m));
    else if (this.kept && !Array.isArray(m)) this.kept.push(m); // where the cab was a moment ago is of no use to anybody
  }
  /** Bytes that are still waiting to go out: more than a little, and the line is too thin for what we say. */
  get waiting() {
    return this.ws?.bufferedAmount || 0;
  }
  send(bytes) {
    if (this.up) this.ws.send(bytes);
  }
  /** Asks who we are, once at a time. */
  who() {
    if (this.asking) return;
    const early = asked && performance.now() - asked.at < FRESH, mine = (this.asking = this.asks ? this.asks() : early ? asked.answer : ask());
    asked = null;
    mine.then(({ crowd, paid, first, room, doors, me, badge }) => {
      if (this.asking !== mine) return; // something has changed, and we have asked again
      this.asking = null;
      if (crowd) return this.on && (this.stop(), this.hear({ t: 'out', why: 'crowd' }));
      this.known = true;
      if (room && this.what === 'join' && !this.ws) this.room(room); // not if the web was slow and we have called already: they may have a cab by now
      this.paid = paid;
      this.first = first;
      this.doors = doors;
      this.me = me;
      this.badge = badge;
      if (this.up && (paid || first) && !this.shown) this.ended(this.ws); // the city took us for somebody without either. It keeps the place
      else this.ring();
    }, (e) => {
      if (this.asking !== mine) return;
      this.asking = null;
      console.warn('[city]', e.message);
      if (!this.ws) return this.again();
      clearTimeout(this.later);
      this.later = setTimeout(() => this.on && !this.known && this.who(), LATER);
    });
  }
  /** Whoever has been here before has a cookie, and the city knows them by it: if the web does not answer we go there all the same. Somebody new is sent away, and calls again. */
  call() {
    if (this.known) return this.ring();
    clearTimeout(this.hung);
    this.hung = setTimeout(() => this.ring(), HUNG);
    this.who();
  }
  ring() {
    if (!this.on || this.ws) return;
    clearTimeout(this.hung);
    // to the city's own machine if it has a door there, and by the front, as everybody did until 29 Dec 2026, if nobody answers there
    const host = this.doors?.[this.city], own = !!(host && this.me && !(performance.now() < this.avoid));
    const ws = (this.ws = new WebSocket(own ? straight(this.city, host, this.me) : address(this.city) + (this.badge ? `?who=${encodeURIComponent(this.badge)}` : '')));
    ws.binaryType = 'arraybuffer';
    this.heard = performance.now();
    this.own = own;
    clearTimeout(this.slow);
    if (own) this.slow = setTimeout(() => this.ws === ws && !this.up && this.ended(ws), STRAIGHT);
    ws.onopen = () => {
      this.up = true;
      this.missed = 0;
      this.heard = performance.now();
      this.tries = 0;
      this.shown = !!(this.paid || this.first);
      this.say({ t: this.what, ...(this.n > 1 && { n: this.n }), ...(globalThis.shell && { app: { app: globalThis.shell.app, version: globalThis.shell.version } }), ticket: this.ticket, paid: this.paid, first: this.first, near: true, stands: true, top: true, mates: true, garage: true, dents: true, deeds: true, cabs: 2 }); // near: we know that a list of cabs may be only those nearby. cabs: and what the short form of such a list means (unpackCabs in wire.js), and with 2 instead of 1 any number that a cab can have (KNOWN there). stands: and what to do at a taxi rank. dents: and with what crashes leave on a cab. deeds: and with cabs that are somebody's own. top: and with the leaderboard
      const { kept } = this;
      this.kept = null;
      this.hear({ t: 'up' });
      kept?.forEach((m) => this.say(m));
    };
    ws.onmessage = ({ data }) => {
      if (this.ws !== ws) return;
      this.heard = performance.now();
      if (typeof data !== 'string') return this.bytes(data);
      const m = JSON.parse(data);
      if (m.t === 'ticket') return (this.what === 'join' && keep(this.city)), void (this.ticket = m.ticket); // shown when we call again after the city was restarted
      if (m.t === 'out') this.stop();
      this.hear(m);
    };
    ws.onclose = ({ code }) => this.ended(ws, code === MOVED);
  }
  ended(ws, moved) {
    if (this.ws !== ws) return;
    const was = this.up;
    this.up = false;
    this.ws = null;
    ws.close();
    if (!was && this.own && (this.missed = (this.missed || 0) + 1) >= TWICE) (this.avoid = performance.now() + AVOID), (this.missed = 0), (this.tries = 0); // by the front next, and soon
    if (was && moved && this.on) {
      const kept = (this.kept = []);
      setTimeout(() => this.kept === kept && ((this.kept = null), this.hear({ t: 'down' })), BLINK);
      return this.call();
    }
    if (was) this.hear({ t: 'down' });
    this.again();
  }
  again() {
    if (!this.on) return;
    if (++this.tries % REFUSED === 0) this.known = false;
    clearTimeout(this.later);
    this.later = setTimeout(() => this.on && this.call(), Math.min(LATER, SOON * 2 ** this.tries) * (0.5 + Math.random()));
  }
}
