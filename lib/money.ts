// What came in and what it cost, day by day, for /admin. Days are Athens days, amounts are euros. Nothing here is from the books of a bank: it follows from what was sold and used, and from the prices below and in lib/talk/prices.ts.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { today } from './guard';
import { LAST24, period } from './period';
import { PRICE } from './talk/prices';

const VOICE = 40; // dollars per million letters, for eleven_v4_turbo
/** Dollars for an hour of listening: every answer is written down twice, by scribe_v3_live and by scribe_v3, both with words to look out for. How long somebody spoke is only in the notes, so it follows from what they said: 14 letters for a second with the key down, measured on 24 December 2026. */
const EAR = 0.22 + 0.2 + 2 * 0.05, PACE = 14;
/** And for an hour of the drivers' wireless, written down once by scribe_v3, also with words to look out for, while it is being checked (lib/moderate.ts). */
const AIR = 0.2 + 0.05;
/** Dollars a month for the machine that everything runs on, and for the bucket at DigitalOcean Spaces with the nightly copies of its database (deploy/backup.sh): one price for up to 250 GB. The machine was made larger twice, the newest price first: 8 processors and 16 GB, before that 4 and 8. */
export const SERVER = [{ month: 128, since: '2026-12-27' }, { month: 64, since: '2026-12-26' }, { month: 32, since: '' }], COPIES = { month: 5, since: '2026-12-25' };
/** And for the plan at Resend, which carries our letters (lib/letters.ts). Until then it was the free one. */
export const EMAILS = { month: 20, since: '2026-12-28' };
/** And for the plan at ElevenLabs. Its credits come to about the same as VOICE and EAR, so it is not added to what was used: it is the least that a day costs, because credits that nobody uses are paid for too. */
export const PLAN = { month: 100, since: '2026-12-25' };
/** And for our own subscription to Claude. What the passengers say goes over the API and is paid for apart, so this comes on top of what was used. */
export const MAKING = { month: 200, since: '2026-12-28' };
/** Dollars for one euro. The European Central Bank had 1.0695 on 24 December 2026. */
export const RATE = 1.07;
/** Of every payment: the VAT that is in the price, which Stripe pays for us (that of Greece: hardly anybody buys from elsewhere). */
export const VAT = 0.24;
/** And what Stripe keeps, the newest first. Since the payments go to the company in the USA: 2.9% and 30 cents of a dollar for the card, 1.5% more because it is not an American one, 1% for changing the euros into dollars, and 3.5% for being the seller (lib/pay.ts). It bills that once a day, not payment by payment, and takes it out of the $2,500 that the company has free first, which are not counted here. Worked out from the bill for 1 January 2027, and it fits to the dollar. Before, 1.5% for a European card and 3.5% for being the seller. */
export const FEES = [{ each: 0.3 / RATE, part: 0.089, since: '2027-01-01T18:57+02:00' }, { each: 0.25, part: 0.05, since: '' }], FEE = FEES[0];
/** What Stripe kept of a payment, in euros. at: when it was made. */
export const took = (cents: number, at = new Date()) => { const { each, part } = at >= new Date(FEES[0].since) ? FEES[0] : FEES[1]; return each + (cents / 100) * part; };
/** The same of one in `passes`, in cents, and the part that is of the price: of 1 cent. */
const then = (of: (fee: (typeof FEES)[number]) => string) => sql.raw(`(case when passes.created_at >= '${FEES[0].since}'::timestamptz then ${FEES.map(of).join(' else ')} end)::float8`);
export const TOOK = then(({ each, part }) => `${each * 100} + passes.cents * ${part}`), PART = then(({ part }) => `${part}`);

