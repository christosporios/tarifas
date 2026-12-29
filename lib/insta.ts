// The private messages that people send to our account on Instagram, so that Claude can read and answer them (lib/mcp.ts). They stay at Instagram: each time they are asked for anew, and nothing of them is kept or logged here.
// The way in is INSTAGRAM_TOKEN. How to get one: «Messages on Instagram» in docs/multiplayer.md. There are two kinds. Since the autumn of 2026 a new app at Meta gets only those of «Unified login», which go to graph.facebook.com and as a rule never run out: nothing has to be done for them.
// The older kind, of «Instagram login», begins with IG, goes to graph.instagram.com and is good for 60 days. Used in time, a key can be exchanged for a fresh one. That is done here, about once a week while somebody reads, and the fresh one is sealed among the settings. Without any use for 60 days it is over, and a new one has to be made by hand.
import { createHash } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { settings } from '../db/schema';
import { db } from './db';
import { Refused } from './files';
import { key } from './keys';
import { seal, unseal } from './seal';
import { why } from './why';
import { INSTAGRAM as ACCOUNT } from '../src/game/follow.js';

const AT = 'https://graph.instagram.com', V = 'v26.0'; // Meta keeps a version for two years or so
const old = (token: string) => token.startsWith('IG'), api = (token: string) => `${old(token) ? AT : 'https://graph.facebook.com'}/${V}`;
const ROW = 'instagram', USE = 'our key for Instagram', DAY = 86400e3;
export const PAGE = 25, LATEST = 20; // conversations at once, and messages of one: of those Instagram gives out no more
export const OPEN = DAY, BYTES = 1000; // how long after somebody's last message Meta lets us answer it, and how long an answer may be: a Greek letter is two bytes


/** from: which INSTAGRAM_TOKEN this one comes from, as a hash: another one there begins anew. next: when to ask for a fresh one again. until: how long this one is good, once Meta has said so. */
type Kept = { from: string; token: string; next: number; until?: number };
async function pass(now: number): Promise<{ token: string; until?: number }> {
  const given = key('INSTAGRAM_TOKEN');
  if (!given) throw new Refused('Το Instagram δεν έχει συνδεθεί: λείπει το INSTAGRAM_TOKEN από τον διακομιστή.');
  if (!old(given)) return { token: given };
  const d = await db(), from = createHash('sha256').update(given).digest('base64url').slice(0, 16);
  const [row] = await d.select({ value: settings.value }).from(settings).where(eq(settings.key, ROW)), k = row?.value as Kept | undefined, had = k?.from === from ? unseal(k.token, USE) : null;
  const token = typeof had === 'string' ? had : given, last = typeof had === 'string' ? k! : null;
  if (last && now < last.next) return { token, until: last.until };
  // one that is not a day old yet is not exchanged: then it stays as it is until tomorrow
  const fresh = await get<{ access_token?: string; expires_in?: number }>(`${AT}/refresh_access_token`, { grant_type: 'ig_refresh_token' }, token).catch(() => null), got = !!fresh?.access_token;
  const is = { token: fresh?.access_token || token, until: got && fresh!.expires_in ? now + fresh!.expires_in * 1000 : last?.until };
  const value: Kept = { from, token: seal(is.token, USE), next: now + (got ? 7 : 1) * DAY, until: is.until };
  await d.insert(settings).values({ key: ROW, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: sql`now()` } });
  return is;
}

/** What Instagram has against it. code: its number for that. */
class Wrong extends Refused {
  constructor(readonly code: number, says: string) { super(says); }
}
async function get<T>(url: string, ask: Record<string, string>, token: string): Promise<T> {
  // the key goes along in the address, as Meta wants it: so no address is ever shown or logged
  return heard(await fetch(`${url}?${new URLSearchParams({ ...ask, access_token: token })}`, { signal: AbortSignal.timeout(15_000) }).catch((e: unknown) => { throw new Refused(`Το Instagram δεν απαντάει (${hide(why(e), token)}).`); }), token, 'δεν το έδωσε');
}
/** What it said to that. no: what it did, in case it did not want to. */
async function heard<T>(r: Response, token: string, no: string): Promise<T> {
  const said = await r.json().catch(() => null) as (T & { error?: { code?: number; message?: string } }) | null;
  if (r.ok && said && !said.error) return said;
  const code = said?.error?.code ?? 0;
  throw new Wrong(code, code === 190 ? 'Το Instagram δεν δέχεται πια το κλειδί. Χρειάζεται καινούργιο INSTAGRAM_TOKEN στον διακομιστή.' : `Το Instagram ${no} (${r.status}, ${code}): ${hide(said?.error?.message || '', token).slice(0, 300)}`);
}
const hide = (s: string, token: string) => s.replaceAll(token, '…').replaceAll(encodeURIComponent(token), '…');

