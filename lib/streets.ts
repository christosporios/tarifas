// The streets, by name, in directions: the turns that come up most are recorded whole, «Δεξιά στη Σταδίου», in every voice. Of the others only the turn is heard, and the name is read.
import { voices } from '../src/game/cast.js';
import { type Line, recordings } from './spoken';
import TURNS from './turns.json'; // the most common first: tools/turns.mjs

/** What a voice would misread. The map writes some names without their accent or with one too far to the left, and nobody says a number as it stands on the sign. */
const SAID: [RegExp, string][] = [
  [/3ης/, 'Τρίτης'], [/28ης/, 'Εικοστής Ογδόης'], [/ Α['΄]/, ' Πρώτου'], [/ Β['΄]/, ' Δευτέρου'], [/&/, 'και'], [/Καρυάτιδων/, 'Καρυατίδων'], [/Πλούταρχου/, 'Πλουτάρχου'], [/Ντανζε/, 'Ντανζέ'], [/Χέυδεν/, 'Χέιδεν'],
], SAID_EN: [RegExp, string][] = [[/ II(?=[.,])/, ' the Second'], [/ I(?=[.,])/, ' the First'], [/&/, 'and']];
const line = (text: string, tourist: boolean): Line => {
  const aloud = (tourist ? SAID_EN : SAID).reduce((t, [from, to]) => t.replace(from, to), text);
  return { el: tourist ? '' : text, en: tourist ? text : '', tourist, old: false, ...(aloud !== text && { aloud }) };
};
/** In another order on every server: while two of them are up, after an update, they do not pay for the same one. */
export const STREETS: Line[] = TURNS.flatMap(([el, en]) => [line(el, false), line(en, true)]).map((l) => [Math.random(), l] as const).sort((a, b) => a[0] - b[0]).map((r) => r[1]);
/** The same turn without the name, for when that comes too late. Of «Συνεχίζει η Σταδίου» nothing would be left. */
const plain = (text: string) => text.toLowerCase().match(/^(.+?) (στ[ηο]ν?|onto|along) /)?.[1] || '';

/** What a voice has recorded of them: words, words without the name, recording, seconds. */
export async function streets(who: string): Promise<[string, string, string, number][]> {
  const mine = STREETS.filter((l) => voices(l).includes(who)).map((l) => ({ ...l, by: [who] })), made = await recordings(mine);
  return mine.flatMap((l, i) => (made[i][who] ? [[l.el || l.en, plain(l.el || l.en), ...made[i][who]] as [string, string, string, number]] : []));
}
