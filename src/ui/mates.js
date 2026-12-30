// The page «Φίλοι» of the menu: who has asked to be friends, which friends drive now and as which taxi, and, at the wheel, whom they can ask. All of it comes from our server (lib/mates.ts), which never says who somebody is.
// Whoever asks is not told of a no. So the page never says that a request has been refused or waits: only that they will see it here if the other one accepts.
import { where } from '../cities/signs.js';
import { el, esc } from './bits.js';
import { company } from './company.js';

const EVERY = 10_000; // milliseconds between two looks, for as long as the page is open
const day = (at) => new Date(at).toLocaleDateString('el-GR', { day: 'numeric', month: 'long', timeZone: 'Europe/Athens' });
/** How long ago, in words. */
export const ago = (ms) => { const m = Math.round(ms / 60e3), h = Math.round(m / 60), d = Math.round(h / 24); return m < 2 ? 'μόλις τώρα' : m < 60 ? `πριν ${m} λεπτά` : h < 2 ? 'πριν μία ώρα' : h < 24 ? `πριν ${h} ώρες` : d < 2 ? 'χθες' : `πριν ${d} μέρες`; };
/** What comes of a request. */
export const SAYS = {
  sent: (n) => `Αν το ταξί ${n} δεχτεί, θα το δείτε εδώ.`, friends: (n) => `Εσείς και το ταξί ${n} είστε φίλοι.`, gone: (n) => `Το ταξί ${n} δεν οδηγεί τώρα στην πόλη.`,
  new: () => 'Τελειώστε πρώτα μία κούρσα και μετά κάντε φίλους.', quiet: () => 'Όσο σας έχει κοπεί ο ασύρματος, δεν στέλνετε αιτήματα.', enough: () => 'Στείλατε πολλά αιτήματα σήμερα. Δοκιμάστε ξανά αύριο.', out: () => 'Οι φίλοι γίνονται όσο οδηγείτε.', own: () => 'Αυτό είναι το δικό σας ταξί.', off: () => 'Οι φίλοι είναι κλειστοί προς το παρόν.', wrong: () => 'Δεν έγινε. Δοκιμάστε ξανά σε λίγο.',
};
const button = (does, name, cls = '') => `<button data-does="${does}"${cls && ` class="${cls}"`}>${name}</button>`;
const row = (id, cls, name, what, buttons, more = '') => `<li data-id="${id}"${cls && ` class="${cls}"`}><p><b>${name}</b><span>${what}</span></p><div>${buttons}</div>${more}</li>`;

const LONG = 24; // letters: LONG in lib/mates.ts
/** What they call somebody, for their own eyes, and then the number. */
const named = ({ says }, n, what) => (says ? [esc(says), `Ταξί ${n}. ${what}`] : [`Ταξί ${n}`, what]);
const name = (f) => `<form class="name"><label for="mate-name">Δικό σας όνομα. Το βλέπετε μόνο εσείς.</label><input id="mate-name" name="says" maxlength="${LONG}" autocomplete="off" enterkeyhint="done" value="${esc(f.says || '').replace(/"/g, '&quot;')}"><button>Αποθήκευση</button></form>`;

/** Those who have asked. */
export const asks = ({ asks: l }, now = Date.now()) => (l.length ? `<h3>Θέλουν να γίνετε φίλοι</h3><ul>${l.map((a) => row(a.id, '', `Ταξί ${a.was}`, `Σας το ζήτησε ${ago(now - a.at)}`, button('yes', 'Ναι', 'main') + button('no', 'Όχι') + button('block', 'Αποκλεισμός'))).join('')}</ul>` : '');
/** The friends, those who drive first. open: the one whose buttons are there. */
export function friends({ friends: l }, open) {
  if (!l.length) return '';
  const one = (f) => {
    const known = f.now?.licence === f.was ? '' : `, το ${f.was} που γνωρίσατε`, is = f.now ? `Οδηγεί τώρα ${where(f.now.city)}${known}` : `Δεν οδηγεί τώρα. Φίλοι από ${day(f.since)}, ${where(f.met)}`;
    return row(f.id, f.now ? 'on' : '', ...named(f, f.now?.licence ?? f.was, is), open === f.id ? button('drop', 'Αφαίρεση') + button('block', 'Αποκλεισμός') + button('', 'Άκυρο') : button('more', f.says ? 'Αλλαγή' : 'Όνομα'), open === f.id ? name(f) : '');
  };
  return `<h3>Οι φίλοι σας</h3><ul>${l.map(one).join('')}</ul>`;
}
export const blocked = ({ blocked: l }) => (l.length ? `<h3>Αποκλεισμένοι</h3><p>Δεν τους ακούτε στον ασύρματο και δεν σας στέλνουν αιτήματα.</p><ul>${l.map((b) => row(b.id, '', ...named(b, b.was, `Το γνωρίσατε ${where(b.met)}`), button('free', 'Άρση'))).join('')}</ul>` : '');

