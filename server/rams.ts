// Whoever drives into the same cab again and again, or into one after the other. Who is to blame for each crash src/game/blame.js has said already; this only counts.
// Two answers, and the first one judges nobody. Two cabs that have met three times in three minutes drive through each other from then on, for ten minutes: so nobody can be hunted, pinned to a wall or made to run into somebody, whoever began.
// And whoever was to blame, and had read what would follow, is out of the city for a while: ten minutes, then an hour, then a day (lib/rams.ts).
// Tried on 2,500 hours of driving of 29 and 30 December 2026: 23 would have been put out, 99 warned, and 112 pairs would have passed through each other.
import type { Fault, Step } from './city';

const S = 1000, MIN = 60 * S;
export const PAIR = { n: 3, within: 3 * MIN, force: 3, last: 10 * MIN }; // crashes of two with each other, metres a second, and for how long they drive through each other after that
export const SAME = { n: 3, within: 5 * MIN }; // crashes with one and the same cab
export const MANY = { n: 5, cabs: 3, within: 10 * MIN }; // or with several
export const HARD = 4; // metres a second: what is lighter is how people drive in a jam
export const GAP = 10 * S; // one that comes sooner after the last one belongs to it, and nobody has had the time to read the warning
export const READ = 30 * S; // so long after the warning it only counts and puts nobody out: a beginner on a phone who was stuck behind a cab that stood there was out 13 seconds after it (31 December 2026)
const EVEN = 3; // so many times as often as the other one: who gives as much as they get is playing with a friend
const CHANCE = new Set(['red', 'turn', 'yield', 'both']); // that is how one crashes at a junction, and not how one goes for somebody
const EASED = 0.75, LOOK = 1 * S; // whoever has lost a quarter of their speed in the last second has tried not to
const STANDS = 1.6, STOOD = 4 * S; // whoever has only just stopped in front of somebody has a part in it, whatever the rules of the road say

export type Kind = 'same' | 'many';
/** One crash that counts. licence: of the cab they drove into. */
export type Hit = { at: number; licence: number; why: string; force: number };
/** apart: from now on the two drive through each other. warned, out: whoever was to blame, and what for. */
export type Told = { apart?: true; warned?: string; out?: { id: string; kind: Kind; hits: Hit[] } };
type Own = Hit & { whom: string };
type Side = { id: string; licence: number; trail: Step[] };

/** Did they mean it, as far as anybody can tell from where the two were? */
export function meant(why: string, force: number, by: Step[], whom: Step[]) {
  if (force < HARD || CHANCE.has(why)) return false;
  const end = by.at(-1), fast = Math.max(0, ...by.filter((s) => s.t >= end!.t - LOOK).map((s) => Math.abs(s.v)));
  if (!end || Math.abs(end.v) < fast * EASED) return false;
  return why !== 'stood' || (whom.length > 1 && whom.at(-1)!.t - whom[0].t >= STOOD && whom.every((s) => Math.abs(s.v) < STANDS));
}

