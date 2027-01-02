// How many show the game live on Twitch right now, for the link on the front page and in the queue (src/game/streams.js).
// Twitch says so to whoever has an app there: TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET. How to get them: «Streams on Twitch» in docs/multiplayer.md. Without them there is no link.
// It is not in lib/, because all that is in there belongs to the city servers as well: they would change over for it.
import { key } from '../../lib/keys';
import { why } from '../../lib/why';

const GAME = '1007348378'; // «Tarifas» among the categories of Twitch: the number is in the address of its picture there
const FRESH = 120_000, PATIENCE = 5000; // milliseconds: between two questions, for all visitors together, and how long Twitch may take to answer

let live = 0, asked = -Infinity, token = '';

export const LOGIN = process.env.TWITCH_LOGIN || 'https://id.twitch.tv', API = process.env.TWITCH_API || 'https://api.twitch.tv'; // both can be another one, to try it all without Twitch (tools/twitch.ts)

export async function heard<T>(url: string, init: RequestInit): Promise<T | null> {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(PATIENCE), cache: 'no-store' });
  if (r.status === 401) return null; // the token is over: they are good for about two months
  if (!r.ok) throw new Error(`${new URL(url).pathname}: ${r.status}`);
  return await r.json() as T;
}
/** Something that Twitch tells anybody who has an app there. */
export async function helix<T>(path: string): Promise<T> {
  const id = key('TWITCH_CLIENT_ID'), secret = key('TWITCH_CLIENT_SECRET');
  for (let n = 0; id && secret && n < 2; n++) {
    token ||= (await heard<{ access_token?: string }>(`${LOGIN}/oauth2/token`, { method: 'POST', body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' }) }))?.access_token || '';
    if (!token) break;
    const said = await heard<T>(`${API}/helix/${path}`, { headers: { 'client-id': id, authorization: `Bearer ${token}` } });
    if (said) return said;
    token = '';
  }
  throw new Error('it does not take our key');
}
const ask = async () => (await helix<{ data?: { type?: string }[] }>(`streams?game_id=${GAME}&first=100`)).data?.filter((s) => s.type === 'live').length ?? 0;

/** Nobody waits for Twitch: this is what it said last, and when that is old it is asked again behind the visitor's back. If it does not answer, nobody streams. */
export function streamed(now = Date.now()): number {
  const id = key('TWITCH_CLIENT_ID'), secret = key('TWITCH_CLIENT_SECRET');
  if (!id || !secret) return 0;
  if (now - asked > FRESH) {
    asked = now;
    void ask().then((is) => void (live = is), (e) => ((live = 0), console.warn('[twitch]', why(e))));
  }
  return live;
}