/** Null: it did not hear. */
const tell = (what) => fetch('/play/mates', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(what), signal: AbortSignal.timeout?.(8000) }).then((r) => (r.ok ? r.json() : r.status === 403 ? { asks: [], friends: [], blocked: [], shy: false, nobody: true } : null)).catch(() => null);

/** sheets: where it opens (sheet.js), out of the button `from`. street: only at the wheel: city, own (the number of their own taxi), around() (whom they may want to ask: game/mates.js), room() (the channel for their friends: company.js) and onUse(what). */
export function mates(sheets, from, street) {
  const e = sheets.show('mates', from, '<div class="page"><h2>Φίλοι</h2><p>Οι φίλοι σας βλέπουν πότε οδηγείτε, σε ποια πόλη και σε ποιο ταξί. Τίποτα άλλο.</p></div>'), page = e.querySelector('.page');
  const slow = page.appendChild(el('p', 'slow', 'Μια στιγμή…')), parts = [asks, friends].map((html) => [page.appendChild(el('section', '')), html]);
  slow.setAttribute('role', 'status');
  const add = street && page.appendChild(el('section', 'add', `<h3>Νέος φίλος</h3><p>Στείλτε αίτημα σε ένα ταξί που οδηγεί τώρα εδώ.</p><div class="near"></div><form><input name="cab" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="Αριθμός ταξί" placeholder="Αριθμός"><button>Αίτημα</button></form><p role="status"></p>`));
  const own = street?.room && page.appendChild(company(street.room, street.onUse));
  parts.push([page.appendChild(el('section', '')), blocked]);
  const shy = page.appendChild(el('button', 'switch', '<span>Χωρίς αιτήματα από άλλους</span><i></i>'));
  shy.setAttribute('role', 'switch');
  let is = null, open = null, busy = false, asked = 0, hoped = 0;
  const draw = () => {
    if (hoped && is?.friends.some((f) => f.now?.licence === hoped && f.now.city === street.city)) (hoped = 0), (add.querySelector('[role=status]').textContent = ''); // they have said yes
    for (const part of parts) {
      const html = is ? part[1](is, part[1] === friends ? open : undefined) : '';
      const on = part[0].contains(document.activeElement) && document.activeElement, typed = part[0].querySelector('[name=says]');
      if (part.was === html || (open && on.name === 'says')) continue; // they are writing
      const id = on && on.closest('li')?.dataset.id, wrote = typed && typed.value !== typed.defaultValue && typed.closest('li').dataset.id === open && typed.value;
      part[0].innerHTML = part.was = html;
      part[0].hidden = !html;
      if (wrote) part[0].querySelector('[name=says]').value = wrote;
      if (id) part[0].querySelector(`[data-id="${id}"] [data-does="${on.dataset.does}"]`)?.focus({ preventScroll: true }); // where they were
    }
    shy.hidden = !is || is.nobody;
    shy.setAttribute('aria-checked', !!is?.shy);
    const none = is && !is.friends.length && !is.asks.length;
    slow.hidden = !!is && !none;
    slow.textContent = is?.off ? SAYS.off() : none ? (street ? 'Δεν έχετε ακόμα φίλους εδώ.' : 'Δεν έχετε ακόμα φίλους εδώ. Τους βρίσκετε όσο οδηγείτε, από το μενού.') : is === null && asked ? SAYS.wrong() : 'Μια στιγμή…';
    if (add) add.hidden = !is;
  };
  /** what: to do, or nothing, only to look. True if our server has heard it. */
  const ask = async (what = {}) => {
    const mine = ++asked, now = await tell({ ...what, ...(street && { city: street.city }) });
    if (!e.isConnected) return null;
    if (now?.off) (is = { asks: [], friends: [], blocked: [], shy: false, nobody: true, off: true }), draw(), add?.remove();
    else if (now && mine === asked) (is = now), draw(); // what was asked before that is old
    else if (!is) draw();
    return now;
  };
  page.addEventListener('click', async (c) => {
    const b = c.target.closest?.('[data-does]'), id = b?.closest('li').dataset.id, does = b?.dataset.does;
    if (!b || busy) return;
    if (does === 'more' || !does) return (open = does ? id : null), draw(), page.querySelector(`[data-id="${id}"] ${!does ? 'button' : matchMedia('(pointer: coarse)').matches ? '[data-does=""]' : 'input'}`)?.focus({ preventScroll: true }); // on a phone the keyboard would cover it
    busy = b.disabled = true;
    street?.onUse('mates ' + does);
    const heard = await ask({ id, does });
    busy = b.disabled = false;
    if (heard) open = does === 'yes' ? id : null, draw(); // now they still know who it is
    else b.textContent = 'Ξανά';
  });
  for (const t of ['keydown', 'keyup']) page.addEventListener(t, (k) => k.target.matches?.('input') && k.key !== 'Escape' && k.stopPropagation()); // letters and figures, and not an answer to the passenger
  page.addEventListener('submit', async (s) => {
    if (!s.target.matches('.name')) return;
    s.preventDefault();
    if (busy) return;
    const b = s.target.querySelector('button'), { says } = s.target.elements, id = s.target.closest('li').dataset.id;
    busy = b.disabled = true;
    street?.onUse('mates name');
    says.blur();
    const heard = await ask({ id, says: says.value });
    busy = b.disabled = false;
    if (heard) open = null, draw();
    else b.textContent = 'Ξανά';
  });
  shy.onclick = async () => {
    if (busy || !is) return;
    busy = true;
    await ask({ shy: !is.shy });
    busy = false;
  };
  if (add) {
    const form = add.querySelector('form'), field = form.elements.cab, says = add.querySelector('[role=status]'), near = add.querySelector('.near'), done = new Set();
    const chips = () => {
      const l = street.around().filter((c) => !done.has(c.licence)), key = l.map((c) => c.licence).join();
      if (near.was === key) return;
      near.was = key, near.hidden = !l.length;
      near.replaceChildren(...(l.length ? [el('p', '', 'Μίλησαν στον ασύρματο ή είναι δίπλα σας:')] : []), ...l.map((c) => { const b = el('button', '', `Ταξί ${c.licence}`), at = performance.now(); b.onclick = () => send(c.licence, c.ago + performance.now() - at); return b; }));
    };
    const send = async (cab, since = 0) => {
      if (busy) return;
      if (cab === street.own) return void (says.textContent = SAYS.own());
      busy = true;
      says.textContent = 'Μια στιγμή…';
      street.onUse('mates ask');
      const heard = await ask({ cab, ago: Math.round(since) }), what = heard?.said || 'wrong';
      busy = false;
      if (['sent', 'friends', 'gone'].includes(what)) done.add(cab), chips();
      if (what === 'sent') (field.value = ''), (hoped = cab);
      says.textContent = SAYS[what](cab);
    };
    form.onsubmit = (s) => {
      s.preventDefault();
      const cab = Number(field.value);
      if (Number.isInteger(cab) && cab > 0 && cab < 1000) void send(cab);
      else field.focus();
    };
    field.oninput = () => (says.textContent = '');
    chips();
    e.chips = chips;
  }
  draw();
  void ask();
  const beat = setInterval(() => document.hidden || busy || (void ask(), e.chips?.()), EVERY);
  sheets.gone = () => (clearInterval(beat), own?.stop());
  return e;
}
