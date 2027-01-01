// Shops that have another name in the game than on the map, whichever way the map writes it, or none. The map keeps the real one, so that it can be made anew.
const NAMES = [[/(κωτ)σ(?=[οό]βολο)/gi, '$1'], [/(kot)s(?=ovolo)/gi, '$1']]; // Κωτσόβολος is Κωτόβολος
const NONE = /(^|[^\p{L}])shell([^\p{L}]|$)/iu; // no Shell anywhere (the owner, 31 Dec 2026): where there is room for one, one of ours stands there and sells (tools/cities/<id>-fuel.mjs), and nobody should stop before a sign that sells nothing

/** shops: as a piece of the map has them, the name in the fifth place. Those that keep theirs stay the same. */
export const renamed = (shops) => shops.filter((s) => !NONE.test(s[4] || '')).map((s) => { const name = s[4] && NAMES.reduce((n, [from, to]) => n.replace(from, to), s[4]); return name === s[4] ? s : [...s.slice(0, 4), name, ...s.slice(5)]; });
