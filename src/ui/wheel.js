// The page where whoever has a steering wheel shows us which pedal and which button is which: they choose a line and press the thing. What is pressed lights up here, so one sees at once that it works.
import { cap, el, kbd } from './bits.js';
import { keyPage } from './keypage.js';

const LINES = [['gas', 'Γκάζι'], ['brake', 'Φρένο'], ['clutch', 'Συμπλέκτης'], ['up', 'Ταχύτητα πάνω'], ['down', 'Ταχύτητα κάτω'], ['horn', 'Κόρνα']];
const PLACES = [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['r', 'R']];
const LEAST = 0.02;

const PEDAL = { gas: 'γκάζι', brake: 'φρένο' };

/** The lines for `some` of LINES, and with `stick` the places of one. pad: the controller (pad.js). note(is): what they have shown us, for the log. named: each says which button it is now. Returns { parts, quit(): nothing is asked any more, stop(): the page has gone }. */
function show(pad, note, { some, stick, named }) {
  const all = {}, lines = LINES.filter(([id]) => !some || some.includes(id));
  let asks = null;
  const line = (id, name, cls) => {
    const b = (all[id] = el('button', cls, `<span>${name}<small></small></span><i></i>`));
    b.dataset.what = id;
    if (named) b.lastChild.before(el('span', 'is', cap({ up: 'gu', down: 'gd' }[id])));
    b.onclick = () => (b.blur(), ask(asks === id ? null : id)); // or its own space bar, or the button that they show us, would press it again
    return b;
  };
  const says = el('p', 'says');
  says.setAttribute('role', 'status');
  const tell = () => lines.forEach(([id]) => (all[id].querySelector('small').textContent = pad.knows(id) ? '' : 'δεν το ξέρουμε ακόμα')); // of a stick many have none
  const ask = (id) => {
    asks = id;
    for (const k in all) all[k].setAttribute('aria-pressed', k === id);
    says.textContent = id ? 'Πατήστε το τώρα.' : '';
    pad.learn(id, (is) => {
      note({ what: id, ...is });
      ask(null);
      const moved = id === 'up' || id === 'down' ? pad.moved.map(({ was, now }) => `ό,τι έκανε το ${was} το κάνει το ${now}`).join(', και ') : '';
      says.textContent = `Το κρατήσαμε.${moved && ` Τώρα ${moved}.`}`;
      tell();
    }, (pedal) => (says.textContent = `Αυτό είναι το ${PEDAL[pedal]}. Πατήστε άλλο.`));
  };
  const parts = [says, ...lines.map(([id, name]) => line(id, name, 'switch'))];
  if (stick) {
    const places = el('div', 'places'), chips = el('div', 'chips');
    for (const [id, name] of PLACES) chips.append(line(id, name, ''));
    places.append(el('h3', '', 'Λεβιές, για όποιον έχει'), chips);
    parts.push(places);
  }
  const anew = el('button', 'home', 'Όλα όπως ήταν');
  anew.onclick = () => (ask(null), pad.forget(!!some), tell(), (says.textContent = 'Όλα είναι όπως στην αρχή.'));
  tell();
  let next, held = pad.index;
  const look = () => {
    next = requestAnimationFrame(look);
    if (pad.index !== held) (held = pad.index), tell(); // they have only now touched it
    const on = pad.pressed;
    for (const k in all) all[k].style.setProperty('--down', on[k] > LEAST ? on[k] : 0), all[k].classList.toggle('on', on[k] > LEAST);
  };
  look();
  return { parts: [...parts, anew], quit: () => asks && ask(null), stop: () => (cancelAnimationFrame(next), pad.learn(null)) };
}
/** sheets: where it opens, out of the button `from`. */
export function wheel(sheets, from, pad, note) {
  const { helm } = pad, e = sheets.show('helm', from, `<div class="page"><h2>${helm ? 'Τιμονιέρα' : 'Χειριστήριο'}</h2><p>Διαλέξτε μια γραμμή και πατήστε το πεντάλ ή το κουμπί που θέλετε. Ό,τι πατάτε ανάβει εδώ.</p>${helm ? '<p>Με αυτόματες ταχύτητες το φρένο πάει όπισθεν μόνο αν το πατήσετε δύο φορές γρήγορα, με το ταξί σταματημένο.</p>' : ''}</div>`), it = show(pad, note, { stick: true });
  e.querySelector('.page').append(...it.parts);
  sheets.gone = it.stop;
  return e;
}
/** Only the gears, and whatever they change them with: the keys, and the buttons of a controller or a wheel as soon as one is there. keys: whether this is a device with keys. changed(): they have other keys now. */
export function gearPage(sheets, from, pad, note, keys, changed) {
  const e = sheets.show('helm shifts', from, '<div class="page"><h2>Κουμπιά για τις ταχύτητες</h2></div>'), page = e.querySelector('.page'), on = el('section', '');
  if (keys) page.append(el('h3', '', 'Πλήκτρα'), ...keyPage(sheets, changed, ['Period', 'Comma']));
  page.append(on);
  let it = null, was;
  const see = () => {
    const now = !pad?.any ? '' : pad.helm ? 'Τιμονιέρα' : 'Χειριστήριο';
    if (now === was) return;
    was = now, it?.stop(), (it = now ? show(pad, note, { some: ['up', 'down'], named: true }) : null);
    on.replaceChildren(el('h3', '', now || 'Χειριστήριο'), ...(it ? [el('p', '', 'Διαλέξτε μια γραμμή και μετά πατήστε το κουμπί που θέλετε.'), ...it.parts] : [el('p', '', 'Συνδέστε το και πατήστε ένα κουμπί του. Τότε διαλέγετε κι εδώ.')]));
  };
  see();
  on.addEventListener('click', () => sheets.up?.(), true); // one question at a time: that about a key is over
  page.querySelector('.keyset')?.addEventListener('click', () => it?.quit(), true);
  const beat = setInterval(see, 500);
  sheets.gone = () => (clearInterval(beat), it?.stop());
  return e;
}
/** What the clutch does, under the switch for it. knows: whether we know which pedal it is. */
export const CLUTCH = (knows) => (knows ? 'Καμία ταχύτητα δεν μπαίνει χωρίς συμπλέκτη. Ξεκινάτε με νεκρά: πατήστε τον, βάλτε πρώτη και αφήστε τον σιγά σιγά με λίγο γκάζι. Αν σβήσει η μηχανή, πατήστε τον και ξαναπαίρνει.' : 'Δεν ξέρουμε ακόμα ποιο πεντάλ είναι. Δείξτε μας το στα «Κουμπιά και πεντάλ της τιμονιέρας».');
/** How one changes gears by hand, under the switch for it: with keys, with whatever they drive with, or with a thumb. */
export const how = () => `<p class="gearing"><span class="for-keys">Με ${kbd(',')} κατεβάζετε και με ${kbd('.')} ανεβάζετε. </span><span class="for-pad">Με ${cap('gd')} κατεβάζετε και με ${cap('gu')} ανεβάζετε. </span><span class="for-touch">Τα κουμπιά είναι δίπλα στο φρένο. </span>Μετά την 1 έρχεται η νεκρά, N, και μετά η όπισθεν, R.</p>`;
