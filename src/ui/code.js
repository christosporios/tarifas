// «Έχω κωδικό»: a field for it. In the queue it is behind one line, in the menu it has a page.

import { gain } from './pay.js';
import { HIDE, SHOW } from './secret.js';

/** A page for it, out of the button `from`. Once the code was good it says what that has brought, or closes if there is nothing to say. got(): what it was (gain() in pay.js). The code may be one for a pass, of a friend, or for what they have on another device. */
export function codePage(sheets, from, onCode, code, got) {
  const e = sheets.show('code', from, `<div class="page"><h2>Έχω κωδικό</h2><p>${code ? 'Με το κουμπί έρχεται εδώ το πάσο σας. Αν παίζετε με αυτό αλλού, εκεί σταματάει.' : 'Σας τον έδωσε φίλος, ή τον βγάλατε σε άλλη συσκευή.'}</p></div>`);
  e.querySelector('.page').append(codeForm(async (text) => {
    const wrong = await onCode(text);
    if (wrong || sheets.e !== e) return wrong; // it may have led on to another page
    const is = got?.();
    if (!is) return sheets.back(), wrong;
    const page = e.querySelector('.page');
    page.innerHTML = `<div role="status">${gain(is)}</div><button class="on">Εντάξει</button>`;
    const on = page.querySelector('.on');
    on.onclick = () => sheets.back();
    on.focus({ preventScroll: true });
    return wrong;
  }, true, code));
  if (!code) e.querySelector('input').focus({ preventScroll: true });
  return e;
}

/** onCode(text) says what is wrong with it, or nothing when it was good. open: without the line. code: is in the field already. What is in it is covered, by the looks of it only (style.css): as a field for passwords, browsers would offer to keep it. */
export function codeForm(onCode, open, code = '') {
  const e = document.createElement(open ? 'div' : 'details');
  e.className = 'code';
  e.innerHTML = `${open ? '' : '<summary>Έχω κωδικό</summary>'}<form><input name="code" aria-label="Ο κωδικός σας" placeholder="ΧΧΧΧ-ΧΧΧΧ" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="20" required><button>Μπείτε</button><button type="button" class="eye">${SHOW}</button><p class="wrong" role="status"></p></form>`;
  const f = e.querySelector('form'), field = f.querySelector('input'), b = f.querySelector('button'), says = f.querySelector('p'), eye = f.querySelector('.eye');
  field.value = code;
  e.ontoggle = () => e.open && field.focus({ preventScroll: true });
  eye.onclick = () => (eye.textContent = f.classList.toggle('seen') ? HIDE : SHOW);
  field.oninput = () => (says.textContent = '');
  for (const t of ['keydown', 'keyup']) f.addEventListener(t, (k) => k.key !== 'Escape' && k.stopPropagation()); // letters, and not the wheel
  f.onsubmit = async (s) => {
    s.preventDefault();
    b.disabled = true;
    says.textContent = 'Το ψάχνουμε…'; // in the menu this can take as long as the map
    const wrong = await onCode(field.value);
    b.disabled = false;
    says.textContent = wrong || '';
    if (!wrong) return (field.value = ''), (e.open = false);
    field.select();
  };
  return e;
}
