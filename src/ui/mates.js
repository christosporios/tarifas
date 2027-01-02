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
const row = (id, name, what, buttons, more = '') => `<li data-id="${id}"><p><b>${name}</b><span>${what}</span></p><div>${buttons}</div>${more}</li>`;
/** What cannot be taken back with one press is asked once more, with what it means. sure: { id, what } of whoever they have pressed it for. */
const MEANS = { drop: ['Αφαίρεση', 'Δεν θα βλέπετε πια πότε οδηγεί ο ένας και ο άλλος. Δεν θα το μάθει από εμάς.'], block: ['Αποκλεισμός', 'Δεν θα ακούτε πια αυτό το ταξί στον ασύρματο και δεν θα σας στέλνει αιτήματα. Δεν θα το μάθει από εμάς.'] };
const risky = (what) => `<button data-does="sure" data-what="${what}" class="plain">${MEANS[what][0]}</button>`;
const sureOf = (id, sure) => sure?.id === id && `<div class="sure"><p>${MEANS[sure.what][1]}</p>${button(sure.what, `Ναι, ${MEANS[sure.what][0].toLowerCase()}`, 'main')}${button('unsure', 'Άκυρο')}</div>`;

const LONG = 24; // letters: LONG in lib/mates.ts
const name = (f) => `<form class="name"><label for="mate-name">Το όνομα που του δίνετε. Το βλέπετε μόνο εσείς.</label><input id="mate-name" name="says" maxlength="${LONG}" autocomplete="off" enterkeyhint="done" placeholder="Όνομα" value="${esc(f.says || '').replace(/"/g, '&quot;')}"><button>Αποθήκευση</button></form>`;

/** Those who have asked. */
export const asks = ({ asks: l }, { now = Date.now(), sure } = {}) => (l.length ? `<h3>Θέλουν να γίνετε φίλοι</h3><ul class="asks">${l.map((a) => row(a.id, `Ταξί ${a.was}`, `Σας το ζήτησε ${ago(now - a.at)}`, button('yes', 'Ναι', 'main') + button('no', 'Όχι') + risky('block'), sureOf(a.id, sure) || '')).join('')}</ul>` : '');
/** The friends, those who drive first. open: the one whose name can be written and who can be let go of. */
export function friends({ friends: l }, { open, sure } = {}) {
  const one = (f) => {
    const { now, says } = f, cab = `Ταξί ${now?.licence ?? f.was}`, is = open === f.id;
    // without a name they know each other only by the number of that day. With one it would only be another number to read
    const known = now && !says && now.licence !== f.was ? `, το ${f.was} που γνωρίσατε` : '', what = now ? `${says ? `${cab}, σ` : 'Σ'}${where(now.city).slice(1)}${known}` : `Φίλοι από ${day(f.since)}${says ? '' : `, ${where(f.met)}`}`;
    const more = is ? `<div class="more-of">${name(f)}<p>Γνωριστήκατε ${where(f.met)}, ως ταξί ${f.was}.</p>${sureOf(f.id, sure) || `<div>${risky('drop')}${risky('block')}</div>`}</div>` : '';
    return `<li data-id="${f.id}"${now ? ' class="on"' : ''}><button data-does="more" aria-expanded="${is}"><span><b>${says ? esc(says) : cab}</b><span>${what}</span></span>${says || is ? '' : '<em>Δώστε όνομα</em>'}<svg viewBox="0 0 16 10" aria-hidden="true"><path d="M1.5 1.5 8 8l6.5-6.5"/></svg></button>${more}</li>`;
  };
  const part = (title, those) => (those.length ? `<h3>${title}</h3><ul>${those.map(one).join('')}</ul>` : '');
  return part('Οδηγούν τώρα', l.filter((f) => f.now)) + part('Δεν οδηγούν τώρα', l.filter((f) => !f.now));
}
/** Behind a line of their own: hardly anybody comes for these. */
export const blocked = ({ blocked: l }, { shown } = {}) => (l.length ? `<button class="switch" data-does="blocked" aria-expanded="${!!shown}"><span>Αποκλεισμένοι <b>${l.length}</b></span><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M1.5 1.5 8 8l6.5-6.5"/></svg></button>${shown ? `<p>Δεν τους ακούτε στον ασύρματο και δεν σας στέλνουν αιτήματα.</p><ul>${l.map((b) => row(b.id, b.says ? esc(b.says) : `Ταξί ${b.was}`, `Το γνωρίσατε ${where(b.met)}${b.says ? `, ως ταξί ${b.was}` : ''}`, button('free', 'Άρση'))).join('')}</ul>` : ''}` : '');

/** Null: it did not hear. */
const tell = (what) => fetch('/play/mates', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(what), signal: AbortSignal.timeout?.(8000) }).then((r) => (r.ok ? r.json() : r.status === 403 ? { asks: [], friends: [], blocked: [], shy: false, nobody: true } : null)).catch(() => null);

