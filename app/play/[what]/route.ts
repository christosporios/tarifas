// What the game tells us about a shift. Nothing here is needed to play: if it fails, the game goes on.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { z } from 'zod';
import { tidy } from '@/lib/bans';
import { tidy as tidyRammings } from '@/lib/rams';
import { Career, career } from '@/lib/career';
import { cityOf, everywhere, whom } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { began, bind, check, due, friendly, invite, news, opened, state } from '@/lib/friends';
import { gift, told as heard, untold } from '@/lib/gift';
import { PLAYER, cookie, count, crowded, dry, heard as answered, limited, ours, sweep, seal, signed } from '@/lib/guard';
import { key, secret } from '@/lib/keys';
import { Log, keep } from '@/lib/log';
import { buy, deed, pick, write } from '@/lib/deeds';
import { drop, own } from '@/lib/own';
import { openedTheirs, sponsors } from '@/lib/packs';
import { held } from '@/lib/hours';
import { copy, prune } from '@/lib/kept';
import { type Asked, DOES, answer, ask as befriend, call, hide, list as mates } from '@/lib/mates';
import { ask, behind, look, take } from '@/lib/moves';
import { Beat, Board, Ride, Start, beat, board, finish, forget, start, unlog } from '@/lib/play';
import { streams } from '@/lib/riders';
import { Save, save } from '@/lib/saves';
import { settled } from '@/lib/settings';
import { Code, Sent, came, share, slip } from '@/lib/share';
import { SITE, VIA, source } from '@/lib/site';
import { credit } from '@/lib/spent';
import { boards } from '@/lib/story';
import { services } from '@/lib/talk/services';
import { driving, hosted } from '@/lib/tutorial';
import { told } from '@/lib/updates';
import { why } from '@/lib/why';

/** cab: the number of a taxi in `city`, heard or seen so many milliseconds ago. */
const Asks = z.object({ cab: z.number().int().min(1).max(9999).optional(), city: z.string().optional().transform(cityOf), ago: z.number().min(0).max(864e5).default(0), id: z.uuid().optional(), does: z.enum(DOES).optional(), says: z.string().max(200).optional(), shy: z.boolean().optional() });
const Deed = z.object({ buy: z.literal(true).optional(), digits: z.string().max(20).optional(), text: z.string().max(200).optional(), told: z.literal(true).optional(), city: z.string().optional().transform(cityOf) });
/** For the storyteller, and for what somebody wants on their doors. */
const HOUSE = services(key, (what, n) => void count({ ['used:' + what]: n }).catch(() => {}), undefined, undefined, credit);
const ok = (v: object = {}) => Response.json(v, { headers: { 'cache-control': 'no-store' } });

