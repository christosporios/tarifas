// Adverts on the cars' radios: everybody who has theirs on hears the same break at the same moment, all adverts that are switched on, one after the other; of those in one package (lib/packs.ts) only the one whose turn it is. This says when; the pages turn the station down and play them (src/game/onair.js).
// Set up in /admin/radio. What went out, and when, is in the database (lib/radio.ts), so a new city server goes on where the one before stopped.

export type Spot = { id: string; name: string; link: string; hash: string; secs: number; gain: number; on: boolean; pack?: string | null; last: number }; // last: its last first word, 0 if it never went out
export type Airing = { id: string; at: number; byHand: boolean; radios: number };
type Piece = { at: number; in: number; hash: string; secs: number; gain: number; name?: string; link?: string }; // in: milliseconds until the first word, less than nothing once it is over
export type ToRadio = Piece & { t: 'ad'; then?: Piece[] }; // then: the rest of the break

const LEAD = 6000; // milliseconds between telling the pages and the first word: they have to fetch it
const GAP = 500; // between two in a break
const REST = 180_000; // from the end of one that an admin has started to the next break
const BREATH = 2000; // and before one that an admin starts
const SETTLED = 20_000; // for this long a radio has to be on before a break starts because of it: nobody should turn it on and get an advert
const LATE = 60_000; // after the end: who says only then that they heard it is not believed

type Outside = { now: () => number; tell: (id: string, m: ToRadio) => void; aired: (a: Airing) => void; heard: (at: number, id: string) => void; opened: (at: number, id: string) => void };

/** In an order that nobody knows before. */
function shuffled<T>(l: T[]): T[] {
  const out = [...l];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
}

/** What a break has: of each package the one that has not been heard for the longest time, so that it takes no longer however many there are, and everything that is in none. Also for /admin/radio, which says so before it comes. */
export function due<S extends Pick<Spot, 'on' | 'pack' | 'last'>>(spots: S[]): S[] {
  const on = spots.filter((s) => s.on), turn = new Map<string, S>();
  for (const s of on) if (s.pack && !(turn.get(s.pack)?.last! <= s.last)) turn.set(s.pack, s);
  return on.filter((s) => !s.pack || turn.get(s.pack) === s);
}

export class Adverts {
  spots: Spot[] = [];
  /** Minutes of music from the end of one break to the next. */
  every = 15;
  /** When the last break was over. Those by hand are none. */
  private broke = 0;
  /** Whose radio is on, and since when. */
  dials = new Map<string, number>();
  /** By hand, for as soon as nothing is on air. */
  private waiting: string[] = [];
  constructor(private o: Outside) {}

  /** What the database says, every few seconds. What we have just started may not be written down yet. */
  plan(spots: Spot[], broke: number, every: number) {
    const had = new Map(this.spots.map((s) => [s.id, s.last]));
    this.spots = spots.map((s) => ({ ...s, last: Math.max(s.last, had.get(s.id) || 0) }));
    this.broke = Math.max(this.broke, broke);
    this.every = every;
  }
  private end = (s: Spot) => (s.last ? s.last + s.secs * 1000 : 0);
  /** What is on, or about to be, and what comes after it in the same break. */
  private get coming(): Spot[] {
    const t = this.o.now();
    return this.spots.filter((s) => t < this.end(s)).sort((a, b) => a.last - b.last);
  }
  get air(): Spot | null {
    return this.coming[0] ?? null;
  }
  private get over() {
    return Math.max(0, ...this.spots.map(this.end));
  }
  /** When the pages are told of the next break, at the soonest. Null if no advert is switched on. */
  get next(): { at: number } | null {
    return this.spots.some((s) => s.on) ? { at: Math.max(this.o.now(), this.broke + this.every * 60_000 - LEAD, this.over + REST - LEAD) } : null;
  }

  /** Somebody has turned their radio on or off, or is gone. */
  dial(id: string, on: boolean) {
    if (!on) return void this.dials.delete(id);
    if (this.dials.has(id)) return;
    this.dials.set(id, this.o.now());
    this.tell(id, this.coming); // in the middle of it: they hear the rest
  }
  private tell(id: string, l: Spot[]) {
    if (!l.length) return;
    const [first, ...then] = l.map(({ last: at, hash, secs, gain, name, link }): Piece => ({ at, in: at - this.o.now(), hash, secs, gain, ...(link && { name, link }) })); // a name without a link is only for /admin
    this.o.tell(id, { t: 'ad', ...first, ...(then.length && { then }) }); // pages from before there were breaks play the first one
  }
  private start(l: Spot[], byHand: boolean) {
    let at = this.o.now() + LEAD;
    for (const s of l) (s.last = at), (at = Math.ceil(this.end(s)) + GAP);
    if (!byHand) this.broke = at - GAP;
    for (const id of this.dials.keys()) this.tell(id, l);
    for (const s of l) this.o.aired({ id: s.id, at: s.last, byHand, radios: this.dials.size });
  }
  /** Once a second. */
  tick() {
    const t = this.o.now();
    if (!this.dials.size) return void (this.waiting = []); // nobody would hear it, so it did not go out
    if (t < this.over + BREATH) return;
    for (let id; (id = this.waiting.shift()); ) {
      const s = this.spots.find((x) => x.id === id);
      if (s) return this.start([s], true);
    }
    const { next } = this;
    if (next && next.at <= t && [...this.dials.values()].some((since) => t - since >= SETTLED)) this.start(shuffled(due(this.spots)), false);
  }
  /** An admin wants it now. secs: until its first word; radios: how many will hear it, and if that is nobody it does not go out. Null: there is no such advert. */
  play(id: string): { radios: number; secs: number } | null {
    const s = this.spots.find((x) => x.id === id), t = this.o.now(), radios = this.dials.size;
    if (!s) return null;
    if (!radios) return { radios, secs: 0 };
    if (!this.waiting.length && t >= this.over + BREATH) return this.start([s], true), { radios, secs: LEAD / 1000 };
    if (!this.waiting.includes(id)) this.waiting.push(id);
    const before = this.waiting.slice(0, this.waiting.indexOf(id)).reduce((n, x) => n + LEAD + BREATH + (this.spots.find((s) => s.id === x)?.secs || 0) * 1000, 0);
    return { radios, secs: Math.round((Math.max(0, this.over + BREATH - t) + before + LEAD) / 1000) };
  }
  /** A page says that it has played the one of that moment from beginning to end. */
  heard(id: string, at: number) {
    const s = this.spots.find((x) => x.last === at), t = this.o.now();
    if (s && this.dials.has(id) && t > this.end(s) - 1000 && t < this.end(s) + LATE) this.o.heard(at, id);
  }
  /** And that somebody has opened its link: it is on their screen from a second before the first word. */
  opened(id: string, at: number) {
    const s = this.spots.find((x) => x.last === at), t = this.o.now();
    if (s?.link && this.dials.has(id) && t > at - 2000 && t < this.end(s) + LATE) this.o.opened(at, id);
  }
}
