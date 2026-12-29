// Calls the admin at once when something has happened on the wireless that a person should look at (lib/moderate.ts): somebody said that they are a child, somebody wanted to reach one outside of the game, several went for one driver, or somebody may mean to kill or badly hurt a real person. Seldom and short: a letter with the way to those lines in the panel, and never what was said or who it was.
import { SIGNS } from '../src/cities/signs.js';
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { enough } from './guard';
import { type Letter, button, carry, mails, mute, para, sheet } from './letters';
import type { Alarm } from './moderate';
import { CHILD } from './shield';
import { SITE } from './site';
import { why } from './why';

export const MOST = 6; // letters in a day: the hundred that we have are for buyers and their codes. As many again where somebody's life may be at stake, so that the others never use those up
const APART = 10 * 60e3; // of the same kind, in the same city
const SAYS: Record<Alarm, { is: string; done: string }> = {
  danger: { is: 'Οδηγός είπε ότι θα σκοτώσει ή θα χτυπήσει άνθρωπο', done: 'Δείτε την κουβέντα τώρα. Αν μοιάζει σοβαρό, καλέστε το 100. Σβήνεται σε 48 ώρες: κρατήστε την, αν τη χρειαστεί η αστυνομία.' },
  contact: { is: 'Ζητήθηκαν στοιχεία και στην κουβέντα είναι παιδί', done: 'Το παιδί δεν μιλάει πια στον ασύρματο, και όποιος ζήτησε ή έδωσε στοιχεία κόπηκε για λίγο ή προειδοποιήθηκε. Δείτε αν αξίζει κάτι παραπάνω.' },
  young: { is: `Οδηγός είπε ότι είναι ως ${CHILD} χρονών`, done: 'Δεν μιλάει πια στον ασύρματο και συνεχίζει να παίζει. Αν έγινε λάθος, πατήστε «Να ξαναμιλάει» στην κάρτα του.' },
  pack: { is: 'Πολλοί εναντίον ενός', done: 'Όσοι συμμετείχαν κόπηκαν.' },
};
export function letter(what: Alarm, city: string, at: number): Letter {
  const { is, done } = SAYS[what], to = `${SITE}/admin/wireless/said?${new URLSearchParams({ city, at: String(at) })}`, when = `${SIGNS[city as keyof typeof SIGNS].is}, ${new Date(at).toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}.`;
  return { subject: `Ασύρματος: ${is}`, text: `${is}\n${when}\n\n${done}\n\nΗ κουβέντα:\n${to}\n`, html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${is}</strong>`, `${para(`${when} ${done}`)}\n${button(to, 'Δείτε την κουβέντα')}`) };
}
const last = new Map<string, number>();
/** Writes to whoever was the first to have an account: that is who runs the game. Nobody waits for it, and what goes wrong here is nobody else's trouble. */
export async function warn(what: Alarm, city: string, at: number, { send = carry, can = mails }: { send?: typeof carry; can?: typeof mails } = {}): Promise<'sent' | 'failed' | 'many' | 'nobody'> {
  try {
    const key = `${what}@${city}`, [to] = can() ? await rows<{ email: string }>(sql`select email from accounts where role = 'admin' order by created_at limit 1`) : [];
    if (!to) return 'nobody';
    if (at - (last.get(key) ?? -Infinity) < APART || (await enough(what === 'danger' ? 'mail:danger' : 'mail:alarm', MOST))) return 'many';
    last.set(key, at);
    return await send(to.email, `alarm/${key}/${at}`, letter(what, city, at));
  } catch (e) {
    mute(why(e));
    return 'failed';
  }
}