export async function POST(req: Request, { params }: RouteContext<'/play/[what]'>) {
  const { what } = await params;
  if (!ours(req)) return Response.json({ error: 'not yours' }, { status: 403 });
  if (!secret()) return ok({ off: true });
  try {
    if (!(await maybeDb())) return ok({ off: true });
    const raw = await req.text(), jar = await cookies(), player = signed(jar.get(PLAYER)?.value, 'player');
    if (raw.length > (what === 'save' ? 900_000 : 60_000)) return Response.json({ error: 'too long' }, { status: 413 });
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
    if (what === 'queue') return ok({ pick: 'on' }); // a page from before 30 December 2026 asks how it shows the passes in the queue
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
      const how = Start.parse(q), s = await start(player, how), tutorial = await hosted(s.player, how.fresh).catch((e) => (console.warn('[play] tutorial:', why(e)), null));
      jar.set(PLAYER, seal(s.player, 'player'), { ...cookie, maxAge: 365 * 86400 });
      after(sweep), after(() => tidy().catch((e) => console.warn('[play] addresses:', why(e)))), after(() => tidyRammings().catch((e) => console.warn('[play] rams:', why(e)))), after(() => prune().catch((e) => console.warn('[play] old:', why(e))));
      after(() => due().catch((e) => console.warn('[play] friends:', why(e))));
      if (q.by) await count({ [`began:${source(q.by)}`]: 1 }).catch(() => {});
      const friend = friendly(String(q.by?.friend || ''));
      await (friend ? bind(s.player, friend, 'link', req.headers) : Promise.resolve()).then(() => began(s.player)).catch((e) => console.warn('[play] friend:', why(e)));
      const theirs = await sponsors(s.player).catch((e) => (console.warn('[play] sponsors:', why(e)), [])); // passengers of advertisers whom they have not met yet
      const channel = await streams(s.player).catch((e) => (console.warn('[play] followers:', why(e)), null));
      return ok({ session: s.session, ...(channel && { streams: { login: channel.login, name: channel.name } }), ...(theirs.length && { sponsors: theirs }), ...(tutorial && { tutorial }), ...(tutorial === 'on' && { drivers: await driving() }) });
    }
    const known = (id: string) => jar.set(PLAYER, seal(id, 'player'), { ...cookie, maxAge: 365 * 86400 });
    if (what === 'save') { // what they have, src/game/save.js
      const s = Save.parse(q);
      if (!player && !s.v.length && !Object.values({ ...s.items, ...s.streets }).some(Boolean)) return ok(); // somebody new: no cookie before they play
      if (!player && (await crowded(req.headers, 'join'))) return Response.json({ error: 'enough' }, { status: 429 });
      const id = player || randomUUID(), { who, ...is } = await save(id, s); // their cookie is gone, and the rest is not
      if (who || (!player && is.v)) known(who || id);
      return ok(is);
    }
    if (what === 'move') { // the same goes to another device, src/ui/move.js. A code is typed in twice: to see what it brings, and to take it
      const to = z.object({ code: z.string().max(40), take: z.literal(true).optional() }).safeParse(q).data, pass = z.object({ pass: z.string().max(40) }).safeParse(q).data?.pass;
      if (pass !== undefined) { // the code of a pass, in a browser that has nothing: whether more than the pass could come with it
        if (await crowded(req.headers, 'code', 0)) return Response.json({ error: 'enough' }, { status: 429 });
        const is = await behind(pass, player || randomUUID());
        if (is.is === 'unknown') await crowded(req.headers, 'code');
        return ok(is);
      }
      if (!to) return player ? ok(await ask(player)) : ok({ is: 'none' });
      if (await crowded(req.headers, 'code', 0)) return Response.json({ error: 'enough' }, { status: 429 }); // somebody is guessing
      if (!player && (await crowded(req.headers, 'join'))) return Response.json({ error: 'enough' }, { status: 429 });
      const id = player || randomUUID(), is = await (to.take ? take : look)(to.code, id);
      if (is.is === 'unknown') await crowded(req.headers, 'code');
      if ('to' in is) known(is.to);
      else if (!player && is.is === 'ok') known(id);
      return ok({ ...is, to: undefined });
    }
    if (!player) return Response.json({ error: 'who?' }, { status: 403 });
    if (what === 'copy') return (await crowded(req.headers, 'copy')) ? Response.json({ error: 'enough' }, { status: 429 }) : ok(await copy(player));
    if (what === 'career') return (await crowded(req.headers, 'career')) ? Response.json({ error: 'enough' }, { status: 429 }) : ok(await career(player, Career.parse(q))); // «Η καριέρα σας» in the menu, src/ui/career.js
    if (what === 'deed') { // a cab of their own, src/game/own.js. With `buy` they want one, with these `digits` on its plate and this `text` on its doors, with `digits` alone others on the plate of one that they have, with `text` alone another text, with `told` they have read that it will stand on /pinakides, and with none of these they look
      const { buy: wants, digits, text, told, city } = Deed.parse(q);
      if (text !== undefined && text.trim() && (await crowded(req.headers, 'door'))) return Response.json({ error: 'enough' }, { status: 429 });
      const is = wants ? await buy(player, city, digits ?? '', text ?? '', HOUSE.lettering, told) : text !== undefined ? await write(player, text, HOUSE.lettering, told) : digits !== undefined ? await pick(player, digits, told) : { deed: await deed(player) };
      return ok(is);
    }
    if (what === 'mates') { // «Φίλοι» in the menu, src/ui/mates.js. With `cab` they ask another driver, with `id` they answer, let go of or name one, and with neither they look
      if ((await settled()).mates === 'off') return ok({ off: true });
      const { cab, city, ago, id, does, says, shy } = Asks.parse(q);
      if (shy !== undefined) await hide(player, shy);
      if (id && does) await answer(player, id, does);
      if (id && says !== undefined) await call(player, id, says);
      let said: Asked | 'gone' | 'out' | undefined;
      if (cab) {
        if (await crowded(req.headers, 'mates')) return Response.json({ error: 'enough' }, { status: 429 });
        const is = await whom(player, cab, ago, city);
        if (!is) throw new Error('the city does not answer');
        said = !is.is ? 'out' : !is.is.whom ? 'gone' : await befriend(player, is.is.cab, is.is.whom, city, is.is.mum);
      }
      const where = new Map((await everywhere()).flatMap(({ city, now }) => now.drivers.map((d) => [d.id, { city, licence: d.licence }] as const)));
      return ok({ ...(await mates(player, where)), ...(said && { said }) });
    }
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
      const given = b.hear && (await untold(player).catch((e) => void console.warn('[play] gift:', why(e)))); // an admin has put a pass into their cab. The page says so, and then tells us (gifted)
      const theirs = b.hear && (await sponsors(player).catch((e) => void console.warn('[play] sponsors:', why(e)))); // again each time: a package may begin, end or be switched off while they drive
      return ok({ ...(updates.length && { updates }), ...(friends && { friends }), ...(given && { gift: true }), ...(theirs && { sponsors: theirs }) });
    }
    else if (what === 'gifted') await heard(player);
    else if (what === 'visit') await openedTheirs(player, z.uuid().parse(q.ride)); // they have opened the link of the advertiser whose passenger they drive
    else if (what === 'board') {
      const b = Board.parse(q);
      await board(player, b);
      if (own(jar) || dry() || !answered(await held(player))) return ok(); // all others hear recordings
      const { next, read } = await boards(player, b.city, HOUSE).catch((e) => (console.warn('[story]', why(e)), {} as Awaited<ReturnType<typeof boards>>));
      if (read) after(read);
      return ok(next ? { next } : {});
    }
    else if (what === 'ride') {
      const r = Ride.parse(q);
      await finish(player, r), after(() => check(player, req.headers).catch((e) => console.warn('[play] friends:', why(e))));
      const is = r.outcome === 'paid' ? await gift(player, r.ride).catch((e) => void console.warn('[play] gift:', why(e))) : null;
      if (is) return ok({ gift: is });
    }
    else if (what === 'silenced') { // before they delete everything: until when they may not speak, because that stays
      const { radio, quiet } = await settled();
      return ok({ until: (radio && quiet[player] > Date.now() && quiet[player]) || 0 });
    }
    else if (what === 'forget') await forget(player), jar.delete(PLAYER), drop(jar);
    else return Response.json({ error: 'no such thing' }, { status: 404 });
    return ok();
  } catch (e) {
    console.warn('[play]', what, why(e));
    return Response.json({ error: 'failed' }, { status: 400 });
  }
}
