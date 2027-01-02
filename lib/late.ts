// How long the live voices of the passengers keep drivers waiting. On 1 January 2027 a streamer was the first to notice that they were late.
// It is counted in two places. Here, as the sound comes from ElevenLabs, and by the pages, as the drivers hear it: that evening all was well here, and a fifth of what they heard was late or torn, because the way from our server to Cloudflare in Athens lost packets.
// Each copy of the web adds up its lines and writes them down every minute (app/talk/line.ts tells it how each went). When many are late the first admin gets one letter for as long as it lasts, and the first page of /admin says so.
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { voices } from '../db/schema';
import { type Range, stretch } from './crowd';
import { db, maybeDb, rows } from './db';
import { enough } from './guard';
import { type Letter, button, carry, mails, mute, para, sheet } from './letters';
import { SITE } from './site';
import { why } from './why';

/** wait: milliseconds from its last written word until the first sound, null: none came. broke: it stopped in the middle. open: how many this copy had open, with this one. refused: the service did not take it, or its line broke before any sound. */
export type Told = { wait: number | null; broke: boolean; open: number; refused: boolean };
export const SLOW = 2000; // milliseconds: from here on a line is late
const MINUTE = 60e3, WITHIN = 5, CALM = 10; // minutes that are looked at: for whether it is bad, and for whether it is over
const FEW = 40; // lines: with fewer nobody can tell
const BAD = 0.1, WELL = 0.04; // which part is late, silent or broken. On a good evening it is about one in a hundred
const MOST = 6; // letters in a day, whatever happens

export type Minute = { n: number; slow: number; silent: number; broke: number; ms: number; open: number; refused: number; heard: number; behind: number; torn: number; lag: number };
/** n to refused: as it came to us. heard to lag: as the pages had it: voices, those that began late, those with a hole in the middle, and milliseconds from the first word until the voice, together. */
const none = (): Minute => ({ n: 0, slow: 0, silent: 0, broke: 0, ms: 0, open: 0, refused: 0, heard: 0, behind: 0, torn: 0, lag: 0 });
let sum = none(), since = 0;
/** One line more. Nobody waits for it, and what goes wrong here is nobody else's trouble. */
export function told({ wait, broke, open, refused }: Told, now = Date.now()) {
  since ||= now;
  sum.n++;
  if (wait === null) sum.silent++;
  else (sum.ms += wait), wait > SLOW && sum.slow++;
  if (broke) sum.broke++;
  if (refused) sum.refused++;
  sum.open = Math.max(sum.open, open);
  turn(now);
}
/** The same as a page tells it, out of its notes (lib/log.ts). Anybody can send us some, so one report counts for a few voices only. What the driver spoke over says nothing. */
const Heard = z.tuple([z.number(), z.literal('answer'), z.object({ first: z.number(), voice: z.number(), cut: z.undefined().optional(), sound: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional() })]);
const EACH = 12, LONGEST = 30e3, HOLE = 150; // voices of one report, milliseconds that one can have been late, and milliseconds without sound from which on one hears it
export function heard(notes: unknown[], now = Date.now()) {
  const all = notes.flatMap((n) => Heard.safeParse(n).data?.[2] ?? []).slice(0, EACH);
  if (!all.length) return;
  since ||= now;
  for (const { first, voice, sound } of all) {
    const lag = Math.min(LONGEST, Math.max(0, voice - first));
    sum.heard++, (sum.lag += lag);
    if (lag > SLOW) sum.behind++;
    if (sound && sound[3] > HOLE) sum.torn++;
  }
  turn(now);
}
function turn(now: number) {
  if (now - since < MINUTE) return;
  const m = sum;
  (sum = none()), (since = now);
  void (async () => { if (await maybeDb()) await note(m), await watch(); })().catch((e) => console.warn('[voices]', why(e)));
}
export async function note(m: Minute, now = Date.now()) {
  const add = (col: 'n' | 'slow' | 'silent' | 'broke' | 'ms' | 'refused' | 'heard' | 'behind' | 'torn' | 'lag') => sql`${voices[col]} + excluded.${sql.identifier(col)}`;
  await (await db()).insert(voices).values({ ...m, ms: Math.round(m.ms), lag: Math.round(m.lag), at: new Date(Math.floor(now / MINUTE) * MINUTE) })
    .onConflictDoUpdate({ target: voices.at, set: { n: add('n'), slow: add('slow'), silent: add('silent'), broke: add('broke'), ms: add('ms'), open: sql`greatest(${voices.open}, excluded.open)`, refused: add('refused'), heard: add('heard'), behind: add('behind'), torn: add('torn'), lag: add('lag') } });
}

