import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { maybeDb } from '@/lib/db';
import { PLAYER, cookie, crowded, ours, seal, signed } from '@/lib/guard';
import { secret } from '@/lib/keys';
import { html, like, liked, out, shown, when } from '@/lib/updates';
import { why } from '@/lib/why';

const MOST = 8, LONG = 40; // the page /nea has all of them
const says = (v: unknown, status = 200) => Response.json(v, { status, headers: { 'cache-control': 'no-store' } });
const who = async () => signed((await cookies()).get(PLAYER)?.value, 'player');

/** What is new in the game, for the page about it in the menu (src/ui/menu.js). since: when whoever asks last drove, in milliseconds. Then it is all from after that, in its order, and never fewer than without it. */
export async function GET(req: Request) {
  try {
    const player = await who(); // so it is asked at every request
    if (!(await maybeDb())) return says(null);
    const since = Number(new URL(req.url).searchParams.get('since')) || 0;
    const [all, likes] = await Promise.all([since ? out(LONG) : shown(MOST), liked(player)]), list = since ? all.filter((u, i) => i < MOST || +u.at! > since) : all;
    return says(list.map((u) => ({ id: u.id, title: u.title, day: when(u), at: +u.at!, pinned: u.pinned, html: html(u.text), likes: 0, mine: false, ...likes.get(u.id) })));
  } catch (e) {
    console.warn('[updates]', why(e));
    return says(null);
  }
}
/** «Μου αρέσει», and no longer: { id, on }. Whoever has never played gets their number here. */
export async function POST(req: Request) {
  if (!ours(req)) return says({ error: 'not yours' }, 403);
  try {
    if (!secret() || !(await maybeDb())) return says({ error: 'off' }, 503);
    const { id, on } = await req.json(), player = await who();
    if (await crowded(req.headers, 'like')) return says({ error: 'enough' }, 429);
    const me = player || randomUUID(), is = await like(String(id), me, on === true);
    if (is && !player) (await cookies()).set(PLAYER, seal(me, 'player'), { ...cookie, maxAge: 365 * 86400 });
    return is ? says(is) : says({ error: 'gone' }, 404);
  } catch (e) {
    console.warn('[updates] like:', why(e));
    return says({ error: 'failed' }, 400);
  }
}
