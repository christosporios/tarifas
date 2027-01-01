// Paying to be in the city at once. lib/pay.ts knows how; here is who may ask.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { cityOf, reserve } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { bind, friendly } from '@/lib/friends';
import { PLAYER, cookie, count, crowded, dry, ours, seal, signed } from '@/lib/guard';
import { secret } from '@/lib/keys';
import { held } from '@/lib/hours';
import { look, moving } from '@/lib/moves';
import { more, went } from '@/lib/mail';
import { brought, checkout, claim, gets, hear, sells, sold, testing } from '@/lib/pay';
import { settled } from '@/lib/settings';
import { why } from '@/lib/why';

const json = (v: object, status = 200) => Response.json(v, { status, headers: { 'cache-control': 'no-store' } });

/** Stripe itself. What it does not get a 200 for it sends again, for three days. */
async function hook(req: Request) {
  if (!sells()) return json({ error: 'closed' }, 404);
  const text = await req.text(), signature = req.headers.get('stripe-signature') || '';
  try {
    await hear(text, signature);
    return json({ ok: true });
  } catch (e) {
    console.warn('[pay] hook:', why(e));
    return json({ error: 'failed' }, 400);
  }
}

export async function POST(req: Request, { params }: RouteContext<'/pay/[what]'>) {
  const { what } = await params;
  if (what === 'hook') return hook(req);
  if (!ours(req)) return json({ error: 'not yours' }, 403);
  try {
    if (!secret() || !(await maybeDb())) return json({ error: 'closed' }, 503);
    if (await crowded(req.headers, 'pay')) return json({ error: 'enough' }, 429);
    const jar = await cookies();
    let player = signed(jar.get(PLAYER)?.value, 'player');
    if (!player) jar.set(PLAYER, seal((player = randomUUID()), 'player'), { ...cookie, maxAge: 365 * 86400 });
    if (what === 'start') {
      if (!sells() || (dry() && !testing())) return json({ error: 'closed' }, 503); // nor for passengers who cannot talk
      const { here, city, ...asked } = z.object({ city: z.string().optional().catch(undefined).transform(cityOf), fine: z.literal(true).optional(), hours: z.number().optional(), cents: z.number().optional(), here: z.literal(true).optional() }).safeParse(await req.json().catch(() => null)).data || {}, pass = await gets(player, asked);
      if (!pass || (pass.fine && !(await settled()).fine)) return json({ error: 'gone' }, 410);
      if (await sold(player)) return json({ error: 'sold' }, 503); // as many hold a pass as the cities have room for: an admin's number
      if (await crowded(req.headers, 'till')) return json({ error: 'enough' }, 429); // each is a page at Stripe, and a place kept in the city
      const room = await reserve(player, city);
      if (!room) return json({ error: room === false ? 'full' : 'closed' }, 503); // nobody pays for a city that has no room for them
      return json(await checkout(player, pass, here, city)); // here: on a page of ours. A page from before that knew none says nothing of it
    }
    if (what === 'back') {
      const q = z.object({ id: z.string().max(300) }).safeParse(await req.json());
      if (!q.success) return json({ is: 'unknown' });
      if (await crowded(req.headers, 'code', 0)) return json({ error: 'enough' }, 429); // somebody is guessing
      const friend = friendly(q.data.id), bound = friend && (await bind(player, friend, 'typed', req.headers)); // five signs are of somebody who has sent them, and one field takes both
      const move = moving(q.data.id) && (await look(q.data.id, player)).is; // and six what somebody has on another device: that takes a page of its own, because of what it replaces
      const had = !!(await held(player)), is = bound ? (bound === 'ok' ? 'friend' : bound) : move ? (move === 'unknown' ? move : 'move') : await claim(q.data.id, player);
      if (is === 'unknown') await crowded(req.headers, 'code');
      if (is === 'often') await count({ 'pass:often': 1 });
      const got = is === 'ok' ? await brought(q.data.id, player, had).catch((e) => void console.warn('[pay] brought:', why(e))) : null; // it is theirs all the same
      return json({ is, ...(got && { got }) });
    }
    if (what === 'mail') { // the code, to another address than the one that Stripe has
      const q = z.object({ to: z.string().max(300) }).safeParse(await req.json().catch(() => null));
      return json({ is: q.success ? await more(player, q.data.to, req.headers) : 'bad' });
    }
    if (what === 'went') { // and where the first one went
      const q = z.object({ id: z.string().max(300) }).safeParse(await req.json().catch(() => null));
      return json({ to: q.success ? await went(player, q.data.id) : null });
    }
    return json({ error: 'no such thing' }, 404);
  } catch (e) {
    console.warn('[pay]', what, why(e));
    return json({ error: 'failed' }, 502);
  }
}
