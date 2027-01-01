// Another city, and whether there is room in it, for whoever waits in the queue of this one (the owner's word of 26 Dec 2026: «offer subtly in the queue»). One quiet line under what a pass costs (ui/door.js),
// and one press. The city server keeps the place in this queue meanwhile, as for a phone that sleeps, so nobody loses anything if the last seat there is gone by the time they arrive.
import { CITY } from '#here';
import { isCity, mapOf, twins } from '../cities/signs.js';
import { here as at } from './room.js';

const EVERY = 10_000; // milliseconds between two looks
const ENOUGH = 3; // free seats. With fewer the last one may be taken while the other city loads
const KEPT = 600_000; // how long a place in the queue is kept (T.nap in server/city.ts)
const STORE = 'tarifas-place'; // in which city they had one, and when they left it

/** Where to go: { id, free }, the city with the most room, or null. free: how many could drive there at once, by city (app/live/free). */
export function roomiest(free, here = CITY.id) {
  const [best] = Object.entries(free || {}).filter(([id, n]) => isCity(id) && mapOf(id) !== mapOf(here) && n >= ENOUGH).sort((a, b) => b[1] - a[1]);
  return best ? { id: best[0], free: best[1] } : null;
}
/** With no room anywhere: { id, queue }, the other city in which the fewest wait, or null. Whoever came to the wrong city sees here that there is another one, and which queue is the shorter. */
export function shortest(free, here = CITY.id) {
  const [best] = Object.entries(free?.queue || {}).filter(([id]) => isCity(id) && mapOf(id) !== mapOf(here)).sort((a, b) => a[1] - b[1]);
  return best ? { id: best[0], queue: best[1] } : null;
}
const APART = 20; // how many more have to wait on one server of a city than on another before anybody goes over
/** The other server of this city to which somebody in the queue goes over by itself, or null: the streets are the same, and there it is their turn sooner. place: theirs in the queue of `here`.
    As many of the first ones as there are free seats, but some stay (`keep`, from lib/rooms.ts). Then those at the very end, until both queues are equally long: they go to the end of the other one, and that has to be nearer than where they stand.
    Until 30 Dec 2026 it was every second one from the front, and the sixth here could become the last of a hundred there. */
export function twin(free, here, place) {
  const mine = free?.queue?.[here], [best] = twins(here).filter((id) => id !== here && free?.queue?.[id] !== undefined).sort((a, b) => (free[b] || 0) - (free[a] || 0) || free.queue[a] - free.queue[b]);
  if (best && place > 0 && free.closed?.includes(here)) return best; // nobody gets a licence here any more
  if (!best || mine === undefined || !(place > 0)) return null;
  const seats = free[best] >= ENOUGH ? Math.min(free[best], Math.max(0, mine - (free.keep?.[here] || 0))) : 0, behind = place - seats, more = Math.floor((mine - seats - free.queue[best]) / 2);
  return behind <= 0 || (2 * more >= APART && behind > free.queue[best] + more) ? best : null;
}
/** The place that somebody still has in another queue: { id, kept }, or null. */
export function place(now = Date.now(), here = CITY.id) {
  try {
    const { id, at } = JSON.parse(sessionStorage.getItem(STORE)) || {};
    return isCity(id) && id !== here && now - at < KEPT ? { id, kept: true } : null;
  } catch {
    return null;
  }
}
/** Off to another city with a place in this queue, or with null: they drive, and need none any more. */
export function hold(id) {
  try {
    if (id) sessionStorage.setItem(STORE, JSON.stringify({ id, at: Date.now() }));
    else sessionStorage.removeItem(STORE);
  } catch {}
}

export class Towns {
  /** over(free): goes to another server of this city if that is better, and says whether it does. waiting(): whether they stand in the queue right now. on(to): there is another city to speak of than a moment ago, or none any more. streams(n): how many stream the game. */
  constructor(waiting, on, over, streams) {
    Object.assign(this, { waiting, on, over, streams });
    this.to = null;
  }
  /** For as long as they wait. A tab that nobody looks at does not ask. */
  async watch() {
    if (this.watching) return;
    this.watching = true;
    while (this.waiting()) {
      if (!document.hidden) await this.look();
      await new Promise((ok) => setTimeout(ok, EVERY));
    }
    this.watching = false;
    this.say(null);
  }
  async look() {
    const kept = place(), many = twins(at()).length > 1, free = kept && !many ? null : await fetch('/live/free').then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (free) this.streams?.(+free.streams || 0);
    if (this.waiting() && this.over?.(free)) return;
    this.say(kept || roomiest(free) || shortest(free));
  }
  say(to) {
    const same = to?.id === this.to?.id && to?.kept === this.to?.kept && to?.queue === this.to?.queue;
    this.to = to;
    if (!same) this.on(to);
  }
}
