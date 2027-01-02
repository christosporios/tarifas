// Followers log in with Twitch, so that we know that they follow the streamer, and who they are if they are thrown out. We ask Twitch for two things, who they are and whether they follow this one channel, and then give its permission back: nothing of it is kept.
import { key } from '@/lib/keys';
import { SITE } from '@/lib/site';
import { why } from '@/lib/why';
import { API, LOGIN, heard, helix } from '../live/twitch';

const BACK = `${SITE}/twitch/back`; // has to stand among the addresses of our app at dev.twitch.tv, letter by letter
const keys = () => ({ client_id: key('TWITCH_CLIENT_ID') || '', client_secret: key('TWITCH_CLIENT_SECRET') || '' });
export const ready = () => !!(keys().client_id && keys().client_secret);

/** Where they are asked. state: comes back with them, and only whoever has our cookie with the same one goes on. */
export const door = (state: string) => `${LOGIN}/oauth2/authorize?${new URLSearchParams({ client_id: keys().client_id, redirect_uri: BACK, response_type: 'code', scope: 'user:read:follows', state })}`;

export type Who = { id: string; login: string; name: string };
/** Who has come back with this code, and whether they follow the channel with that number. null: Twitch does not know the code. */
export async function whois(code: string, channel: string | null): Promise<(Who & { follows: boolean }) | null> {
  const { client_id, client_secret } = keys(), got = await heard<{ access_token?: string }>(`${LOGIN}/oauth2/token`, { method: 'POST', body: new URLSearchParams({ client_id, client_secret, code, grant_type: 'authorization_code', redirect_uri: BACK }) });
  const token = got?.access_token;
  if (!token) return null;
  const ask = <T>(path: string) => heard<{ data?: T[] }>(`${API}/helix/${path}`, { headers: { 'client-id': client_id, authorization: `Bearer ${token}` } });
  try {
    const me = (await ask<{ id: string; login: string; display_name: string }>('users'))?.data?.[0];
    if (!me) return null;
    const follows = !!channel && channel !== me.id && !!(await ask<{ broadcaster_id: string }>(`channels/followed?user_id=${me.id}&broadcaster_id=${channel}`))?.data?.some((c) => c.broadcaster_id === channel);
    return { id: me.id, login: me.login.toLowerCase(), name: me.display_name || me.login, follows };
  } finally {
    void fetch(`${LOGIN}/oauth2/revoke`, { method: 'POST', body: new URLSearchParams({ client_id, token }), signal: AbortSignal.timeout(5000) }).catch((e) => console.warn('[twitch] revoke:', why(e)));
  }
}

const FRESH = 60_000, PATIENT = 4 * 60_000; // milliseconds: between two questions about one channel, and how long it has to be gone before we believe it: a stream that breaks off for a moment is back soon
const seen = new Map<string, { at: number; live: boolean; last: number }>();
/** Whether a channel is live. strict: now, and not only until a moment ago. If Twitch does not answer, it is as it was. */
export async function onAir(channel: string, strict = false, now = Date.now()) {
  const was = seen.get(channel);
  if (!was || strict || now - was.at > FRESH) {
    const live = await helix<{ data?: { type?: string }[] }>(`streams?user_id=${channel}`).then((r) => !!r.data?.some((s) => s.type === 'live'), (e) => (console.warn('[twitch] live:', why(e)), strict ? false : was?.live ?? true));
    seen.set(channel, { at: now, live, last: live ? now : was?.last ?? (strict ? 0 : now) });
  }
  const is = seen.get(channel)!;
  return is.live || (!strict && now - is.last < PATIENT);
}
