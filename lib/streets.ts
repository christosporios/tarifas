// The streets, by name, in directions: the turns that come up most are recorded whole, «Δεξιά στη Σταδίου», in every voice. Of the others only the turn is heard, and the name is read.
import { FIRST, mapOf } from '../src/cities/signs.js';
import THESSALONIKI_MADE from '../src/cities/thessaloniki/turns-made.json';
import THESSALONIKI from '../src/cities/thessaloniki/turns.json';
import { voices } from '../src/game/cast.js';
import { type Line, recordings, ways } from './spoken';
import MADE from './turns-made.json'; // which recordings came with the game, and their seconds: public/spoken, tools/street-voices.ts
import RING from './turns-ring.json'; // what comes on top round the places where shifts start
import SOUTH from './turns-south.json'; // and in the southern suburbs
import TURNS from './turns.json'; // the most common first: tools/turns.mjs

/** What a voice would misread. The map writes some names without their accent or with one too far to the left, and nobody says a number as it stands on the sign. */
const SAID: [RegExp, string][] = [
  [/25ης/, 'Εικοστής Πέμπτης'], [/34ου/, 'Τριακοστού Τετάρτου'], [/3ης/, 'Τρίτης'], [/28ης/, 'Εικοστής Ογδόης'], [/ Α['΄]/, ' Πρώτου'], [/ Β['΄]/, ' Δευτέρου'], [/&/, 'και'], [/ - /, ' '], [/Καρυάτιδων/, 'Καρυατίδων'], [/Πλούταρχου/, 'Πλουτάρχου'], [/Ντανζε/, 'Ντανζέ'], [/Χέυδεν/, 'Χέιδεν'],
  [/Αλέξανδρου/, 'Αλεξάνδρου'], [/Αδαμάντιου/, 'Αδαμαντίου'], [/Τιμoλέοντος/, 'Τιμολέοντος'], // with a Latin o on the map
], SAID_EN: [RegExp, string][] = [
  [/ II(?=[.,])/, ' the Second'], [/ I(?=[.,])/, ' the First'], [/34ou/, 'Thirty-fourth'], [/25th/, 'Twenty-fifth'], [/&/, 'and'], [/ - /, ' '], [/Mpotsari/, 'Botsari'], [/Aisxilou/, 'Aischylou'], [/Evaggel/, 'Evangel'], [/Afentoouli/, 'Afentouli'], [/Flemingk/, 'Fleming'], [/Papadopoulos Chr\./, 'Papadopoulou.'],
];
/** The same for the cities that came later, each with what its own map writes: Greek, English. Another list than that of Athens, whose recordings are named after what was read. */
const SAID_IN: Record<string, [RegExp, string][][]> = {
  patra: [
    [[/25ης/, 'Εικοστής Πέμπτης'], [/28ης/, 'Εικοστής Ογδόης'], [/21ης/, 'Εικοστής Πρώτης'], [/&/, 'και'], [/ - /, ' ']],
    [[/25is|25th/, 'Twenty-fifth'], [/28is|28th/, 'Twenty-eighth'], [/21is|21st/, 'Twenty-first'], [/&/, 'and'], [/ - /, ' ']],
  ],
  thessaloniki: [
    [[/25ης/, 'Εικοστής Πέμπτης'], [/26ης/, 'Εικοστής Έκτης'], [/28ης/, 'Εικοστής Ογδόης'], [/30ής/, 'Τριακοστής'], [/17ης/, 'Δεκάτης Εβδόμης'], [/19ης/, 'Δεκάτης Ενάτης'], [/στη Γ['΄](?= Σεπτ)/, 'στην Τρίτης'], [/3ης|Γ['΄](?= Σεπτ)/, 'Τρίτης'], [/&/, 'και'], [/ - /, ' ']],
    [[/25th of March|25is Martiou/, 'Twenty-fifth of March'], [/G' Septemvriou|3rd Septemvríou/, 'Third of September'], [/26 Oktovriou/, 'Twenty-sixth of October'], [/28is Oktovriou/, 'Twenty-eighth of October'], [/30is Oktovriou/, 'Thirtieth of October'], [/&/, 'and'], [/ - /, ' '], [/[íï]/g, 'i'], [/á/g, 'a'], [/é/g, 'e'], [/ó/g, 'o'], [/ú/g, 'ou']],
  ],
};
export const aloud = (text: string, tourist = false, city: string = FIRST) => (mapOf(city) === FIRST ? [SAID, SAID_EN] : SAID_IN[city])[+tourist].reduce((t, [from, to]) => t.replace(from, to), text);
const line = (text: string, tourist: boolean, city?: string): Line => {
  const read = aloud(text, tourist, city);
  return { el: tourist ? '' : text, en: tourist ? text : '', tourist, old: false, ...(read !== text && { aloud: read }) };
};
const lines = (turns: string[][], city?: string) => turns.flatMap(([el, en]) => [line(el, false, city), line(en, true, city)]);
/** In another order on every server: while two of them are up, after an update, they do not pay for the same one. */
export const STREETS: Line[] = lines(TURNS).map((l) => [Math.random(), l] as const).sort((a, b) => a[0] - b[0]).map((r) => r[1]);
/** Nobody records these on the server: whoever adds to them brings the recordings along. */
export const SOUTHERN: Line[] = [...new Map(lines([...SOUTH, ...RING]).map((l) => [l.el || l.en, l])).values()].filter((l) => !STREETS.some((s) => s.el === l.el && s.en === l.en));
/** A city that came later has one list, and all of it came with the game: src/cities/<id>/turns.json (tools/turns.mjs), and the seconds of each recording in turns-made.json (tools/street-voices.ts). */
export const ELSEWHERE: Record<string, { lines: Line[]; made: Record<string, number> }> = { thessaloniki: { lines: lines(THESSALONIKI, 'thessaloniki'), made: THESSALONIKI_MADE } };
/** The same turn without the name, for when that comes too late. Of «Συνεχίζει η Σταδίου» nothing would be left. */
const plain = (text: string) => text.toLowerCase().match(/^(.+?) (στ[ηο]ν?|onto|along) /)?.[1] || '';

type Heard = [words: string, plain: string, recording: string, secs: number];
/** What a voice has recorded of them: words, words without the name, recording, seconds. */
export async function streets(who: string, city: string = FIRST): Promise<Heard[]> {
  const brought = (all: Line[], secs: Record<string, number>) => all.flatMap(ways).flatMap((w): Heard[] => (w.who === who && secs[w.id] ? [[w.text, plain(w.text), w.id + '.mp3', secs[w.id]]] : []));
  if (mapOf(city) !== FIRST) return ELSEWHERE[city] ? brought(ELSEWHERE[city].lines, ELSEWHERE[city].made) : [];
  const mine = STREETS.filter((l) => voices(l).includes(who)).map((l) => ({ ...l, by: [who] })), made = await recordings(mine), secs: Record<string, number> = MADE;
  return [
    ...mine.flatMap((l, i) => (made[i][who] ? [[l.el || l.en, plain(l.el || l.en), ...made[i][who]] as Heard] : [])),
    ...brought(SOUTHERN, secs),
  ];
}
