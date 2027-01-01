// The page where whoever wants other keys chooses them (keys.js): a line for each thing that has one. They press the line and then the key.
import { el, kbd } from './bits.js';
import { ACTIONS, choose, doer, keyFor, nameOf, reset, wait } from './keys.js';
import { CAN } from './whole.js';

const NO = { fixed: 'Αυτό το πλήκτρο μένει όπως είναι. Πατήστε άλλο.', system: 'Αυτό το χρειάζεται ο browser ή ο υπολογιστής. Πατήστε άλλο.' };

/** What stands on it. sheets: where it is open (sheet.js). changed(): they have other keys now. only: the lines for these, and no others. */
export function keyPage(sheets, changed, only) {
  const rows = el('div', 'keyset'), says = el('div', 'asks', '<p role="status"></p>'), all = {};
  let asks = null, up;
  const say = (text, ...buttons) => ((says.firstChild.textContent = text), says.replaceChildren(says.firstChild, ...buttons));
  const button = (cls, text, does) => Object.assign(el('button', cls, text), { onclick: does });
  const end = (text = '') => {
    const b = all[asks];
    asks = null;
    wait(null);
    sheets.up = up;
    b.setAttribute('aria-pressed', false);
    b.focus({ preventScroll: true });
    say(text);
  };
  const done = (is, press) => {
    choose(is, press);
    changed();
    end(`Έγινε. ${ACTIONS.get(is)}: ${keyFor(nameOf(is))}`);
  };
  const got = (press, why) => {
    if (why) return say(NO[why]);
    const is = asks, other = doer(press);
    if (other === is) return end();
    if (!other) return done(is, press);
    wait(null);
    const yes = button('yes', 'Ναι, να αλλάξουν', () => done(is, press));
    say(`Το ${keyFor(nameOf(other))} είναι ήδη για «${ACTIONS.get(other)}». Να αλλάξουν θέση;`, yes, button('', 'Όχι', () => end()));
    yes.focus({ preventScroll: true });
  };
  const ask = (is) => {
    const again = asks === is;
    if (asks) end();
    if (again) return;
    asks = is;
    up = sheets.up;
    sheets.up = () => end(); // Esc, and the button of a controller or of the browser that goes back, lead out of this first
    all[is].setAttribute('aria-pressed', true);
    say(`Πατήστε το πλήκτρο για «${ACTIONS.get(is)}». Με το Esc μένει όπως είναι.`);
    wait(got, () => rows.isConnected && !rows.closest('[inert]'));
  };
  for (const is of only || ACTIONS.keys()) {
    const does = ACTIONS.get(is);
    if (is === 'KeyU' && !CAN) continue;
    const b = (all[is] = button('', `<span>${does}</span>${kbd(nameOf(is))}`, () => ask(is)));
    b.setAttribute('aria-pressed', false);
    rows.append(b);
  }
  const anew = button('home', 'Όλα όπως ήταν', () => (asks && end(), reset(only), changed(), say('Όλα είναι όπως στην αρχή.')));
  return [el('p', '', only ? 'Πατήστε μια γραμμή και μετά το πλήκτρο που θέλετε. Τα υπόλοιπα αλλάζουν από τα «Πλήκτρα», στο μενού.' : 'Πατήστε μια γραμμή και μετά το πλήκτρο που θέλετε. Τα βελάκια οδηγούν κι αυτά, αν δεν τους δώσετε άλλη δουλειά. Το Esc, το Enter, το 1 και το 2 δεν αλλάζουν.'), rows, anew, says];
}
/** The same as a page of its own, out of the button `from`. */
export function keySheet(sheets, from, changed) {
  const e = sheets.show('options', from, '<div class="page"><h2>Πλήκτρα</h2></div>');
  e.querySelector('.page').append(...keyPage(sheets, changed));
}