type Link = { url?: string };
type Person = { id?: string; username?: string };
type Raw = {
  id: string; created_time?: string; from?: Person; message?: string; is_unsupported?: boolean;
  attachments?: { data?: { mime_type?: string; name?: string; file_url?: string; image_data?: Link; video_data?: Link }[] };
  shares?: { data?: { link?: string; name?: string }[] };
  story?: { mention?: { link?: string }; reply_to?: { link?: string } };
};
type Talk = { id: string; updated_time?: string; participants?: { data?: Person[] }; messages?: { data?: Raw[] } };
type Us = Person & { user_id?: string };

/** ours: from our account. parts: what came besides words, each with its address at Instagram, if there is one. Those of pictures are open to anybody for some days. */
export type Message = { at: number; ours: boolean; text: string; parts: { is: string; link?: string }[] };
/** who: the name of the other one, without @. waits: the last word is theirs. */
export type Conversation = { id: string; who: string | null; at: number; waits: boolean; last: Message | null };

const FEW = 'id,created_time,from,message,attachments{mime_type}', ALL = 'id,created_time,from,message,attachments{mime_type,name,file_url,image_data,video_data},shares{link,name},story,is_unsupported';
/** Asks for everything about the messages. Should Instagram no longer know one of these fields, it gives nothing at all (100), and then the few have to do. */
const asked = async <T>(url: string, fields: (of: string) => string, ask: Record<string, string>, token: string) => {
  const one = (of: string) => get<T>(url, { ...ask, fields: fields(of) }, token);
  return one(ALL).catch((e) => { if (e instanceof Wrong && e.code === 100) return one(FEW); throw e; });
};

const same = (p: Person | undefined, us: Us) => !!p && ((!!p.username && p.username === us.username) || (!!p.id && [us.id, us.user_id].includes(p.id)));
function message(m: Raw, us: Us): Message {
  const files = (m.attachments?.data ?? []).map((a) => {
    const kind = a.mime_type || '', link = a.image_data?.url || a.video_data?.url || a.file_url;
    return { is: a.image_data || kind.startsWith('image/') ? 'picture' : a.video_data || kind.startsWith('video/') ? 'video' : kind.startsWith('audio/') ? 'voice' : 'file', link };
  });
  const posts = (m.shares?.data ?? []).map((s) => ({ is: 'post', link: s.link })), { mention, reply_to: about } = m.story ?? {};
  const parts = [...files, ...posts, ...(mention ? [{ is: 'their story with us in it', link: mention.link }] : []), ...(about ? [{ is: 'answer to our story', link: about.link }] : []), ...(m.is_unsupported ? [{ is: 'something that only the app shows' }] : [])];
  return { at: Date.parse(m.created_time ?? '') || 0, ours: same(m.from, us), text: m.message ?? '', parts };
}
function conversation(t: Talk, us: Us): Conversation & { all: Message[] } {
  const all = (t.messages?.data ?? []).map((m) => message(m, us)).sort((a, b) => a.at - b.at), last = all.at(-1) ?? null;
  return { id: t.id, who: t.participants?.data?.find((p) => !same(p, us))?.username ?? null, at: Date.parse(t.updated_time ?? '') || last?.at || 0, waits: !!last && !last.ours, last, all };
}
/** Our account. at: what stands for it in an address. A key of the newer kind belongs to our business at Meta, which may have other accounts too: so it is looked for by its name. */
async function me(token: string): Promise<Us & { at: string }> {
  if (old(token)) return { ...await get<Us>(`${api(token)}/me`, { fields: 'id,user_id,username' }, token), at: 'me' };
  const { data = [] } = await get<{ data?: Us[] }>(`${api(token)}/me/assigned_instagram_accounts`, { fields: 'id,username', limit: '100' }, token), us = data.find((a) => a.username === ACCOUNT);
  if (!us?.id) throw new Refused(`Το κλειδί του Instagram δεν είναι για το @${ACCOUNT}. Φτιάξτε άλλο INSTAGRAM_TOKEN και διαλέξτε αυτόν τον λογαριασμό.`);
  return { ...us, at: us.id };
}

