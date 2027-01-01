// A channel of the wireless for a few friends, on the page «Φίλοι» (mates.js): one opens it, and whoever has the code comes in. What it is in the city: `apart` in server/city.ts.
import { el } from './bits.js';

const spaced = (code) => code.replace(/(\d{3})(?=\d)/g, '$1 '), LOOK = 500; // milliseconds between two looks at what the city says
const WRONG = { code: 'Δεν υπάρχει τώρα κανάλι με αυτόν τον κωδικό σε αυτή την πόλη.', wait: 'Πολλές προσπάθειες. Δοκιμάστε ξανά σε δέκα λεπτά.', digits: 'Ο κωδικός έχει έξι ψηφία.' };

/** What stands there. is: `company` in game/wireless.js, or nothing while the city has no wireless. Null: nothing at all. */
export function says(is) {
  if (!is || (is.on && !is.can)) return null;
  if (!is.on) return '<p>Μιλάτε με τους φίλους σας χωρίς να σας ακούν οι άλλοι οδηγοί. Χρειάζεται ανοιχτό ασύρματο.</p><button class="wide" data-room="air">Ανοίξτε τον ασύρματο</button>';
  if (!is.code) return '<p>Μιλάτε με τους φίλους σας στον ασύρματο. Σας ακούει μόνο όποιος έχει τον κωδικό.</p><div class="ways"><div><h3>Ανοίξτε ένα κανάλι</h3><p>Παίρνετε κωδικό και τον λέτε στους φίλους σας.</p><button class="wide" data-room="make">Νέο κανάλι</button></div><div><h3>Μπείτε σε κανάλι φίλου</h3><p>Αν οδηγείτε στην ίδια πόλη.</p><form><input name="code" inputmode="numeric" maxlength="9" autocomplete="off" aria-label="Κωδικός καναλιού" placeholder="Κωδικός"><button>Μπείτε</button></form></div></div><p class="rules">Οι κανόνες και ο έλεγχος είναι όπως στα άλλα κανάλια.</p>';
  const one = (here, name, what) => `<button${here ? '' : ' data-room="go"'} aria-pressed="${here}">${name}<small>${what}</small></button>`;
  return `<div class="code"><p>Ο κωδικός του καναλιού</p><p class="room">${spaced(is.code)}</p><button data-room="copy">Αντιγραφή</button><p>Πείτε τον στους φίλους σας που οδηγούν στην ίδια πόλη.</p></div><h3>Πού μιλάτε τώρα</h3><div class="chips" role="group" aria-label="Πού μιλάτε τώρα">${one(!!is.inside, 'Στην παρέα', 'Μόνο όποιος έχει τον κωδικό')}${one(!is.inside, `Στο κανάλι ${(!is.inside && is.channel) || 1}`, 'Με τους άλλους οδηγούς')}</div>`;
}
/** The line below: what is wrong, or how many are there. */
export const status = (is) => (WRONG[is?.wrong] ?? (!is?.inside ? (is?.code ? 'Όσο είστε εδώ, δεν ακούτε την παρέα.' : '') : is.ears > 0 ? (is.ears === 1 ? 'Σας ακούει ένας.' : `Σας ακούν ${is.ears}.`) : 'Δεν έχει μπει κανείς άλλος ακόμα.'));

/** The part of the page. room(): as `is` above. onAir(): they want the wireless on. onDraw(is, there): how it is now, and whether there is anything to show. Returns it, with stop(). */
export function company(room, onUse, onAir, onDraw) {
  const e = el('div', 'add company', '<div></div><p role="status"></p><button class="plain" data-room="leave">Έξοδος από το κανάλι</button>'), [body, line, out] = e.children;
  let was, bad = '', back;
  const draw = () => {
    const is = room(), html = says(is), text = bad || status(is);
    out.hidden = !is?.on || !is.code;
    onDraw?.(is, html !== null);
    if (html !== was) {
      const had = body.contains(document.activeElement);
      body.innerHTML = (was = html) || '';
      if (had) body.querySelector('button')?.focus({ preventScroll: true }); // a controller goes on from there
    }
    if (line.textContent !== text) line.textContent = text;
  };
  e.addEventListener('click', (c) => {
    const does = c.target.closest?.('[data-room]')?.dataset.room;
    if (does === 'air') return void onAir?.();
    if (does === 'copy') {
      const b = c.target;
      clearTimeout(back), (back = setTimeout(() => (b.textContent = 'Αντιγραφή'), 3000));
      return void Promise.resolve(navigator.clipboard?.writeText(room().code).then(() => true, () => false)).then((did) => (b.textContent = did ? 'Αντιγράφηκε' : 'Δεν έγινε'));
    }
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
  e.stop = () => (clearInterval(beat), clearTimeout(back));
  return e;
}