/** What is left of a payment, in euros, after the VAT in it and what Stripe keeps. back: how many of the cents went back. The VAT in those comes back to us, but Stripe keeps all that it took of the payment. at: when it was made. */
export const kept = (cents: number, back = 0, at?: Date) => keptOf(cents, took(cents, at), back);
/** The same of many payments, with the cents of all of them together. stripe: what it kept of them, in euros. */
export const keptOf = (cents: number, stripe: number, back = 0) => (cents - back) / 100 / (1 + VAT) - stripe;
/** How many cents of a payment in `passes` are still ours. While a pass goes on only the difference to a lower price can have gone back (lib/rebates.ts). */
export const OURS = sql.raw(`(cents - case when refunded_at is null then coalesce(back, 0) else coalesce(back, cents) end)`);
/** The same of one that is there. */
export const gone = (p: { cents: number; back: number | null; refundedAt: Date | null }) => (p.refundedAt ? (p.back ?? p.cents) : (p.back ?? 0));
/** The payments of a day or an hour, for left(): those that did not go back and their cents, those of which something went back, and their cents. ours: what is still ours of both. less: how much of what went back was only the difference to a lower price, and the pass goes on. fees and lost: what Stripe kept of those that did not go back, and of the others, in cents. */
export const SUMS = sql`count(*) filter (where refunded_at is null)::int as sold, coalesce(sum(cents) filter (where refunded_at is null), 0)::int as cents, count(refunded_at)::int as undone, coalesce(sum(cents) filter (where refunded_at is not null), 0)::int as were, coalesce(sum(${OURS}), 0)::int as ours, coalesce(sum(back) filter (where refunded_at is null), 0)::int as less, coalesce(sum(${TOOK}) filter (where refunded_at is null), 0) as fees, coalesce(sum(${TOOK}) filter (where refunded_at is not null), 0) as lost`;
export type Sums = { sold: number; cents: number; undone: number; were: number; ours: number; less: number; fees: number; lost: number };
const COLUMNS = sql.raw(['sold', 'cents', 'undone', 'were', 'ours', 'less'].map((c) => `coalesce(p.${c}, 0)::int as ${c}`).concat(['fees', 'lost'].map((c) => `coalesce(p.${c}, 0)::float8 as ${c}`)).join(', '));

/** The letters that drivers said, by day, to go with the counts in `usage`. */
export const heard = sql`select (created_at at time zone 'Europe/Athens')::date as day, 'said:letters' as key, sum(length(text))::int as n from answers where not typed group by 1`;
/** What Claude and ElevenLabs took, in dollars. used: the counts of a day, by key. */
export const spent = (used: Record<string, number>) => ({
  claude: Object.entries(PRICE).reduce((sum, [what, price]) => sum + ((used['used:' + what] || 0) * price) / 1e6, 0),
  voice: ((used['used:voice-letters'] || 0) * VOICE) / 1e6 + ((used['said:letters'] || 0) / PACE / 3600) * EAR + ((used['used:air-ms'] || 0) / 3600e3) * AIR,
});

/** What the questions to Claude were for, and how many letters the voice service handled, over a period of days. `for` is already the Claude price in millionths of a dollar. `asked` and `letters` describe it and are not extra costs. `again` is a free replay from the cache. `since` is the first day these purpose rows were recorded. */
export type Purpose = { since: string | null; claude: { what: string; cost_euros: number; asked: number }[]; voice: { what: string; letters: number }[] };
export async function purposes(days: number): Promise<Purpose> {
  const [all, first] = await Promise.all([
    rows<{ what: string; kind: 'for' | 'asked' | 'letters'; n: number }>(sql`
      select substr(key, 10) as what, 'for' as kind, sum(n)::float8 as n from usage where key like 'used:for:%' and day > ${today} - ${days}::int group by 1
      union all select substr(key, 12), 'asked', sum(n)::float8 from usage where key like 'used:asked:%' and day > ${today} - ${days}::int group by 1
      union all select substr(key, 14), 'letters', sum(n)::float8 from usage where key like 'used:letters:%' and day > ${today} - ${days}::int group by 1`),
    rows<{ since: string | null }>(sql`select to_char(min(day), 'YYYY-MM-DD') as since from usage where key like 'used:for:%' or key like 'used:asked:%' or key like 'used:letters:%'`),
  ]), claude = new Map<string, { what: string; cost_euros: number; asked: number }>(), voice = new Map<string, number>();
  for (const { what, kind, n } of all) {
    if (kind === 'letters') voice.set(what, (voice.get(what) || 0) + n);
    else {
      const p = claude.get(what) || { what, cost_euros: 0, asked: 0 };
      if (kind === 'for') p.cost_euros += n / 1e6 / RATE;
      else p.asked += n;
      claude.set(what, p);
    }
  }
  return {
    since: first[0]?.since || null,
    claude: [...claude.values()].sort((a, b) => b.cost_euros - a.cost_euros || b.asked - a.asked || a.what.localeCompare(b.what)),
    voice: [...voice].map(([what, letters]) => ({ what, letters })).sort((a, b) => b.letters - a.letters || a.what.localeCompare(b.what)),
  };
}