/** The conversations, the latest first. after: from the page before. Those among the requests in which nothing has happened for 30 days Instagram leaves out. */
export async function conversations(after?: string, now = Date.now()) {
  const { token, until } = await pass(now), us = await me(token);
  const page = await asked<{ data?: Talk[]; paging?: { next?: string; cursors?: { after?: string } } }>(`${api(token)}/${us.at}/conversations`, (of) => `id,updated_time,participants,messages.limit(1){${of}}`, { platform: 'instagram', limit: String(PAGE), ...(after && { after }) }, token);
  const list: Conversation[] = (page.data ?? []).map((t) => { const { all, ...c } = conversation(t, us); return c; }).sort((a, b) => b.at - a.at);
  return { us: us.username ?? null, until, list, after: page.paging?.next ? page.paging.cursors?.after : undefined };
}
/** One of them: its latest messages in the order in which they were written. */
export async function messages(id: string, now = Date.now()) {
  const { token } = await pass(now);
  const [us, t] = await Promise.all([me(token), asked<Talk>(`${api(token)}/${encodeURIComponent(id)}`, (of) => `id,updated_time,participants,messages.limit(${LATEST}){${of}}`, {}, token)]);
  const { all, last, ...c } = conversation(t, us);
  return { ...c, list: all };
}

/** Until when we may still answer: a day from their last message. Without one among those that Instagram gives out, not at all. */
export const until = (list: Message[]) => { const last = list.findLast((m) => !m.ours); return last?.at ? last.at + OPEN : 0; };
/** Answers in a conversation that somebody else has begun. Whom it goes to is read from the conversation itself, so that nobody is written to who has not written to us. */
export async function reply(id: string, words: string, now = Date.now()) {
  const text = words.trim(), long = Buffer.byteLength(text);
  if (!text) throw new Refused('Το μήνυμα είναι άδειο.');
  if (long > BYTES) throw new Refused(`Το μήνυμα είναι μεγάλο: ${long} byte, και το Instagram παίρνει ως ${BYTES}. Κάθε ελληνικό γράμμα είναι δύο.`);
  const { token } = await pass(now);
  const [us, t] = await Promise.all([me(token), get<Talk>(`${api(token)}/${encodeURIComponent(id)}`, { fields: `id,updated_time,participants,messages.limit(${LATEST}){${FEW}}` }, token)]);
  const { all, last, who } = conversation(t, us), others = (t.participants?.data ?? []).filter((p) => !same(p, us)), to = others[0]?.id;
  if (others.length !== 1 || !to) throw new Refused('Δεν βρέθηκε σε ποιον να πάει η απάντηση. Απαντήστε από την εφαρμογή.');
  if (until(all) <= now) throw new Refused('Πέρασαν 24 ώρες από το τελευταίο τους μήνυμα, και το Instagram δεν αφήνει πια να απαντήσουμε από εδώ. Απαντήστε από την εφαρμογή.');
  if (last?.ours && last.text.trim() === text) throw new Refused('Αυτό το έχουμε στείλει ήδη: είναι το τελευταίο μήνυμα της συζήτησης.');
  const r = await fetch(`${api(token)}/${us.at}/messages`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ recipient: { id: to }, message: { text } }), signal: AbortSignal.timeout(15_000) })
    .catch((e: unknown) => { throw new Refused(`Το Instagram δεν απάντησε (${hide(why(e), token)}), και το μήνυμα ίσως έφυγε. Διαβάστε τη συζήτηση πριν το ξαναστείλετε.`); });
  await heard(r, token, 'δεν το έστειλε');
  return { who };
}
