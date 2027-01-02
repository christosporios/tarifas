// For looking up words, whatever their accents and capitals: «ελα» finds «Έλα».
import { type SQL, sql } from 'drizzle-orm';

export const bare = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('el').replaceAll('ς', 'σ');

// the same in the database, whose own lower() does not know Greek everywhere. Accents that stand alone are left out: they come last and nothing is there to take their place
const GREEK = Array.from({ length: 0x3cf - 0x386 }, (_, i) => String.fromCharCode(0x386 + i)).filter((c) => bare(c) !== c && bare(c).length === 1), FROM = GREEK.join('') + '\u0301\u0308', TO = GREEK.map(bare).join('');
const asked = (q: string) => bare(q).split(/\s+/).filter(Boolean);
/** A text as bare() makes it. */
export const plain = (text: SQL): SQL => sql`lower(translate(${text}, ${FROM}, ${TO}))`;
/** That every word of q is somewhere in it. */
export const holds = (text: SQL, q: string): SQL => sql.join([sql`true`, ...asked(q).map((w) => sql`strpos(${plain(text)}, ${w}) > 0`)], sql` and `);

/** A text in pieces, for a page that shows where the words are: every second one is found. */
export function found(text: string, q: string): string[] {
  const letters = [...text.normalize('NFC')], plain = letters.map((c) => [...bare(c)][0] ?? ' ').join(''), hit = letters.map(() => false), out = [''];
  if (plain.length !== letters.length) return [text]; // with a sign that is two letters long to JavaScript the places would not be right
  for (const w of asked(q)) for (let at = plain.indexOf(w); at >= 0; at = plain.indexOf(w, at + 1)) hit.fill(true, at, at + w.length);
  letters.forEach((c, i) => (hit[i] === (out.length % 2 === 0) ? (out[out.length - 1] += c) : out.push(c)));
  return out;
}
