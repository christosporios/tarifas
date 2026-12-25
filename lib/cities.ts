// Which cities there are for whoever asks: the first one, those that an admin has opened, and for the admin also those that are still being built.
import { cookies } from 'next/headers';
import { COOKIE, FIRST } from '../src/cities/signs.js';
import { closed, lock } from './admin';
import { IDS, type Id, built, cityOf } from './city';
import { cookie, seal, signed } from './guard';
import { current } from './settings';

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
/** Those that everybody may see, besides the first one: search engines hear of them. */
export async function opened(): Promise<Id[]> {
  const { open } = await current();
  return built().filter((id) => id !== FIRST && open.includes(id));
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
