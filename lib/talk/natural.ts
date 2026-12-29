// The voice reads every letter that is written, and Greek is not said as it is written: «στην πρίζα» is «στη μπρίζα» to everybody, and «στον χάρτη» is «στο χάρτη». So the voices, recorded or live, are given it the way it is said. What stands on the screen stays as it is.
import { foreign, LATIN } from './foreign';

const LETTER = 'Α-Ωα-ωΆ-Ώά-ώϊϋΐΰ';
/** Before these they lose their last letter, and what follows is voiced. */
const VOICED: Record<string, string> = { κ: 'γκ', π: 'μπ', τ: 'ντ' };
/** «τον» and «έναν» are also him, and there the ν is what tells him from it: «τον βλέπω» is not «το βλέπω». So before a verb it stays, unless the next sound swallows it anyway. */
const VERB = /(ω|ώ|εις|είς|ει|εί|ουμε|ούμε|ετε|είτε|άτε|ουν|ούν|άει|άς|άμε|άνε|ησα|ισα|αψα|εψα|ασα|ησε|ισε|αψε|εψε|ασε|ηκα|ηκε|ηκαν|αμε|ατε|αν|νε)$/;
const HARD = /^[κπ]τ/; // «στην Πτολεμαίων»: nobody can voice only the first of these
const HIM = /^(τον|έναν|αυτόν|εκείνον)$/i;
const WORDS = 'τον|την|στον|στην|έναν|δεν|μην|αυτόν|αυτήν|εκείνον|εκείνην';
const FIRST = new RegExp(`(?<![${LETTER}])(${WORDS}) (?=([${LETTER}]+))`, 'giu');
const OTHER = new RegExp(`(?<![${LETTER}])(των|εκατόν) (?=([${LETTER}]+))`, 'giu');
/** What a word may do to the next one, or to the one before: a line in pieces is never cut between them. */
const OPEN = new RegExp(`(?<![${LETTER}${LATIN}])(?:\\[[^\\]]*|(?:(?:${WORDS}|των|εκατόν|από|και|σε|με|για|το|τα|θα|να|που|δύο) )*[${LETTER}${LATIN}]*)$`, 'iu');

const before = (words: string, next: string) => new RegExp(`(?<![${LETTER}])(${words}) (?=(?:${next}))`, 'giu'), END = `(?![${LETTER}])`;
/** Words that lose a vowel to the next one when people talk among themselves: «απ’ την Αθήνα», «το ’χω», «κι εγώ». Names stay whole: «Λιοσίων και Αγίου Μελετίου». */
const TALK: [RegExp, string][] = [
  [before('από', `(?:το|τον|την|τη|τα|τις|τους)${END}`), '’ '],
  [before('σε', `(?:αυτ(?:ό|ή|ά|ές|ούς|όν|ήν)|έναν?|εμένα|εσένα|εμάς|εσάς|όλ(?:ο|η|α|ους|ες)|άλλ(?:ο|η|α|ους|ες|ον|ην))${END}`), '’ '],
  [before('με', `(?:έ(?!ξι|ντεκα)|είπ|αυτ(?:ό|ή|ά|ές|ούς|όν|ήν)${END}|εμένα|εσένα)`), '’ '],
  [before('για', `αυτ(?:ό|ή|ά|ές|ούς|όν|ήν)${END}`), '’ '],
];
const AND = new RegExp(`(?<![${LETTER}])και (?=[αεηιουωάέήίόύώ])`, 'gu'), AND_FIRST = new RegExp(`(?<![${LETTER}])Και (?=[αεηιουωάέήίόύώ])`, 'gu');
const HAVE = new RegExp(`(?<=(?<![${LETTER}])(?:το|τα|θα|να|που) )(?:έ(?=χ|ρθ)|εί(?=χ|ναι${END}|μαι${END}|σαι${END}|στε${END}|π[αε]))`, 'giu');
const HERE = new RegExp(`(?<=(?<![${LETTER}])από )ε(δώ|κεί)${END}`, 'giu');
const COUNT: Record<string, string> = { επτά: 'εφτά', οκτώ: 'οχτώ', εννέα: 'εννιά', δεκαεπτά: 'δεκαεφτά', δεκαοκτώ: 'δεκαοχτώ', δεκαεννέα: 'δεκαεννιά', επτακόσια: 'εφτακόσια', οκτακόσια: 'οχτακόσια' };
const NUMBER = new RegExp(`(?<![${LETTER}])(?:${Object.keys(COUNT).join('|')})${END}`, 'giu');
/** «δυο ώρες», but «τις δύο» and «δύο και μισή». */
const TWO = new RegExp(`(?<![${LETTER}])(δ)ύο (?=(?!(?:και|κι|με|σε|στ[οηα]ν?|στις|στους|τοις|από|για|ή|παρά)${END})[α-ωά-ώ])`, 'giu');
/** How something is to be said, «[out of breath]», is for the voice service alone. */
const TAG = /\[[a-z ]+\]/g;
const like = (was: string, now: string) => (was[0] === was[0].toLowerCase() ? now : now[0].toUpperCase() + now.slice(1));

