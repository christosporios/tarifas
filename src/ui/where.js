// Where the page has been opened. An app that shows pages by itself, like Twitter's, may keep the microphone from them.
const ua = navigator.userAgent;
/** Which app, in its own word. Every one on Android says '; wv)' too, and before its name: that is the answer only for an app without one. TikTok says musical_ly. */
export const named = (ua) => (ua.match(/Twitter|FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|LinkedInApp|GSA/) || ua.match(/; wv\)/))?.[0];
export const APP = named(ua);
const ANDROID = /Android/.test(ua), APPLE = /iPhone|iPad/.test(ua);
/** And every other browser on an iPhone or an iPad, which is Safari inside. An iPad says that it is a Mac. */
export const SAFARI = /^Apple/.test(navigator.vendor);
/** Where the browsers made of Chrome have the switch for the graphics card, on a computer. No page may open that address: it has to be typed. Others keep it elsewhere, so nothing for them. */
export const system = (ua, brave) => (/Mobile|Android/.test(ua) || !/Chrome\//.test(ua) ? '' : `${/Edg\//.test(ua) ? 'edge' : /OPR\//.test(ua) ? 'opera' : brave ? 'brave' : 'chrome'}://settings/system`);
export const SYSTEM = system(ua, navigator.brave);
/** On Android none of them has ever given it. */
export const DEAF = /; wv\)/.test(ua);
/** The code in the link of the letter that whoever has paid gets (lib/mail.ts). It waits for a hand: see there. */
export const posted = () => new URLSearchParams(location.hash.slice(1)).get('code')?.slice(0, 20) || '';
/** Opens the same address there, with the code that is in it by now. The one from a letter as well: there it is taken at once, because a hand has just pressed this. */
export function chrome() {
  const u = new URL(location), code = posted();
  if (code) u.searchParams.set('code', code);
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;end`;
}

let from;
/** Where they came from: the site and the app, the receipt that somebody sent them (lib/share.ts), or a link that we have put somewhere (VIA in lib/site.ts). reload: the page was open already. It leaves the address, so that nobody passes it on. */
export function came() {
  if (from) return from;
  const u = new URL(location), take = (k) => [u.searchParams.get(k)?.slice(0, 20), u.searchParams.delete(k)][0];
  from = { sent: take('sent'), via: take('via'), fb: !!take('fbclid'), app: APP, from: (document.referrer && new URL(document.referrer).host) || '', ...(performance.getEntriesByType('navigation')[0]?.type === 'reload' && { reload: true }) };
  if (from.sent) from.from = letter()?.from || ''; // the page of the receipt was in between
  if (from.sent || from.via || from.fb) history.replaceState(history.state, '', u);
  return from;
}
/** What the page of that receipt has left here: { code, stars, from }. */
function letter() {
  try {
    return JSON.parse(sessionStorage.getItem('tarifas-sent'));
  } catch {}
}
/** A word about it. */
export function sentWord() {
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
/** And when the browser has said no. */
export function refused() {
  if (APP && APPLE) return 'Αυτή η εφαρμογή δεν δίνει το μικρόφωνο. Ανοίξτε τη σελίδα στο Safari από το μενού της εφαρμογής.';
  if (DEAF) return 'Αυτή η εφαρμογή δεν δίνει το μικρόφωνο. Ανοίξτε τη σελίδα στον Chrome.';
  if (APPLE) return 'Η κουβέντα θέλει μικρόφωνο. Ανανεώστε τη σελίδα, πατήστε ξανά το κουμπί και μετά «Να επιτρέπεται».';
  if (ANDROID) return 'Η κουβέντα θέλει μικρόφωνο. Πατήστε το εικονίδιο αριστερά από τη διεύθυνση της σελίδας, ανοίξτε το μικρόφωνο στις άδειες και πατήστε ξανά.';
  return 'Η κουβέντα θέλει μικρόφωνο. Επιτρέψτε το από το εικονίδιο δίπλα στη διεύθυνση της σελίδας και πατήστε ξανά.';
}