/** sheets: where it opens (sheet.js), out of the button `from`. street: only at the wheel: city, own (the number of their own taxi), around() (whom they may want to ask: game/mates.js), room() (the channel for their friends: company.js) onAir() (switches the wireless on) and onUse(what). */
export function mates(sheets, from, street) {
  const e = sheets.show('mates', from, '<div class="page"><h2>Φίλοι</h2></div>'), all = e.querySelector('.page');
  const tabs = street?.room && all.appendChild(el('div', 'chips tabs', '<button aria-pressed="true">Οι φίλοι σας<b hidden></b></button><button aria-pressed="false">Κανάλι παρέας<i hidden></i></button>'));
  const page = all.appendChild(el('div', '', '<p class="gist">Οι φίλοι σας βλέπουν πότε οδηγείτε, σε ποια πόλη και σε ποιο ταξί. Τίποτα άλλο.</p>'));
  const slow = page.appendChild(el('p', 'slow', 'Μια στιγμή…')), parts = [asks, friends].map((html) => [page.appendChild(el('section', '')), html]);
  slow.setAttribute('role', 'status');
  const add = street && page.appendChild(el('section', 'add', `<h3>Νέος φίλος</h3><div class="near"></div><form><label for="mate-cab">Γράψτε τον αριθμό ενός ταξί που οδηγεί τώρα εδώ</label><input id="mate-cab" name="cab" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="π.χ. 45"><button>Στείλτε αίτημα</button></form><p role="status"></p>`));
  const turn = (to) => [...tabs.children].forEach((b, i) => (b.setAttribute('aria-pressed', i === to), ([page, own][i].hidden = i !== to)));
  const own = tabs && all.appendChild(company(street.room, street.onUse, street.onAir, (is, there) => { // there may be none any more while they look at it
    tabs.hidden = !there, tabs.lastChild.lastChild.hidden = !is?.inside;
    if (!there && page.hidden) turn(0);
  }));
  if (tabs) turn(0), [...tabs.children].forEach((b, i) => (b.onclick = () => (turn(i), (all.scrollTop = 0))));

  const shy = page.appendChild(el('button', 'switch', '<span>Αιτήματα φιλίας από άλλους</span><i></i>'));
  shy.setAttribute('role', 'switch');
  parts.push([page.appendChild(el('section', '')), blocked]);
  let is = null, open = null, sure = null, shown = false, busy = false, asked = 0, hoped = 0;
  const draw = () => {
    if (hoped && is?.friends.some((f) => f.now?.licence === hoped && f.now.city === street.city)) (hoped = 0), (add.querySelector('[role=status]').textContent = ''); // they have said yes
    for (const part of parts) {
      const html = is ? part[1](is, { open, sure, shown }) : '';
      const on = part[0].contains(document.activeElement) && document.activeElement, typed = part[0].querySelector('[name=says]');
      if (part.was === html || (on && on.name === 'says' && open)) continue; // they are writing
      const id = on && on.closest('li')?.dataset.id, wrote = typed && typed.value !== typed.defaultValue && typed.closest('li').dataset.id === open && typed.value;
      part[0].innerHTML = part.was = html;
      part[0].hidden = !html;
      if (wrote) part[0].querySelector('[name=says]').value = wrote;
      if (id || on?.dataset?.does) part[0].querySelector(`${id ? `[data-id="${id}"] ` : ''}[data-does="${on.dataset.does}"]`)?.focus({ preventScroll: true }); // where they were
    }
    shy.hidden = !is || is.nobody;
    shy.setAttribute('aria-checked', !is?.shy);
    if (tabs) { const n = tabs.firstChild.lastChild; (n.hidden = !is?.asks.length), (n.textContent = is?.asks.length || ''); }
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
    const b = c.target.closest?.('[data-does]'), id = b?.closest('li')?.dataset.id, does = b?.dataset.does;
    if (!b || busy) return;
    const to = (what) => page.querySelector(`[data-id="${id}"] ${what}`)?.focus({ preventScroll: true });
    if (does === 'blocked') return (shown = !shown), draw();
    if (does === 'sure') return (sure = { id, what: b.dataset.what }), draw(), to('[data-does=unsure]');
    if (does === 'unsure') { const { what } = sure; return (sure = null), draw(), to(`[data-what=${what}]`); }
    if (does === 'more') return (open = open === id ? null : id), (sure = null), draw(), open && !matchMedia('(pointer: coarse)').matches && to('input'); // on a phone the keyboard would cover it
    busy = b.disabled = true;
    street?.onUse('mates ' + does);
    const heard = await ask({ id, does });
    busy = b.disabled = false;
    if (heard) (open = does === 'yes' ? id : open === id ? null : open), (sure = null), draw(); // now they still know who it is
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
      near.replaceChildren(...(l.length ? [el('p', '', 'Μίλησαν στον ασύρματο ή είναι δίπλα σας. Πατήστε ένα για να του στείλετε αίτημα.')] : []), ...l.map((c) => { const b = el('button', '', `Ταξί ${c.licence}`), at = performance.now(); b.onclick = () => send(c.licence, c.ago + performance.now() - at); return b; }));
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
