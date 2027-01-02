// What the page says about paying, in the menu, on the black screen and in the street, and the way to Stripe's page. The one of ours is till.js.
import { here as room } from '../game/room.js';
import { leaving } from '../going.js';
import { called } from '../game/bought.js';
import { lasts } from '../game/lasts.js';
import { CREST, esc } from './bits.js';

const WRONG = {
  try: 'Εδώ μόνο δοκιμάζετε, δεν πληρώνει κανείς.', // src/trying.js
  full: 'Αυτή τη στιγμή δεν χωράει κανέναν άλλο η πόλη, ούτε όποιον πληρώνει. Δοκιμάστε σε λίγο.',
  sold: 'Τα πάσα εξαντλήθηκαν για την ώρα: κρατάμε θέση στην πόλη για όσους έχουν ήδη. Σύντομα θα βγουν κι άλλα.', // `cap` in lib/settings.ts
  enough: 'Πολλές προσπάθειες για σήμερα. Ξαναδοκιμάστε αύριο.',
  gone: 'Αυτό το πάσο δεν πουλιέται πια.', // taken out of sale while the page was open
};
/** Somebody has come back from Stripe, and it did not go well. */
const BACK = {
  wait: 'Η πληρωμή σας δεν έχει ολοκληρωθεί ακόμη. Ανανεώστε τη σελίδα σε λίγο.',
  over: 'Το πάσο που είχατε πληρώσει τελείωσε.',
  unknown: 'Δεν βρήκαμε αυτή την πληρωμή.',
  failed: 'Δεν μπορέσαμε να δούμε την πληρωμή σας. Ανανεώστε τη σελίδα σε λίγο.',
};
/** The same for a code that somebody has typed in, or whose link they have opened. */
const CODE = {
  over: 'Αυτός ο κωδικός δεν ισχύει πια.',
  taken: 'Σας πρόλαβαν. Αυτόν τον κωδικό τον έχει ήδη άλλος οδηγός. Αν είστε εσείς, η αρχική σελίδα εκεί που τον βάλατε γράφει έναν δικό σας, για άλλη συσκευή.',
  unknown: 'Δεν υπάρχει τέτοιος κωδικός. Δείτε τον ξανά, γράμμα γράμμα.',
  own: 'Αυτός είναι ο δικός σας κωδικός. Τον δίνετε σε φίλους.', // of somebody who brings friends (lib/friends.ts)
  old: 'Αυτός ο κωδικός είναι για όποιον παίζει πρώτη φορά.',
  often: 'Σήμερα αυτό το πάσο άλλαξε ήδη 3 φορές συσκευή. Ξαναδοκιμάστε μετά τα μεσάνυχτα.', // OFTEN in lib/pay.ts
  move: 'Αυτός φέρνει την πρόοδό σας από άλλη συσκευή. Γράψτε τον στην αρχική σελίδα.', // lib/moves.ts
  enough: WRONG.enough,
  failed: 'Δεν μπορέσαμε να δούμε τον κωδικό. Δοκιμάστε ξανά σε λίγο.',
};
/** Brings a pass to this browser, by the payment or by its code. The code of a friend is good too, and brings none: is 'friend'. is: how it went. says: what is wrong, or nothing. got: what a good code has brought (Got in lib/pay.ts). */
export async function fetchPass(what, code) {
  const r = await fetch('pay/back', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: what }) }).catch(() => null), v = (await r?.json().catch(() => null)) || {};
  const is = r?.ok && v.is ? v.is : v.error === 'enough' ? 'enough' : 'failed';
  return { is, says: is === 'ok' || is === 'friend' ? '' : (code ? CODE : BACK)[is] || BACK.failed, ...(v.got && { got: v.got }) };
}
const cab = (things) => (things?.length ? `Στο ταξί σας: ${things.map(called).join(', ')}.` : '');
/** What a code has brought, in one line: for the first page, and the black screen. */
export function gained({ skip, fine, hours, things }) {
  const long = hours ? ` για ${lasts(hours)}` : '';
  const what = skip ? `Ο κωδικός σάς βάζει στην πόλη χωρίς ουρά${long}. Δεν έχει κουβέντα: οι πελάτες δεν σας απαντούν.` : fine ? `Ο κωδικός σάς δίνει ${esc(fine.name)}${long}: χωρίς ουρά, με κουβέντα, ${esc(fine.brief)}.` : `Με τον κωδικό μπαίνετε χωρίς ουρά και οι πελάτες σάς απαντούν${long}.`;
  return [what, cab(things)].filter(Boolean).join(' ');
}
/** The same as a page: what it is called, what one gets, what one does not, and for how long. */
export function gain({ skip, fine, hours, from, until, things }) {
  const long = hours && lasts(hours);
  return `<h2>${skip ? 'Χωρίς ουρά' : fine ? esc(fine.name) : 'Με κουβέντα'}</h2>
    <p><b>Μπαίνετε αμέσως στην πόλη</b>, όσοι κι αν περιμένουν.</p>
    <p>${skip ? '<b>Δεν έχει κουβέντα.</b> Οι πελάτες δεν απαντούν σε όσα τους λέτε.' : '<b>Μιλάτε στους πελάτες</b> με το μικρόφωνο, και σας απαντούν.'}</p>
    ${fine ? `<p>Οδηγείτε ${esc(fine.brief)}.</p>` : ''}${things?.length ? `<p>${cab(things)}</p>` : ''}
    <p>${from ? `${long ? `<b>Ισχύει για ${long}.</b> ` : ''}Αρχίζει ${till(from)}, όταν τελειώσει αυτό που έχετε ήδη.` : `<b>Ισχύει ${long ? `για ${long}, ` : ''}ως ${till(until)}.</b>${long ? ' Ο χρόνος μετράει από τώρα, και όταν δεν παίζετε.' : ''}`}</p>`;
}

