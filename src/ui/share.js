// The receipt of a ride, to send to a friend: a link with a page and a picture of its own (app/r). Only downloaded when somebody asks for one.
import { TOUCH, sends } from './touch.js';
import { el, esc } from './bits.js';
import { fill } from './whole.js';

const LOOKS = `
.send { position: absolute; inset: 0; z-index: 8; display: grid; place-items: center; padding: 20px; background: rgba(10,12,18,.72); pointer-events: auto; cursor: pointer; animation: show .2s; }
@keyframes show { from { opacity: 0; } }
.send > div { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 270px; gap: 24px; width: min(940px, 100%); max-height: 100%; overflow-y: auto; padding: 22px; background: #fffdf4; color: var(--ink); font-family: var(--text); cursor: default; box-shadow: 0 24px 80px rgba(0,0,0,.55); }
.send figure { display: grid; place-items: center; align-self: center; margin: 0; aspect-ratio: var(--shape); background: #ece6d3; font-size: 14px; font-weight: 600; }
.send figure > * { grid-area: 1 / 1; }
.send img { display: block; width: 100%; -webkit-touch-callout: default; user-select: auto; -webkit-user-select: auto; pointer-events: auto; }
.send h2 { margin: 0 34px 6px 0; font: 900 27px/1.08 var(--text); letter-spacing: -.02em; }
.send p { margin: 0; font-size: 14px; line-height: 1.42; font-weight: 500; text-wrap: pretty; }
.send .do { display: grid; align-content: start; gap: 9px; }
.send .do p { margin-bottom: 8px; }
.send .do button { min-height: 46px; padding: 10px 16px; border: 0; box-shadow: inset 0 0 0 2px var(--ink); background: none; color: inherit; font: 700 16px/1.2 var(--text); text-align: left; cursor: pointer; }
.send .do button:first-of-type { background: var(--ink); color: var(--cab); font-weight: 900; font-size: 19px; min-height: 56px; }
.send .do button:hover:not(:disabled) { background: #d8301a; color: #fff; box-shadow: none; }
.send .do button:disabled { opacity: .45; cursor: default; }
.send > div:focus { outline: none; }
.send button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.send .shut { position: absolute; right: 6px; top: 5px; z-index: 1; width: 44px; height: 44px; border: 0; background: none; color: inherit; font: 400 27px/1 var(--text); cursor: pointer; }
@media (max-width: 720px) and (min-height: 521px) { .send > div { grid-template-columns: 1fr; gap: 16px; padding: 50px 16px 16px; } }
@media (max-height: 520px) { .send { padding: 8px; } .send > div { grid-template-columns: minmax(0, 1fr) 236px; gap: 16px; padding: 12px; } .send h2 { font-size: 21px; } .send p { font-size: 12.5px; } .send .do { gap: 7px; } .send .do p { margin-bottom: 3px; } .send .do button { min-height: 42px; font-size: 14.5px; } .send .do button:first-of-type { min-height: 48px; font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .send { animation: none; } }
`;
const TURNS = 300, STUCK = 600; // milliseconds that a phone gets to turn back upright once the page no longer fills the screen, and after which nobody waits for it to say so
const MEANT = 700; // milliseconds on the gas that close a page which is still busy
class Again extends Error { again = true; } // the same tap once more will do
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
let looks, now = null; // the page that is there
/** The phone's own way back closes the page, and not the game. The step in the history stays for the next page: to take it out would come too late for one that opens at once. */
const step = () => {
  if (!history.state?.card) history.pushState({ card: true }, '');
};
globalThis.addEventListener?.('popstate', () => !history.state?.card && now?.close('back'));

