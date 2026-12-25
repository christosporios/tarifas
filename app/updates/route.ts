import { maybeDb } from '@/lib/db';
import { day, html, out } from '@/lib/updates';

const MOST = 8; // the page /nea has all of them

/** What is new in the game, for the page about it in the menu (src/ui/menu.js). */
export async function GET(req: Request) {
  void req.headers; // at every request: the answer changes
  try {
    if (await maybeDb()) return Response.json((await out(MOST)).map((u) => ({ title: u.title, day: day(u.at!), html: html(u.text) })), { headers: { 'cache-control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=40' } });
  } catch (e) {
    console.warn('[updates]', (e as Error).message);
  }
  return Response.json(null, { headers: { 'cache-control': 'no-store' } });
}
