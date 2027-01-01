// What the web asks of the city servers (server/index.ts), for /admin: there is one for each city. A city believes a request that is signed and a few seconds old at most.
import { existsSync } from 'node:fs';
import { FIRST, SIGNS, doorOf, isCity, mapOf } from '../src/cities/signs.js';
import type { Next } from '../server/eta';
import type { Jam, Traffic } from '../server/jam';
import { seal } from './guard';

export type Id = keyof typeof SIGNS;
export const IDS = Object.keys(SIGNS) as Id[];
/** Where somebody says that they are. Anything else is the first city: so is a page from before there were others. */
export const cityOf = (said: unknown): Id => (typeof said === 'string' && isCity(said) ? (said as Id) : FIRST);
/** The cities that there is a map of. */
export const built = (): Id[] => IDS.filter((id) => mapOf(id) === FIRST || existsSync(`${process.cwd()}/public/${mapOf(id)}/map/graph.json`));
/** Of those with the same streets only the first one: for what passengers say, and whatever else belongs to the map and not to the server. */
export const maps = (): Id[] => built().filter((id) => mapOf(id) === id);

/** h, v: which way it drives, and how fast, in metres a second. ride: somebody is in the back. trip: from where to where, if the page has said it: one that was opened before 25 Dec 2026 does not. away: cut off for more than three seconds. A new version of the city cuts everybody off for less than one. quiet: until when an admin, or the third strike, has taken them off the radio, or 0. paid: has a pass. payer: at least one that was paid for with money. channel: of the wireless, while there are two, or if it is the third. 4: one that a few friends have for themselves, and room is its number in what was said. veteran: has the third (lib/veterans.ts). */
export type Driver = { id: string; licence: number; since: number; at: Place | null; h: number; v: number; ride: boolean; trip: Trip | null; idle: boolean; away: boolean; paid: boolean; payer?: boolean; radio: boolean; quiet: number; channel?: number; room?: number; veteran?: true };
export type Place = [x: number, z: number];
/** street: where the passenger got in. name: where they want to go, in the words of our map, or empty if it is not on it. */
export type Trip = { from: Place; to: Place; street: string; name: string };
/** Metres from the middle of the city, to the east or the south: nobody is further out than this. The last street of the southern suburbs is at 15,152, that of Thessaloniki at 16,552, and behind the airport of Athens at 20,056. */
export const EDGE = 22_000;
/** A taxi rank where a cab or a passenger waits. key: which one (lib/ranks.ts). cabs: their numbers, the first in line first. folk: how many passengers stand there. */
export type AtRank = { key: string; cabs: number[]; folk: number };
/** licences: how many drive there at the same time, all together. ranks: not from a city server of before 26 Dec 2026, 18:00. traffic: the other cars, and thin: which part of the usual number the city can keep up with, 1 unless it has too much to do (server/traffic.ts), and jams: where they have stood still for so long that somebody should look (server/jams.ts), not from a city server of before 30 Dec 2026. second: since when the wireless has a second channel, or 0. fill: not from a city server of before 27 Dec 2026, 21:00. */
export type State = { licences: number; offered: number; waiting: number; drivers: Driver[]; ranks?: AtRank[]; second?: number; fill?: Fill; traffic?: { cars: number; thin: number; jams?: Jam[] }; handover?: Handover | null; address?: { guests: number; lines: number } }; // address: the most that are there from one address
/** The channels of the wireless, the first one first. full: which part of the last five minutes somebody was speaking there, 0 to 1. voices: how many different ones did. opens: from where on the first is too full, and there is a second one (server/turns.ts). */
export type Fill = { of: { full: number; voices: number }[]; opens: { full: number; voices: number } };
/** The last time that a new version of the city took over: how many drove, and after how many milliseconds each of them was back, the quickest first. */
export type Handover = { at: number; took: number; drove: number; back: number[] };
/** WEB: what the web asks. DESK: that an admin may speak on the drivers' radio, which their browser shows to the city (app/admin/voice/route.ts). */
export const WEB = 'web to city ', DESK = 'desk to city ', FRESH = 15_000;
/** Where the server of a city listens at home, where each has a port of its own. On our own server Caddy finds it (deploy/caddy/Caddyfile). */
const CITY = process.env.CITY_URL, at = (city: string) => (!CITY ? `http://localhost:${doorOf(city).port}` : city === FIRST ? CITY : `${CITY}/${city}`);