/** The page over the street. While it is open the cab drives itself nowhere: whoever steps on the gas has seen enough of it. todo: [label, what it does, how it is counted, { signs: drawn after the label, half: two of them side by side }], the first one is the one that is meant. */
export function lay(hud, { head, says, alt, shape, todo }, note) {
  looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
  const e = el('div', 'send', `<div role="dialog" tabindex="-1" aria-modal="true" aria-label="${esc(head)}"><button class="shut" aria-label="Κλείσιμο">×</button><figure style="--shape:${shape}"><span>Τυπώνεται…</span></figure><div class="do"><h2>${esc(head)}</h2><p>${esc(says)}</p></div></div>`);
  let narrow = false; // it filled the screen before
  const figure = e.querySelector('figure'), box = e.querySelector('.do'), card = {
    rested: false,
    away: false, // the phone's list is over us: nothing is drawn (main.js)
    busy: false, // it makes something that they have asked for. Nobody loses that by a thumb that lands beside the page, where the wheel and the pedals are, or by one touch of the gas
    /** by: what closed it, for whoever counts that. */
    close(by) {
      if (hud.card !== card) return;
      hud.card = now = null;
      card.away = false;
      e.remove();
      card.onClose?.(by);
      if (narrow) void fill();
    },
    /** what: for the phone's own list of apps and people. On Android it does not go together with a page that fills the screen: both who pressed there on 24 Dec 2026 had to leave the game, 7 and 15 seconds
        later. So the page gets smaller first, and larger again once this one is closed: before that the next tap would be spent on it, and the list wants a tap of its own. Some phones never say how it
        went. Nothing waits for that: one touch and we are back. On 26 Dec 2026 Chrome refused
        two of the four who came out of the whole screen for it, and nobody else; why, we don't know. One of them tapped once more, with the page small already, and it went: so we ask for that. */
    async hand(what) {
      const full = !!document.fullscreenElement;
      if (full) {
        narrow = true;
        await Promise.race([document.exitFullscreen().catch(() => {}), nap(STUCK)]);
        await nap(TURNS);
      }
      const from = performance.now(), back = () => (card.away = false), told = (how) => (back(), note('handed', { how, secs: Math.round((performance.now() - from) / 100) / 10, ...(full && { full }) }));
      if (hud.card === card) card.away = true;
      addEventListener('pointerdown', back, { once: true, capture: true });
      try {
        await navigator.share(what);
        told('sent');
      } catch (err) {
        told(err.name === 'AbortError' ? 'shut' : err.name);
        throw full && err.name === 'NotAllowedError' ? new Again() : err;
      } finally {
        removeEventListener('pointerdown', back, { capture: true });
      }
    },
    /** What was held down when it opened does not count. */
    free(driving) {
      if (!driving) (card.rested = true), (card.since = 0);
      else if (card.rested && performance.now() - (card.since ||= performance.now()) >= (card.busy ? MEANT : 0)) card.close('gas');
    },
    show(src) {
      return new Promise((ok, no) => {
        const i = Object.assign(new Image(), { alt, onload: () => (figure.replaceChildren(i), ok()), onerror: () => no(new Error('no picture')) });
        i.src = src;
      });
    },
    ready: (...ids) => buttons.forEach((b, i) => ids.includes(todo[i][2]) && (b.disabled = false)),
    fail: (why) => figure.replaceChildren(el('span', '', esc(why))),
    figure, box,
  };
  const buttons = todo.map(([label, act, id, more]) => {
    const b = el('button', more?.half ? 'half' : '', `<span>${esc(label)}</span>${more?.signs || ''}`), text = b.firstChild;
    b.disabled = true;
    b.onclick = async () => {
      note('sent', id);
      const done = await act().catch((err) => (err.name === 'AbortError' ? '' : err instanceof Again ? 'Πατήστε ξανά' : 'Δεν έγινε. Δοκιμάστε αλλιώς.')); // the first: closed the phone's own list
      if (!done) return;
      text.textContent = done;
      setTimeout(() => (text.textContent = label), 2500);
    };
    box.append(b);
    return b;
  });
  e.onclick = (ev) => void (ev.target === e && !card.busy && card.close('beside')); // false would undo the click on a switch inside
  e.querySelector('.shut').onclick = () => card.close('x');
  hud.root.append((hud.card = now = card).e = e);
  if (TOUCH) step();
  e.firstChild.focus({ preventScroll: true });
  return card;
}

export const copy = (text) => navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);
const get = (url) => fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('HTTP ' + r.status))));

/** Where a receipt can be seen from now on. The ride may be on its way to the server still. */
export async function address(ride, line) {
  for (const pause of [0, 700, 2000]) {
    await new Promise((ok) => setTimeout(ok, pause));
    const { code } = await fetch('play/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ride, line }) }).then((r) => r.json()).catch(() => ({}));
    if (code) return code;
  }
  throw new Error('no address');
}
/** slip: { ride, line }. note(what, more) writes it down. */
export async function receipt(hud, { ride, line }, note) {
  const text = 'Η απόδειξη από την τελευταία μου κούρσα.', name = 'tarifas-apodeixi.png';
  const whole = sends(new File([], name, { type: 'image/png' })); // the phone takes pictures too
  let link, tall;
  const copied = async () => ((await copy(link)) ? 'Αντιγράφηκε' : (prompt('Ο σύνδεσμος:', link), ''));
  const post = (at, what) => async () => void open(`${at}?${new URLSearchParams(what())}`, '_blank', 'noopener');
  const story = () => card.hand({ files: [tall] }).then(() => card.close('sent'));
  const friend = () => card.hand({ text, url: link }).then(() => card.close('sent'), (err) => (err.name === 'AbortError' || err instanceof Again ? Promise.reject(err) : copied())); // closed the list, or there was none
  const card = lay(hud, {
    head: 'Στείλτε την σε φίλο', says: 'Όποιος έχει τον σύνδεσμο βλέπει αυτή την εικόνα και τίποτε άλλο.', alt: 'Η απόδειξη της κούρσας', shape: '1200 / 630',
    todo: TOUCH
      ? [[navigator.share ? 'Στείλτε την' : 'Αντιγραφή συνδέσμου', navigator.share ? friend : copied, navigator.share ? 'share' : 'link'], ...(whole ? [['Εικόνα για story', story, 'story']] : [])]
      : [['Αντιγραφή συνδέσμου', copied, 'link'], ['Στο Facebook', post('https://www.facebook.com/sharer/sharer.php', () => ({ u: link })), 'facebook'], ['Στο X', post('https://x.com/intent/post', () => ({ text, url: link })), 'x']],
  }, note);
  const from = performance.now();
  let code;
  try {
    code = await address(ride, line);
  } catch (e) {
    console.warn('[share]', e.message);
    return card.fail('Ο εκτυπωτής μάσησε το χαρτί. Δοκιμάστε στην επόμενη κούρσα.');
  }
  link = `${location.origin}/r/${code}`;
  card.ready('share', 'link', 'facebook', 'x'); // the address is all they need: the picture can take seconds
  try {
    const src = URL.createObjectURL(await get(`/r/${code}/picture`));
    card.onClose = () => URL.revokeObjectURL(src);
    await card.show(src);
    note('slip', { ms: Math.round(performance.now() - from), ...(hud.card !== card && { shut: true }) });
    if (!whole || hud.card !== card) return;
    tall = new File([await get(`/r/${code}/picture?tall`)], name, { type: 'image/png' }); // before anybody asks: afterwards it would be too late for the phone, which wants it in the same moment as the tap
    card.ready('story');
  } catch (e) {
    console.warn('[share]', e.message);
    card.fail('Η εικόνα δεν τυπώθηκε. Ο σύνδεσμος δουλεύει.');
  }
}
