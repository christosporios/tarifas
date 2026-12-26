// Which cities there are for whoever asks: the first one, those that an admin has opened, and for the admin also those that are still being built.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, FIRST, SIGNS } from '../src/cities/signs.js';
import { closed, lock } from './admin';
import { IDS, type Id, built, cityOf } from './city';
import { doors } from './doors';
import { cookie, seal, signed } from './guard';
import { handy } from './handy';
import { current, settled } from './settings';

// The admin's own cookie is only for /admin. This one says no more than that its owner may look at a city before it opens.
const NAME = 'tarifas_scout', DAYS = 30;
export async function letIn() {
  (await cookies()).set(NAME, seal(String(Date.now() + DAYS * 86400e3), lock('scout')), { ...cookie, maxAge: DAYS * 86400 });
}
export async function cities(): Promise<Id[]> {
  const jar = await cookies(), { open } = await current();
  const scout = process.env.NODE_ENV !== 'production' || (!closed() && +(signed(jar.get(NAME)?.value, lock('scout')) || 0) > Date.now());
  return IDS.filter((id) => id === FIRST || scout || open.includes(id));
}
/** Those in which everybody may drive, besides the first one: search engines and the guide (/odigos) speak of them. In its first hours, when it is only there for those with a pass, a city is not among them. */
export const opened = handy('opened', async () => {
  const more = built().filter((id) => id !== FIRST), set = await Promise.all(more.map((id) => settled(id)));
  return more.filter((id, i) => doors(id, set[i]) === 'all');
}, [] as Id[]);
export type Asked = Promise<Record<string, string | string[] | undefined>>;
/** From the start page of one city to that of another, with whatever else the address says, such as a code. */
export async function leadTo(id: Id, asked: Asked): Promise<never> {
  const said = new URLSearchParams(Object.entries(await asked).flatMap(([k, v]) => [v ?? []].flat().map((one) => [k, one]))).toString();
  redirect(SIGNS[id].path + (said && `?${said}`));
}
/** The one they last drove in, if they still may. */
export const last = async () => cityOf((await cookies()).get(COOKIE)?.value);

// ---- the panel is in one city at a time
const PANEL = 'tarifas_panel';
export const show = async (id: Id) => void (await cookies()).set(PANEL, id, { ...cookie, path: '/admin', maxAge: 365 * 86400 });
export async function shown(): Promise<Id> {
  const id = cityOf((await cookies()).get(PANEL)?.value);
  return built().includes(id) ? id : FIRST;
}
