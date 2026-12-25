// What the page says about paying, in the menu, on the black screen and in the street, and the way to Stripe's page. The one of ours is till.js.
const WRONG = {
  full: 'Αυτή τη στιγμή δεν χωράει κανέναν άλλο η πόλη, ούτε όποιον πληρώνει. Δοκιμάστε σε λίγο.',
  enough: 'Πολλές προσπάθειες για σήμερα. Ξαναδοκιμάστε αύριο.',
  gone: 'Αυτό δεν πουλιέται πια σε αυτή την τιμή. Ανανεώστε τη σελίδα.', // taken out of sale while the page was open
  over: 'Οι απαντήσεις αυτές θέλουν πάσο, και το δικό σας τελείωσε.',
};
/** Somebody has come back from Stripe, and it did not go well. */
const BACK = {
  wait: 'Η πληρωμή σας δεν έχει ολοκληρωθεί ακόμη. Ανανεώστε τη σελίδα σε λίγο.',
  over: 'Αυτή η πληρωμή δεν ισχύει πια.',
  unknown: 'Δεν βρήκαμε αυτή την πληρωμή.',
  failed: 'Δεν μπορέσαμε να δούμε την πληρωμή σας. Ανανεώστε τη σελίδα σε λίγο.',
};
/** The same for a code that somebody has typed in, or whose link they have opened. */
const CODE = {
  over: 'Αυτός ο κωδικός δεν ισχύει πια.',
  answers: 'Το πάσο αυτό έληξε. Οι απαντήσεις που είχατε πάρει χωριστά είναι τώρα εδώ και σας περιμένουν στο επόμενο πάσο.',
  taken: 'Σας πρόλαβαν. Αυτόν τον κωδικό τον έχει ήδη άλλος οδηγός. Αν είστε εσείς, το μενού εκεί που τον βάλατε γράφει έναν δικό σας, για άλλη συσκευή.',
  unknown: 'Δεν υπάρχει τέτοιος κωδικός. Δείτε τον ξανά, γράμμα γράμμα.',
  enough: WRONG.enough,
  failed: 'Δεν μπορέσαμε να δούμε τον κωδικό. Δοκιμάστε ξανά σε λίγο.',
};
/** Brings a pass to this browser, by the payment or by its code. is: how it went. says: what is wrong, or nothing. */
export async function fetchPass(what, code) {
  const r = await fetch('pay/back', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: what }) }).catch(() => null), v = (await r?.json().catch(() => null)) || {};
  const is = r?.ok && v.is ? v.is : v.error === 'enough' ? 'enough' : 'failed';
  return { is, says: is === 'ok' ? '' : (code ? CODE : BACK)[is] || BACK.failed };
}

export const euros = (cents) => `${cents % 100 ? (cents / 100).toFixed(2).replace('.', ',') : cents / 100}\u00a0€`;
/** «σήμερα στις 23:10», «αύριο στις 9:05», «μεθαύριο στη 1:20». Further away than that: the date. */
export function till(at, now = Date.now()) {
  const t = new Date(at), midnight = (d) => new Date(d).setHours(0, 0, 0, 0), days = Math.round((midnight(at) - midnight(now)) / 86400e3);
  const hour = `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`;
  return `${['σήμερα', 'αύριο', 'μεθαύριο'][days] || `τις ${t.toLocaleDateString('el', { day: 'numeric', month: 'long' })}`} στ${t.getHours() === 1 ? 'η' : 'ις'} ${hour}`;
}

/** Asks for a till. what: { hours, cents } of a pass, with fine for the dearer one, or { answers, cents } of a pack: they pay what this page has shown them, also if the price has changed since. here: for one on a page of ours. Gets { url }, a page at Stripe, or { id, secret, key } for its form, or { wrong }: why there is none. */
export async function start(what, here) {
  const r = await fetch('pay/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...(what.fine && { fine: true }), ...(what.hours ? { hours: what.hours } : { answers: what.answers }), cents: what.cents, ...(here && { here }) }) }).catch(() => null), v = (await r?.json().catch(() => null)) || {};
  return v.url || v.secret ? v : { wrong: WRONG[v.error] || 'Η πληρωμή δεν άνοιξε. Δοκιμάστε ξανά σε λίγο.' };
}
/** Leaves for Stripe's page. If that cannot be: says why. still(): whether they want to, by the time we know where it is. */
export async function leave(what, still = () => true) {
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
  const was = sheets.e, note = (is, also) => void hud.heard.then(() => hud.onTill(is, also));
  const [desk, { killed }] = await Promise.all([early(), import('../level.js')]), { till } = desk || {}, fell = /^till/.test(killed?.last);
  if (sheets.e !== was) return ''; // closed meanwhile
  if (!till || fell) return note('away', { why: fell ? 'killed' : 'no page' }), leave(what, () => sheets.e === was);
  return till(what, from, sheets, { ...more, note, paid: () => hud.heard.then(() => hud.onPaid(renew)) });
}
export function go(url) {
  addEventListener('pageshow', (e) => e.persisted && location.reload()); // the browser's own way back shows this page as it was left
  location.assign(url);
}
