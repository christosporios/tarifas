// A door of its own: the page calls the machine of its city, and not the front, which then has nothing to pass on.
// On 29 Dec 2026 Caddy on the front took two of its eight processors for the traffic of four cities, and the kernel one more.
// The city is at another name than the game, so the cookie that says who somebody is does not get there. The web, which has it, gives the page a pass
// to show at that door. It says only who they are, as the cookie does: whether they may drive is the city's to say, at every call and while they drive.
import { seal, signed } from './guard';

const DAY = 86400e3;
/** The name of a city's own door: athens.city.tarifas.cab for a game at www.tarifas.cab. behind: the name that leads there through Cloudflare, athens-city.tarifas.cab, which then hides the machine and keeps a flood off it. Cloudflare's free certificate is good for one word before the name of the game and not for two, so it is another name. */
export const hostOf = (city: string, site: string, behind = false) => `${city}${behind ? '-' : '.'}city.${new URL(site).hostname.replace(/^www\./, '')}`;
/** For a day. After that the page asks for another, or calls by the front as before. */
export const pass = (player: string, now = Date.now()) => seal(`${player} ${now + DAY}`, 'door ');
/** Whose it is, if we gave it out and it is still good. */
export function passed(shown: string | null | undefined, now = Date.now()) {
  const [player, until] = (signed(shown || undefined, 'door ') || '').split(' ');
  return player && +until > now ? player : null;
}
