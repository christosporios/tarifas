// What the game tells us about a shift. Nothing here is needed to play: if it fails, the game goes on.
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { tidy } from '@/lib/bans';
import { maybeDb } from '@/lib/db';
import { PLAYER, cookie, count, crowded, limited, ours, sweep, seal, signed } from '@/lib/guard';
import { secret } from '@/lib/keys';
import { Log, keep } from '@/lib/log';
import { drop } from '@/lib/own';
import { held } from '@/lib/hours';
import { Beat, Board, Ride, Start, beat, board, finish, forget, start } from '@/lib/play';
import { Code, Sent, came, share, slip } from '@/lib/share';
import { VIA, source } from '@/lib/site';
import { told } from '@/lib/updates';
import { why } from '@/lib/why';

const ok = (v: object = {}) => Response.json(v, { headers: { 'cache-control': 'no-store' } });

export async function POST(req: Request, { params }: RouteContext<'/play/[what]'>) {
  const { what } = await params;
  if (!ours(req)) return Response.json({ error: 'not yours' }, { status: 403 });
  if (!secret()) return ok({ off: true });
  try {
    if (!(await maybeDb())) return ok({ off: true });
    const raw = await req.text(), jar = await cookies(), player = signed(jar.get(PLAYER)?.value, 'player');
    if (raw.length > 60_000) return Response.json({ error: 'too long' }, { status: 413 });
    const q = raw ? JSON.parse(raw) : {};
    if (what === 'open') { // sent: the address of a receipt that a friend has sent them. via: where we have put the link ourselves
      const sent = Code.safeParse(q.sent).data, via = VIA.find((v) => v === q.via), site = source(q);
      return await count({ open: 1, [`from:${site}`]: 1, ...(q.reload ? { [`reload:${site}`]: 1 } : player && { [`again:${site}`]: 1 }), ...(sent && (await came(sent)) && { 'share:came': 1 }), ...(via && { [`via:${via}`]: 1 }), ...(q.left && { [`shut:${site}:came`]: 1 }) }), ok();
    }
    if (what === 'shut') { // the page that sends people out of an app, src/ui/shut.js
      const site = source(q);
      return await count({ [`shut:${site}${['open', 'copy', 'here'].includes(q.pressed) ? `:${q.pressed}` : ''}`]: 1 }), ok();
    }
    if (what === 'seen') { // a receipt was read, on its own page
      const sent = Code.safeParse(q.sent).data;
      if (sent && (await slip(sent))) await count({ 'share:seen': 1 });
      return ok();
    }
    if (what === 'log') return await keep(Log.parse(q), req.headers), ok(); // from people who have no cookie yet
    if (what === 'start') {
      if (await crowded(req.headers)) return Response.json({ error: 'enough' }, { status: 429 });
      const s = await start(player, Start.parse(q));
      jar.set(PLAYER, seal(s.player, 'player'), { ...cookie, maxAge: 365 * 86400 });
      after(sweep), after(() => tidy().catch((e) => console.warn('[play] addresses:', why(e))));
      if (q.by) await count({ [`began:${source(q.by)}`]: 1 }).catch(() => {});
      return ok({ session: s.session });
    }
    if (!player) return Response.json({ error: 'who?' }, { status: 403 });
    if (what === 'share') {
      const made = await share(player, Sent.parse(q));
      if (made?.first) await count({ 'share:made': 1 });
      return ok({ code: made?.code || null });
    }
    if ((what === 'board' || what === 'ride') && (await limited('ride', player, req.headers, { paid: await held(player) }))) return Response.json({ error: 'enough' }, { status: 429 });
    if (what === 'beat') {
      const b = Beat.parse(q);
      // the pages hear of what is new from the city by now, and those from before 26 Dec 2026 here: some stay open for days
      const [updates] = await Promise.all([told(), beat(player, b), b.log && keep(b.log, req.headers)]);
      return ok(updates.length ? { updates } : {});
    }
    else if (what === 'board') await board(player, Board.parse(q));
    else if (what === 'ride') await finish(player, Ride.parse(q));
    else if (what === 'forget') await forget(player), jar.delete(PLAYER), drop(jar);
    else return Response.json({ error: 'no such thing' }, { status: 404 });
    return ok();
  } catch (e) {
    console.warn('[play]', what, why(e));
    return Response.json({ error: 'failed' }, { status: 400 });
  }
}
