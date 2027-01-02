// A follower in the back of a streamer's cab (lib/riders.ts says who that is). The cab is driven by its own page, and so is the ride: where they get in, when they are there and what they pay. The city only knows that the two belong together, brings them what the other says, and tells the follower where the cab is.
// They hear each other live, as on the wireless and by its rules: a button that is held, fifteen seconds at a time, and what was said is written down and checked afterwards. Whoever breaks the rules loses their voice. Nobody else in the city hears them.
// The page of the streamer knows best how things stand. So after a change of the city nothing has to be handed over: both call again, and say it.
import type { Spoken } from '../lib/moderate';
import type { Pass } from '../lib/riders';
import { isFine } from '../src/game/adpcm.js';
import { one } from '../src/game/folk.js';
import { PAYS, RIDER, STARS } from '../src/game/riders.js';
import { TAPED } from '../src/game/wire.js';
import { ROOM, ROOMS } from './turns';

export const T = { speech: 15_000, spare: 30, breath: 400, away: 25_000, lost: 60_000, sure: 20_000 }; // milliseconds: how long one speaks at a time (spare: and so many pieces that were waiting for the line), between two times, until whoever is cut off is given up, the follower and the cab, and how long the page of the streamer has to say that it knows of them

/** Where a ride is. call: they have said that they come, and the page of the streamer has to find them a place. hail: they stand in the street. in: they are in the cab. */
export type Phase = 'call' | 'hail' | 'in';
/** Why it is over. paid: they are there. thrown: the streamer has put them out. left: they wanted to get out. off: all of this was switched off. rules: for what they have said. lost: one of the two is gone. */
export type End = 'paid' | 'thrown' | 'left' | 'off' | 'rules' | 'lost';
const ENDS: readonly End[] = ['paid', 'thrown', 'left', 'lost'];
/** They are there, and the follower decides on the tip. fare: what the meter shows. most: the most that they can add. secs: how long they still have. */
export type Pays = { fare: number; most: number; secs: number };
export type ToRider =
  | { t: 'ride'; phase: Phase; licence: number; at?: [x: number, z: number, h: number]; to?: [x: number, z: number]; pays?: Pays } // once a second: where the cab is, and where it goes
  | { t: 'air'; on: boolean } // the streamer speaks, or has finished
  | { t: 'mine'; fine?: true } // you may speak. fine: send the better sound as well
  | { t: 'over' } // no longer: it was too long
  | { t: 'quiet'; secs: number } // off the wireless, for what they have said
  | { t: 'swap' } // a word of warning
  | { t: 'end'; why: End; fare?: number };
/** To the page of the streamer, with `t` and which ride it is about. */
type News =
  | { is: 'here'; name: string; place: number; as: number } // they come, or are back
  | { is: 'away' } // their line is cut: they may be back in a moment
  | { is: 'end'; why: End } // not by the streamer
  | { is: 'air'; on: boolean } | { is: 'mine'; fine?: true } | { is: 'over' } | { is: 'quiet'; secs: number } | { is: 'mute' } // mute: the follower has lost their voice
  | { is: 'stars'; n: number } // what they gave for the ride
  | { is: 'tip'; n: number; done: boolean }; // euros: where the slider is, and that they have let it stand
export type ToDriver = { t: 'rider'; ride: string } & News;
export type Seat = { player: string; say(m: ToRider): void; bytes(b: Uint8Array): void; close(): void; ride?: string };
type Air = { since: number; sent: number; pieces: Uint8Array[]; fine: Uint8Array[] };
type Ride = { id: string; driver: string; rider: string; name: string; place: number; as: number; phase: Phase; known: boolean; since: number; seat: Seat | null; away: number; lost: number; channel: number; airs: { driver?: Air; rider?: Air }; spoke: { driver: number; rider: number }; to?: [number, number]; mute?: boolean; pays?: { fare: number; most: number; until: number } };
type Io = {
  now(): number;
  /** To the page of the streamer, if it is there. */
  tell(driver: string, m: ToDriver): void;
  bytes(driver: string, b: Uint8Array): void;
  /** The cab of whoever drives, or null. */
  cab(driver: string): { licence: number; at: readonly number[] | null } | null;
  on(): boolean;
  taped(): boolean;
  /** Until when somebody is off the wireless, or 0. */
  quiet(id: string): number;
  spoke(s: Spoken): void;
  ended(ride: string, thrown: boolean): void;
};

export class Riders {
  private rides = new Map<string, Ride>(); // by the player who drives
  private over = new Map<string, number>(); // which are over, and since when: nobody gets in again with the same pass
  private rated = new Map<string, { driver: string; until: number }>(); // who may still say how it was
  private cut = new Map<string, number>(); // whom the check has just taken off the air: the settings say so a moment later
  constructor(private io: Io) {}

