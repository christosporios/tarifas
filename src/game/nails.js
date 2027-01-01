// What a nail salon can do: colours, and small pictures on every nail. No pictures here, they are painted in cab/nails.js. What a driver has is `nails` in bought.js.
/** [id, name, the colour itself, how rough it is, and how much of a metal]. None of them: the nails as everybody has them. */
export const COLOURS = [
  ['red', 'Κόκκινο', '#b40d2a'], ['cherry', 'Βύσσινο', '#5a0a1c'], ['pink', 'Ροζ', '#ee7fae'], ['fuchsia', 'Φούξια', '#d8137a'], ['nude', 'Μπεζ', '#d9a58c'], ['white', 'Λευκό', '#f3efe8'],
  ['yellow', 'Κίτρινο ταξί', '#f5b301'], ['orange', 'Πορτοκαλί', '#ea5b1c'], ['green', 'Πράσινο', '#1f7a4d'], ['mint', 'Μέντα', '#8fd6c0'], ['blue', 'Γαλάζιο', '#2f79c9'], ['navy', 'Σκούρο μπλε', '#14234f'],
  ['lilac', 'Λιλά', '#a48bd6'], ['black', 'Μαύρο', '#111114'], ['gold', 'Χρυσό', '#d9a441', 0.28, 0.9], ['silver', 'Ασημί', '#c9ccd2', 0.25, 0.9],
];
/** [id, name]. */
export const ARTS = [
  ['taxi', 'Ταξί'], ['meter', 'Ταξίμετρο'], ['eye', 'Ματάκι'], ['checks', 'Καρό του ταξί'], ['french', 'Γαλλικό'], ['greek', 'Μαίανδρος'], ['hearts', 'Καρδούλες'], ['flames', 'Φλόγες'], ['daisies', 'Μαργαρίτες'], ['leopard', 'Λεοπάρ'],
];
/** In euros of the game: a coat of colour, and a picture on all ten. What is taken off is for nothing. */
export const COAT = 8, ART = 6;

export const colourOf = (id) => COLOURS.find(([c]) => c === id);
/** The same, if it is anything that there is, or null. */
export function painted(look) {
  const colour = colourOf(look?.colour)?.[0] ?? '', art = ARTS.find(([a]) => a === look?.art)?.[0] ?? '';
  return colour || art ? { colour, art } : null;
}
export const same = (a, b) => (a?.colour || '') === (b?.colour || '') && (a?.art || '') === (b?.art || '');
/** What it costs to go from one to the other: only what is new on them. A new coat covers the picture that was there, so that is painted again. */
export function cost(from, to) {
  const colour = to?.colour || '', art = to?.art || '', coat = colour !== (from?.colour || '');
  return (coat && colour ? COAT : 0) + (art && (coat || art !== (from?.art || '')) ? ART : 0);
}
