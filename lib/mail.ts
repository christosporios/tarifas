// What goes out by email. Resend carries it, and without RESEND_API_KEY nothing here does anything.
// The code of a pass, to whoever has just paid for it: a browser forgets, and the page inside another app is not opened twice. The address is the one they have given to Stripe, or another that they type here because that one was wrong. It goes to Resend, and is neither kept nor logged here.
// And the links into /admin, for those who have an account there: what they say is in lib/accounts.ts.
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { passes } from '../db/schema';
import * as FINE from '../src/game/fine.js';
import { lasts, says } from '../src/game/lasts.js';
import { shown } from './codes';
import { db } from './db';
import { count, crowded, enough, sign } from './guard';
import { held } from './hours';
import { AGAIN, FAINT, type Letter, address, button, carry, mails, mute, para, sheet } from './letters';
import { OFTEN, typed } from './pay';
import { NAME, SITE } from './site';
import { why } from './why';

/** Opens «Έχω κωδικό» with the code in it. Unlike the link in codes.ts it does not take the pass by itself: programs open the links of a letter before people do, and the pass would leave the cab of whoever has just paid. And what stands behind a # is sent to nobody. */
export const link = (code: string) => `${SITE}/#code=${shown(code)}`;

export type Bought = { id: string; code: string; fine: boolean; hours: number; until: Date };
const greek = (o: Intl.DateTimeFormatOptions, t: Date) => t.toLocaleString('el', { timeZone: 'Europe/Athens', ...o });

/** The letter itself. Nothing in it comes from the buyer. */
export function letter({ code, fine, hours, until }: Bought): Letter {
  const it = shown(code), to = link(code), end = `${greek({ day: 'numeric', month: 'long' }, until)}, ${greek({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, until)}`;
  const what = `${fine ? `${FINE.NAME}: ` : ''}${lasts(hours)} με κουβέντα και χωρίς ουρά${fine ? `, ${FINE.BRIEF}` : ''}.`, much = `Έχει ${says(hours)} πελατών. Αν τελειώσουν, οδηγείτε χωρίς κουβέντα.`, ends = `Ισχύει ως: ${end} (ώρα Ελλάδας).`;
  const here = 'Εκεί που πληρώσατε παίζετε ήδη και δεν χρειάζεται να κάνετε τίποτα. Ο κωδικός είναι για άλλη συσκευή, ή αν τον ξεχάσει ο browser σας.';
  const one = 'Δουλεύει σε ένα ταξί τη φορά. Αν τον δώσετε στον κουνιάδο σας, οδηγεί εκείνος.', moves = `Το πάσο αλλάζει συσκευή ή browser ως ${OFTEN} φορές τη μέρα.`, slip = 'Η απόδειξη έρχεται χωριστά, από τη Stripe. Για ό,τι άλλο, απαντήστε σε αυτό το email.';
  return {
    subject: `Ο κωδικός σας: ${it}`,
    text: [NAME, it, `${what}\n${ends}\n${much}`, here, `Ανοίξτε το παιχνίδι με τον κωδικό:\n${to}`, `${one}\n${moves}`, slip].join('\n\n') + '\n',
    html: sheet(`<span style="font-size:14px;font-weight:600">Ο κωδικός σας</span><br><strong style="font-size:38px;line-height:1.2;font-weight:900;white-space:nowrap">${it}</strong>`, `${para(`<strong>${what}</strong><br>${ends}<br>${much}`)}${para(here)}
${button(to, 'Παίξτε σε άλλη συσκευή')}
${para(`${one}<br>${moves}`)}${para(slip, FAINT)}`),
  };
}

/** Sends the code. Whoever has paid never waits for this. Should the server stop between two tries, the letter is lost. */
export async function post(to: string | null | undefined, p: Bought, waits = AGAIN) {
  if (!mails()) return;
  try {
    const is = to ? await carry(to, `code/${p.id}`, letter(p), waits) : 'none';
    if (!to) mute('Stripe has no address');
    await count({ [`mail:${is}`]: 1 });
  } catch (e) {
    mute(why(e));
  }
}

/** Where the letter with the code of this payment went, for whoever has just made it: only Stripe's form has seen what they typed, so they can look at it once more only after they have paid. Null if it is not theirs any more, or nothing went out. */
export async function went(player: string | null, id: string, ask = typed): Promise<string | null> {
  if (!mails() || !player || !/^cs_[a-z]+_\w{10,250}$/.test(id)) return null;
  const [p] = await (await db()).select({ who: passes.playerId, back: passes.refundedAt }).from(passes).where(eq(passes.id, id));
  return p?.who === player && !p.back ? ask(id, player) : null;
}

export const MORE = 3; // letters a day with the code of one pass to an address that was typed here: two slips and a good one. Whoever has not paid sends none, and nothing in it is theirs to write
const SOON = [0, 2e3]; // milliseconds before each try: somebody is looking at the page
export type Sent = 'sent' | 'failed' | 'enough' | 'bad' | 'none';
/** The code of what they have paid for once more, to an address that they type. bad: that is no address. none: they have nothing they paid for. enough: too often today, from this pass or from where they are. */
export async function more(player: string | null, text: string, h: Headers, waits = SOON): Promise<Sent> {
  const to = address(text);
  if (!to) return 'bad';
  const has = await held(player);
  if (!mails() || !has || has.free) return 'none';
  const [p] = await (await db()).select().from(passes).where(eq(passes.id, has.id));
  if (!p?.code || !p.until) return 'none';
  if (await crowded(h, 'letter')) return 'enough';
  if (await enough(`player:letter:${sign(`letter ${p.id}`)}`, MORE)) return 'enough'; // the id of a payment opens the pass, so it stands nowhere else
  const is = await carry(to, `more/${randomUUID()}`, letter({ id: p.id, code: p.code, fine: p.fine, hours: p.hours, until: p.until }), waits);
  await count({ [`mail:more-${is}`]: 1 });
  return is;
}