  /** The follower is here. as: who they want to look like (src/game/folk.js). False: it is over, or the streamer has somebody else. */
  sit(seat: Seat, pass: Pass, as?: unknown): boolean {
    const now = this.io.now(), was = this.rides.get(pass.driver);
    if (!this.io.on() || seat.player !== pass.rider || pass.rider === pass.driver || this.over.has(pass.ride) || (was && was.id !== pass.ride && was.known)) return seat.say({ t: 'end', why: this.io.on() ? 'lost' : 'off' }), seat.close(), false;
    if (this.quiet(pass.rider) > now) return seat.say({ t: 'end', why: 'rules' }), seat.close(), false;
    if (was && was.id !== pass.ride) this.end(was, 'lost');
    let r = this.rides.get(pass.driver);
    if (!r) this.rides.set(pass.driver, (r = { id: pass.ride, driver: pass.driver, rider: pass.rider, name: pass.name, place: pass.place, as: one(as), phase: 'call', known: false, since: now, seat, away: 0, lost: 0, channel: ROOM + Math.floor(Math.random() * (ROOMS - ROOM)), airs: {}, spoke: { driver: 0, rider: 0 } }));
    const old = r.seat;
    Object.assign(r, { seat, away: 0 });
    seat.ride = r.id;
    if (old && old !== seat) old.close(); // they have opened it twice
    this.tell(r, { is: 'here', name: r.name, place: r.place, as: r.as });
    this.where(r);
    return true;
  }
  /** Their line is cut. */
  gone(seat: Seat) {
    const r = this.of(seat);
    if (!r) return;
    this.hush(r, 'rider');
    Object.assign(r, { seat: null, away: this.io.now() });
    this.tell(r, { is: 'away' });
  }
  private of = (seat: Seat) => [...this.rides.values()].find((r) => r.seat === seat);

  /** What the page of the follower says. */
  rider(seat: Seat, m: Record<string, unknown>) {
    const r = this.of(seat), now = this.io.now();
    if (m.t === 'stars') return this.stars(seat, m.n);
    if (!r) return;
    if (m.t === 'talk') return this.talk(r, 'rider');
    if (m.t === 'over') return this.hush(r, 'rider');
    if (m.t === 'tip' && r.pays && Number.isFinite(m.n)) return this.tell(r, { is: 'tip', n: Math.round(Math.max(0, Math.min(r.pays.most, m.n as number)) * 10) / 10, done: m.done === true });
    if (m.t === 'bye') return this.end(r, 'left');
  }
  /** And what that of the streamer says: where the ride is, and that it is over. After a change of the city it says so first. */
  driver(id: string, m: Record<string, unknown>) {
    const r = this.rides.get(id);
    if (r && m.is === 'none') return this.end(r, 'lost'); // their page was loaded anew, and knows of nobody
    if (!r || r.id !== m.ride) return;
    r.known = true;
    if (m.is === 'talk') return this.talk(r, 'driver');
    if (m.is === 'over') return this.hush(r, 'driver');
    if (m.is === 'end') return this.end(r, ENDS.find((e) => e === m.why) ?? 'lost', Number.isFinite(m.fare) ? (m.fare as number) : undefined);
    if (m.is === 'pays' && r.phase === 'in' && [m.fare, m.most, m.secs].every((n) => Number.isFinite(n) && (n as number) >= 0)) return (r.pays = { fare: m.fare as number, most: m.most as number, until: this.io.now() + Math.min(PAYS, m.secs as number) * 1000 }), this.where(r);
    if (m.is !== 'hail' && m.is !== 'in') return;
    r.phase = m.is;
    if (Array.isArray(m.to) && m.to.length === 2 && m.to.every(Number.isFinite)) r.to = [Math.round(m.to[0]), Math.round(m.to[1])];
    if (r.phase !== 'in') for (const who of ['driver', 'rider'] as const) this.hush(r, who);
    this.where(r);
  }

