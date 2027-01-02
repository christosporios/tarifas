// What people play on, as the browser says it in src/game/record.js, and under which name the panel has it.
export const SYSTEMS = ['Windows', 'Mac', 'Linux', 'Chromebook', 'Xbox', 'iPhone', 'iPad', 'Android', 'other'] as const;
export type System = (typeof SYSTEMS)[number];
const SAYS: Record<string, System> = { Macintosh: 'Mac', CrOS: 'Chromebook' };

/** Null: the notes are switched off, or the page is from before it was asked. touch: an iPad calls itself a Mac, and no Mac is played with thumbs. */
export function systemOf(says: string | undefined, touch: boolean): System | null {
  if (!says) return null;
  const is = SAYS[says] || SYSTEMS.find((s) => s === says) || 'other';
  return is === 'Mac' && touch ? 'iPad' : is;
}