/** refused: lines that ElevenLabs did not take, or that broke before any sound. Scale lets an account have 105 open at once and turns away the next one (their docs, 1 Jan 2027). late: which part was late or silent. broke: which part stopped in the middle. wait: milliseconds on average. Null: nobody was spoken to. heard, behind, torn, lag: the same as the drivers heard it: how many, which part was late, which part had holes, and milliseconds on average. */
export type Lately = { n: number; late: number | null; broke: number | null; wait: number | null; open: number; refused: number; heard: number; behind: number | null; torn: number | null; lag: number | null };
const SUMS = sql.raw(`coalesce(sum(n), 0)::int as n, (sum(slow + silent)::float8 / nullif(sum(n), 0))::float8 as late, (sum(broke)::float8 / nullif(sum(n), 0))::float8 as broke, (sum(ms)::float8 / nullif(sum(n - silent), 0))::float8 as wait, coalesce(max(open), 0)::int as open, coalesce(sum(refused), 0)::int as refused, coalesce(sum(heard), 0)::int as heard, (sum(behind)::float8 / nullif(sum(heard), 0))::float8 as behind, (sum(torn)::float8 / nullif(sum(heard), 0))::float8 as torn, (sum(lag)::float8 / nullif(sum(heard), 0))::float8 as lag`);
export const lately = async (minutes = 15, now = Date.now()) => (await rows<Lately>(sql`select ${SUMS} from voices where at > ${new Date(now - minutes * MINUTE).toISOString()}::timestamptz and at <= ${new Date(now).toISOString()}::timestamptz`))[0];
export type Stretch = Lately & { from: number };
export async function past(days: Range): Promise<Stretch[]> {
  const { start, step } = stretch(days);
  const list = await rows<Lately & { i: number }>(sql`select floor((extract(epoch from at) * 1000 - ${start}::float8) / ${step}::float8)::int as i, ${SUMS} from voices where at >= ${new Date(start).toISOString()}::timestamptz group by 1 order by 1`);
  return list.map(({ i, ...m }) => ({ from: start + i * step, ...m }));
}

/** Which part is bad, as it comes to us and as it is heard. Of too few nobody can tell: null. */
const ours = (l: Lately) => (l.n < FEW ? null : Math.max(l.late || 0, l.broke || 0)), theirs = (l: Lately) => (l.heard < FEW ? null : Math.max(l.behind || 0, l.torn || 0));
/** Whether they already come to us late. If not, and they are heard late, it is the way from us to the drivers. */
export const early = (l: Lately) => (ours(l) || 0) < BAD;

