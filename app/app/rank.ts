// The cabs of the rank at /app, in the order in which they leave it.
import { MAIL } from '@/lib/site';

export type Stand = { id: string; name: string; says: string; file?: string; needs?: string };

/** An address only, and only over https: whatever else stands there by mistake is no button to download. */
const file = (url?: string) => (url && /^https:\/\/\S+$/.test(url) ? url : undefined);

/** files: where each app is to be downloaded from. One that has none waits. */
export const rank = (files: Record<string, string | undefined> = {}): Stand[] => [
  { id: 'mac', name: 'Mac', says: 'Πρώτο στη σειρά', file: file(files.mac), needs: 'Για Mac με M1 ή νεότερο και macOS 14. Θέλει 1\u00a0GB χώρο.' },
  { id: 'windows', name: 'Windows', says: 'Στο συνεργείο', file: file(files.windows) },
  { id: 'linux', name: 'Linux', says: 'Στο πλυντήριο', file: file(files.linux) },
  { id: 'android', name: 'Android', says: 'Κολλημένο στην Κηφισίας', file: file(files.android) },
  { id: 'iphone', name: 'iPhone', says: 'Περιμένει στο ΚΤΕΟ', file: file(files.iphone) },
];

const mail = (subject: string, ...lines: string[]) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
export const FAULTS = mail('Βλάβη στην εφαρμογή', 'Τι έκανα:', 'Τι έγινε:', '', 'Υπολογιστής ή κινητό:');
export const CALL = mail('Θέλω την εφαρμογή για Mac', 'Πείτε μου όταν βγει.', '', 'Mac:', 'Κούρσες που έχω κάνει:');
