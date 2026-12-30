// Which version of each of our own apps is the newest, where it is to be downloaded, what is new in it, and below which one nobody plays any more. An admin says so in /admin/updates/apps, or Claude does (set_app_release in lib/mcp.ts).
// The apps ask for it (app/app/newest, src/game/newer.js) and /app offers it. Every change is a row of its own, so that one sees what was said when; the last one of an app counts.
import { desc } from 'drizzle-orm';
import { releases } from '../db/schema';
import { APPS, NAMES, NEWS, VERSION, older, secure } from '../src/apps.js';
import { had } from './apps';
import { db } from './db';
import { handy } from './handy';

export type App = 'mac' | 'windows' | 'linux' | 'android' | 'ios';
export type Release = { version: string; url: string; news: string; lowest: string | null; unchecked: boolean };
export type Said = Release & { id: number; app: App; at: number };
/** since: when this version was first named as the newest. */
export type Newest = Said & { since: number };
export const isApp = (v: unknown): v is App => APPS.includes(v as string);

/** All that was ever said, the last one first. */
export const said = async (): Promise<Said[]> => (await (await db()).select().from(releases).orderBy(desc(releases.id))).map((r) => ({ ...r, at: +r.at }));
/** What counts now, in the order of the apps, out of that. */
export const now = (all: Said[]): Newest[] => APPS.flatMap((app) => {
  const mine = all.filter((r) => r.app === app), [last] = mine;
  return last ? [{ ...last, since: mine.findLast((r) => r.version === last.version)!.at }] : [];
});
/** For the apps, and null as long as the database has not answered: to them no versions at all would mean that everybody may play again. An app from before a field was there goes on without it, so none is ever taken away. */
const known = handy('releases', async (): Promise<Partial<Record<App, Release>> | null> => Object.fromEntries(now(await said()).map(({ app, version, url, news, lowest, unchecked }) => [app, { version, url, news, lowest, unchecked }])), null);
export async function answer() {
  const all = await known();
  return Response.json(all, { status: all ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
/** For /app and the cities, which go on without. */
export const newest = async () => (await known()) ?? {};

/** Whether what a page says of itself is an app below the lowest version. A browser says nothing of the kind. */
export function tooOld(all: Partial<Record<App, Release>>, is: unknown) {
  const { app, version } = (is && typeof is === 'object' ? is : {}) as Record<string, unknown>;
  return isApp(app) && older(version, all[app]?.lowest);
}

/** What is left out stays as it is. An empty `lowest`: everybody may play. sure: whoever says it has read that this shuts players out. */
export async function bringOut(app: App, change: Partial<Release>, sure = false): Promise<{ ok: string } | { error: string }> {
  const was = now(await said()).find((r) => r.app === app), name = NAMES[app], to = { version: (change.version ?? was?.version ?? '').trim(), url: (change.url ?? was?.url ?? '').trim(), news: (change.news ?? was?.news ?? '').replace(/\s*[\r\n]\s*/g, '\n').trim(), lowest: (change.lowest === undefined ? was?.lowest : change.lowest)?.trim() || null, unchecked: change.unchecked ?? was?.unchecked ?? false };
  if (!VERSION.test(to.version)) return { error: 'Η έκδοση γράφεται με τρεις αριθμούς, όπως 1.2.0.' };
  if (!secure(to.url)) return { error: 'Η διεύθυνση πρέπει να αρχίζει με https://.' };
  if (to.news.length > NEWS) return { error: `Το κείμενο έχει ${to.news.length} γράμματα. Χωράνε ${NEWS}.` };
  if (to.news.split('\n').length > 2) return { error: 'Το κείμενο χωράει δύο γραμμές.' };
  if (to.lowest && !VERSION.test(to.lowest)) return { error: 'Και η παλιότερη που παίζει γράφεται με τρεις αριθμούς, όπως 1.0.0.' };
  if (to.lowest && older(to.version, to.lowest)) return { error: `Έτσι δεν θα έπαιζε κανείς: η ${to.lowest} είναι νεότερη από την ${to.version} που κατεβαίνει.` };
  if (to.unchecked && app !== 'mac') return { error: 'Μόνο στο Mac χρειάζεται να πούμε ότι δεν την έχει ελέγξει η Apple.' };
  if (was && (['version', 'url', 'news', 'lowest', 'unchecked'] as const).every((k) => was[k] === to[k])) return { ok: 'Δεν άλλαξε τίποτα.' };
  if (to.lowest && (!was?.lowest || older(was.lowest, to.lowest)) && !sure) {
    const out = (await had()).reduce((n, r) => n + (r.app === app && older(r.version, to.lowest) ? r.week : 0), 0);
    return { error: `Όποιος έχει ${name} παλιότερο από ${to.lowest} δεν θα παίζει μέχρι να κατεβάσει το νέο. Τις τελευταίες 7 μέρες ήταν ${out === 1 ? '1 παίκτης' : `${out} παίκτες`}. Αν το θέλετε, επιβεβαιώστε το.` };
  }
  await (await db()).insert(releases).values({ app, ...to });
  return { ok: was && older(to.version, was.version) ? `Αποθηκεύτηκε. Η ${to.version} είναι παλιότερη από την ${was.version}: όποιος έχει ήδη εκείνη δεν βλέπει τίποτα.` : 'Αποθηκεύτηκε.' };
}
