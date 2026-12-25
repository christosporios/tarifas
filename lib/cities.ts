// Which cities there are for whoever asks: the first one, those that an admin has opened, and for the admin also those that are still being built.
import { cookies } from 'next/headers';
import { COOKIE, FIRST, SIGNS, isCity } from '../src/cities/signs.js';
import { closed, lock } from './admin';
import { cookie, seal, signed } from './guard';
import { current } from './settings';

export type Id = keyof typeof SIGNS;
export const IDS = Object.keys(SIGNS) as Id[];
/** What somebody says about where they are. Anything else is the first city: so is a page from before there were others. */
export const city = (said: unknown): Id => (typeof said === 'string' && isCity(said) ? (said as Id) : FIRST);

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
/** The one they last drove in, if they still may. */
export const last = async () => city((await cookies()).get(COOKIE)?.value);