function talk(text: string) {
  for (const [r, end] of TALK) text = text.replace(r, (_, w: string) => w.slice(0, -1) + end);
  return text.replace(AND, 'κι ').replace(AND_FIRST, 'Κι ').replace(HAVE, '’').replace(HERE, (_, w: string) => (w === 'δώ' ? 'δω' : 'κει'));
}

/** One line, as it is said. careful: by somebody who swallows nothing (CAREFUL in voices.ts). */
export function natural(text: string, careful = false) {
  const tags: string[] = [], bare = text.replace(TAG, (t) => (tags.push(t), '\u0001'));
  const words = foreign(bare).replace(NUMBER, (w) => like(w, COUNT[w.toLowerCase()])).replace(TWO, '$1υο ');
  return (careful ? words : talk(words)).replace(OTHER, (all, word: string, next: string) => {
    const low = next.toLowerCase(), voiced = VOICED[low[0]] && !/^(μπ|ντ|γκ|τζ|τσ)/.test(low) && !HARD.test(low);
    if (next.length > 1 && next === next.toUpperCase()) return all;
    return voiced ? word.slice(0, -1) + ' \0' : /^εκ/i.test(word) && !/^[αεηιουωάέήίόύώ]/.test(low) ? word.slice(0, -1) + ' ' : all;
  }).replace(FIRST, (all, word: string, next: string) => {
    const low = next.toLowerCase();
    if (/^[αεηιουωάέήίόύώϊϋΐΰ]/.test(low) || low === 'και' || (next.length > 1 && next === next.toUpperCase())) return all; // ΚΤΕΛ is read by its letters
    const said = word.slice(0, -1) + ' ';
    if (low.startsWith('τσ')) return said + '\0'; // «στη Τζιμισκή»
    if (VOICED[low[0]] && !/^(μπ|ντ|γκ|τζ)/.test(low) && !HARD.test(low)) return said + '\0';
    return HIM.test(word) && VERB.test(low) ? all : said;
  }).replace(/\0(τσ)/giu, (_, c: string) => c[0] + 'ζ').replace(new RegExp(`\\0([${LETTER}])`, 'gu'), (_, c: string) => {
    const v = VOICED[c.toLowerCase()];
    return c === c.toLowerCase() ? v : v[0].toUpperCase() + v[1];
  }).replace(/\u0001/g, () => tags.shift()!);
}

/** The same for a line that comes piece by piece: what is not yet sure waits for the next piece, a word or two. */
export function naturally(careful = false) {
  let rest = '';
  return {
    more(bit: string) {
      const all = rest + bit, at = OPEN.exec(all)!.index;
      rest = all.slice(at);
      return natural(all.slice(0, at), careful);
    },
    end() {
      const last = natural(rest, careful);
      rest = '';
      return last;
    },
  };
}
