// The start pages as they are for whoever is new here, made once every few seconds and not for everybody again; and how many pages one address may ask for. Both for proxy.ts, which stands before all pages.
// Each copy of the web has its own of both: what it says here it says without asking anybody, also when the database is slow. Here and not in lib/, whose files start the cities again, and without lib/guard.ts, which brings the database along.
import { COOKIE, FIRST, SIGNS } from '../../src/cities/signs.js';

/** For how long a page is good, and for how much longer it still is while a new one is made or cannot be. Milliseconds. */
export const GOOD = 10_000, OLD = 600_000;
/** So many pages for one address in so many milliseconds, from each copy of the web. A school or a mobile network is one address for hundreds of people: in the busiest minutes all of Greece opens the game some twenty times a minute. */
export const MOST = 120, WHILE = 10_000;
/** For how long Cloudflare may hand out a page by itself, in seconds, and for how much longer while it fetches the next one. It is told so in a header of its own, which it keeps to itself: for a browser the page stays as it was, never to be kept.
 * Only its third cache rule listens, for the bare address of a start page and whoever has no cookie of ours that changes it (docs/multiplayer.md). Without that rule this header does nothing. */
export const AWAY = ['cloudflare-cdn-cache-control', 'public, max-age=10, stale-while-revalidate=60'] as const;
const SCOUT = 'tarifas_scout'; // NAME in lib/cities.ts: an admin sees cities that are not open yet
const PATHS = new Set(Object.values(SIGNS).map(({ path }) => path));

/** Whether Cloudflare may keep what we answer. What stands behind the address it leaves to us, and whoever has one of the two cookies that `plain` looks at, whatever it says. */
export const lasting = ({ query, cookie }: Pick<Ask, 'query' | 'cookie'>) => !query.size && !cookie(SCOUT) && !cookie(COOKIE);

type Ask = { method: string; path: string; query: URLSearchParams; headers: Headers; cookie: (name: string) => string | undefined };
/** Whether this page is the same for them as for everybody. Not for whoever last drove in another city (`goOn` in lib/cities.ts), an admin, a friend's link, or Next itself, which asks for something else at the same address. */
export function plain({ method, path, query, headers, cookie }: Ask) {
  if (method !== 'GET' || !PATHS.has(path) || query.has('f') || query.has('_rsc') || cookie(SCOUT)) return false;
  if (headers.has('rsc') || headers.has('next-action') || headers.has('next-router-prefetch') || headers.has('x-nextjs-data')) return false;
  const at = cookie(COOKIE);
  return path !== SIGNS[FIRST].path || !at || at === FIRST;
}

export type Kept = { html: Buffer; headers: [string, string][]; at: number };
const TAKEN = ['content-type', 'x-content-type-options', 'x-frame-options', 'referrer-policy'];
/** make: fetches the page as the web makes it. */
export function pages(make: (path: string) => Promise<Response>, now = Date.now) {
  const kept = new Map<string, Kept>(), busy = new Map<string, Promise<Kept | null>>();
  const fresh = (path: string) => {
    let it = busy.get(path);
    if (!it) {
      it = (async () => {
        try {
          const r = await make(path);
          if (r.status !== 200 || r.headers.has('set-cookie')) return void (await r.body?.cancel()), kept.delete(path), null; // closed, or for one person only
          const html = Buffer.from(await r.arrayBuffer()), page = { html, headers: TAKEN.flatMap((h) => { const v = r.headers.get(h); return v ? [[h, v] as [string, string]] : []; }), at: now() };
          kept.set(path, page);
          return page;
        } catch {
          return null; // what there is goes on
        }
      })().finally(() => busy.delete(path));
      busy.set(path, it);
    }
    return it;
  };
  /** The page, or null: then it has to be made for them. Only the first visitor of all waits. */
  return async (path: string): Promise<Kept | null> => {
    const page = kept.get(path), age = page ? now() - page.at : Infinity;
    if (page && age < OLD) {
      if (age > GOOD) void fresh(path);
      return page;
    }
    return fresh(path);
  };
}

/** Whoever has one of the long addresses has all those that begin like it: the first half is the address (`home` in lib/guard.ts, for those that stand there in full). */
const half = (ip: string) => (ip.includes(':') && !ip.includes('.') ? ip.split('::')[0].split(':').slice(0, 4).join(':') : ip.replace(/^.*:/, ''));
/** Whether an address has had more than its share. */
export function crowd(most = MOST, time = WHILE, now = Date.now) {
  let seen = new Map<string, number>(), since = now();
  return (ip: string) => {
    if (now() - since >= time) (seen = new Map()), (since = now());
    const who = half(ip), n = (seen.get(who) || 0) + 1;
    seen.set(who, n);
    return n > most;
  };
}
