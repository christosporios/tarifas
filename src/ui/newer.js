// «Βγήκε νέα έκδοση», in our own apps: a card over the first page or the street, or, for whoever may not play on with the old one, a page in place of the game. When it comes is in game/newer.js.
import { el, esc } from './bits.js';

/** what: { to, own, url, news, must, at }. open(), later(): what they pressed. shut() takes it away. */
export function newer(hud, { to, own, url, news, must, at }, { open, later }) {
  const says = must ? `Η έκδοση ${esc(own)} που έχετε δεν παίζει πια. Κατεβάστε την ${esc(to)} και συνεχίζετε.` : `Έχετε την ${esc(own)}. Η νεότερη είναι η ${esc(to)}.`;
  const e = el('div', must ? 'newer must' : 'newer', `<div role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="newer"><h2 id="newer">${must ? 'Θέλει νέα έκδοση' : 'Βγήκε νέα έκδοση'}</h2><p>${says}</p>${news ? `<p class="what">${esc(news).replace(/\n/g, '<br>')}</p>` : ''}<a class="go" href="${esc(url).replace(/"/g, '&quot;')}" target="_blank" rel="noopener">Κατεβάστε τη νέα έκδοση</a>${must ? '' : '<button>Αργότερα</button>'}</div>`);
  const under = at === 'menu' ? hud.mn?.e : null, close = () => must || later();
  // in the street it is the page over it: the cab stands, and whoever steps on the gas again has read enough (main.js)
  let rested = false;
  const card = under ? null : { holds: must, close, free: (driving) => (driving ? rested && close() : (rested = true)) };
  if (card) hud.card = card;
  if (under) under.inert = true;
  e.querySelector('.go').onclick = (ev) => {
    if (globalThis.shell?.open) ev.preventDefault(), globalThis.shell.open(url);
    open();
  };
  if (!must) e.querySelector('button').onclick = later;
  e.onkeydown = (k) => k.key === 'Escape' && under && (k.preventDefault(), close());
  hud.root.append(e);
  e.firstChild.focus({ preventScroll: true });
  return {
    shut() {
      e.remove();
      if (under) under.inert = false;
      if (card && hud.card === card) hud.card = null;
    },
  };
}