export class Rams {
  private now: () => number;
  private met = new Map<string, number[]>(); // when two have met lately
  private through = new Map<string, number>(); // who drives through each other, and until when
  private own = new Map<string, Own[]>(); // what somebody was to blame for
  private warned = new Map<string, number>();
  constructor(now: () => number) { this.now = now; }
  private pair = (a: string, b: string) => [a, b].sort().join(' ');
  /** Another crash between two, whose fault has just been settled. mild: nobody is warned or put out, and it is only said who would have been. */
  crash(a: Side, b: Side, { share, why }: Fault, force: number, mild = false): Told {
    const now = this.now(), key = this.pair(a.id, b.id), told: Told = {};
    if (this.apart(a.id, b.id)) return told;
    if (force >= PAIR.force) {
      const l = [...(this.met.get(key) || []).filter((t) => now - t <= PAIR.within), now];
      this.met.set(key, l);
      if (l.length >= PAIR.n) this.met.delete(key), this.through.set(key, now + PAIR.last), (told.apart = true);
    }
    const [by, whom] = share === 1 ? [a, b] : [b, a];
    if (share === 0.5 || !meant(why, force, by.trail, whom.trail)) return told;
    const l = (this.own.get(by.id) || []).filter((h) => now - h.at <= MANY.within);
    if (l.length && now - l.at(-1)!.at < GAP) return told;
    l.push({ at: now, licence: whom.licence, why, force, whom: whom.id }), this.own.set(by.id, l);
    const fresh = (h: Own) => now - h.at <= SAME.within, same = l.filter((h) => h.whom === whom.id && fresh(h)), back = (this.own.get(whom.id) || []).filter((h) => h.whom === by.id && fresh(h));
    const one = same.length >= EVEN * back.length, cabs = new Set(l.map((h) => h.whom)).size, until = this.warned.get(by.id) || 0, read = until > now && now - (until - MANY.within) >= READ;
    const due = read && this.due(by.id, l.slice(0, -1)), kind: Kind | null = due || (same.length >= SAME.n && one) ? 'same' : l.length >= MANY.n && cabs >= MANY.cabs ? 'many' : null;
    if (!mild && until > now && !read) return told; // and the warning stands as it is: a new one would begin the time again
    if (kind && (mild || read)) {
      this.own.delete(by.id), this.warned.delete(by.id);
      told.out = { id: by.id, kind, hits: (kind === 'same' && !due ? same : l).map(({ whom: _, ...h }) => h) };
    } else if (kind || (same.length === SAME.n - 1 && one) || (l.length === MANY.n - 1 && cabs >= MANY.cabs - 1)) {
      if (!mild) this.warned.set(by.id, now + MANY.within), (told.warned = by.id);
    }
    return told;
  }
  /** Has one cab been hit too often while the warning was still being read? The two drive through each other since then, so the next one they drive into, whoever it is, is one too many. */
  private due(id: string, l: Own[]) {
    return [...new Set(l.map((h) => h.whom))].some((whom) => {
      const same = l.filter((h) => h.whom === whom), back = (this.own.get(whom) || []).filter((h) => h.whom === id);
      return same.length >= EVEN * back.length && same.some((h, i) => i >= SAME.n - 1 && h.at - same[i - SAME.n + 1].at <= SAME.within);
    });
  }
  /** Until when these two drive through each other, or 0. */
  apart(a: string, b: string) {
    const until = this.through.get(this.pair(a, b)) || 0;
    return until > this.now() ? until : 0;
  }
  /** Everybody whom this one drives through, and until when. */
  of(id: string): [id: string, until: number][] {
    const now = this.now();
    return [...this.through].flatMap(([key, until]): [string, number][] => { const two = key.split(' '); return until > now && two.includes(id) ? [[two.find((o) => o !== id)!, until]] : []; });
  }
  get any() { return this.through.size > 0; }
  /** Once a second: what is over goes. */
  tidy() {
    const now = this.now();
    for (const [k, l] of this.met) if (now - l.at(-1)! > PAIR.within) this.met.delete(k);
    for (const [k, until] of this.through) if (until <= now) this.through.delete(k);
    for (const [k, l] of this.own) if (now - l.at(-1)!.at > MANY.within) this.own.delete(k);
    for (const [k, until] of this.warned) if (until <= now) this.warned.delete(k);
  }
  /** Off: nobody is counted any more, and all are solid again. */
  clear() { for (const m of [this.met, this.through, this.own, this.warned]) m.clear(); }
  save() { return { met: [...this.met], through: [...this.through], own: [...this.own], warned: [...this.warned] }; }
  load(was?: Partial<ReturnType<Rams['save']>>) {
    this.met = new Map(was?.met), this.through = new Map(was?.through), this.own = new Map(was?.own), this.warned = new Map(was?.warned);
  }
}
