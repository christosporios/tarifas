// How the pages of the panel say numbers, amounts and times.
import type { Mode } from '@/lib/settings';

export const n1 = (v: number) => v.toLocaleString('el', { maximumFractionDigits: 1 });
/** A sum over cities of which some are silent: 163+, and – when all of them are. */
export const least = (n: number, silent: number, all: number) => (!silent ? n1(n) : silent < all ? `${n1(n)}+` : '–');
/** Whole euros without cents, as on the scale of a chart. */
export const euro = (v: number) => v.toLocaleString('el', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(v) ? 0 : 2 });
/** The same in a column, where they stand under one another. */
export const cents = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toLocaleString('el', { style: 'currency', currency: 'EUR' });
export const dayName = (iso: string) => new Date(iso + 'T12:00Z').toLocaleDateString('el', { weekday: 'short', day: 'numeric', month: 'short' });
export const at = (t: number, how: Intl.DateTimeFormatOptions) => new Date(t).toLocaleString('el', { timeZone: 'Europe/Athens', ...how });
export const CLOCK = { hour: '2-digit', minute: '2-digit', hour12: false } as const, DAY = { weekday: 'short', day: 'numeric', month: 'numeric' } as const;
/** How far back the pages of numbers can go, in days. 1 is the last 24 hours up to this minute, by the hour (lib/period.ts). */
export const SPANS = [1, 7, 14, 30, 90];
export const span = (days: number) => (days === 1 ? '24 ώρες' : `${days} μέρες`);
/** Until this time of day, or until the time from when the numbers are. Never torn apart at the end of a line. */
export const upTo = (t = Date.now()) => `ως\u00a0τις\u00a0${at(t, CLOCK)}`;
/** A number of the days before these. They end at this time of day too (lib/period.ts), as 24 hours do anyway. */
export const prior = (days: number, n: string, t?: number) => `πριν ${n}${days === 1 ? '' : `, ${upTo(t)}`}`;
/** What a chart of these days, or of the last 24 hours, says of each column (at) and writes under them (ends). */
export function along(list: { day: string }[]): { at: string[]; ends: string[] } {
  if (!list[0]?.day.includes(' ')) return { at: list.map((d) => dayName(d.day)), ends: list.map((d) => dayName(d.day).split(' ').slice(0, 2).join(' ')) };
  const parts = list.map((d) => d.day.split(' '));
  return { at: parts.map(([day, hour], i) => `${dayName(day)}, ${hour}–${parts[i + 1]?.[1] ?? 'τώρα'}`), ends: parts.filter((_, i) => i % 6 === 0).map(([, hour]) => `${hour.slice(0, 2)}:00`) };
}
/** Of the pages that can go back further. */
export const pick = (asked: unknown, of: readonly number[], or: number) => (of.includes(+(asked as string)) ? +(asked as string) : or);
/** So many seconds, in the two largest of days, hours and minutes that it has. */
export function long(seconds: number): string {
  const m = Math.max(1, Math.round(seconds / 60)), h = Math.floor(m / 60), d = Math.floor(h / 24), hours = (n: number) => (n === 1 ? '1 ώρα' : `${n} ώρες`);
  if (d) return `${d === 1 ? '1 μέρα' : `${d} μέρες`}${h % 24 ? ` και ${hours(h % 24)}` : ''}`;
  return h ? `${hours(h)}${m % 60 ? ` και ${m % 60}΄` : ''}` : m === 1 ? '1 λεπτό' : `${m} λεπτά`;
}
/** How long ago, from so many milliseconds. */
export const ago = (ms: number) => (ms < 60_000 ? 'λίγα δευτερόλεπτα' : long(ms / 1000));
/** Who may speak on the drivers' wireless in a city (lib/settings.ts), as its switch says it, from everybody to nobody. */
export const MODE: Record<Mode, string> = { open: 'Ανοιχτός', paid: 'Μόνο όσοι πλήρωσαν', closed: 'Κλειστός' };
/** What each channel of the wireless is for, in a word, as the drivers read it when they point at the switch (src/game/wireless.js). */
export const CHANNEL = { 1: 'Δουλειά', 2: 'Κουβέντα', 3: 'Ταρίφες' } as const;
