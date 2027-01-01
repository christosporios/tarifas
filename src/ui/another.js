// «Στείλτε τον κωδικό σε άλλο email», under the code of a pass that was paid for: whoever has mistyped their address at Stripe never gets the letter with it. The server is in lib/mail.ts.
import { HIDE, SHOW } from './secret.js';
import { meant } from './typo.js';

const SAYS = {
  sent: 'Στάλθηκε. Αν δεν το βρείτε σε λίγα λεπτά, κοιτάξτε και στα ανεπιθύμητα.',
  bad: 'Αυτό δεν μοιάζει με email. Δείτε το ξανά.',
  enough: 'Στάλθηκε πολλές φορές σήμερα. Ξαναδοκιμάστε μετά τα μεσάνυχτα.',
  none: 'Δεν βρήκαμε πάσο που να έχετε πληρώσει εδώ. Ανανεώστε τη σελίδα.',
  failed: 'Δεν στάλθηκε. Δοκιμάστε ξανά σε λίγο.',
};
/** Asks for the letter. What to say about it, and whether it went. */
export async function send(to) {
  const r = await fetch('pay/mail', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ to }) }).catch(() => null), v = (await r?.json().catch(() => null)) || {};
  const is = v.is || v.error;
  return { ok: is === 'sent', says: SAYS[is] || SAYS.failed };
}
/** Where the letter with the code of this payment went, and with a slip in the end of the address (typo.js) what they probably meant: one press sends it there too. Nobody has to: the pass is theirs already.
    What stands before the @ is covered until they press, as the code is (secret.js). Nothing is there before the server has answered, or if it does not know. */
export function went(id) {
  const e = document.createElement('div');
  e.className = 'another went';
  void (async () => {
    const { to } = (await fetch('pay/went', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) }).then((r) => r.json()).catch(() => null)) || {};
    if (!to) return;
    const right = meant(to), cover = (a) => '•••' + a.slice(a.lastIndexOf('@'));
    e.innerHTML = `<p><span>Ο κωδικός στάλθηκε στο <b class="where"></b></span> <button type="button" class="eye">${SHOW}</button></p>${right ? '<div class="meant"><p>Μήπως εννοείτε <b class="right"></b>;</p><button type="button" class="yes">Ναι, στείλτε τον εκεί</button><p role="status"></p></div>' : ''}`;
    const [was, eye, better, yes, says] = ['.where', '.eye', '.right', '.yes', '[role=status]'].map((s) => e.querySelector(s));
    let on = false;
    const show = () => ((was.textContent = on ? to : cover(to)), right && (better.textContent = on ? right : cover(right)), (eye.textContent = on ? HIDE : SHOW));
    show();
    eye.onclick = () => ((on = !on), show());
    if (yes) yes.onclick = async () => {
      yes.disabled = true;
      says.textContent = 'Στέλνεται…';
      const is = await send(right);
      says.textContent = is.says;
      yes.disabled = is.ok;
      if (is.ok) yes.hidden = true;
    };
  })();
  return e;
}
/** One line, and behind it a field for the address. */
export function another() {
  const e = document.createElement('details');
  e.className = 'another';
  e.innerHTML = '<summary>Στείλτε τον κωδικό σε άλλο email</summary><form novalidate><input type="email" name="email" aria-label="Το email σας" placeholder="Το email σας" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="254" required><button>Στείλτε</button><p role="status"></p></form>';
  const f = e.querySelector('form'), field = f.querySelector('input'), b = f.querySelector('button'), says = f.querySelector('p');
  e.ontoggle = () => e.open && field.focus({ preventScroll: true });
  field.oninput = () => (says.textContent = '');
  for (const t of ['keydown', 'keyup']) f.addEventListener(t, (k) => k.key !== 'Escape' && k.stopPropagation()); // letters, and not the wheel
  f.onsubmit = async (s) => {
    s.preventDefault();
    if (b.disabled) return;
    b.disabled = true;
    says.textContent = 'Στέλνεται…';
    const is = await send(field.value);
    b.disabled = false;
    says.textContent = is.says;
    if (is.ok) field.value = '';
    else field.select();
  };
  return e;
}
