// «Έχω κωδικό»: a field for it. In the queue it is behind one line, in the menu it has a page.

/** A page for it, out of the button `from`. It closes once the code was good. */
export function codePage(sheets, from, onCode, code) {
  const e = sheets.show('code', from, `<div class="page"><h2>Έχω κωδικό</h2><p>${code ? 'Με το κουμπί έρχεται εδώ το πάσο σας. Αν παίζετε με αυτό αλλού, εκεί σταματάει.' : 'Σας τον έδωσε φίλος, ή τον έχετε από την πληρωμή σας σε άλλη συσκευή.'}</p></div>`);
  e.querySelector('.page').append(codeForm(async (text) => {
    const wrong = await onCode(text);
    if (!wrong) sheets.back();
    return wrong;
  }, true, code));
  if (!code) e.querySelector('input').focus({ preventScroll: true });
  return e;
}

/** onCode(text) says what is wrong with it, or nothing when it was good. open: without the line. code: is in the field already. */
export function codeForm(onCode, open, code = '') {
  const e = document.createElement(open ? 'div' : 'details');
  e.className = 'code';
  e.innerHTML = `${open ? '' : '<summary>Έχω κωδικό</summary>'}<form><input name="code" aria-label="Ο κωδικός σας" placeholder="ΧΧΧΧ-ΧΧΧΧ" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="20" required><button>Μπείτε</button><p class="wrong" role="status"></p></form>`;
  const f = e.querySelector('form'), field = f.querySelector('input'), b = f.querySelector('button'), says = f.querySelector('p');
  field.value = code;
  e.ontoggle = () => e.open && field.focus({ preventScroll: true });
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
