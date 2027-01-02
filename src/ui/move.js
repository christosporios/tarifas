// What a driver has goes to another device: it is moved, and never copied (lib/moves.ts). One page here for the device that gives it, with a code, and one for the device that gets it, which says first what goes for it.
import { CITY } from '#here';
import { SIGNS } from '../cities/signs.js';
import { euro } from './bits.js';
import { secret } from './secret.js';

const LOOK = 3000; // milliseconds between two looks at whether the other device has it
const clock = (at) => new Date(at).toLocaleTimeString('el', { hour: '2-digit', minute: '2-digit', hour12: false });
/** Within a day from now. */
const when = (at, now = new Date()) => `${new Date(at).getDate() === now.getDate() ? 'σήμερα' : 'αύριο'} στις ${clock(at)}`;
const NO = {
  none: 'Δεν έχετε ακόμα κάτι να πάρετε μαζί σας. Κάντε πρώτα μια κούρσα.',
  unknown: 'Δεν βρέθηκε αυτός ο κωδικός. Δείτε αν τον γράψατε σωστά.',
  over: 'Ο κωδικός έληξε ή χρησιμοποιήθηκε ήδη. Βγάλτε καινούργιο στην άλλη συσκευή.',
  out: 'Όσο κρατάει ο αποκλεισμός από την πόλη, η πρόοδος δεν αλλάζει συσκευή.',
  own: 'Αυτός ο κωδικός είναι για την άλλη σας συσκευή. Εδώ έχετε ήδη την πρόοδό σας.',
  enough: 'Πολλές δοκιμές για σήμερα. Ξαναδοκιμάστε αύριο.',
  failed: 'Δεν έγινε. Δείτε αν έχετε σύνδεση και ξαναδοκιμάστε.',
};
/** Why it cannot be done, or nothing if it can. */
export const why = ({ is, at }) => (is === 'ok' ? '' : is === 'wait' ? `Η πρόοδος αλλάζει συσκευή ως τρεις φορές τη μέρα. Μπορείτε ξανά ${when(at)}.` : NO[is] || NO.failed);

/** The address that takes the code along, for the city that they drive in. */
const link = (code) => `${location.origin}${SIGNS[CITY.id].path}#move=${code.replace('-', '')}`;
/** The same as a picture for the camera of a phone. Dark on light, with room around it: many cameras read nothing else. */
async function picture(text) {
  const { encode } = await import('uqr'), { data, size } = encode(text, { ecc: 'M', border: 3 });
  return `<svg class="qr" viewBox="0 0 ${size} ${size}" role="img" aria-label="Κωδικός για την κάμερα"><path d="${data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('')}"/></svg>`;
}

/** The page of the device that gives it, out of the button `from`. moves: game/moves.js. type(from): the page for a code that comes from elsewhere, or nothing where there is none. note(what): what they press. */
export function gives(sheets, from, moves, note, type) {
  const e = sheets.show('move', from, `<div class="page"><h2>Σε άλλη συσκευή</h2>
    <p>Τα λεφτά, τα αστέρια, οι δρόμοι που ξέρετε και το πάσο σας πηγαίνουν στην άλλη συσκευή. Εδώ ξεκινάτε από την αρχή.</p>
    <div></div><p class="wrong" role="status"></p>
    <p class="small">Για να τα φέρετε εδώ, βγάλτε κωδικό στην άλλη συσκευή και ${type ? '<button>γράψτε τον εδώ</button>' : 'γράψτε τον στην αρχική σελίδα, στο «Έχω κωδικό»'}.</p></div>`);
  const into = e.querySelector('.page > div'), says = e.querySelector('.wrong'), here = e.querySelector('.small'), other = here.querySelector('button');
  let looks;
  if (other) other.onclick = () => type(other);
  const offer = (name) => {
    clearInterval(looks);
    here.hidden = false;
    into.innerHTML = `<button class="go">${name}</button>`;
    const b = into.firstChild;
    b.onclick = async () => {
      b.disabled = true;
      b.textContent = 'Μια στιγμή…';
      says.textContent = '';
      note('move code');
      const is = await moves.ask(), svg = is.code && (await picture(link(is.code)).catch(() => ''));
      if (!e.isConnected) return;
      if (!is.code) return offer(name), void (says.textContent = why(is));
      here.hidden = true;
      const opens = `το ${location.host.replace(/^www\./, '')} και γράψτε στο «Έχω κωδικό»:`;
      into.innerHTML = `<div class="hand"><div><p></p></div></div>
        <p>Ισχύει ${Math.round(is.left / 60e3)} λεπτά, για μία φορά. Μην τον δώσετε σε άλλον: όποιος τον γράψει παίρνει ό,τι έχετε.</p>`;
      const hand = into.firstChild, how = hand.querySelector('p');
      const say = (on) => { // the picture is the code as well, for every camera that sees this screen
        hand.querySelector('.qr')?.remove();
        if (on) hand.insertAdjacentHTML('afterbegin', svg);
        how.textContent = on && svg ? `Δείξτε το στην κάμερα της άλλης συσκευής. Ή ανοίξτε εκεί ${opens}` : `${svg ? 'Με την «Εμφάνιση» βγαίνει και εικόνα για την κάμερα της άλλης συσκευής. Ή ανοίξτε εκεί' : 'Ανοίξτε στην άλλη συσκευή'} ${opens}`;
      };
      say(false);
      how.after(secret(is.code, '', say));
      const end = performance.now() + is.left;
      looks = setInterval(() => (performance.now() < end ? void moves.look() : (offer('Βγάλτε καινούργιο'), (says.textContent = 'Ο κωδικός έληξε.'))), LOOK);
    };
  };
  offer('Βγάλτε κωδικό');
  sheets.gone = () => clearInterval(looks);
  return e;
}

