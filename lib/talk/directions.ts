// The one text of a page that is read out in a voice that is lent (LENT in voices.ts): directions. Not the forms are known here but the words: those that directions are made of, in any order, and whole names of streets and places from our maps.
// A form with a word that is not among them is shown and not heard, and src/game/directions.test.js names the word.
import { CITIES } from '../../src/cities/all.js';
import { beside } from '../../src/game/asks.js';
import { PIECES, an, called } from '../../src/game/way.js';
import { onMaps } from '../share';

/** What src/game/way.js and fares.js say besides the pieces that are recorded. */
const MORE = 'στον στη στην στο συνεχίζει η ο οδό γωνία με πάρτε πρέπει να γυρίσουμε όπου μπορείτε κοντά είμαστε πολύ σιγά ούτε κι εγώ ξέρω';
const split = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').match(/[\p{L}\p{N}]+/gu) ?? [];

let words: Set<string> | undefined, names: Set<string>, longest = 0;
function learn() {
  const { streets, places } = onMaps(), roads = Object.values(CITIES).map((c) => c.roads);
  const said = [...[...streets].filter(Boolean).flatMap((n) => [n, called([n, n])[0], an(called([n, n])[0]).replace(/^\S+ /, '')]), ...[...places, ...roads.flatMap((r) => r.extra.map((p) => String(p[0])))].flatMap((p) => [p, p.split(',')[0]])].map(split);
  names = new Set(said.map((n) => n.join(' ')));
  longest = Math.max(...said.map((n) => n.length));
  words = new Set([MORE, ...PIECES.map((p) => p[0]), ...beside('', '').map((b) => b[0]), ...roads.flatMap((r) => r.towards.map((t) => t[0]))].flatMap(split));
}
/** Whether this is nothing but directions, in Greek. */
export function directs(text: string) {
  if (!words) learn();
  const all = split(text), fits = [true]; // up to each word
  all.forEach((w, i) => (fits[i + 1] = (fits[i] && words!.has(w)) || Array.from({ length: Math.min(longest, i + 1) }, (_, k) => i - k).some((from) => fits[from] && names.has(all.slice(from, i + 1).join(' ')))));
  return all.length > 0 && fits[all.length];
}
