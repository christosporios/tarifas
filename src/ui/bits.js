// Small things that the menu and the rest of the page share.
export const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = html;
  return e;
};
export const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const bare = (to) => to.replace(/^(στ[ηο]ν?|στους|στις|στα) /, ''); // a place without its article
export const euro = (v) => v.toFixed(2).replace('.', ',') + ' €';
export const CREST = '<svg class="crest" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2.2"/><path d="M2.5 10.5h7.4M14.1 10.5h7.4M12 14.4v7.4"/></svg>'; // our own: a steering wheel

export const KEYS = [['W A S D', 'Οδήγηση'], ['Κλικ', 'Κοιτάτε γύρω'], ['Space', 'Μιλάτε'], ['T', 'Βέλος, με μισή κούρσα'], ['R', 'Ξανά η διεύθυνση'], ['G', '«Δεν πάω», μόλις μπουν'], ['M', 'Χάρτης'], ['N', 'Ραδιόφωνο, άλλος σταθμός'], ['+ −', 'Ένταση ραδιοφώνου'], ['F', 'Τσιγάρο, και το πετάτε'], ['K', 'Με ή χωρίς φωνές'], ['H', 'Κόρνα'], ['Z X', 'Φλας'], ['Q E', 'Ματιά στο πλάι'], ['Shift', 'Χειρόφρενο'], ['?', 'Αυτή η λίστα']];
export const keyList = () => KEYS.map(([a, b]) => `<span${a === 'Space' ? ' class="with-talk"' : ''}><kbd>${a}</kbd>${b}</span>`).join('');

export const SIDES = ['μπροστά', 'δεξιά', 'πίσω', 'αριστερά'];
/** Which of SIDES an angle is on, from straight ahead to the right. was: the one said last. It stays until the angle is well past its edge, or the word would flicker there. */
export function sideOf(angle, was) {
  const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // from -PI to PI
  if (was !== undefined && Math.abs(turn(angle - (was * Math.PI) / 2)) < Math.PI / 4 + 0.1) return was;
  return (Math.round(turn(angle) / (Math.PI / 2)) + 4) % 4;
}