/** What there is, in one line. */
function line({ money, done, stars, pass }) {
  const all = [...(money || done ? [`<b>${euro(money)}</b>`, `${done}\u00a0${done === 1 ? 'κούρσα' : 'κούρσες'}`] : ['οι δρόμοι που ξέρετε']), ...(stars ? [`★\u00a0${stars.toFixed(1).replace('.', ',')}`] : []), ...(pass ? ['το πάσο σας'] : [])], last = all.pop();
  return all.length ? `${all.join(', ')} και ${last}` : last;
}
/** The page of the device that gets it, once the code is known to be good. is: what the server says of it. here: the pass has come before. only(): they have typed in the code of a pass, and want nothing but that; says what is wrong, or nothing. */
export function gets(sheets, from, moves, note, code, { has, mine, here }, only) {
  const risky = !!(only && mine), less1 = only ? `<button class="only">${here && mine ? 'Κρατήστε αυτά που έχετε εδώ' : 'Μόνο το πάσο'}</button>` : ''; // somebody typed in a pass, and may not know that anything could go
  const e = sheets.show('move', from, `<div class="page${risky ? ' risky' : ''}"><h2>Να έρθουν εδώ;</h2>
    <p>Από την άλλη συσκευή έρχονται ${line(has)}. Εκεί ξεκινάτε από την αρχή.</p>
    ${mine ? `<p class="goes">${mine.money || mine.done ? `Εδώ έχετε ${line({ ...mine, stars: 0, pass: false })}. Θα σβηστούν, δεν προστίθενται.` : 'Οι δρόμοι που μάθατε εδώ θα σβηστούν.'}${mine.pass ? ' Το πάσο που έχετε εδώ μένει.' : ''}</p>` : ''}
    ${has.quiet && !mine?.quiet ? '<p class="goes">Στην άλλη συσκευή δεν μπορείτε να μιλήσετε στον ασύρματο. Θα ισχύει και εδώ.</p>' : ''}
    ${risky ? less1 : ''}<button class="go">${mine ? 'Σβήστε αυτά και φέρτε τα άλλα' : 'Φέρτε τα εδώ'}</button>${risky ? '' : less1}<p class="wrong" role="status"></p>
    ${only ? `<p class="small">Σας έδωσε τον κωδικό κάποιος άλλος; ${here && mine ? 'Μην τα φέρετε' : 'Πάρτε μόνο το πάσο'}, αλλιώς χάνει ό,τι έχει.</p>` : ''}
    <p class="small">Η πρόοδος αλλάζει συσκευή ως τρεις φορές τη μέρα.</p></div>`);
  const b = e.querySelector('.go'), name = b.textContent, less = e.querySelector('.only');
  if (less) less.onclick = async () => {
    b.disabled = less.disabled = true;
    note('pass only');
    const wrong = await only();
    if (sheets.e !== e) return;
    if (!wrong) return sheets.back(); // the first page says what it has brought
    b.disabled = less.disabled = false;
    e.querySelector('.wrong').textContent = wrong;
  };
  let sure = !risky;
  b.onclick = async () => {
    if (!sure) return (sure = true), void (b.textContent = 'Σίγουρα; Πατήστε ξανά για να σβηστούν');
    b.disabled = true;
    if (less) less.disabled = true;
    b.textContent = 'Έρχονται…';
    note('move take');
    const wrong = why(await moves.take(code));
    if (!wrong) return; // the page starts over
    b.disabled = false;
    if (less) less.disabled = false;
    b.textContent = name;
    e.querySelector('.wrong').textContent = wrong;
  };
  return e;
}