/** Over how many days, today included, the price of an answer is taken. */
export const LATELY = 7;
/** What one answer of a passenger costs, in euros: all that Claude and ElevenLabs took in the last days, at the prices above, by the answers of those days. The questions from the news and the wireless between drivers are in it as well: nobody counts them apart, and they are little. Null: nobody has been answered in those days. */
export async function answer(): Promise<number | null> {
  const used = await rows<{ key: string; n: number }>(sql`
    select key, sum(n)::float8 as n from (select day, key, n from usage where key like 'used:%' union all ${heard} union all select (created_at at time zone 'Europe/Athens')::date, 'said', count(*)::int from answers group by 1) u
    where day > ${today} - ${LATELY}::int group by key`);
  const u = Object.fromEntries(used.map((r) => [r.key, r.n])), { claude, voice } = spent(u);
  return u.said ? (claude + voice) / RATE / u.said : null;
}

/** A day's part of what is paid by the month, in euros. */
const part = (month: number) => (month * 12) / 365 / RATE;
/** What the machine, the copies and the letters cost on a day, in euros. */
export const machine = (day: string) => part(SERVER.find((s) => day >= s.since)!.month + [COPIES, EMAILS].reduce((sum, { month, since }) => sum + (day >= since ? month : 0), 0));
/** What our subscription to Claude costs on a day, in euros, whatever was used. */
export const subscribed = (day: string) => (day >= MAKING.since ? part(MAKING.month) : 0);
/** What ElevenLabs costs on a day, in euros. dollars: what was used. */
export const voiced = (day: string, dollars: number) => Math.max(dollars / RATE, day >= PLAN.since ? part(PLAN.month) : 0);

/** sold: payments that hold, also those of which the difference to a lower price went back. paid: what players paid, without what went back to them. stripe: for the payments in sold. undone: how many payments went back, all or in part, and back: how much, both on the day of the payment, which may be long before. less: of back, what went to players whose pass goes on because it costs less now; those are not in undone. refunds: what those cost us, which is all that Stripe took of them and does not return. What their players' answers cost is in claude and voice, as everybody's. claude: what was used, and our subscription. voice: ElevenLabs, for speaking and for listening, at least the plan's part of the day. server: with the copies and the letters. */
export type Day = { day: string; sold: number; paid: number; vat: number; stripe: number; claude: number; voice: number; server: number; undone: number; back: number; less: number; refunds: number; profit: number };
/** What has been added up before (lib/sums.ts): the payments of each of the days, the first one first, and the letters that drivers said on each. */
export type Book = { sales: ({ day: string } & Sums)[]; letters: { day: string; n: number }[] };
/** The days one by one, or for 1 the last 24 hours by the hour (lib/period.ts). since: the first day of which we know anything. Those before it cost nothing here, but only because nobody has counted. */
export async function money(days: number, book?: Book): Promise<{ list: Day[]; since: string | null }> {
  if (days === LAST24) return hours(book);
  const [sales, went, since] = await Promise.all([
    book?.sales || rows<{ day: string } & Sums>(sql`
      select to_char(d, 'YYYY-MM-DD') as day, ${COLUMNS} from generate_series(${today} - ${days - 1}::int, ${today}, interval '1 day') d
      left join (select (created_at at time zone 'Europe/Athens')::date as at, ${SUMS} from passes where kind = 'paid' group by 1) p on p.at = d::date order by d`),
    used(days, book), first(),
  ]);
  return {
    since,
    list: sales.map(({ day, ...sums }) => {
      const dollars = went(day), known = since && day >= since;
      return left(day, sums, { claude: dollars.claude / RATE + (known ? subscribed(day) : 0), voice: known ? voiced(day, dollars.voice) : dollars.voice / RATE, server: known ? machine(day) : 0 });
    }),
  };
}
/** What was used on each of the last days, in dollars. */
async function used(days: number, book?: Book) {
  const counted = await rows<{ day: string; key: string; n: number }>(sql`select to_char(day, 'YYYY-MM-DD') as day, key, n from (select day, key, n from usage where key like 'used:%' ${book ? sql`` : sql`union all ${heard}`}) u where day > ${today} - ${days}::int`);
  const by = Map.groupBy([...counted, ...(book?.letters || []).map((l) => ({ ...l, key: 'said:letters' }))], (u) => u.day);
  return (day: string) => spent(Object.fromEntries((by.get(day) || []).map((u) => [u.key, u.n])));
}
const first = async () => (await rows<{ since: string | null }>(sql`
  select to_char(least((select min(day) from usage where key like 'used:%'), (select min((created_at at time zone 'Europe/Athens')::date) from passes where kind = 'paid')), 'YYYY-MM-DD') as since`))[0].since;
