// What the game tells us about a shift. Nothing here is needed to play: if it fails, the game goes on.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { tidy } from '@/lib/bans';
import { maybeDb } from '@/lib/db';
import { began, bind, check, due, friendly, invite, news, opened, state } from '@/lib/friends';
import { PLAYER, cookie, count, crowded, limited, ours, sweep, seal, signed } from '@/lib/guard';
import { secret } from '@/lib/keys';
import { Log, keep } from '@/lib/log';
import { drop } from '@/lib/own';
import { held } from '@/lib/hours';
import { copy, prune } from '@/lib/kept';
import { Beat, Board, Ride, Start, beat, board, finish, forget, start, unlog } from '@/lib/play';
import { Code, Sent, came, share, slip } from '@/lib/share';
import { SITE, VIA, source } from '@/lib/site';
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
    if (what === 'open') { // sent: the address of a receipt that a friend has sent them. friend: the code of whoever has sent them (lib/friends.ts). via: where we have put the link ourselves
      const friend = friendly(String(q.friend || ''));
      if (friend && !q.reload && (q.sent || q.from !== new URL(SITE).host)) await opened(friend, player); // from here is from one city to the other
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
    if (what === 'allow') { // the notes switched off or on again on /aporrito, src/allow.js. Off: those from before go as well
      const yes = q.yes === true;
      if (player && !yes) await unlog(player);
      return await count({ [`log:${yes ? 'yes' : 'no'}`]: 1 }), ok();
    }
    if (what === 'log') return await keep(Log.parse(q), req.headers), ok(); // from people who have no cookie yet
    if (what === 'friends') { // the page /filoi. key: of somebody who opens it in another browser. first: they have just come to it
      if (q.first) await count({ 'friends:page': 1 });
      if (typeof q.key === 'string' && q.key) return ok({ state: await state({ key: q.key.slice(0, 40) }) });
      if (!player && !q.first) return Response.json({ error: 'who?' }, { status: 403 }); // the page looks again and again: whoever has had everything deleted meanwhile, or keeps no cookies, is not somebody new each time
      if (!player && (await crowded(req.headers, 'join'))) return Response.json({ error: 'enough' }, { status: 429 });
      const id = player || randomUUID();
      if (!(await invite(id, req.headers))) return ok({ state: null });
      if (!player) jar.set(PLAYER, seal(id, 'player'), { ...cookie, maxAge: 365 * 86400 });
      return ok({ state: await state({ player: id }) });
    }
    if (what === 'sent') return await count({ 'friends:sent': 1 }), ok(); // their link was sent or copied there
    if (what === 'start') {
      if (await crowded(req.headers)) return Response.json({ error: 'enough' }, { status: 429 });
      const s = await start(player, Start.parse(q));
      jar.set(PLAYER, seal(s.player, 'player'), { ...cookie, maxAge: 365 * 86400 });
      after(sweep), after(() => tidy().catch((e) => console.warn('[play] addresses:', why(e)))), after(() => prune().catch((e) => console.warn('[play] old:', why(e))));
      after(() => due().catch((e) => console.warn('[play] friends:', why(e))));
      if (q.by) await count({ [`began:${source(q.by)}`]: 1 }).catch(() => {});
      const friend = friendly(String(q.by?.friend || ''));
      await (friend ? bind(s.player, friend, 'link', req.headers) : Promise.resolve()).then(() => began(s.player)).catch((e) => console.warn('[play] friend:', why(e)));
      return ok({ session: s.session });
    }
    if (!player) return Response.json({ error: 'who?' }, { status: 403 });
    if (what === 'copy') return (await crowded(req.headers, 'copy')) ? Response.json({ error: 'enough' }, { status: 429 }) : ok(await copy(player));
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
      const friends = await check(player, req.headers).then(() => (b.hear ? news(player) : null)).catch((e) => void console.warn('[play] friends:', why(e))); // what has become of those whom they have sent. Told once, so not to a page that is just going away
      return ok({ ...(updates.length && { updates }), ...(friends && { friends }) });
    }
    else if (what === 'board') await board(player, Board.parse(q));
    else if (what === 'ride') await finish(player, Ride.parse(q)), after(() => check(player, req.headers).catch((e) => console.warn('[play] friends:', why(e))));
    else if (what === 'forget') await forget(player), jar.delete(PLAYER), drop(jar);
    else return Response.json({ error: 'no such thing' }, { status: 404 });
    return ok();
  } catch (e) {
    console.warn('[play]', what, why(e));
    return Response.json({ error: 'failed' }, { status: 400 });
  }
}