export const euros = (cents) => `${cents % 100 ? (cents / 100).toFixed(2).replace('.', ',') : cents / 100}\u00a0€`;
/** Beside the price of the finer pass: the game has euros of its own, and drivers asked which of the two these were. */
export const REAL = 'αληθινά λεφτά';
/** Beside every price: drivers asked each other whether one pays every month (the owner's word of 29 December 2026). It is true of all of them: `mode: 'payment'` in lib/pay.ts. ONE is for where there is only room for a word.
    On 30 December some took «μία φορά» for a pass that never ends: so it says as well that it does. */
export const ONCE = 'Πληρώνετε μία φορά, για τις μέρες που γράφει το πάσο. Μετά τελειώνει. Δεν είναι συνδρομή.', ONE = 'εφάπαξ';
/** Where a pass is sold, and in the letter with its code (lib/mail.ts): on 30 December 2026 a buyer read of it only when it had moved for the third time, and could not play until midnight. OFTEN in lib/pay.ts. */
export const MOVES = 'Το πάσο αλλάζει συσκευή ή browser ως 3 φορές τη μέρα.';
/** Why nobody answers somebody whose pass is still good. spent: how many answers it had, or 'today' if there are more tomorrow. */
export const used = (spent) => (spent === 'today' ? 'Πήρατε όλες τις απαντήσεις της ημέρας. Οι πελάτες σας απαντούν πάλι από αύριο.' : `Το πάσο σας έφτασε το όριο των ${spent.toLocaleString('el')} απαντήσεων, γι’ αυτό οι πελάτες δεν σας απαντούν πια.`);
/** Where a pass is sold: on 30 December 2026 one buyer had expected a GPS. */
export const WAY = 'Το πάσο δεν έχει GPS: το «Πού στρίβω;» κοστίζει μισή κούρσα και με πάσο.';
/** The last day of a pass that begins now: «τις 29 Ιανουαρίου». One that is over within three days: with the hour. */
export const last = (hours, now = Date.now()) => (hours < 72 ? till(now + hours * 3600e3, now) : `τις ${new Date(now + hours * 3600e3).toLocaleDateString('el', { day: 'numeric', month: 'long' })}`);
/** ONCE for one pass, with its own days. more: they have one already, and the days of this one come on top, so we do not say here when they end. */
export const once = ({ hours }, more, now) => `Πληρώνετε μία φορά και ισχύει για ${lasts(hours)}${more ? ' ακόμη' : `, ως ${last(hours, now)}`}. Μετά τελειώνει. Δεν είναι συνδρομή.`;
/** Why the month costs somebody less: so many hours at the wheel, which the server has counted. */
export const because = (hours) => `Έχετε έκπτωση, γιατί παίξατε ${hours} ώρες.`;
/** The plain pass as it stands on the first page and in the menu of the street. The page behind it has the other one too. Whoever has driven for two hours gets the month for less. */
export function plainOne({ passes, plain, drove }) {
  const shown = passes.find((p) => p.was) || passes[0];
  return { kind: 'talk', name: plain ? 'Με κουβέντα' : 'Χωρίς ουρά', says: drove ? because(drove) : plain ? 'Τους μιλάτε, σας απαντούν.' : 'Μπαίνετε αμέσως.', price: shown.cents, was: shown.was, hours: lasts(shown.hours) };
}
/** What one can buy, as a ticket: one press opens the page about it. */
export const ticket = (t) => `<button class="tick ${t.kind}"><span><b>${t.kind === 'fine' ? CREST : ''}${esc(t.name)}</b><i>${esc(t.says)}</i></span><em><strong>${euros(t.price)}</strong><small>${t.was ? `<s>${euros(t.was)}</s>` : ''}${t.hours}, ${ONE}${t.kind === 'fine' ? `<br>${REAL}` : ''}</small></em></button>`;
/** «σήμερα στις 23:10», «αύριο στις 9:05», «μεθαύριο στη 1:20». Further away than that: the date. */
export function till(at, now = Date.now()) {
  const t = new Date(at), midnight = (d) => new Date(d).setHours(0, 0, 0, 0), days = Math.round((midnight(at) - midnight(now)) / 86400e3);
  const hour = `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`;
  return `${['σήμερα', 'αύριο', 'μεθαύριο'][days] || `τις ${t.toLocaleDateString('el', { day: 'numeric', month: 'long' })}`} στ${t.getHours() === 1 ? 'η' : 'ις'} ${hour}`;
}

