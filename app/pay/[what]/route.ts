// Paying to be in the city at once. lib/pay.ts knows how; here is who may ask.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { banned } from '@/lib/bans';
import { reserve } from '@/lib/city';
import { maybeDb } from '@/lib/db';
import { held } from '@/lib/hours';
import { PLAYER, cookie, crowded, dry, ours, seal, signed } from '@/lib/guard';
import { secret } from '@/lib/keys';
import { DEAL, packed, reduced, wanted } from '@/lib/passes';
import { checkout, claim, hear, sells, soon, testing } from '@/lib/pay';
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
      const { here, answers, ...asked } = z.object({ fine: z.literal(true).optional(), hours: z.number().optional(), answers: z.number().optional(), cents: z.number().optional(), here: z.literal(true).optional() }).safeParse(await req.json().catch(() => null)).data || {};
      const pass = asked.hours === undefined && answers ? packed({ answers, cents: asked.cents }) : reduced(asked) ? (await soon(player)) === 0 && DEAL : wanted(asked); // a pass that comes with answers is known by its hours
      if (!pass || ('fine' in pass && pass.fine && !(await settled()).fine)) return json({ error: 'gone' }, 410);
      if (!('hours' in pass) && (await held(player))?.free !== false) return json({ error: 'over' }, 410); // without a pass they are good for nothing, and one that was given has new ones every day
      if (await crowded(req.headers, 'till')) return json({ error: 'enough' }, 429); // each is a page at Stripe, and a place kept in the city
      const room = 'hours' in pass ? await reserve(player) : !(await banned(player)); // whoever has a pass has a place, unless an admin keeps them out
      if (!room) return json({ error: room === false ? 'full' : 'closed' }, 503); // nobody pays for a city that has no room for them
      return json(await checkout(player, pass, here)); // here: on a page of ours. A page from before that knew none says nothing of it
    }
    if (what === 'back') {
      const q = z.object({ id: z.string().max(300) }).safeParse(await req.json());
      if (!q.success) return json({ is: 'unknown' });
      if (await crowded(req.headers, 'code', 0)) return json({ error: 'enough' }, 429); // somebody is guessing
      const is = await claim(q.data.id, player);
      if (is === 'unknown') await crowded(req.headers, 'code');
      return json({ is });
    }
    return json({ error: 'no such thing' }, 404);
  } catch (e) {
    console.warn('[pay]', what, why(e));
    return json({ error: 'failed' }, 502);
  }
}
