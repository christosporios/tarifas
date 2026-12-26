import { barred } from '@/lib/player';

/** What the pages of «Παίκτες» write beside the names of their tabs: how many are kept out now, if anybody is. */
export async function tabs() {
  const out = (await barred()).length;
  return out ? { '/admin/players/barred': out } : undefined;
}
