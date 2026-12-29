// The way to the page of all that was said (said/page.tsx), at what somebody looks for.
import type { Talk } from '@/lib/moderate';

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
export const to = (o: Record<string, string | number>) => `/admin/wireless/said?${new URLSearchParams(Object.entries(o).filter(([, v]) => v).map(([k, v]) => [k, String(v)]))}#${o.on ? 'here' : 'log'}`;
/** What was said before and after it on the same channel of the same city: the others did not hear it. 0: an admin who was heard on all. */
export const around = (t: Pick<Talk, 'id' | 'at' | 'city' | 'channel'>) => to({ at: t.at, on: t.id, city: t.city, channel: t.channel });
