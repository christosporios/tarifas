// The streets, by name, in directions: the turns that come up most are recorded whole, «Δεξιά στη Σταδίου», in every voice. Of the others only the turn is heard, and the name is read.
import { FIRST, mapOf } from '../src/cities/signs.js';
import LARISSA_MADE from '../src/cities/larissa/turns-made.json';
import LARISSA from '../src/cities/larissa/turns.json';
import LONDON_MADE from '../src/cities/london/turns-made.json';
import LONDON from '../src/cities/london/turns.json';
import VOLOS_MADE from '../src/cities/volos/turns-made.json';
import VOLOS from '../src/cities/volos/turns.json';
import THESSALONIKI_MADE from '../src/cities/thessaloniki/turns-made.json';
import PATRA_MADE from '../src/cities/patra/turns-made.json';
import THESSALONIKI from '../src/cities/thessaloniki/turns.json';
import PATRA from '../src/cities/patra/turns.json';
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
    [[/25ης/, 'Εικοστής Πέμπτης'], [/28ης/, 'Εικοστής Ογδόης'], [/21ης/, 'Εικοστής Πρώτης'], [/12ου/, 'Δωδεκάτου'], [/3ου/, 'Τρίτου'], [/6ου/, 'Έκτου'], [/Αγιού/, 'Αγίου'], [/Όθωνος-/, 'Όθωνος '], [/&/, 'και'], [/ - /, ' ']],
    [[/25is|25th/, 'Twenty-fifth'], [/28is|28th/, 'Twenty-eighth'], [/21is|21st/, 'Twenty-first'], [/12ou/, 'Dodekatou'], [/3ou/, 'Tritou'], [/6ou/, 'Ektou'], [/-amalias/, ' Amalias'], [/Flemingk/, 'Fleming'], [/Olybiou/, 'Olympiou'], [/&/, 'and'], [/ - /, ' ']],
  ],
  thessaloniki: [
    [[/25ης/, 'Εικοστής Πέμπτης'], [/26ης/, 'Εικοστής Έκτης'], [/28ης/, 'Εικοστής Ογδόης'], [/30ής/, 'Τριακοστής'], [/17ης/, 'Δεκάτης Εβδόμης'], [/19ης/, 'Δεκάτης Ενάτης'], [/στη Γ['΄](?= Σεπτ)/, 'στην Τρίτης'], [/3ης|Γ['΄](?= Σεπτ)/, 'Τρίτης'], [/&/, 'και'], [/ - /, ' ']],
    [[/25th of March|25is Martiou/, 'Twenty-fifth of March'], [/G' Septemvriou|3rd Septemvríou/, 'Third of September'], [/26 Oktovriou/, 'Twenty-sixth of October'], [/28is Oktovriou/, 'Twenty-eighth of October'], [/30is Oktovriou/, 'Thirtieth of October'], [/&/, 'and'], [/ - /, ' '], [/[íï]/g, 'i'], [/á/g, 'a'], [/é/g, 'e'], [/ó/g, 'o'], [/ú/g, 'ou']],
  ],
  larissa: [
    [[/1ης(?= Μεραρχίας)/, 'Πρώτης'], [/23ης/, 'Εικοστής Τρίτης'], [/25ης/, 'Εικοστής Πέμπτης'], [/28ης/, 'Εικοστής Ογδόης'], [/31ης/, 'Τριακοστής Πρώτης'], [/4ου/, 'Τετάρτου'], [/ Ε΄/, ' Πέμπτου'], [/Ογλ(?=[ ,.]|$)/, 'Όγλ'], [/1η(?= Πάροδο)/, 'πρώτη'], [/2η(?= Πάροδο)/, 'δεύτερη'], [/3η(?= Πάροδο)/, 'τρίτη'], [/4η(?= Πάροδο)/, 'τέταρτη'], [/5η(?= Πάροδο)/, 'πέμπτη'], [/6η(?= Πάροδο)/, 'έκτη'], [/7η(?= Πάροδο)/, 'έβδομη'], [/ - /, ' ']],
    [[/1is Merarchias/, 'First Division Street'], [/23(is)? Noemvriou/, 'Twenty-third of November'], [/23(is)? Oktovriou/, 'Twenty-third of October'], [/25is Martiou/, 'Twenty-fifth of March'], [/28(is)? Oktovriou/, 'Twenty-eighth of October'], [/31(is)? Avgoustou/, 'Thirty-first of August'], [/ E['΄]/, ' the Fifth'], [/ - /, ' ']],
  ],
  volos: [
    [[/22ας/, 'Εικοστής Δευτέρας'], [/2ας/, 'Δευτέρας'], [/24ης/, 'Εικοστής Τετάρτης'], [/25ης/, 'Εικοστής Πέμπτης'], [/28ης/, 'Εικοστής Ογδόης'], [/54ου/, 'Πεντηκοστού Τετάρτου'], [/ΕΛΑΣ/, 'Ελάς'], [/Ογλ(?=[ ,.]|$)/, 'Όγλ'], [/1η/, 'πρώτη'], [/2η/, 'δεύτερη'], [/3η/, 'τρίτη'], [/ 5Α/, ' πέντε άλφα'], [/ 6Α/, ' έξι άλφα'], [/ 5(?=[,.]|$)/, ' πέντε'], [/ 6(?=[,.]|$)/, ' έξι'], [/ - /, ' ']],
    [[/22(as)? Maiou/, 'Twenty-second of May'], [/2(as)? Noemvriou/, 'Second of November'], [/24(is)? Iouliou/, 'Twenty-fourth of July'], [/25th of March|25(is)? Martiou/, 'Twenty-fifth of March'], [/28(is)? Oktovriou/, 'Twenty-eighth of October'], [/54(ou)? Syntagmatos E(las|LAS)/, 'Fifty-fourth Regiment'], [/Olybiou/, 'Olympiou'], [/Labraki/, 'Lambraki'], [/Cheiden/, 'Heyden'], [/(^| )Gk(?=[al])/, '$1G'], [/ 1i(?=[,.]|$)/, ' One'], [/ 2i(?=[,.]|$)/, ' Two'], [/ 3i(?=[,.]|$)/, ' Three'], [/ 5A/i, ' Five A'], [/ 6A/i, ' Six A'], [/ 5(?=[,.]|$)/, ' Five'], [/ 6(?=[,.]|$)/, ' Six'], [/ - /, ' ']],
  ],
  london: [
    [[/&/, 'και'], [/ - /, ' ']],
    [[/\bSt\.? (?=[A-Z])/, 'Saint '], [/&/, 'and'], [/ - /, ' ']],
  ],
};
export const aloud = (text: string, tourist = false, city: string = FIRST) => (mapOf(city) === FIRST ? [SAID, SAID_EN] : SAID_IN[mapOf(city)])[+tourist].reduce((t, [from, to]) => t.replace(from, to), text);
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
export const ELSEWHERE: Record<string, { lines: Line[]; made: Record<string, number> }> = { thessaloniki: { lines: lines(THESSALONIKI, 'thessaloniki'), made: THESSALONIKI_MADE }, patra: { lines: lines(PATRA, 'patra'), made: PATRA_MADE }, larissa: { lines: lines(LARISSA, 'larissa'), made: LARISSA_MADE }, volos: { lines: lines(VOLOS, 'volos'), made: VOLOS_MADE }, london: { lines: lines(LONDON, 'london'), made: LONDON_MADE } };
/** The same turn without the name, for when that comes too late. Of «Συνεχίζει η Σταδίου» nothing would be left. */
const plain = (text: string) => text.toLowerCase().match(/^(.+?) (στ[ηο]ν?|onto|along) /)?.[1] || '';

type Heard = [words: string, plain: string, recording: string, secs: number];
/** What a voice has recorded of them: words, words without the name, recording, seconds. */
export async function streets(who: string, city: string = FIRST): Promise<Heard[]> {
  const brought = (all: Line[], secs: Record<string, number>) => all.flatMap(ways).flatMap((w): Heard[] => (w.who === who && secs[w.id] ? [[w.text, plain(w.text), w.id + '.mp3', secs[w.id]]] : []));
  const map = mapOf(city);
  if (map !== FIRST) return ELSEWHERE[map] ? brought(ELSEWHERE[map].lines, ELSEWHERE[map].made) : [];
  const mine = STREETS.filter((l) => voices(l).includes(who)).map((l) => ({ ...l, by: [who] })), made = await recordings(mine), secs: Record<string, number> = MADE;
  return [
    ...mine.flatMap((l, i) => (made[i][who] ? [[l.el || l.en, plain(l.el || l.en), ...made[i][who]] as Heard] : [])),
    ...brought(SOUTHERN, secs),
  ];
}
