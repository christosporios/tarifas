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

export const KEYS = [['W A S D', 'Οδήγηση'], ['Κλικ', 'Κοιτάτε γύρω'], ['Space', 'Μιλάτε'], ['T', 'Βέλος, με μισή κούρσα'], ['R', 'Ξανά η διεύθυνση'], ['1 2', 'Απαντάτε'], ['M', 'Χάρτης'], ['N', 'Ραδιόφωνο, άλλος σταθμός'], ['+ −', 'Ένταση ραδιοφώνου'], ['0', 'Κλείνει το ραδιόφωνο'], ['F', 'Τσιγάρο, και το πετάτε'], ['J', 'Φρέντο, μια γουλιά'], ['G', 'Σβήνει και ανοίγει το GPS'], ['K', 'Με ή χωρίς φωνές'], ['H', 'Κόρνα'], ['5', 'Μούντζα'], ['Z X', 'Φλας, μαζί αλάρμ'], ['Q E', 'Ματιά στο πλάι'], ['B', 'Ματιά πίσω'], ['Shift', 'Χειρόφρενο'], ['U', 'Πλήρης οθόνη'], ['?', 'Αυτή η λίστα']];
/** The same on a controller, by the names of src/ui/pad.js. */
export const BUTTONS = [['rt', 'Γκάζι'], ['lt', 'Φρένο και όπισθεν'], ['ls', 'Τιμόνι, ο αριστερός μοχλός'], ['rs', 'Κοιτάτε γύρω, ο δεξιός μοχλός'], ['r3', 'Μούντζα, πατάτε τον δεξιό μοχλό'], ['r3', 'Σβήνει και ανοίγει το GPS, τον κρατάτε πατημένο'], ['lb', 'Μιλάτε'], ['rb', 'Χειρόφρενο'], ['up', 'Βέλος, με μισή κούρσα'], ['down', 'Ξανά η διεύθυνση'], ['a b', 'Απαντάτε'], ['x', 'Κόρνα'], ['view', 'Χάρτης'], ['l3', 'Ραδιόφωνο, πατάτε τον αριστερό μοχλό'], ['l3', 'Τσιγάρο, τον κρατάτε πατημένο'], ['left right', 'Φλας, αλάρμ αν το κρατήσετε'], ['menu', 'Αυτή η λίστα']];
/** A key on the page. pad: the button of a controller that does the same. Its name stands there instead while somebody drives with one: see .cap in style.css. */
export const cap = (pad, key = '') => `<kbd class="cap" style="--cap: var(--pad-${pad})">${key}</kbd>`;
/** Lines that are not for everybody, see style.css. */
const only = (a, b) => (a === 'Space' || a === 'lb' ? ' class="with-talk"' : b.includes('GPS') ? ' class="with-gps"' : b.includes('Μούντζα') ? ' class="with-palm"' : '');
export const buttonList = () => BUTTONS.map(([a, b]) => `<span${only(a, b)}><i>${a.split(' ').map((id) => cap(id)).join('')}</i>${b}</span>`).join('');
export const keyList = () => KEYS.map(([a, b]) => `<span${only(a, b)}><kbd>${a}</kbd>${b}</span>`).join('');

export const SIDES = ['μπροστά', 'δεξιά', 'πίσω', 'αριστερά'];
/** Which of SIDES an angle is on, from straight ahead to the right. was: the one said last. It stays until the angle is well past its edge, or the word would flicker there. */
export function sideOf(angle, was) {
  const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // from -PI to PI
  if (was !== undefined && Math.abs(turn(angle - (was * Math.PI) / 2)) < Math.PI / 4 + 0.1) return was;
  return (Math.round(turn(angle) / (Math.PI / 2)) + 4) % 4;
}

const STEP = 2000; // metres
/** The middle of the part of the city that a cab is in: its heart (CITY.heart), or a square of two kilometres. Never the cab itself: where exactly they are is for the driver to find out. */
export function partOf({ x, z }, { round, ...heart }) {
  if (Math.max(Math.abs(x - heart.x), Math.abs(z - heart.z)) < round) return heart;
  return { x: Math.round(x / STEP) * STEP, z: Math.round(z / STEP) * STEP };
}
