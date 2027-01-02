// The first days of a year: passengers wish the driver a good one, as they get in and as they leave. It ends by itself, after Epiphany.
// The server has the lines recorded (LATER in lib/prompts.ts); one that is not there yet is left out.
import { dayAt } from './season.js';

/** From the turn of the year to the end of 6 January, in Athens. */
export const newYear = (ms) => {
  const { m, d } = dayAt(ms);
  return m === 1 && d < 7;
};
/** How many of them do. */
export const MOST = 0.85;
/** After they have said where to. */
export const HELLOS = [
  ['Και καλή χρονιά!', 'And happy New Year!'], ['Χρόνια πολλά κιόλας.', 'And all the best, by the way.'], ['Καλή χρονιά να έχουμε.', 'A good year to us all.'], ['Χρόνια πολλά, με υγεία.', 'Best wishes, and good health.'], ['Καλή χρονιά, και καλές κούρσες!', 'Happy New Year, and good fares!'], ['Να μας πάει καλά ο καινούργιος χρόνος.', 'May the new year be kind to us.'],
];
/** In place of what they would say as they pay, by how the ride was. */
export const BYES = {
  great: [['Τέτοια διαδρομή, πρώτη φορά. Κρατήστε τα, και καλή χρονιά!', 'I have never had a ride like this. Keep it all, and happy New Year!'], ['Για τις γνώσεις σας. Χρόνια πολλά, και του χρόνου!', 'For your wisdom. All the best, and the same again next year!']],
  good: [['Ωραία τα είπαμε. Καλή χρονιά!', 'That was a good talk. Happy New Year!'], ['Για τον κόπο σας. Χρόνια πολλά, να είστε καλά!', 'For your trouble. All the best, take care!']],
  fine: [['Κρατήστε τα ρέστα, και καλή χρονιά!', 'Keep the change, and happy New Year!'], ['Ευχαριστώ πολύ. Χρόνια πολλά, και τα ρέστα δικά σας!', 'Thank you. All the best, and the change is yours!']],
  plain: [['Ευχαριστώ, και καλή χρονιά.', 'Thanks, and happy New Year.'], ['Να είστε καλά. Χρόνια πολλά!', 'Take care. All the best!']],
  poor: [['Επιτέλους. Καλή χρονιά, και πιο σιγά.', 'Finally. Happy New Year, and slow down.'], ['Φτάσαμε, δόξα τω Θεώ. Χρόνια πολλά.', 'We made it, thank God. All the best.']],
};
const SAME = [/χρόνια πολλά/i, /καλή χρονιά/i];
/** One that can be heard, and that is not what they have wished already, if there is another. can: whether it is recorded. */
export function wish(lines, can, said = '', dice = Math.random) {
  if (dice() >= MOST) return null;
  const all = lines.filter(can), other = all.filter(([el]) => !SAME.some((r) => r.test(el) && r.test(said))), from = other.length ? other : all;
  return from[Math.floor(dice() * from.length)] || null;
}
/** What the driver says to them, and wants to hear back. */
export const WISHES = /καλή χρονι[άα]|χρόνια πολλά|καλ[όή] (νέο )?(έτος|μήνα)|ευτυχισμένο|happy new year|και του χρόνου/i;
/** For those who answer in their own words. */
export const KNOWS = ' It is the first week of the new year. You have wished the driver a good one where that was due, so leave it alone, unless they wish you one: then wish it back in a few warm words of your own, not in the ones they used.';
