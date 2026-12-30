// The page «Η καριέρα σας» of the menu: how far they have driven, what it brought, whom they have met and what they have done. What they have not met or done yet is only counted: finding it out is the game.
// What the page knows by itself stands there at once. The rest comes from our server (lib/career.ts) a moment later, and the kilometres roll up to it.
import { el, esc, euro } from './bits.js';
import { file } from '../files.js';

const MAIL = 'hello@tarifas.cab';
const DRUMS = 5, TURNS = 2; // figures before the comma, and how often the last of them goes round on its way
const cap = (s) => s[0].toUpperCase() + s.slice(1), whole = (n) => Math.round(n).toLocaleString('el-GR'), tenth = (n) => n.toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const place = (to) => esc(cap(to)), hours = (secs) => `${Math.floor(secs / 3600)}:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}`;
const some = (n, one, more) => (n === 1 ? one : more.replace('#', n));

/** The clock of the kilometres, still at nothing. */
export const clock = () => `<div class="clock" role="img" aria-label="Χιλιόμετρα">${`<i><b>${'0123456789'.repeat(TURNS + 1).split('').join('<br>')}</b></i>`.repeat(DRUMS + 1)}<span>χλμ.</span></div>`;
/** The figures that it shows: the last one is the first after the comma. Like the one in a real cab it begins again from nothing one day. */
export const figures = (km) => [...String(Math.floor(km * 10 + 1e-6) % 10 ** (DRUMS + 1)).padStart(DRUMS + 1, '0')].map(Number);
function roll(e, km) {
  const all = figures(km), first = all.findIndex(Boolean), drums = e.querySelectorAll('i');
  e.setAttribute('aria-label', `${tenth(Math.floor(km * 10 + 1e-6) / 10)} χιλιόμετρα`);
  all.forEach((n, i) => {
    const on = first >= 0 && i >= first, turns = on ? Math.max(0, i - (all.length - 1 - TURNS)) : 0; // the last ones have come round before
    drums[i].classList.toggle('on', on || i >= all.length - 2);
    drums[i].style.setProperty('--n', turns * 10 + n);
  });
}

