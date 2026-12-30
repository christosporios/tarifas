// Which channel of which city's wireless the bar at the foot plays (listen.tsx), for buttons elsewhere on the page that switch it on or off.
import { useSyncExternalStore } from 'react';

export type N = 1 | 2 | 3;
const ASK = 'hear', key = (city: string, n: N) => (city ? `${city} ${n}` : '');
let now = ''; // the city and the channel, or nothing while it is off
const all = new Set<() => void>(), join = (f: () => void) => (all.add(f), () => void all.delete(f));
export const plays = (city: string, n: N) => { if (key(city, n) !== now) (now = key(city, n)), all.forEach((f) => f()); };
let speaks = false;
/** Whether an admin is speaking to the drivers at this moment. A page asks before it gets itself anew: after a release that loads all of it, and would cut them off in the middle of a word. */
export const speaking = () => speaks;
export const talks = (now: boolean) => void (speaks = now);
/** Says whether it is on this one. */
export function useHears() {
  const it = useSyncExternalStore(join, () => now, () => '');
  return (city: string, n: N) => it === key(city, n);
}
/** Plays that one, or without a city none. */
export const hear = (city: string, n: N = 1) => void dispatchEvent(new CustomEvent(ASK, { detail: [city, n] }));
export function onAsked(f: (city: string, n: N) => void) {
  const asked = (e: Event) => f(...(e as CustomEvent<[string, N]>).detail);
  addEventListener(ASK, asked);
  return () => removeEventListener(ASK, asked);
}
