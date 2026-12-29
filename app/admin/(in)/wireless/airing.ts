// Which cities the pages of the wireless call. Not in lib/: a change there starts every city server anew (`made` in deploy/up.sh).
import { type Id, built, state } from '@/lib/city';
import { doors } from '@/lib/doors';
import { settled } from '@/lib/settings';

/** Those whose wireless somebody can hear: all that are open, also while their server is silent, and one that is not open yet only if it has a server that answers.
    Otherwise a page of /admin would call a city that is not there, and say for ever that it is connecting. */
export async function airing(ids = built(), open = async (id: Id) => doors(id, await settled(id)) !== 'off', runs = async (id: Id) => !!(await state(id))): Promise<Id[]> {
  const are = await Promise.all(ids.map(async (id) => (await open(id)) || runs(id)));
  return ids.filter((_, i) => are[i]);
}
