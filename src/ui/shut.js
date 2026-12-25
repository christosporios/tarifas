// X and Instagram show pages in a browser of their own. On 24 and 25 Dec 2026 a fifth of the new players in the one of X got their first fare paid,
// and half of all others. So the owner wants both closed: whoever comes from there is asked to go on in the phone's own browser. Nothing of the game loads for this page. If the button does nothing, they may play in here after all.
import { el } from './bits.js';
import { APP, outside } from './where.js';

/** Counted, and nothing else: no visit is written down for a page that is no game. pressed: open, copy or here. */
const tell = (pressed) => void fetch('play/shut', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ app: APP, pressed }) }).catch(() => {});

/** X opens pages before anybody has tapped their link. Those count when somebody looks at them. */
const seen = () => (document.hidden ? document.addEventListener('visibilitychange', seen, { once: true }) : tell());

const TRIED = new URLSearchParams(location.search).has('browser'); // the address to try this page at shows it to everybody
/** Who has something in here that would not come along: fares that they have earned, or a payment that they are just coming back from. And who has found no way out before. */
function stays() {
  try {
    return new URLSearchParams(location.search).has('pay') || !!localStorage.getItem('tarifas-here') || JSON.parse(localStorage.getItem('tarifas'))?.done > 0;
  } catch {
    return false;
  }
}
let once;
/** Shows the page. It is over when this one may play in here, and for most that is never. */
export const shut = () => (once ??= close());
async function close() {
  if (!TRIED && stays()) return;
  const { plain, to, name } = outside(APP), root = document.getElementById('ui');
  const page = el('div', 'menu shut', `
    <div class="panel">
      <div class="about"><h1 aria-label="Ταρίφας"><span>ΤΑΡΙ</span><span>ΦΑΣ</span></h1>
      <p class="lead">Ανοίξτε το παιχνίδι στον browser του κινητού σας.</p></div>
      <div class="set"><button class="chrome">Άνοιγμα ${name}</button>
      <p class="need">Δεν άνοιξε; Βρείτε το «Άνοιγμα στον browser» στο μενού της εφαρμογής, ή <button class="copy">αντιγράψτε τη διεύθυνση</button>.</p>
      <p class="need" hidden>Αν δεν γίνεται, <button class="copy here">παίξτε εδώ</button>.</p></div>
    </div>`);
  root.replaceChildren(page);
  const here = page.querySelector('.here'), asked = new Promise((go) => (here.onclick = go));
  let gone;
  /** Whoever still looks at this page some seconds after they have pressed something did not get out by it. Whoever did, and comes back later, is not asked in. */
  const wait = () => {
    clearTimeout(gone);
    gone = setTimeout(() => (here.parentNode.hidden = false), 4000);
  };
  document.addEventListener('visibilitychange', () => clearTimeout(gone));
  page.querySelector('.chrome').onclick = () => (tell('open'), wait(), (location.href = to));
  page.querySelector('.copy').onclick = async ({ target }) => {
    tell('copy'), wait();
    target.textContent = (await navigator.clipboard?.writeText(plain).then(() => true, () => false)) ? 'η διεύθυνση αντιγράφηκε' : 'γράψτε tarifas.cab στον browser σας';
  };
  // a pass is a cookie, and that stays in here as well
  const can = !TRIED && await fetch('talk/status?credit').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (can?.think) return page.remove();
  seen();
  await asked;
  tell('here');
  try {
    localStorage.setItem('tarifas-here', 1);
  } catch {}
  page.remove();
}
