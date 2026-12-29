// What this city adds to what is said in every city, and how it says the rest: src/cities/<id>/talk.js. For the game alone, the web is in no city.
import { TALK } from '#talk';
import { HERS } from './chat.js';

/** A line, [Greek, English], as this passenger says it here. swap: what is different here whoever says it, such as the name of the city. dialect: only from those who are at home here. */
export function told([el, en, ...more], R) {
  const { swap = {}, hers = {} } = TALK, dialect = { ...TALK.dialect, ...TALK.more.dialect }, line = (R.p.woman && (hers[el] ?? HERS[el])) || el, at = swap[line] ?? line;
  return [R.tourist || R.person?.away ? at : dialect[at] ?? at, swap[en] ?? en, ...more];
}
/** What somebody says by occasion, with what they say otherwise here. */
export const wording = (say, part) => ({ ...say, ...part });
