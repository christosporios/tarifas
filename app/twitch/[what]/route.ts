// What the page of a follower (app/s) and that of the streamer (src/game/followers.js) ask the web: who waits, who was picked, and the way to Twitch and back. lib/riders.ts does the work.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { cityOf } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { PLAYER, cookie, crowded, ours, same, seal, signed } from '@/lib/guard';
import { PLACES, again, ban, bans, channel, claim, come, draw, enter, leave, list, look, open, streams, unban, waits } from '@/lib/riders';
import { SITE } from '@/lib/site';
import { why } from '@/lib/why';
import { door, onAir, ready, whois } from '../login';

const DEAF = ['denied', 'none', 'browser', 'busy', 'late', 'other'] as const; // why there is no microphone (app/s/[login]/mic.ts)
const ASKED = 'tarifas-twitch', FOR = 15 * 60; // the cookie that goes with them to Twitch and back, and for how many seconds
const ok = (v: object = {}) => Response.json(v, { headers: { 'cache-control': 'no-store' } });
const to = (path: string) => new Response(null, { status: 303, headers: { location: SITE + path, 'cache-control': 'no-store' } });
const Draw = z.object({ city: z.string().max(40).transform(cityOf), places: z.array(z.object({ name: z.string().min(1).max(80), km: z.number().min(0).max(100) })).min(1).max(PLACES), who: z.uuid().optional() });

/** enter: to Twitch. back: from there. */
export async function GET(req: Request, { params }: RouteContext<'/twitch/[what]'>) {
  const { what } = await params, { searchParams: q } = new URL(req.url), jar = await cookies();
  let login = channel(q.get('to') || '');
  try {
    if (!ready() || !(await maybeDb())) return to(login ? `/s/${login}?no=off` : '/');
    if (what === 'enter') {
      if (!login || q.get('read') !== '1') return to(login ? `/s/${login}` : '/');
      const state = randomUUID();
      jar.set(ASKED, seal(`${login} ${state} ${Date.now() + FOR * 1000}`, 'twitch '), { ...cookie, path: '/twitch', maxAge: FOR });
      return new Response(null, { status: 303, headers: { location: door(state), 'cache-control': 'no-store' } });
    }
    if (what !== 'back') return Response.json({ error: 'no such thing' }, { status: 404 });
    const [asked, state, until] = (signed(jar.get(ASKED)?.value, 'twitch ') || '').split(' ');
    jar.delete({ name: ASKED, path: '/twitch' });
    if (!asked || !state || +until < Date.now() || !same(state, q.get('state') || '')) return to('/');
    login = asked;
    if (!q.get('code')) return to(`/s/${login}?no=login`); // they have said no to Twitch
    const all = await list(), s = all.find((o) => o.login === login), player = signed(jar.get(PLAYER)?.value, 'player');
    if (!s) return to('/');
    if (!player && (await crowded(req.headers, 'join'))) return to(`/s/${login}?no=full`);
    const channelId = s.ready ? s.twitchId : null, who = await whois(q.get('code')!, channelId), id = player || randomUUID();
    if (!who) return to(`/s/${login}?no=login`);
    if (!player) jar.set(PLAYER, seal(id, 'player'), { ...cookie, maxAge: 365 * 86400 });
    if (who.login === login && (!s.twitchId || s.twitchId === who.id)) return await claim(login, who, id), to(`/s/${login}?mine`);
    if (!who.follows) return to(`/s/${login}?no=${channelId ? 'follow' : 'closed'}`);
    const no = await enter(login, who, id);
    return to(`/s/${login}${no ? `?no=${no}` : ''}`);
  } catch (e) {
    console.warn('[twitch]', what, why(e));
    return to(login ? `/s/${login}?no=login` : '/');
  }
}

export async function POST(req: Request, { params }: RouteContext<'/twitch/[what]'>) {
  const { what } = await params;
  if (!ours(req)) return Response.json({ error: 'not yours' }, { status: 403 });
  try {
    if (!(await maybeDb())) return ok({ is: 'out', why: 'off' });
    const player = signed((await cookies()).get(PLAYER)?.value, 'player'), raw = await req.text();
    if (raw.length > 2000) return Response.json({ error: 'too long' }, { status: 413 });
    const q = raw ? JSON.parse(raw) : {}, login = channel(String(q.to || ''));
    if (what === 'deaf') return console.warn('[twitch] no microphone:', z.enum(DEAF).parse(q.why)), ok(); // so that we know why somebody did not get in. Nothing about them
    if (['wait', 'come', 'again', 'leave'].includes(what)) {
      if (!player || !login) return ok({ is: 'out' });
      if (what === 'leave') return await leave(login, player), ok({ is: 'out' });
      if (what === 'again') await again(login, player);
      if (what === 'come') await come(login, player, z.number().int().min(0).max(PLACES - 1).parse(q.place)); // whether that was in time stands in the answer
      return ok(await waits(login, player, q.heard === true));
    }
    // the streamer
    const me = player && (await streams(player));
    if (!me) return Response.json({ error: 'who?' }, { status: 403 });
    if (what === 'open') {
      if (!(await onAir(me.twitchId, true))) return ok({ open: false, no: 'live' });
      await open(me.login, true);
    } else if (what === 'close') await open(me.login, false);
    else if (what === 'draw') {
      const d = Draw.parse(q);
      if (!me.open) return ok({ open: false });
      const got = await draw(me.login, d.city, d.places, d.who);
      return ok({ ...(await look(me.login, got?.ride)), ...(!got && { nobody: true }) });
    } else if (what === 'ban' || what === 'unban' || what === 'bans') {
      const done = what === 'ban' && (await ban(me.login, z.uuid().parse(q.ride)));
      if (what === 'unban') await unban(me.login, z.uuid().parse(q.who));
      return ok({ bans: await bans(me.login), done });
    } else if (what !== 'look') return Response.json({ error: 'no such thing' }, { status: 404 });
    else if (me.open && !(await onAir(me.twitchId))) return await open(me.login, false), ok({ ...(await look(me.login)), no: 'over' });
    return ok(await look(me.login, z.uuid().optional().parse(q.ride)));
  } catch (e) {
    console.warn('[twitch]', what, why(e));
    return Response.json({ error: 'failed' }, { status: 400 });
  }
}