/** Since when the voices have been bad, if they still are. */
export const bad = async (): Promise<number | null> => (await rows<{ since: number }>(sql`select (value ->> 'since')::float8 as since from settings where key = 'voices' and value ->> 'over' is null`))[0]?.since ?? null;
const clock = (t: number) => new Date(t).toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function letter(l: Lately, now: number): Letter {
  const is = 'Οι φωνές των πελατών αργούν', of = (v: number | null) => `${Math.round((v || 0) * 100)}%`, to = `${SITE}/admin/system`;
  const says = `Στις ${clock(now)}, μέσα σε ${WITHIN} λεπτά, ${l.heard ? `οι οδηγοί άκουσαν ${l.heard} απαντήσεις: το ${of(l.behind)} άργησε πάνω από ${SLOW / 1000} δευτερόλεπτα και το ${of(l.torn)} κόπηκε στη μέση. ` : ''}Από την ElevenLabs ήρθαν ${l.n}: το ${of(l.late)} άργησε ή δεν ήρθε, και το ${of(l.broke)} κόπηκε.${l.refused ? ` Δεν δέχτηκε ${l.refused}.` : ''}`;
  const then = `${early(l) ? 'Σε εμάς έρχονται στην ώρα τους, άρα φταίει μάλλον ο δρόμος από τον διακομιστή μας ως τους παίκτες. Δείτε στην Cloudflare πόσο περιμένει τον διακομιστή μας, ανά πόλη της.' : 'Αργούν ήδη από την ElevenLabs. Δείτε αν έχει βλάβη, και αν φτάσαμε το όριό της για φωνές την ίδια στιγμή.'} Άλλο γράμμα δεν έρχεται όσο κρατάει.`;
  return { subject: is, text: `${is}\n\n${says}\n\n${then}\n\n${to}\n`, html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${is}</strong>`, `${para(says)}\n${para(then)}\n${button(to, 'Δείτε το σύστημα')}`) };
}
/** Looks at the last minutes, and writes to whoever was the first to have an account once they are bad. If the letter could not be sent, the next minute tries once more. */
export async function watch(now = Date.now(), { send = carry, can = mails }: { send?: typeof carry; can?: typeof mails } = {}): Promise<'well' | 'sent' | 'failed' | 'many' | 'nobody' | 'told'> {
  const l = await lately(WITHIN, now), worst = Math.max(ours(l) || 0, theirs(l) || 0);
  if (worst < BAD) {
    const calm = await lately(CALM, now);
    const all = [ours(calm), theirs(calm)].filter((p) => p !== null);
    if (all.length && Math.max(...all) < WELL) await rows(sql`update settings set value = value || ${JSON.stringify({ over: now })}::jsonb, updated_at = now() where key = 'voices' and value ->> 'over' is null returning key`);
    return 'well';
  }
  const fresh = JSON.stringify({ since: now });
  await rows(sql`insert into settings (key, value) values ('voices', ${fresh}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now() where settings.value ->> 'over' is not null returning key`);
  const [to] = can() ? await rows<{ email: string }>(sql`select email from accounts where role = 'admin' order by created_at limit 1`) : [];
  if (!to) return 'nobody';
  const [first] = await rows<{ since: number }>(sql`update settings set value = value || ${JSON.stringify({ told: now })}::jsonb where key = 'voices' and value ->> 'told' is null returning (value ->> 'since')::float8 as since`); // of all copies that find out together only one gets this
  if (!first) return 'told';
  if (await enough('mail:voices', MOST)) return 'many';
  const went = await send(to.email, `voices/${first.since}`, letter(l, now)).catch((e) => (mute(why(e)), 'failed' as const));
  if (went === 'failed') await rows(sql`update settings set value = value - 'told' where key = 'voices' returning key`);
  return went;
}
/** What somebody should look at, in words, as worries() in lib/box.ts. */
export const slow = (since: number | null, l: Lately): string[] => {
  const of = (v: number | null) => `${Math.round((v || 0) * 100)}%`;
  return since === null ? [] : [`the live voices of the passengers have been bad since ${clock(since)}. Over the last 15 minutes drivers heard ${l.heard}: ${of(l.behind)} began more than ${SLOW / 1000} s late and ${of(l.torn)} had holes. ElevenLabs sent us ${l.n}: ${of(l.late)} late or never, ${of(l.broke)} broke off${l.refused ? `, and it did not take ${l.refused}` : ''}. ${early(l) ? 'They come to us in time, so look at the way from our server to the drivers: how long Cloudflare waits for our front, by its places' : 'They are late from ElevenLabs on'}`];
};