/** What is left of the payments of a day or an hour. */
function left(day: string, { sold, cents, undone, were, ours, less, fees, lost }: Sums, costs: Pick<Day, 'claude' | 'voice' | 'server'>): Day {
  const paid = ours / 100, vat = paid - paid / (1 + VAT), stripe = fees / 100, refunds = lost / 100;
  return { day, sold, paid, vat, stripe, ...costs, undone, back: (cents + were - ours) / 100, less: less / 100, refunds, profit: paid - vat - stripe - costs.claude - costs.voice - costs.server - refunds };
}
/** The last 24 hours. What was used is only counted by the day, so each of the two days is spread over its hours as its answers were, or evenly while it has none. The machine, the plan and the subscription cost as much as on a whole day. */
async function hours(book?: Book): Promise<{ list: Day[]; since: string | null }> {
  const { each, inside, name, of, start } = period(LAST24), date = (t: string) => sql.raw(`(${t} at time zone 'Europe/Athens')::date`), midnight = sql`(${date('g.at')}::timestamp at time zone 'Europe/Athens')`;
  const [list, went, since] = await Promise.all([
    rows<{ day: string; long: number; part: number } & Sums>(sql`
      with p as (select ${of('created_at')} as at, ${SUMS} from passes where kind = 'paid' and ${inside('created_at')} group by 1),
           a as (select ${of('created_at')} as at, count(*)::float8 as n from answers where ${inside('created_at')} group by 1),
           d as (select ${date('created_at')} as day, count(*)::float8 as n from answers where created_at >= ((${today} - 1)::timestamp at time zone 'Europe/Athens') group by 1),
           h as (select g.at, ${date('g.at')} as day, extract(epoch from least(g.at + interval '1 hour', now()) - greatest(g.at, ${start}))::float8 / 3600 as long, extract(epoch from least(${midnight} + interval '1 day', now()) - ${midnight})::float8 / 3600 as whole from ${each} g)
      select ${name('h.at')} as day, ${COLUMNS}, h.long, case when d.n > 0 then coalesce(a.n, 0) / d.n else h.long / greatest(h.whole, 0.001) end as part
      from h left join p on p.at = h.at left join a on a.at = h.at left join d on d.day = h.day order by h.at`),
    used(2, book), first(),
  ]);
  const spread = list.map((h) => { const all = went(h.day.slice(0, 10)); return { ...h, claude: all.claude * h.part, voice: all.voice * h.part }; });
  const voice = spread.reduce((sum, h) => sum + h.voice, 0), day = list.at(-1)!.day.slice(0, 10), all = since && day >= since ? voiced(day, voice) : voice / RATE;
  const fixed = (h: { day: string; long: number }, cost: (day: string) => number) => (since && h.day >= since ? (cost(h.day.slice(0, 10)) * h.long) / 24 : 0);
  return { since, list: spread.map((h) => left(h.day, h, { claude: h.claude / RATE + fixed(h, subscribed), voice: voice > 0 ? (h.voice / voice) * all : (h.long / 24) * all, server: fixed(h, machine) })) };
}
/** All of them together. */
export const total = (list: Day[]) => list.reduce((a, b) => (Object.fromEntries(Object.entries(a).map(([k, v]) => [k, k === 'day' ? '' : +v + +b[k as keyof Day]])) as Day), { day: '', sold: 0, paid: 0, vat: 0, stripe: 0, claude: 0, voice: 0, server: 0, undone: 0, back: 0, less: 0, refunds: 0, profit: 0 });
