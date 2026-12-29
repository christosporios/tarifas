// The page where whoever has a steering wheel shows us which pedal and which button is which: they choose a line and press the thing. What is pressed lights up here, so one sees at once that it works.
import { cap, el } from './bits.js';

const LINES = [['gas', 'Γκάζι'], ['brake', 'Φρένο'], ['clutch', 'Συμπλέκτης'], ['up', 'Ταχύτητα πάνω'], ['down', 'Ταχύτητα κάτω'], ['horn', 'Κόρνα']];
const PLACES = [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['r', 'R']];
const LEAST = 0.02;

/** sheets: where it opens, out of the button `from`. pad: the controller (pad.js). note(is): what they have shown us, for the log. */
export function wheel(sheets, from, pad, note) {
  const e = sheets.show('helm', from, `<div class="page"><h2>Τιμονιέρα</h2><p>Διαλέξτε μια γραμμή και πατήστε το πεντάλ ή το κουμπί που θέλετε. Ό,τι πατάτε ανάβει εδώ.</p><p>Με αυτόματες ταχύτητες το φρένο πάει όπισθεν μόνο αν το πατήσετε δύο φορές γρήγορα, με το ταξί σταματημένο.</p></div>`), page = e.querySelector('.page'), all = {};
  let asks = null;
  const line = (id, name, cls) => {
    const b = (all[id] = el('button', cls, `<span>${name}<small></small></span><i></i>`));
    b.dataset.what = id;
    b.onclick = () => (b.blur(), ask(asks === id ? null : id)); // or its own space bar, or the button that they show us, would press it again
    return b;
  };
  const says = el('p', 'says');
  says.setAttribute('role', 'status');
  const tell = () => LINES.forEach(([id]) => (all[id].querySelector('small').textContent = pad.knows(id) ? '' : 'δεν το ξέρουμε ακόμα')); // of a stick many have none
  const ask = (id) => {
    asks = id;
    for (const k in all) all[k].setAttribute('aria-pressed', k === id);
    says.textContent = id ? 'Πατήστε το τώρα.' : '';
    pad.learn(id, (is) => {
      note({ what: id, ...is });
      ask(null);
      says.textContent = 'Το κρατήσαμε.';
      tell();
    });
  };
  const places = el('div', 'places'), chips = el('div', 'chips');
  for (const [id, name] of PLACES) chips.append(line(id, name, ''));
  places.append(el('h3', '', 'Λεβιές, για όποιον έχει'), chips);
  const anew = el('button', 'home', 'Όλα όπως ήταν');
  anew.onclick = () => (ask(null), pad.forget(), tell(), (says.textContent = 'Όλα είναι όπως στην αρχή.'));
  page.append(says, ...LINES.map(([id, name]) => line(id, name, 'switch')), places, anew);
  tell();
  let next;
  const look = () => {
    next = requestAnimationFrame(look);
    const on = pad.pressed;
    for (const k in all) all[k].style.setProperty('--down', on[k] > LEAST ? on[k] : 0), all[k].classList.toggle('on', on[k] > LEAST);
  };
  look();
  sheets.gone = () => (cancelAnimationFrame(next), pad.learn(null));
  return e;
}
/** What the clutch does, under the switch for it. knows: whether we know which pedal it is. */
export const CLUTCH = (knows) => (knows ? 'Καμία ταχύτητα δεν μπαίνει χωρίς συμπλέκτη. Ξεκινάτε με νεκρά: πατήστε τον, βάλτε πρώτη και αφήστε τον σιγά σιγά με λίγο γκάζι. Αν σβήσει η μηχανή, πατήστε τον και ξαναπαίρνει.' : 'Δεν ξέρουμε ακόμα ποιο πεντάλ είναι. Δείξτε μας το στα «Κουμπιά και πεντάλ της τιμονιέρας».');
/** How one changes gears by hand, under the switch for it: with keys, with whatever they drive with, or with a thumb. */
export const HOW = `<p class="gearing"><span class="for-keys">Με <kbd>,</kbd> κατεβάζετε και με <kbd>.</kbd> ανεβάζετε. </span><span class="for-pad">Με ${cap('gd')} κατεβάζετε και με ${cap('gu')} ανεβάζετε. </span><span class="for-touch">Τα κουμπιά είναι δίπλα στο φρένο. </span>Μετά την 1 έρχεται η νεκρά, N, και μετά η όπισθεν, R.</p>`;
