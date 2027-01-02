// What a nail salon can do: colours, and small pictures on some nails or on all. No pictures here, they are painted in cab/nails.js. What a driver has is `nails` in bought.js.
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
/** The fingers, in the order of the picture (cab/nails.js). Both hands get the same, in a mirror. */
export const FINGERS = ['Δείκτης', 'Μέσος', 'Παράμεσος', 'Μικρό', 'Αντίχειρας'];
/** Where a picture goes when nobody says where: on the ring finger and the thumb, which one sees on the wheel, and the others keep their colour. French is the one that belongs on all of them. */
export const ACCENTS = [2, 4];
const everywhere = (art) => !art || art === 'french';
/** In euros of the game: a coat of colour and the pictures; and for a few fingers alone, each of them. What is taken off is for nothing. */
export const COAT = 8, ART = 6, EACH = { coat: 2, art: 3 };

export const colourOf = (id) => COLOURS.find(([c]) => c === id);
const known = ([colour, art] = []) => [colourOf(colour)?.[0] ?? '', ARTS.find(([a]) => a === art)?.[0] ?? ''];
/** What is on each of the five: [colour, picture]. A look without `each` has the same on all, like all those from before 2 January 2027. */
export const five = (look) => FINGERS.map((_, i) => (look?.each ? [...(look.each[i] ?? ['', ''])] : [look?.colour || '', look?.art || '']));
/** The look that has these. Its own colour and picture are those of most of it, for whoever can show only one. */
function look(nails) {
  const [first] = nails, most = (k) => { const all = nails.map((n) => n[k]).filter(Boolean); return all.sort((a, b) => all.filter((x) => x === b).length - all.filter((x) => x === a).length)[0] ?? ''; };
  return nails.every(([c, a]) => c === first[0] && a === first[1]) ? { colour: first[0], art: first[1] } : { colour: most(0), art: most(1), each: nails };
}
/** The same, if it is anything that there is, or null. */
export function painted(l) {
  const all = look(five(Array.isArray(l?.each) ? { each: l.each.map((n) => known(Array.isArray(n) ? n : [])) } : l).map(known));
  return all.colour || all.art ? all : null;
}
/** Puts a colour or a picture on one finger, or with null on the hand. what: 'colour' or 'art'. */
export function put(from, finger, what, id) {
  const k = what === 'art' ? 1 : 0;
  return look(five(from).map((n, i) => {
    if (finger !== null ? i === finger : !k || everywhere(id) || ACCENTS.includes(i)) n[k] = id;
    else if (finger === null) n[k] = '';
    return n;
  }));
}
/** Whether that is what put() would leave. */
export const has = (l, finger, what, id) => same(l, put(l, finger, what, id));
export const same = (a, b) => String(five(a)) === String(five(b));
/** What it costs to go from one to the other: only what is new on them. A new coat covers the picture that was there, so that is painted again. */
export function cost(from, to) {
  const was = five(from);
  let coats = 0, arts = 0;
  five(to).forEach(([colour, art], i) => {
    const coat = colour !== was[i][0];
    if (coat && colour) coats++;
    if (art && (coat || art !== was[i][1])) arts++;
  });
  return Math.min(COAT, coats * EACH.coat) + Math.min(ART, arts * EACH.art);
}
