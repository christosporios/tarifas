// A channel of the wireless for a few friends, on the page «Φίλοι» (mates.js): one opens it, and whoever has the code comes in. What it is in the city: `apart` in server/city.ts.
import { el } from './bits.js';

const spaced = (code) => code.replace(/(\d{3})(?=\d)/g, '$1 '), LOOK = 500; // milliseconds between two looks at what the city says
const WRONG = { code: 'Δεν υπάρχει τώρα κανάλι με αυτόν τον κωδικό σε αυτή την πόλη.', wait: 'Πολλές προσπάθειες. Δοκιμάστε ξανά σε δέκα λεπτά.', digits: 'Ο κωδικός έχει έξι ψηφία.' };

/** What stands there. is: `company` in game/wireless.js, or nothing while the city has no wireless. Null: nothing at all. */
export function says(is) {
  if (!is || (is.on && !is.can)) return null;
  if (!is.on) return '<p>Για δικό σας κανάλι με την παρέα σας, ανοίξτε πρώτα τον ασύρματο.</p>';
  if (!is.code) return '<p>Σας ακούει μόνο όποιος έχει τον κωδικό. Οι κανόνες και ο έλεγχος είναι όπως στα άλλα κανάλια.</p><div class="near"><button data-room="make">Νέο κανάλι</button></div><form><input name="code" inputmode="numeric" maxlength="9" autocomplete="off" aria-label="Κωδικός καναλιού" placeholder="Κωδικός"><button>Μπείτε</button></form>';
  return `<p>Πείτε τον κωδικό στους φίλους σας που οδηγούν στην ίδια πόλη.</p><p class="room">${spaced(is.code)}</p><div class="near"><button data-room="go">${is.inside ? 'Στο κανάλι 1' : 'Στην παρέα'}</button><button data-room="leave">Έξοδος</button></div>`;
}
/** The line below: what is wrong, or how many are there. */
export const status = (is) => (WRONG[is?.wrong] ?? (!is?.inside ? '' : is.ears > 0 ? (is.ears === 1 ? 'Σας ακούει ένας.' : `Σας ακούν ${is.ears}.`) : 'Δεν έχει μπει κανείς άλλος ακόμα.'));

/** The part of the page. room(): as `is` above. Returns it, with stop(). */
export function company(room, onUse) {
  const e = el('section', 'add company', '<h3>Κανάλι για την παρέα</h3><div></div><p role="status"></p>'), body = e.children[1], line = e.lastChild;
  let was, bad = '';
  const draw = () => {
    const is = room(), html = says(is), text = bad || status(is);
    e.hidden = html === null;
    if (html !== was) {
      const had = body.contains(document.activeElement);
      body.innerHTML = (was = html) || '';
      if (had) body.querySelector('button')?.focus({ preventScroll: true }); // a controller goes on from there
    }
    if (line.textContent !== text) line.textContent = text;
  };
  e.addEventListener('click', (c) => {
    const does = c.target.closest?.('[data-room]')?.dataset.room;
    if (does) (bad = ''), onUse?.('mates room ' + does), room()[does](), draw();
  });
  e.addEventListener('submit', (s) => {
    s.preventDefault(), s.stopPropagation();
    const field = s.target.elements.code, code = field.value.replace(/\D/g, '');
    bad = code.length === 6 ? '' : WRONG.digits;
    if (bad) field.focus();
    else onUse?.('mates room enter'), room().enter(code);
    draw();
  });
  e.addEventListener('input', () => ((bad = ''), draw()));
  draw();
  const beat = setInterval(draw, LOOK);
  e.stop = () => clearInterval(beat);
  return e;
}