const sum = (value, name) => `<p><b>${value}</b>${name}</p>`;
/** The four that count. is: what the page knows. more: what our server says, null as long as it has not answered, false if it does not. */
export const sums = (is, more) => sum(hours(is.secs), 'ώρες στο τιμόνι') + sum(whole(is.rides), some(is.rides, 'κούρσα', 'κούρσες')) + sum(more ? `${whole(more.earned)} €` : more === false ? '–' : '…', 'εισπράξεις') + sum(is.rating ? `★ ${is.rating.toFixed(2).replace('.', ',')}` : '–', 'αστέρια');
/** Their rank, and how far it is to the next one. */
export const rank = ({ rank: { el: name, next, share } }) => `<h3>${name}</h3>${next ? `<p>${some(next.fares, 'Μία καλή κούρσα ακόμη', '# καλές κούρσες ακόμη')} για «${next.el}».</p><i style="--at:${share}"></i>` : '<p>Πιο πάνω δεν έχει.</p>'}`;
/** Only for the few who drive the most. */
export const first = (more) => (more && more.top ? `<h3>Είστε στο 5% με τις περισσότερες ώρες στο τιμόνι.</h3><p>Τι θα αλλάζατε στο παιχνίδι; Γράψτε μας στο <a href="mailto:${MAIL}">${MAIL}</a>.</p>` : '');
/** met, left: ids. A guest who has not been met is a shadow without a name; away: and does not come to this city. */
export function guests({ guests: { met, left } }, names) {
  const n = met.length, tile = (id, cls, name) => `<li${cls}><i><img src="${file(`photo/guests/${id}.webp`)}" alt="" width="288" height="288" decoding="async"></i><span>${name}</span></li>`;
  return `<h3>«Ιδιαίτεροι» επιβάτες <b>${n} από ${n + left.length}</b></h3><ul>${met.map((id) => tile(id, '', esc(cap(names(id))))).join('')}${left.map(({ id, at }) => tile(id, ' class="dark"', at ? esc(at) : '')).join('')}</ul>
    <p>${left.length ? some(left.length, 'Μένει ένας.', 'Μένουν #.') : 'Τους γνωρίσατε όλους.'}</p>`;
}
/** The places of this city that one finds by a clue. One that has not been found is a shadow without a name, like the guests. A tap on it opens its clue, and one that has been found has a word about it. */
export function visits({ visits: list }) {
  if (!list.length) return '';
  const n = list.filter((v) => v.name).length;
  const tile = ({ id, name, says }) => `<li${name ? '' : ' class="dark"'}><button type="button" aria-haspopup="dialog"><i><img src="${file(`photo/visits/${id}${name ? '' : '-shadow'}.webp`)}" alt="" width="384" height="384" decoding="async"></i><span>${name ? esc(name) : 'Γρίφος'}</span></button><em hidden>${esc(says)}</em></li>`;
  return `<h3>Τα μέρη της πόλης <b>${n} από ${list.length}</b></h3><ul>${list.map(tile).join('')}</ul>
    <p>${n < list.length ? 'Διαβάστε έναν γρίφο, βρείτε το μέρος και κοιτάξτε το. Όποιος τα βρει όλα παίρνει κάτι για το ταξί.' : 'Τα βρήκατε όλα.'}</p>`;
}
/** What belongs to the one whose button this is, on a card over the page. Esc and the browser's own way back close only the card (sheet.js). */
function riddle(sheets, page, button) {
  const dark = !!button.closest('.dark'), card = el('dialog', dark ? 'riddle dark' : 'riddle', `<div>${button.querySelector('i').outerHTML}<h3 id="riddle">${button.querySelector('span').innerHTML}</h3><p>${button.nextElementSibling.innerHTML}</p><button type="button">${dark ? 'Θα το βρω' : 'Κλείσιμο'}</button></div>`);
  const shut = (sheets.up = () => {
    sheets.up = null;
    card.close();
    card.remove();
    button.focus({ preventScroll: true });
  });
  card.setAttribute('aria-labelledby', 'riddle');
  card.addEventListener('cancel', (e) => (e.preventDefault(), shut()));
  card.addEventListener('click', (e) => (e.target === card || e.target.closest('button')) && shut());
  page.append(card);
  card.showModal();
}
const chips = (list) => `<ul>${list.map(([name, n]) => `<li>${name}${n === 1 ? '' : ` <b>${n}</b>`}</li>`).join('')}</ul>`;
/** What they have done on the road. */
export function did({ did: { done, left }, odd: [seen, of] }) {
  const list = [...done.map(([name, n]) => [name, n === 1 ? 1 : `×${whole(n)}`]), ...(seen ? [['Παράξενα που είδατε', `${seen} από ${of}`]] : [])];
  return `<h3>Στον δρόμο</h3>${list.length ? chips(list) : ''}${left ? `<p>${list.length ? some(left, 'Μένει ένα που δεν έχετε κάνει.', 'Μένουν άλλα # που δεν έχετε κάνει.') : `Έχει ${left} πράγματα να κάνετε. Τα βρίσκετε οδηγώντας.`}</p>` : ''}`;
}
/** What is in the cab for good. */
export const cab = ({ cab: { has, left } }) => (has.length ? `<h3>Στο ταξί</h3>${chips(has.map((name) => [name, 1]))}${left ? `<p>${some(left, 'Μένει ένα που δεν έχετε.', 'Μένουν άλλα # που δεν έχετε.')}</p>` : ''}` : '');
/** The rides that one remembers. */
export function best({ streets }, more) {
  const { best, far, often, tips, stories, tale } = more || {}, row = (name, value, what) => `<li><span>${name}${what ? `<small>${what}</small>` : ''}</span><b>${value}</b></li>`;
  const rows = [
    best && row('Ακριβότερη κούρσα', euro(best.euros), best.to && place(best.to)), far && row('Μακρύτερη κούρσα', `${tenth(far.km)} χλμ.`, far.to && place(far.to)), often && row('Πάτε πιο συχνά', some(often.n, 'μία φορά', '# φορές'), place(often.to)),
    tips > 0 && row('Φιλοδωρήματα', euro(tips)), stories > 0 && row('Από ιστορίες', euro(stories), tale && `Η καλύτερη: «${esc(tale)}»`), streets && row('Δρόμοι που ξέρετε', `${whole(streets.n)} από ${whole(streets.of)}`, streets.city),
  ].filter(Boolean);
  return rows.length ? `<h3>Οι κούρσες σας</h3><ul>${rows.join('')}</ul>` : '';
}

/** sheets: where it opens (sheet.js), out of the button `from`. look(): what the page knows now. ask(): what our server knows, or null. names(id): what a guest is called. onMail(): they are about to write to us. */
export function career(sheets, from, { look, ask, names, onMail }) {
  const e = sheets.show('career', from, `<div class="page"><h2>Η καριέρα σας</h2>${clock()}<p class="slow" role="status" hidden>Τα χιλιόμετρα και οι εισπράξεις δεν ήρθαν. Δοκιμάστε ξανά σε λίγο.</p></div>`), page = e.querySelector('.page');
  const parts = [['sums', sums], ['first', (_, more) => first(more)], ['rank', rank], ['guests', (is) => guests(is, names)], ['visits', visits], ['did', did], ['best', best], ['cab', cab]].map(([cls, html]) => [page.appendChild(el('section', cls)), html]);
  const draw = (more) => {
    const is = look();
    for (const [part, html] of parts) {
      const now = html(is, more);
      if (part.was !== now) part.innerHTML = part.was = now;
      part.hidden = !now;
    }
  };
  draw(null);
  page.addEventListener('click', (c) => c.target.closest?.('a[href^="mailto:"]') && onMail?.());
  page.addEventListener('click', (c) => { const button = c.target.closest?.('.visits button'); if (button) riddle(sheets, e, button); });
  void ask().then((more) => {
    if (!e.isConnected) return;
    draw(more || false);
    if (more) roll(e.querySelector('.clock'), more.km);
    e.querySelector('.slow').hidden = !!more;
  });
  return e;
}