export const stamp = (what = WEB) => seal(String(Date.now() + FRESH), what);
const ask = (city: string, path: string, init: RequestInit = {}) => fetch(at(city) + path, { ...init, cache: 'no-store', headers: { authorization: stamp() }, signal: AbortSignal.timeout(3000) });

/** Null when the city does not answer. */
export async function state(city: string = FIRST): Promise<State | null> {
  try {
    const r = await ask(city, '/city/drivers');
    if (!r.ok) return null;
    const s: State = await r.json(), { known } = await import('./share'); // not at the top: the city itself reads this file, and has no use for all the names
    for (const { trip } of s.drivers) if (trip && !known(trip.name)) trip.name = ''; // the page can say what it likes, and Claude reads this as well
    return s;
  } catch {
    return null;
  }
}
/** All that answer, the first one first. */
export const everywhere = async () => (await Promise.all(built().map(async (city) => ({ city, now: await state(city) })))).flatMap(({ city, now }) => (now ? [{ city, now }] : []));
/** The version that this process runs, and since when. commit: null at home. */
export const RUNS = { commit: process.env.COMMIT || null, since: Date.now() - Math.round(process.uptime() * 1000) };
/** How things are in a city in a few numbers, and nobody's name. lines: open connections, and own: how many of them came to the city's own door and not by the front. blocks: how many cabs keep a street shut (server/jams.ts).
    next, lines, blocks, runs: not from a city server of before 31 Dec 2026. */
