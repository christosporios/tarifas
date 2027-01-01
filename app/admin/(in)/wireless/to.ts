// The way to the page of all that was said (said/page.tsx), at what somebody looks for.
import type { Talk } from '@/lib/moderate';

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
export const to = (o: Record<string, string | number>) => `/admin/wireless/said?${new URLSearchParams(Object.entries(o).filter(([, v]) => v).map(([k, v]) => [k, String(v)]))}#${o.on ? 'here' : 'log'}`;
/** What was said before and after it on the same channel of the same city: the others did not hear it. An admin is on all. */
export const around = (t: Pick<Talk, 'id' | 'at' | 'city' | 'channel'>) => to({ at: t.at, on: t.id, city: t.city, channel: t.channel });
/** The line that a link means (on). Claude knows a line by the first eight characters of its id, as the tools of lib/mcp.ts give them, and some links carry only those. */
export const meant = <T extends { id: string }>(lines: T[], on: string) => lines.find((t) => t.id === on) || (/^[\da-f]{8}$/.test(on) ? lines.find((t) => t.id.startsWith(on)) : undefined);
