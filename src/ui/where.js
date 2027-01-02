// Where the page has been opened. An app that shows pages by itself, like Twitter's, may keep the microphone from them.
const ua = navigator.userAgent;
/** Which app, in its own word. Every one on Android says '; wv)' too, and before its name: that is the answer only for an app without one. TikTok says musical_ly. */
export const named = (ua) => (ua.match(/Twitter|FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|LinkedInApp|GSA/) || ua.match(/; wv\)/))?.[0];
export const APP = named(ua);
const ANDROID = /Android/.test(ua), APPLE = /iPhone|iPad/.test(ua);
/** And every other browser on an iPhone or an iPad, which is Safari inside. An iPad says that it is a Mac. */
export const SAFARI = /^Apple/.test(navigator.vendor);
/** Which of those it is. The phone itself may keep the microphone from any of them, and then it says no without having asked anybody. */
export const other = (ua) => ({ CriOS: 'Chrome', FxiOS: 'Firefox', EdgiOS: 'Edge', OPT: 'Opera' })[ua.match(/(CriOS|FxiOS|EdgiOS|OPT)\//)?.[1]];
const OTHER = other(ua);
/** Where the browsers made of Chrome have the switch for the graphics card, on a computer. No page may open that address: it has to be typed. Others keep it elsewhere, so nothing for them. */
export const system = (ua, brave) => (/Mobile|Android/.test(ua) || !/Chrome\//.test(ua) ? '' : `${/Edg\//.test(ua) ? 'edge' : /OPR\//.test(ua) ? 'opera' : brave ? 'brave' : 'chrome'}://settings/system`);
export const SYSTEM = system(ua, navigator.brave);
/** On Android none of them has ever given it. */
export const DEAF = /; wv\)/.test(ua);
let tucked = {};
/** The code in the link of the letter that whoever has paid gets (lib/mail.ts). It waits for a hand: see there. */
export const posted = () => new URLSearchParams(location.hash.slice(1)).get('code')?.slice(0, 20) || tucked.code || '';
/** The code in the picture that another device shows (move.js). It stands behind the #, which no browser sends to anybody, or where along() has put it. */
export const handed = () => (new URLSearchParams(location.hash.slice(1)).get('move') || new URLSearchParams(location.search).get('move'))?.slice(0, 20) || tucked.move || '';
/** Takes those two out of the address, where everybody who watches the screen can read them, and keeps them for posted() and handed(). Not where only the address leads out of an app. */
export function tuck() {
  const code = posted(), move = handed();
  if (!(code || move) || DEAF) return;
  tucked = { code, move };
  const u = new URL(location);
  u.searchParams.delete('move');
  history.replaceState(history.state, '', u.pathname + u.search);
}
/** The menu has them. */
export const untuck = () => void (tucked = {});
/** This address for another browser, with the code that is in it by now. The one from a letter as well: there it is taken at once, because a hand has just pressed something to get there. */
function along() {
  const u = new URL(location), code = posted(), move = handed();
  if (code) u.searchParams.set('code', code);
  if (move) u.searchParams.set('move', move);
  u.hash = '';
  return u;
}
const intent = (u) => `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;end`;
/** Opens it in Chrome. */
export const chrome = () => intent(along());
/** The way out of an app, to the phone's own browser. plain: the address, for whoever takes it there by hand; it says which app they come from, because no browser will. to: what opens it at a press.
    code: of the pass that they have in here, and would not have there. move: a code for all that they have (lib/moves.ts), which goes in its place: the pass comes with the rest. all(move): the same way out, with that. An app on an iPhone does not say how: Twitter's follows Safari's own word for it, and Instagram has one of its own and asks once more. Both were read about, not tried (25 Dec 2026). */
export function outside(app, android = ANDROID, code, move) {
  const u = along(), all = (move) => outside(app, android, code, move);
  if (move) u.searchParams.delete('code'), u.searchParams.set('move', move);
  else if (code) u.searchParams.set('code', code);
  for (const k of ['fbclid', 'browser']) u.searchParams.delete(k); // what the app has added, and what only shows the page that leads out
  u.searchParams.set('app', app);
  const plain = String(u);
  if (android) return { plain, code, all, to: intent(u), name: 'στον Chrome' };
  return app === 'Instagram' ? { plain, code, all, to: `instagram://extbrowser/?url=${encodeURIComponent(plain)}`, name: 'στον browser' } : { plain, code, all, to: 'x-safari-' + plain, name: 'στο Safari' };
}
/** The same out of wherever the microphone does not work and another browser may have it, or nothing. Whoever has only said no to the question needs no other browser. */
export const elsewhere = (code) => (APP ? !DEAF && outside(APP, ANDROID, code) : OTHER && !asked && outside(OTHER, false, code));
/** This address for whoever has to type it, with the friend who has sent them. */
export const short = () => location.host.replace(/^www\./, '') + (friend() && `/f/${friend()}`);
/** Goes there. Whoever still looks at this page some seconds later did not get out by it: then tell(how) says how to do it by hand. */
export function leave({ to, code, name }, tell) {
  location.href = to;
  setTimeout(() => document.hidden || tell(`Δεν άνοιξε; Γράψτε ${short()} ${name}${code ? ` και βάλτε στο «Έχω κωδικό» τον κωδικό σας. Είναι στην αρχική σελίδα` : ''}.`), 3000);
}

let from;
/** Where they came from: the site and the app, also one that they have left for this browser (`outside`), the receipt that somebody sent them (lib/share.ts), or a link that we have put somewhere (VIA in lib/site.ts). friend: the code of whoever has sent them (lib/friends.ts), which stays in the address until they drive: from an app it has to come along to the phone's own browser. reload: the page was open already. All but that code leaves the address, so that nobody passes it on. */
export function came() {
  if (from) return from;
  const u = new URL(location), take = (k) => [u.searchParams.get(k)?.slice(0, 20), u.searchParams.delete(k)][0], left = take('app'), friend = u.searchParams.get('f')?.slice(0, 20);
  from = { sent: take('sent'), via: take('via'), ...(friend && { friend }), fb: !!take('fbclid'), app: APP || left, ...(left && !APP && { left: true }), from: (document.referrer && new URL(document.referrer).host) || '', ...(performance.getEntriesByType('navigation')[0]?.type === 'reload' && { reload: true }) };
  if (from.sent) from.from = letter()?.from || ''; // the page of the receipt was in between
  if (from.sent || from.via || from.fb || left) history.replaceState(history.state, '', u);
  return from;
}
const SENT = 'tarifas-friend', KEPT = 30 * 86400e3; // where the browser has that code for a later visit, and for how long: many open the link now and play in the evening
function waits() {
  try {
    const [code, at] = localStorage.getItem(SENT)?.split(' ') || [];
    return Date.now() - at < KEPT ? code : '';
  } catch {
    return '';
  }
}
/** The code of the friend who has sent them, now or some days ago, or nothing. */
export const friend = () => (globalThis.location?.search && came().friend) || waits();
/** The server says that they are new and somebody has sent them, so this lasts until they drive. */
export function stay() {
  try {
    if (friend() !== waits()) localStorage.setItem(SENT, `${friend()} ${Date.now()}`);
  } catch {}
}
/** They drive, and the server knows who has sent them. */
export function arrived() {
  try {
    localStorage.removeItem(SENT);
  } catch {}
  const u = new URL(location);
  if (!u.searchParams.has('f')) return;
  u.searchParams.delete('f');
  history.replaceState(history.state, '', u);
}
/** What the page of that receipt has left here: { code, stars, from }. */
function letter() {
  try {
    return JSON.parse(sessionStorage.getItem('tarifas-sent'));
  } catch {}
}
/** A word about it. sent: that somebody has sent them, as the server says (greeting() in lib/friends.ts). */
export function sentWord(sent) {
  if (sent?.is === 'own') return 'Αυτός είναι ο δικός σας σύνδεσμος. Στείλτε τον σε φίλους.';
  const paper = receiptWord();
  if (sent?.is === 'old') return paper || 'Σας έστειλε φίλος. Παίζετε ήδη, οπότε δεν μετράτε για το πάσο του.'; // whoever has sent a receipt may not know of any pass
  return sent ? `${paper ? `${paper} Όποιος την έστειλε βλέπει` : 'Σας έστειλε φίλος. Βλέπει'} πόση ώρα οδηγείτε.` : paper;
}
function receiptWord() {
  const r = letter();
  if (!r?.stars) return '';
  return `Σας έστειλαν απόδειξη με ${String(r.stars).replace('.', ',')} ${r.stars === 1 ? 'αστέρι' : 'αστέρια'}. ${r.stars < 4 ? 'Δύσκολα θα τα πάτε χειρότερα.' : 'Τώρα οδηγείτε εσείς.'}`;
}

/** What the menu says about the microphone before anybody presses the button. known: they have a pass or keys, and know that it is about talking. */
export function beforehand(known) {
  if (DEAF) return 'Παίζεται με τη φωνή σας, αλλά αυτή η εφαρμογή δεν δίνει μικρόφωνο. Ανοίξτε το στον Chrome, με το κουμπί ή από το μενού ⋮.';
  if (APP && APPLE) return 'Παίζεται με τη φωνή σας. Αν δεν σας ζητηθεί το μικρόφωνο, ανοίξτε τη σελίδα στο Safari από το μενού της εφαρμογής.';
  return known ? 'Θα σας ζητηθεί το μικρόφωνο.' : 'Παίζεται με τη φωνή σας. Θα σας ζητηθεί το μικρόφωνο.';
}
const ASKED = 600; // milliseconds: nobody reads a question and says no to it sooner
let shut = false, asked = false;
/** Whether it was refused on this page, and after how many milliseconds. A no that takes its time is the player's own, to a question that comes again with the page. One that comes at once is the phone's or the browser's, and no reload changes it. */
export const said = (no, ms = 0) => void ((shut = no), (asked = no && (asked || ms > ASKED)));
/** Whether there is no use in asking for the microphone. Nobody is asked anything for this, and some browsers do not know. */
export const closed = async () => shut || (await navigator.permissions?.query({ name: 'microphone' }).catch(() => null))?.state === 'denied';
/** What to do when the browser has said no. paying: they have not asked for it yet, and are about to pay for talking. */
export function refused(paying) {
  if (APP && APPLE) return 'Αυτή η εφαρμογή δεν δίνει το μικρόφωνο. Ανοίξτε τη σελίδα στο Safari από το μενού της εφαρμογής.';
  if (DEAF) return 'Αυτή η εφαρμογή δεν δίνει το μικρόφωνο. Ανοίξτε τη σελίδα στον Chrome.';
  if (OTHER && !asked) return `Το ${/iPhone/.test(ua) ? 'iPhone' : 'iPad'} δεν δίνει το μικρόφωνο στον ${OTHER}. Ανοίξτε το από τις Ρυθμίσεις του, εκεί που λέει ${OTHER}, ή παίξτε στο Safari.`;
  if (paying) return `Η κουβέντα θέλει μικρόφωνο, και εδώ είναι κλειστό. ${APPLE ? 'Ανανεώστε τη σελίδα και πατήστε «Να επιτρέπεται» όταν σας ζητηθεί.' : `Ανοίξτε το από το εικονίδιο ${ANDROID ? 'αριστερά από τη' : 'δίπλα στη'} διεύθυνση της σελίδας.`}`;
  if (APPLE) return 'Η κουβέντα θέλει μικρόφωνο. Ανανεώστε τη σελίδα, πατήστε ξανά το κουμπί και μετά «Να επιτρέπεται».';
  if (ANDROID) return 'Η κουβέντα θέλει μικρόφωνο. Πατήστε το εικονίδιο αριστερά από τη διεύθυνση της σελίδας, ανοίξτε το μικρόφωνο στις άδειες και πατήστε ξανά.';
  return 'Η κουβέντα θέλει μικρόφωνο. Επιτρέψτε το από το εικονίδιο δίπλα στη διεύθυνση της σελίδας και πατήστε ξανά.';
}