/** Asks for a till. what: { fine: true, cents } for the dearer pass, or which of the plain ones, { hours, cents }: they pay what this page has shown them, also if the price has changed since. here: for one on a page of ours. Gets { url }, a page at Stripe, or { id, secret, key } for its form, or { wrong }: why there is none. */
export async function start(what, here) {
  const r = await fetch('pay/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ city: room(), ...(what.fine ? { fine: true, cents: what.cents } : { hours: what.hours, cents: what.cents }), ...(here && { here }) }) }).catch(() => null), v = (await r?.json().catch(() => null)) || {};
  return v.url || v.secret ? v : { wrong: WRONG[v.error] || 'Η πληρωμή δεν άνοιξε. Δοκιμάστε ξανά σε λίγο.' };
}
/** Leaves for Stripe's page. If that cannot be: says why. still(): whether they want to, by the time we know where it is. */
export async function leave(what, still = () => true) {
  if (globalThis.shell?.till) return globalThis.shell.till(); // nobody pays inside our own apps
  const { url, wrong } = await start(what);
  if (!still()) return '';
  if (wrong) return wrong;
  go(url);
  return new Promise(() => {}); // on the way
}
let desk;
/** Fetches the page for paying before anybody pays, because it stays the page of this version of the game. The server has it for a day after that, and whoever has had the game open for longer would have to leave it to pay. */
export const early = () => (desk ??= import('./till.js').catch(() => (desk = null))); // the next one tries again
/** Pays for a pass on a page over whatever is open (till.js). The menu is up before the game is: that hears of it as soon as it listens. renew: they are in the city already, which has to hear of it.
    On 25 Dec 2026 four iPhones closed the page within three seconds of that one coming up. Whoever this has just happened to pays at Stripe, where no city takes up the room. */
export async function buy(hud, what, from, sheets, { renew, ...more } = {}) {
  if (globalThis.shell?.till) return globalThis.shell.till();
  const was = sheets.e, note = (is, also) => void hud.heard.then(() => hud.onTill(is, also));
  const [desk, { killed }] = await Promise.all([early(), import('../level.js')]), { till } = desk || {}, fell = /^till/.test(killed?.last);
  if (sheets.e !== was) return ''; // closed meanwhile
  if (!till || fell) return note('away', { why: fell ? 'killed' : 'no page' }), leave(what, () => sheets.e === was);
  return till(what, from, sheets, { ...more, note, paid: () => hud.heard.then(() => hud.onPaid(renew)) });
}
export function go(url) {
  addEventListener('pageshow', (e) => e.persisted && location.reload()); // the browser's own way back shows this page as it was left
  leaving();
  location.assign(url);
}