  private quiet = (id: string) => Math.max(this.io.quiet(id), this.cut.get(id) || 0);
  /** They hold the button. Both may at once, as two who sit in the same car. */
  private talk(r: Ride, who: 'driver' | 'rider') {
    const now = this.io.now(), until = this.quiet(r[who]), secs = Math.ceil((until - now) / 1000);
    if (r.phase !== 'in' || r.airs[who] || (who === 'rider' && r.mute)) return;
    if (until > now) return who === 'driver' ? this.tell(r, { is: 'quiet', secs }) : r.seat?.say({ t: 'quiet', secs });
    if (now - r.spoke[who] < T.breath) return who === 'driver' ? this.tell(r, { is: 'over' }) : r.seat?.say({ t: 'over' });
    r.airs[who] = { since: now, sent: 0, pieces: [], fine: [] };
    if (who === 'driver') this.tell(r, { is: 'mine', fine: true }), r.seat?.say({ t: 'air', on: true });
    else r.seat?.say({ t: 'mine', fine: true }), this.tell(r, { is: 'air', on: true });
  }
  /** A tenth of a second of somebody, at once to the other one. False: they do not speak in here. */
  sound(id: string, what: Uint8Array, seat?: Seat): boolean {
    const r = seat ? this.of(seat) : this.rides.get(id), air = r?.airs[seat ? 'rider' : 'driver'], most = T.speech / 100 + T.spare;
    if (!r || !air) return false;
    if (isFine(what)) return void (air.fine.length < most && air.fine.push(what)), true; // only for the check
    if (++air.sent > most) return true;
    air.pieces.push(what);
    const out = new Uint8Array(what.length + 1);
    (out[0] = RIDER), out.set(what, 1);
    if (seat) this.io.bytes(r.driver, out);
    else r.seat?.bytes(out);
    return true;
  }
  private hush(r: Ride, who: 'driver' | 'rider') {
    const air = r.airs[who], now = this.io.now();
    if (!air) return;
    delete r.airs[who];
    r.spoke[who] = now;
    if (who === 'driver') r.seat?.say({ t: 'air', on: false });
    else this.tell(r, { is: 'air', on: false });
    const { pieces, fine, since: at } = air, licence = who === 'driver' ? this.io.cab(r.driver)?.licence ?? 0 : 0;
    if (pieces.length) this.io.spoke({ id: r[who], licence, channel: r.channel, at, pieces: fine.length < pieces.length ? pieces : fine, ...(this.io.taped() && { agreed: TAPED }) }); // both have read that it is recorded: on the page of the follower, and before the list is opened
  }
  /** What came of the check (lib/moderate.ts), if they are the one in the back. gone: they are out of the game, or a child, and do not stay. */
  struck(id: string, secs: number, gone = false) {
    this.cut.set(id, this.io.now() + secs * 1000);
    for (const r of this.rides.values()) {
      if (r.driver === id) this.hush(r, 'driver'), this.tell(r, { is: 'quiet', secs });
      if (r.rider !== id) continue;
      if (gone) { this.end(r, 'rules'); continue; }
      this.hush(r, 'rider');
      r.mute = true; // for all of this ride, however short it is
      r.seat?.say({ t: 'quiet', secs });
      this.tell(r, { is: 'mute' });
    }
  }
  warned(id: string) {
    for (const r of this.rides.values()) if (r.rider === id) r.seat?.say({ t: 'swap' });
  }

  private tell(r: Ride, m: News) {
    this.io.tell(r.driver, { t: 'rider', ride: r.id, ...m });
  }
  private where(r: Ride) {
    const cab = this.io.cab(r.driver);
    r.seat?.say({ t: 'ride', phase: r.phase, licence: cab?.licence ?? 0, ...(cab?.at && { at: [Math.round(cab.at[0]), Math.round(cab.at[1]), +cab.at[2].toFixed(2)] as [number, number, number] }), ...(r.to && { to: r.to }), ...(r.pays && { pays: { fare: r.pays.fare, most: r.pays.most, secs: Math.max(0, Math.ceil((r.pays.until - this.io.now()) / 1000)) } }) });
  }
  /** Over, for whatever reason. Their voice goes first. */
  private end(r: Ride, why: End, fare?: number) {
    const now = this.io.now(), { seat } = r;
    for (const who of ['rider', 'driver'] as const) this.hush(r, who);
    this.rides.delete(r.driver);
    this.over.set(r.id, now);
    if (why === 'paid') this.rated.set(r.id, { driver: r.driver, until: now + T.lost });
    if (why !== 'paid' && why !== 'thrown') this.tell(r, { is: 'end', why });
    seat?.say({ t: 'end', why, ...(fare !== undefined && { fare }) });
    if (why !== 'paid') seat?.close();
    this.io.ended(r.id, why === 'thrown');
  }
  private stars(seat: Seat, n: unknown) {
    const to = seat.ride && this.rated.get(seat.ride);
    if (!to || !Number.isInteger(n) || (n as number) < 1 || (n as number) > STARS) return;
    this.rated.delete(seat.ride!);
    this.io.tell(to.driver, { t: 'rider', ride: seat.ride!, is: 'stars', n: n as number });
    seat.close();
  }
  /** Once a second. */
  tick() {
    const now = this.io.now();
    for (const r of [...this.rides.values()]) {
      for (const who of ['driver', 'rider'] as const) if (r.airs[who] && now - r.airs[who]!.since > T.speech + 1500) this.hush(r, who), who === 'driver' ? this.tell(r, { is: 'over' }) : r.seat?.say({ t: 'over' });
      if (this.io.cab(r.driver)) r.lost = 0;
      else r.lost ||= now;
      if (!this.io.on()) this.end(r, 'off');
      else if ((r.away && now - r.away > T.away) || (r.lost && now - r.lost > T.lost) || (!r.known && now - r.since > T.sure)) this.end(r, 'lost');
      else this.where(r);
    }
    for (const [id, at] of this.over) if (now - at > 2 * 3600_000) this.over.delete(id);
    for (const [id, { until }] of this.rated) if (until < now) this.rated.delete(id);
    for (const [id, until] of this.cut) if (until < now) this.cut.delete(id);
  }
}
