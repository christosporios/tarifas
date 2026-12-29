// The cabs of the rank at /app, in the order in which they leave it.
import type { Release } from '@/lib/releases';
import { MAIL } from '@/lib/site';
import { secure } from '@/src/apps.js';

export type Stand = { id: string; name: string; says: string; file?: string; version?: string; needs?: string };

/** out: the newest version of each app (lib/releases.ts). One that has none waits, and so does one whose address is no https: that is no button to download. */
export const rank = (out: Partial<Record<string, Pick<Release, 'version' | 'url'>>> = {}): Stand[] => ([
  { id: 'mac', name: 'Mac', says: 'Πρώτο στη σειρά', needs: 'Για Mac με M1 ή νεότερο και macOS 14. Θέλει 1\u00a0GB χώρο.' },
  { id: 'windows', name: 'Windows', says: 'Στο συνεργείο' },
  { id: 'linux', name: 'Linux', says: 'Στο πλυντήριο' },
  { id: 'android', name: 'Android', says: 'Κολλημένο στην Κηφισίας' },
  { id: 'ios', name: 'iPhone', says: 'Περιμένει στο ΚΤΕΟ' },
] satisfies Stand[]).map((s) => { const of = out[s.id]; return of && secure(of.url) ? { ...s, file: of.url, version: of.version } : s; });

const mail = (subject: string, ...lines: string[]) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
export const FAULTS = mail('Βλάβη στην εφαρμογή', 'Τι έκανα:', 'Τι έγινε:', '', 'Υπολογιστής ή κινητό:');
export const CALL = mail('Θέλω την εφαρμογή για Mac', 'Πείτε μου όταν βγει.', '', 'Mac:', 'Κούρσες που έχω κάνει:');