export type Brief = { licences: number; driving: number; offered: number; waiting: number; paid: number; cars?: number; thin?: number; next?: Next; lines?: { all: number; own: number }; blocks?: number; runs?: typeof RUNS };
export async function brief(city: string = FIRST): Promise<Brief | null> {
  try {
    const r = await ask(city, '/city/brief');
    if (r.ok) return await r.json();
    if (r.status !== 404) return null;
    const s = await state(city);
    return s && { licences: s.licences, driving: s.drivers.length, offered: s.offered, waiting: s.waiting, paid: s.drivers.filter((d) => d.paid).length, cars: s.traffic?.cars, thin: s.traffic?.thin };
  } catch {
    return null;
  }
}
/** The street that each cab is in, by its number. Null when the city does not answer, or is one from before it could tell. */
export async function streets(city: string = FIRST): Promise<Record<number, string> | null> {
  try {
    const r = await ask(city, '/city/streets');
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
/** Where the other cars are slow or stand still, and where the trams are. Null when the city does not answer, undefined when it is one from before 30 Dec 2026, which cannot tell. */
export async function traffic(city: string = FIRST): Promise<Traffic | null | undefined> {
  try {
    const r = await ask(city, '/city/traffic');
    if (r.status === 404) return;
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
/** Somebody wants to pay to be in at once: whether there is room, which is kept for them for as long as they can pay. Null when the city does not answer. */
export async function reserve(id: string, city: string = FIRST): Promise<boolean | null> {
  try {
    const r = await ask(city, '/city/till', { method: 'POST', body: JSON.stringify({ id }) });
    return r.ok ? (await r.json()).room : null;
  } catch {
    return null;
  }
}
/** What a player has in a city: a cab, or a place in its queue since then (`holds` in server/city.ts). Null for nothing, and when the city does not answer. Undefined when it is one from before 29 Dec 2026, 17:00, which cannot tell. */
export async function holds(id: string, city: string): Promise<{ cab: boolean; since: number } | null | undefined> {
  try {
    const r = await ask(city, '/city/holds', { method: 'POST', body: JSON.stringify({ id }) });
    if (r.status === 404) return;
    return r.ok ? ((await r.json()).has ?? null) : null;
  } catch {
    return null;
  }
}
/** Whether they have nothing there, neither a cab nor a place. Only when the city itself says so, and not when it is silent: nobody is sent away from a cab because of one slow answer. */
export async function without(id: string, city: string): Promise<boolean> {
  try {
    const r = await ask(city, '/city/holds', { method: 'POST', body: JSON.stringify({ id }) });
    return r.ok && !(await r.json()).has;
  } catch {
    return false;
  }
}
/** Which driver of a city a player means by the number of a taxi, and which one they drive themselves (`whom` in server/city.ts). is: null if they do not drive there. Null when the city does not answer. */
export async function whom(id: string, licence: number, ago: number, city: string = FIRST): Promise<{ is: { cab: number; mum?: boolean; whom: { id: string; licence: number; deaf: boolean } | null } | null } | null> {
  try {
    const r = await ask(city, '/city/whom', { method: 'POST', body: JSON.stringify({ id, licence, ago }) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
/** Says something to all of them, and gives what they answer. One that is not running does not matter, but one of them has to be there. enough: unless none of those who answer says that this was all. */
async function tell<T>(path: string, id: string, enough?: (said: T) => boolean): Promise<T[]> {
  const all = await Promise.allSettled(built().map(async (city) => {
    const r = await ask(city, path, { method: 'POST', body: JSON.stringify({ id }) });
    if (!r.ok) throw new Error(`${city}: ${r.status}`);
    return (await r.json()) as T;
  })), said = all.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])), silent = all.find((r) => r.status === 'rejected');
  if (silent && !said.some(enough ?? (() => true))) throw silent.reason;
  return said;
}
/** Takes somebody's licence away, wherever they are. They may queue again. Throws if they were in none of the cities that answer, and one does not: they may be there. */
export const putOut = (id: string) => tell<{ out?: boolean }>('/city/out', id, (r) => r.out !== false);
/** The cars' radios (server/adverts.ts): how many are on, which advert is on air, and when the next break is. */
export type OnAir = { radios: number; air: { id: string; last: number; secs: number } | null; next: { at: number } | null };
export async function onAir(city: string = FIRST): Promise<OnAir | null> {
  try {
    const r = await ask(city, '/city/radio');
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
/** Plays an advert on every radio that is on, now, in all cities that hear it. Null: there is none by that name any more. Throws when none of those that answer has it, and one does not: it may be for that one alone. */
export async function broadcast(id: string): Promise<{ radios: number; secs: number } | null> {
  const some = (await tell<{ out: { radios: number; secs: number } | null }>('/city/ad', id, (r) => !!r.out)).flatMap(({ out }) => out || []);
  return some.length ? { radios: some.reduce((n, r) => n + r.radios, 0), secs: some[0].secs } : null;
}
/** left: who has a licence and has not touched anything for three minutes, or whose line is cut. */
export type Headcount = { free: number; paid: number; licences: number; waiting: number; offered: number; left: number; cabs: Place[]; parked: Place[] };
export function count({ drivers, licences, waiting, offered }: State): Headcount {
  const paid = drivers.filter((d) => d.paid).length, gone = (d: Driver) => d.idle || d.away, places = (l: Driver[]) => l.flatMap((d) => (d.at ? [d.at] : []));
  return { free: drivers.length - paid, paid, licences, waiting, offered, left: drivers.filter(gone).length, cabs: places(drivers.filter((d) => !gone(d))), parked: places(drivers.filter(gone)) };
}
/** How many more would get in at once without a pass: whoever waits already comes first. */
export const room = (c: Pick<Headcount, 'free' | 'paid' | 'licences' | 'waiting' | 'offered'>) => Math.max(0, c.licences - c.free - c.paid - c.offered - c.waiting);
/** How many are in the city right now, and where their cabs are. Null when it does not answer. */
export async function headcount(city: string = FIRST): Promise<Headcount | null> {
  const s = await state(city);
  return s && count(s);
}
