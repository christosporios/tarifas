// The accounts from which the AI is paid, at Anthropic and at TypeSafe. Neither says how much is left to whoever has only a key, so we learn that one is empty when it refuses. Then the first admin gets a letter, one for as long as it lasts however many cities and lines run into it, and the first page of /admin says so until somebody answers again.
// Apart from ranDry in lib/guard.ts, which gives passes their time back: passengers answer without TypeSafe, only not as well. What is left at ElevenLabs can be read, see lib/credits.ts.
import { sql } from 'drizzle-orm';
import { maybeDb, rows } from './db';
import { enough } from './guard';
import { type Letter, button, carry, mails, mute, para, sheet } from './letters';
import { SITE } from './site';
import { why } from './why';

export type Account = 'claude' | 'jev';
/** since: of the first refusal. last: of the last one that was written down. */
export type Spent = { of: Account; since: number; last: number };
export const AT: Record<Account, string> = { claude: 'Anthropic', jev: 'TypeSafe' };
/** What does not work meanwhile, for the letter and for the first page. */
export const MEANS: Record<Account, string> = {
  claude: 'Κανένας πελάτης δεν απαντάει, και όσα λένε οι οδηγοί στον ασύρματο δεν τα ελέγχει κανείς. Τα πάσα παίρνουν πίσω τον χρόνο τους.',
  jev: 'Όσο έχει χρήματα η Anthropic, οι πελάτες απαντούν και ο ασύρματος ελέγχεται, αλλά κοστίζει περισσότερο. Λείπουν οι γρήγορες αντιδράσεις των πελατών, τα αστέρια και ο έλεγχος για πολλούς εναντίον ενός.',
};
/** Where one sees what to do first: what nobody has checked, or the radio. */
export const WHERE: Record<Account, string> = { claude: '/admin/wireless/said?only=unchecked', jev: '/admin/wireless' };

const EACH = 60e3; // so often a process writes the same thing down: there are hundreds of answers in that time
const CALM = 10 * 60e3; // without a refusal: with a few cents left a small question is answered while a large one is not
const MOST = 6; // letters in a day, whatever happens

const clock = (t: number) => new Date(t).toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function letter(of: Account, since: number): Letter {
  const is = `Τελείωσαν τα χρήματα στην ${AT[of]}`, says = `Από τις ${clock(since)} δεν μας απαντάει. ${MEANS[of]}`, then = `Βάλτε χρήματα στον λογαριασμό μας στην ${AT[of]}. Το παιχνίδι το καταλαβαίνει μόνο του σε λίγα λεπτά.`, to = SITE + WHERE[of];
  return { subject: is, text: `${is}\n\n${says}\n\n${then}\n\n${to}\n`, html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${is}</strong>`, `${para(says)}\n${para(then)}\n${button(to, of === 'claude' ? 'Δείτε τι δεν ελέγχθηκε' : 'Δείτε τον ασύρματο')}`) };
}

type With = { send?: typeof carry; can?: typeof mails };
/** It has refused for want of money. The letter goes to whoever was the first to have an account. If it could not be sent, the next refusal tries once more. */
export async function refused(of: Account, now = Date.now(), { send = carry, can = mails }: With = {}): Promise<'sent' | 'failed' | 'many' | 'nobody' | 'told'> {
  const then = sql`${new Date(now).toISOString()}::timestamptz`;
  await rows(sql`insert into spent (account, since, last) values (${of}, ${then}, ${then}) on conflict (account) do update set
    since = case when spent.over is null then spent.since else excluded.since end, told = case when spent.over is null then spent.told end, last = greatest(spent.last, excluded.last), over = null returning account`);
  const [to] = can() ? await rows<{ email: string }>(sql`select email from accounts where role = 'admin' order by created_at limit 1`) : [];
  if (!to) return 'nobody';
  const [first] = await rows<{ since: number }>(sql`update spent set told = ${then} where account = ${of} and told is null returning (extract(epoch from since) * 1000)::float8 as since`); // of all who find out together only one gets this
  if (!first) return 'told';
  if (await enough('mail:spent', MOST)) return 'many';
  const went = await send(to.email, `spent/${of}/${first.since}`, letter(of, first.since)).catch((e) => (mute(why(e)), 'failed' as const));
  if (went === 'failed') await rows(sql`update spent set told = null where account = ${of} returning account`);
  return went;
}
/** It has answered. */
export const answered = (of: Account, now = Date.now()) => rows(sql`update spent set over = ${new Date(now).toISOString()}::timestamptz where account = ${of} and over is null and last < ${new Date(now - CALM).toISOString()}::timestamptz returning account`);
/** Which of them are empty now. */
export const spent = () => rows<Spent>(sql`select account as of, (extract(epoch from since) * 1000)::float8 as since, (extract(epoch from last) * 1000)::float8 as last from spent where over is null order by since`);

const wrote = new Map<string, number>();
/** For services() in lib/talk/services.ts: after each answer and each refusal. Nobody waits for it, and what goes wrong here is nobody else's trouble: a city may start before the main machine has brought the table. */
export function credit(of: Account, empty: boolean) {
  const what = `${of} ${empty}`, now = Date.now();
  if (now - (wrote.get(what) ?? -Infinity) < EACH) return;
  wrote.set(what, now);
  void (async () => { if (await maybeDb()) await (empty ? refused(of, now) : answered(of, now)); })().catch((e) => console.warn('[spent]', why(e)));
}
