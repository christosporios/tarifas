// The first page: a poster over the street outside. What stands on it depends on who comes: for the first time, with a shift to go on with, or with a pass.
import { CITY } from '#here';
import { LOOK } from '#look';
import { FIRST, SIGNS, cameFrom, depart, into, mapOf, onwards, passed, real, way, where } from '../cities/signs.js';
import { discord } from '../game/discord.js';
import { INSTAGRAM, PAGE } from '../game/follow.js';
import { lasts } from '../game/lasts.js';
import { tell, watch } from '../game/streams.js';
import { fell, restarted } from '../level.js';
import { sketch } from '../street/onward.js';
import { anew } from './anew.js';
import { another } from './another.js';
import { CREST, bare, cap, el, esc, euro, kbd, keyList } from './bits.js';
import { put } from './cabs.js';
import { moving } from '../game/moves.js';
import { codePage } from './code.js';
import { secret } from './secret.js';
import { gets, gives, why } from './move.js';
import { keySheet } from './keypage.js';
import { mates } from './mates.js';
import { news } from './news.js';
import { buy, early, gained, plainOne, ticket, till, used } from './pay.js';
import { Sheets } from './sheet.js';
import { TOUCH } from './touch.js';
import { DEAF, beforehand, chrome, elsewhere, friend, handed, leave, posted, sentWord, stay, tuck, untuck } from './where.js';

/** Whose game it is, at the foot of it. */
const MAIL = 'hello@tarifas.cab', TWITTER = 'christosporios';
/** It drives along the start button while the game loads. When it is there, the sign on its roof lights up. */
const CAB = '<svg aria-hidden="true" viewBox="0 0 92 36"><rect class="lamp" x="41" width="15" height="6" rx="1.4"/><path fill-rule="evenodd" d="M3 28c-1.6-7 .6-10.5 5.5-11.6L24 13.8C30 8 36 5.5 45 5.5h8c8.5 0 13.5 3 18.5 8.6l12 2.2c4.5 1 6 4 6 8.2 0 1.8-.5 3.5-1.5 3.5H80a9 9 0 0 0-17 0H31a9 9 0 0 0-17 0H3ZM31 14.3h13V9c-6 .2-9.5 1.8-13 5.3Zm17 0h18.5C63 10.6 59 9 53 9h-5v5.3Z"/><circle cx="22.5" cy="29.7" r="6.3"/><circle cx="71.5" cy="29.7" r="6.3"/></svg><small aria-hidden="true"></small>';
const MOVED = 'Η πρόοδός σας πήγε σε άλλη συσκευή. Εδώ ξεκινάτε από την αρχή.';
const WORN = 'Τα γραφικά ζορίστηκαν και ξαναφόρτωσαν πιο ελαφριά.';
/** What the cab has in tow, once there is room behind it: our Instagram. With thumbs only its name: a link would take them away from a page that is still loading. */
const TOW = `${TOUCH ? '<span' : `<a href="${PAGE}" target="_blank" rel="me noopener"`} class="tow" aria-label="Instagram: @${INSTAGRAM}"><svg viewBox="0 0 16 16"><rect x="1" y="1" width="14" height="14" rx="4"/><circle cx="8" cy="8" r="3.3"/><path d="M11.9 4.1h.01"/></svg>@${INSTAGRAM}</${TOUCH ? 'span' : 'a'}>`, ROOM = 0.5;

/** Instagram and X, in 16 by 16. */
const INSTA = '<svg class="line" viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="4"/><circle cx="8" cy="8" r="3.3"/><path d="M11.9 4.1h.01"/></svg>', EX = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M.6 1h4.5l3.5 4.9L12.9 1h1.9L9.5 7.1l5.9 7.9h-4.5L7.2 10 2.8 15H.9l5.4-6.2ZM3.3 2.3l8.2 11.4h1.3L4.5 2.3Z"/></svg>';
const OURS = ' rel="me noopener"', out = (href, text, more = '') => `<a href="${href}" target="_blank"${more}>${text}</a>`, FRIENDS = out('/filoi', 'Φέρτε φίλους', ' class="friends"');
/** «Περισσότερα»: every other page of ours, under what it is for. A new one goes here, and the foot of the menu stays short. friends: three of them would bring a pass. */
const rest = (friends) => `<div class="page"><h2>Περισσότερα</h2>
  <h3>Παιχνίδι</h3>${out('/pinakides', 'Πινακίδες')}${out('/app', 'Η εφαρμογή')}${friends ? FRIENDS : ''}${discord()}
  <h3>Συνεργασίες</h3>${out('/streamers', 'Για streamers')}${out('/diafimistite', 'Διαφημιστείτε')}
  <h3>Επικοινωνία</h3><a href="mailto:${MAIL}">${MAIL}</a>
  <h3>Όροι και απόρρητο</h3>${out('/goneis', 'Για γονείς')}${out('/aporrito', 'Τι κρατάμε')}${out('/oroi', 'Όροι')}</div>`;

const BLANK = '<button class="tick"><span><b>&nbsp;</b><i>&nbsp;<br>&nbsp;</i></span><em></em></button>'; // keeps the room until the server has said what there is
const how = () => `<div class="page"><h2>Πώς παίζεται</h2><ol>
  <li>Κάποιος σηκώνει το χέρι στο πεζοδρόμιο; Σταματήστε κοντά του και θα μπει.</li>
  <li class="with-talk"><span class="for-keys">Κρατήστε το ${kbd('Space')}</span><span class="for-pad">Κρατήστε το ${cap('lb')}</span><span class="for-touch">Πατήστε «Μιλήστε»</span> και πιάστε του κουβέντα. Όσο πιο καλή η παρέα ή πιο τρελή η ιστορία, τόσο μεγαλύτερο το τιπ.</li>
  <li class="no-talk">Με πάσο του μιλάτε στο μικρόφωνο και σας απαντάει. Ο ασύρματος είναι για τους άλλους ταρίφες, δωρεάν.</li>
  <li>Τον πάτε εκεί που λέει, από τις ταμπέλες και από μνήμης. GPS δεν έχει.</li>
  <li>Χαθήκατε; <span class="with-talk">Ρωτήστε τον, ή πατήστε</span><span class="no-talk">Πατήστε</span> <span class="for-keys">${kbd('T')}</span><span class="for-pad">${cap('up')}</span><span class="for-touch">«Πού στρίβω;»</span>, με μισή κούρσα. Από εκεί και πέρα βλέπετε κάθε στροφή. Στην πρώτη είναι δωρεάν.</li></ol>
  <p class="for-keys">Παίζεται και με χειριστήριο: το συνδέετε και πατάτε ένα κουμπί του.</p></div>`;
const OWN = `<div class="page"><h2>Δικά σας κλειδιά</h2><form class="own" method="post" action="/talk/keys">
  <div class="enter"><p>Οι πελάτες σάς απαντούν με τα δικά σας credits. Θέλει λογαριασμό στην Anthropic και στην ElevenLabs. Πληρώνετε εκεί όσα λέτε: γύρω στο 1,5 σεντ η απάντηση, συν τη φωνή.</p>
  <label for="k-anthropic">Κλειδί Anthropic</label> <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer">Πού το βρίσκω</a>
  <input id="k-anthropic" name="anthropic" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-…" required>
  <label for="k-eleven">Κλειδί ElevenLabs</label> <a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noreferrer">Πού το βρίσκω</a>
  <input id="k-eleven" name="eleven" type="password" autocomplete="off" spellcheck="false" placeholder="sk_…" required>
  <button class="save">Αποθήκευση</button></div>
  <button type="button" class="drop">Βγάλτε τα κλειδιά μου</button>
  <p role="status"></p>
  <p class="small">Μένουν κρυπτογραφημένα στον browser σας για 30 μέρες. Εμείς δεν τα κρατάμε.</p></form></div>`;

/** What is wrong with a key, and what to do about it. */
function wrongKey({ error, why }) {
  const name = { anthropic: 'της Anthropic', eleven: 'της ElevenLabs' }[error];
  if (!name) return error === 'enough' ? 'Πολλές δοκιμές για σήμερα. Ξαναδοκιμάστε αύριο.' : 'Δεν μπορέσαμε να τα δοκιμάσουμε. Ξαναπροσπαθήστε σε λίγο.';
  if (why === 'credit') return `Ο λογαριασμός ${name} δεν έχει credits.`;
  if (why === 'plan') return `Η συνδρομή ${name} δεν επιτρέπει τις φωνές των πελατών.`;
  return `Το κλειδί ${name} δεν δουλεύει. Δείτε αν το αντιγράψατε ολόκληρο${error === 'eleven' ? ' και αν επιτρέπει Text to Speech και Speech to Text' : ''}.`;
}
/** The last shift: what was earned, and where it stopped. */
function old({ money, stars, secs, rank, spot }) {
  const mean = stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 5, { ride } = spot || {};
  const where = spot?.street ? `${spot.street}.` : '', rider = ride ? ` Μέσα περιμένει ${ride.p.woman ? 'μια πελάτισσα' : 'ένας πελάτης'} για ${bare(ride.dest.el)}.` : '';
  const goes = anew({ money, stars, secs }, 1 + onwards(CITY.id, document.documentElement.dataset.cities).length);
  return `<div class="old"><p><b>Η βάρδια σας</b><strong>${euro(money)}</strong><span>★ ${mean.toFixed(1).replace('.', ',')}</span><span class="rank">${esc(rank)}</span></p>
    ${where || rider ? `<p>${esc((where + rider).trim())}</p>` : ''}
    ${goes ? `<p class="wipe">${esc(goes)}</p>` : ''}</div>`;
}

/** The start page of another city, with what this address says about a friend. */
const to = (id) => SIGNS[id].path + (window.trying ? esc(location.search) : friend() ? `?f=${esc(friend())}` : '');
const ONE = '<svg viewBox="0 0 12 20"><circle cx="6" cy="3.6" r="3.4"/><path d="M0 11.5a3.5 3.5 0 0 1 3.5-3.5h5a3.5 3.5 0 0 1 3.5 3.5V20H0Z"/></svg>';
/** Where else one can drive: road signs over the street outside, one for each city. A link like any other: whoever wants it in a new tab gets it. The post stands in the street: street/onward.js. */
function signs() {
  const open = onwards(CITY.id, document.documentElement.dataset.cities);
  if (!open.length) return '';
  return `<nav class="signs" aria-label="Άλλη πόλη">${open.map(({ id, km }) => `<a href="${to(id)}" data-city="${id}"><b>${SIGNS[id].sign}</b> <i lang="en">${SIGNS[id].latin}</i> <em>${km}</em><svg viewBox="-29 -44 58 88"><path d="M-14 14 14-14M-8-14H14V8"/></svg><span role="img" hidden>${ONE}<b></b></span></a>`).join('')}</nav>`;
}

/** The same in words, right under the start button: the road sign alone was taken for scenery, also by those who looked for the other city (29 Dec 2026). */
function change() {
  const open = onwards(CITY.id, document.documentElement.dataset.cities);
  if (!open.length) return '';
  const link = ({ id }, says = '') => `<a href="${to(id)}" data-city="${id}">${says}${into(id)}</a>`;
  return `<p class="change">Είστε ${where(CITY.id)}. ${open.length > 1 ? `Αλλαγή σε ${open.slice(0, -1).map((o) => link(o)).join(', ')} ή ${link(open.at(-1))}` : link(open[0], 'Αλλαγή σε ')}</p>`;
}

/** Who else is driving: the name of the city along the upper edge of the disc, those in the other cities along the lower one. Where there is no room for a disc all of it stands in two lines. */
const DISC = `<figure class="others" hidden><figcaption><b>${SIGNS[CITY.id].is}</b><span>Παίζουν τώρα <strong></strong></span><small></small></figcaption><div class="athens"></div>
  <svg class="rim" aria-hidden="true" viewBox="0 0 320 320"><path id="rim-up" d="M32 160a128 128 0 0 1 256 0"/><path id="rim-down" d="M14.5 160a145.5 145.5 0 0 0 291 0"/><text><textPath href="#rim-up" startOffset="50%">${SIGNS[CITY.id].sign}</textPath></text><text class="far"><textPath href="#rim-down" startOffset="50%"></textPath></text></svg></figure>`;
/** On each road sign, how many drive in that city now. Nothing while the server says 0, which is also what it says of one or two, or while it does not answer. */
export function crowd(links, towns) {
  for (const a of links) {
    const n = towns?.[a.dataset.city] || 0, e = a.querySelector('span');
    e.hidden = !n;
    e.setAttribute('aria-label', `Παίζουν τώρα ${n}`);
    e.querySelector('b').textContent = n;
  }
}
/** Those in the other cities. towns: how many drive in each, this one among them. One other city is called by its name. */
export function beyond(towns, here) {
  const all = Object.entries(towns || {}).filter(([id, n]) => id !== mapOf(here) && n > 0), n = all.reduce((sum, [, k]) => sum + k, 0);
  return !n ? '' : `και ${n} ${all.length > 1 ? 'σε άλλες πόλεις' : where(all[0][0])}`;
}
const HIGH = 110; // pixels over the name of the game that the way to the streams needs, with what stands at the top
const READ = 1000; // milliseconds in which nobody has read why there is no microphone
export class Menu {
  /** hud: what the game has given it to call, onAllow and the others. was: the shift to go back to, or null. start(again). */
  constructor(hud, start, was) {
    Object.assign(this, { hud, start, again: !!was, fit: false, going: false, may: false, can: null });
    const from = cameFrom(); // on the way here from another city: then the page counts the kilometres that are left
    this.trip = from && way(from, CITY.id);
    const last = JSON.parse(document.documentElement.dataset.news || 'null'); // what is new in the game: app/(game)/layout.tsx
    const m = (this.e = el('div', 'menu', `
      <div class="panel">
        <div class="about">${watch()}<h1 aria-label="Ταρίφας"><span>ΤΑΡΙ</span><span>ΦΑΣ</span></h1>
        <p class="lead"><span>Οδηγείτε ταξί ${CITY.id === FIRST ? 'στην αληθινή Ελλάδα' : real(CITY.id)}, χωρίς GPS.</span> <span>Τα άλλα ταξί τα οδηγούν παίκτες.</span></p>
        ${last?.fresh ? `<a class="fresh" href="/nea" data-page="news"><b>Νέο</b><span>${esc(last.title)}</span>${last.more ? ` <em><span>+ ${last.more} <i>${last.more > 1 ? 'αλλαγές' : 'αλλαγή'} </i>ακόμα<i> το τελευταίο 24ωρο</i></span></em>` : ''}</a>` : ''}</div>
        <div class="set">
        <p class="pal" role="status"></p>
        <section class="pass" hidden></section>
        ${was ? old(was) : ''}
        ${DEAF ? `<a class="chrome with-talk" href="${esc(chrome())}">Άνοιγμα στον Chrome</a>` : ''}
        <div class="begin"><div class="road">${this.trip ? '<span class="via"></span>' : hud.follows ? TOW : ''}${CAB}</div><button class="start"></button>${was ? '<button class="other" disabled></button>' : ''}${signs()}</div>
        ${change()}
        <button class="dumb" hidden>Οδηγήστε χωρίς κουβέντα</button>
        <p class="need" role="status"></p>
        <p class="nokeys">Η κουβέντα είναι κλειστή προς το παρόν. Μπορείτε όμως να οδηγήσετε.</p>
        <section class="offer"><div class="tickets two">${BLANK}${BLANK}</div></section>
        <nav class="more"><a href="/odigos" data-page="how">Πώς παίζεται</a>${last ? '<a href="/nea" data-page="news">Τα νέα</a>' : ''}<button data-page="code">Έχω κωδικό</button><button data-page="options">Ρυθμίσεις</button></nav>
        <div class="foot">${out(PAGE, INSTA, ` class="insta" aria-label="Instagram"${OURS}`)} ${out(`https://x.com/${TWITTER}`, EX, ` aria-label="Twitter"${OURS}`)} ${discord(true)}${FRIENDS} <button data-page="rest">Περισσότερα</button> ${watch()}</div></div>
      </div>
      <div class="city">${DISC}${watch()}</div>`));
    if (CITY.poster) m.classList.add('painted'), m.setAttribute('style', Object.entries(CITY.poster).map(([k, v]) => `--${k}: ${v}`).join('; '));
    this.links = [...m.querySelectorAll('.signs a')];
    [...this.links, ...m.querySelectorAll('.change a')].forEach((a) => (a.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      depart(CITY.id, a.dataset.city);
      if (this.links.includes(a)) a.classList.add('past'); // one drives under it, until the other page is there
      hud.onUse?.('to ' + a.dataset.city);
    }));
    hud.root.append(m);
    if (this.links.length) this.sketch(), (this.sized = new ResizeObserver(() => this.sketch())), this.sized.observe(m), this.sized.observe(this.at('h1')); // the name grows when its letters have come
    this.sheets = new Sheets(hud.root, m, () => this.leave());
    this.need = this.at('.need');
    if (DEAF) this.at('.lead').after(this.need); // the first thing to know
    this.at('.start').onclick = () => this.press();
    this.at('.dumb').onclick = () => this.dumb();
    if (was) this.at('.other').onclick = () => {
      this.again = !this.again;
      this.fit = false;
      this.progress(0);
      hud.onAgain?.(this.again);
    };
    for (const b of m.querySelectorAll('[data-page]')) b.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // «Πώς παίζεται» and «Τα νέα» are links, so that search engines find the pages behind them: whoever wants one in a new tab gets it
      e.preventDefault();
      this.page(b.dataset.page, b);
    };
    this.at('.insta').onclick = () => hud.onFollow?.('foot');
    if (this.at('.discord')) this.at('.discord').onclick = () => hud.onUse?.('discord menu');
    this.streams = m.querySelectorAll('.tv'); // over the name, by the blue disc and at the foot: style.css shows one of them
    for (const a of this.streams) a.onclick = () => hud.onUse?.('twitch menu');
    if (this.at('a.tow')) this.at('a.tow').onclick = () => hud.onFollow?.('load');
    this.was = was;
    this.progress(0);
    void this.others();
  }
  at(s) {
    return this.e.querySelector(s);
  }

  // ---- the way in
  /** What the button says. Whoever has a pass is not told that they play for nothing. */
  label() {
    const { again, fit, going, can } = this, b = this.at('.start'), other = this.at('.other'), pays = can?.paid || can?.own;
    this.e.classList.toggle('again', again);
    b.classList.toggle('fit', fit);
    b.classList.toggle('going', going);
    b.textContent = going ? (!fit ? 'Μπαίνετε μόλις φορτώσει' : can?.think ? 'Περιμένει το μικρόφωνο…' : 'Μια στιγμή…') : again ? (pays ? 'Συνέχεια' : 'Συνεχίστε δωρεάν') : pays ? 'Ξεκινήστε τη βάρδια' : 'Παίξτε δωρεάν';
    if (other) (other.textContent = again ? 'Νέο παιχνίδι' : 'Παλιά βάρδια'), (other.disabled = !fit || going);
  }
  /** It works from the first moment: whoever presses it early goes in as soon as there is a street to drive on.
      Without a microphone it says what to do. Whoever has had time to read that and presses again goes in and drives without talking: on 25 Dec 2026 somebody with a new pass pressed it 36 times in five minutes, and then paid for another one in Safari.
      self: nobody has pressed it, the page has started over in the middle of a shift. */
  async press(self) {
    if (this.going) return;
    const read = performance.now() - this.no > READ;
    this.going = true;
    if (!self) this.hud.onPress?.(this.fit);
    this.label();
    await this.hud.heard;
    const why = await this.hud.onAllow?.();
    if (why && read) return this.dumb();
    this.may = !why;
    if (why) {
      this.going = false;
      this.no ??= performance.now();
      this.need.textContent = why;
      this.need.classList.add('no');
      this.at('.dumb').hidden = false;
      this.label();
      this.out();
    }
    this.leave();
  }
  /** They drive without talking, for now: the button in the cab asks for the microphone again. */
  dumb() {
    this.hud.onQuiet?.();
    this.may = true;
    this.leave();
  }
  /** Another browser may have the microphone, and what they have goes along: their pass at least. */
  out() {
    const to = elsewhere(this.can?.paid?.code), b = this.at('button.chrome') || el('button', 'chrome');
    if (!to?.code) return void b.remove();
    const says = (all) => (b.textContent = `Άνοιγμα ${to.name}, με ${all ? 'ό,τι έχετε' : 'το πάσο σας'}`);
    says(false);
    b.onclick = () => (this.hud.onUse?.('to browser'), leave(this.hud.takes(to), (how) => (this.need.textContent = how)));
    this.need.after(b);
    void this.hud.moves?.early(says);
  }
  /** Nobody leaves before there is a game to go to: they would sit in the dark, with buttons that work. And nobody is taken away from a page that they are reading. */
  leave() {
    if (!this.fit || !this.may || this.sheets.e || this.gone) return;
    this.gone = true;
    this.e.classList.add('off');
    setTimeout(() => this.e.remove(), 700);
    this.hud.root.classList.add('playing');
    this.start(this.again);
  }
  /** How many pixels on the left are taken by the name of the game, for what hangs in the street beside it. null: the poster covers the street, or it is a phone and there is more than one sign (style.css says the same of .signs): then no bare post stands there either. */
  get room() {
    if (matchMedia('(max-height: 520px), (min-width: 721px) and (max-aspect-ratio: 11/10)').matches || (this.links.length > 1 && innerWidth <= 720)) return null;
    return innerWidth > 720 ? Math.round(this.at('h1').getBoundingClientRect().right) : 0;
  }
  /** The signs are there from the first moment, while the street is still a picture: where they will hang in it, and with their post drawn into it. */
  sketch() {
    const { room } = this, { boards, post } = room === null ? { boards: [], post: [] } : sketch(this.links.length, room, LOOK.lean, LOOK.kerb), into = document.querySelector('#still .post');
    this.hang(boards);
    if (into) into.innerHTML = `<svg>${post.map(([dark, at]) => `<polygon${dark ? ' class="dark"' : ''} points="${at.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}"/>`).join('')}</svg>`;
  }
  /** The street has come out, and says from now on where they are. */
  signs(at) {
    this.sized?.disconnect();
    this.hang(at);
  }
  /** at: { left, right, top, bottom, turn } for each, in pixels of the picture, which is moved up on upright phones. */
  hang(at) {
    const up = matchMedia('(max-width: 720px) and (min-height: 521px)').matches ? innerHeight * 0.21 : 0, key = at.map((b) => Object.values(b).map((v) => v.toFixed(1))).join() + up;
    if (key === this.hung || this.links.some((a) => a.matches('.past'))) return;
    this.hung = key;
    this.links.forEach((a, k) => {
      const b = at[k];
      a.classList.toggle('up', !!b);
      if (!b) return a.removeAttribute('style');
      const wide = b.right - b.left;
      a.style.cssText = `left: ${b.left}px; top: ${b.top - up}px; width: ${wide}px; height: ${b.bottom - b.top}px; font-size: ${wide / 33.6}px; --turn: ${b.turn}rad; --x: ${(b.left + b.right - innerWidth) / 2}px; --y: ${(b.top + b.bottom) / 2 - innerHeight * 0.44}px`; // --x, --y: from where the road ends
    });
  }
  progress(p) {
    if (this.fit) return;
    this.at('.begin').style.setProperty('--done', p.toFixed(3));
    this.at('.road small').textContent = this.trip ? `${Math.round(this.trip.km * (1 - p))} χλμ.` : `${Math.round(p * 100)}%`;
    if (this.trip) this.at('.via').textContent = passed(this.trip, p);
    const tow = this.at('.tow:not(.on)');
    if (tow && p >= ROOM) tow.classList.add('on'), this.hud.onFollows?.();
    this.label();
  }
  ready() {
    this.fit = true;
    for (const e of this.e.querySelectorAll('.tow, .via')) e.remove();
    this.trip = null; // they have arrived: what loads after this, for a new game, is not on the way from another city
    this.label();
    if (!this.sheets.e && document.activeElement === document.body) this.at('.start').focus({ preventScroll: true });
    this.leave();
  }
  /** Loading stands still. It may still get on, so this only says what may help. */
  slow(on) {
    if (!on) return void this.held?.remove();
    this.at('.begin').after((this.held ??= el('p', 'held', 'Κάτι κρατάει τη φόρτωση. Αν δεν προχωρήσει, κλείστε VPN και ad blocker για αυτή τη σελίδα ή δοκιμάστε από άλλο δίκτυο, και ξαναφορτώστε την.')));
  }

  /** On upright phones the way to the streams stands over the name of the game, if there is room between that and the top. Otherwise it is at the foot. */
  high() {
    this.e.classList.toggle('high', this.at('h1').getBoundingClientRect().top + this.e.scrollTop >= HIGH);
  }

  // ---- what the server says
  /** The page that is open next to the picture of the street; a small screen has no room for both. */
  get shown() {
    return this.sheets.e && innerWidth > 720 && this.sheets.kind;
  }
  /** Whether they talk to the passengers, and with whose keys. passes: what it costs to be in at once, by how long that lasts. fine: the dearer pass, if they can have it. paid: { until, code, link, free, and of the dearer one fine (until when) and name }. told: what went wrong with a payment or a code. got: what a good one has just brought.
      plain: they have none of that and drive for nothing, and the menu offers them the rest. brings: three friends would bring them a pass. friends: what there is to say about that, sent for a friend and pass for one that has been earned (lib/friends.ts). gift: the pass was given to them from /admin, and they have not read of it at the wheel yet. */
  talks(can) {
    const { think, own, paid, told, air, plain, brings, friends, gift, got } = (this.can = can), m = this.e;
    m.classList.add('told');
    m.classList.toggle('mute', !think && !plain);
    m.classList.toggle('mine', !!own);
    this.hud.onAir?.(air, m);
    this.pass(paid, think);
    this.offer(can);
    if (friends?.sent?.is === 'new') stay();
    this.at('.pal').textContent = gift ? 'Δώρο από τον Χρήστο, χωρίς να πληρώσετε τίποτα.' : paid ? (got ? gained(got) : '') : told || sentWord(friends?.sent);
    if (friends?.pass && !told) this.at('.pal').innerHTML = 'Οδήγησαν και οι τρεις φίλοι σας. <a href="/filoi" target="_blank">Πάρτε το πάσο σας</a>';
    if (friends?.sent?.is === 'new' && this.at('.fresh')) this.at('.fresh').hidden = true; // they have never driven, so nothing is news to them
    this.at('.friends').hidden = !brings && !friends?.pass;
    this.at('[data-page=code]').hidden = (!!paid && paid.talk === undefined) || DEAF; // whoever only gets past the queue may have one for more
    if (DEAF) this.at('.chrome').href = chrome();
    if (!this.need.classList.contains('no')) this.need.textContent = [fell && !paid && 'Το κινητό έκλεισε τη σελίδα πριν πληρώσετε. Αν ξαναδοκιμάσετε, ανοίγει κατευθείαν η σελίδα της Stripe.', { card: WORN, late: WORN, map: 'Ο χάρτης ανανεώθηκε.', update: 'Έχετε τη νέα έκδοση.', moved: MOVED, came: 'Ήρθαν όλα εδώ. Συνεχίζετε από εκεί που ήσασταν.' }[restarted], think && beforehand(!!paid || own)].filter(Boolean).join(' ');
    this.label();
    this.high();
    this.letter(paid);
  }
  /** Somebody has opened the link in the letter with their code: the page for it, where one press brings the pass here. Not if it is here already. */
  letter(paid) {
    const code = posted(), move = handed();
    if (!(code || move) || DEAF) return; // there the way to Chrome takes it along
    tuck();
    untuck();
    if (this.gone || this.sheets.e) return;
    if (move) void this.comes(this.at('.start'), move).then((wrong) => wrong && (this.need.textContent = wrong));
    else if (paid?.code !== code) this.page('code', this.at('.start'), code);
  }
  /** What they have on another device is to come here, by its code: the page that asks once more. Or it says why not. */
  async comes(from, code) {
    const { hud, sheets } = this, was = sheets.e, is = await hud.moves.see(code);
    if (is.is === 'ok' && sheets.e === was && !this.gone) hud.onUse?.('move see'), gets(sheets, from, hud.moves, (what) => hud.onUse?.(what), code, is);
    return why(is);
  }
  /** The code of a pass. If it can bring all that goes with the pass, a page asks. Says what is wrong, or nothing. */
  async types(from, text) {
    const { hud, sheets } = this, was = sheets.e;
    await hud.heard;
    const is = await hud.moves.behind(text);
    if (is.is === 'unknown') return why(is);
    if (is.is !== 'ok') return hud.onCode(text);
    if (sheets.e === was && !this.gone) hud.onUse?.('pass see'), gets(sheets, from, hud.moves, (what) => hud.onUse?.(what), is.code, is, () => hud.onCode(text));
    return '';
  }
  /** What they have paid for, or were given: until when, and the code that brings it to another device. */
  pass(paid, think) {
    const e = this.at('.pass'), typing = this.elsewhere?.contains(document.activeElement) && document.activeElement;
    e.hidden = !paid;
    const is = JSON.stringify([paid, think && 1]);
    if (!paid || is === this.has) return; // it is told again when the city is there, and somebody may be typing in it
    this.has = is;
    const { name, code, mail, until, fine, waits, spent, talk = until } = paid; // talk: until when the passengers answer, or 0. spent: no longer, for they have had all the answers there are
    e.classList.toggle('fine', !!name);
    e.innerHTML = `<p><b>${name ? CREST + esc(name) : think && talk ? 'Παίζετε με κουβέντα' : 'Παίζετε χωρίς ουρά'}</b><span>${waits ? 'για 2 ώρες, από την πρώτη σας κουβέντα' : `ως ${till(name ? fine : talk || until)}`}</span></p>
      ${spent ? `<p class="then">${used(spent)}</p>` : name && talk - fine > 60e3 ? `<p class="then">Μετά συνεχίζετε με το απλό πάσο, ως ${till(talk)}.</p>` : ''}
      ${!talk ? '<p class="then">Δεν έχει κουβέντα: οι πελάτες δεν σας απαντούν.</p>' : until - talk > 60e3 ? `<p class="then">Μετά μπαίνετε χωρίς ουρά, αλλά χωρίς κουβέντα, ως ${till(until)}.</p>` : ''}`;
    if (code) e.append(secret(code, 'Πάσο για άλλη συσκευή'), ...(mail ? [(this.elsewhere ??= another())] : []));
    if (mail) typing?.focus?.({ preventScroll: true });
  }
  /** What one can buy from here, as tickets. Each grows into the page about it, which is fetched only now, with the one for paying behind it: whoever has nothing to buy never hears of them. */
  offer({ passes, fine, paid }) {
    const list = DEAF ? [] : [
      passes && plainOne(this.can),
      fine && { kind: 'fine', name: fine.name.replace(/^Ταρίφας /, ''), says: `${paid ? 'Από τώρα και' : passes ? 'Τα ίδια,' : 'Κουβέντα,'} ${fine.brief}.`, price: fine.cents, hours: `${paid ? '+' : ''}${lasts(fine.hours)}` },
    ].filter(Boolean), e = this.at('.offer'), into = e.lastChild;
    e.hidden = !list.length;
    into.className = 'tickets ' + (list.length === 1 ? 'one' : 'two');
    into.innerHTML = list.map(ticket).join('');
    if (!list.length) return;
    this.shop ??= import('./sale.js').catch(() => (this.shop = null)); // the next press tries again
    void this.shop.then(early);
    for (const b of into.children) b.onclick = async () => {
      b.classList.add('opens');
      const { sale } = (await (this.shop ??= import('./sale.js').catch(() => (this.shop = null)))) || {};
      b.classList.remove('opens');
      sale?.(b.classList.contains('fine') ? 'fine' : 'talk', b, this.sheets, this.can, (id) => this.hud.onUse?.(id), (what, from) => buy(this.hud, what, from, this.sheets));
    };
  }

  // ---- the pages behind the small buttons
  page(kind, from, code) {
    const { hud } = this;
    hud.onUse?.(code ? 'code from a letter' : 'menu ' + kind);
    if (kind === 'how') return void this.sheets.show('how', from, how()).querySelector('ol').after(keyList(TOUCH ? null : (b) => keySheet(this.sheets, b, () => hud.pad?.turned())));
    if (kind === 'rest') return void this.sheets.show('rest', from, rest(!this.at('.friends').hidden));
    if (kind === 'options') return this.options(from);
    if (kind === 'news') return void news(this.sheets, from, (ids) => hud.onRead?.(ids));
    if (kind === 'move') return void gives(this.sheets, from, hud.moves, (what) => hud.onUse?.(what), DEAF ? null : (b) => this.page('code', b));
    if (kind === 'mates') return void mates(this.sheets, from);
    if (kind === 'own') return this.own(this.sheets.show('own', from, OWN));
    const e = codePage(this.sheets, from, async (text) => (moving(text) ? this.comes(from, text) : this.types(from, text)), code, () => ((this.at('.pal').textContent = ''), this.can?.got)); // the page says it, and the line behind it need not
    e.querySelector('.page').append(el('p', 'small', 'Οι πελάτες απαντούν και με δικά σας κλειδιά Anthropic και ElevenLabs. <button type="button">Βάλτε τα εδώ</button>'));
    e.querySelector('.small button').onclick = () => this.page('own', from);
  }
  /** What one sets once (options.js). Whoever has keys of their own takes them out here. Without them the way there is on the page for codes. */
  options(from) {
    const page = this.hud.options.show(this.sheets, from, null, (b) => this.page('move', b), !window.trying && { open: (b) => this.page('mates', b) }).querySelector('.page'), { gone } = this.sheets;
    if (this.can?.own) page.append(el('p', 'small', '<button>Τα κλειδιά σας</button>')), (page.lastChild.firstChild.onclick = (e) => this.page('own', e.currentTarget));
    if (this.was) this.sheets.gone = () => (gone(), (this.at('.old .rank').textContent = this.was.rank)); // it has a word for him and one for her
  }
  /** The form for the driver's own keys. */
  own(e) {
    const f = e.querySelector('form'), says = f.querySelector('[role=status]'), b = f.querySelector('.save');
    e.classList.toggle('mine', !!this.can?.own);
    const send = async (keys, button) => {
      const was = button.textContent;
      button.disabled = true;
      button.textContent = keys ? 'Δοκιμάζονται…' : 'Βγαίνουν…';
      await this.hud.heard;
      const wrong = await this.hud.onKeys(keys);
      button.disabled = false;
      button.textContent = was;
      says.textContent = wrong ? wrongKey(wrong) : '';
      if (wrong) return f.elements[wrong.error]?.focus();
      this.sheets.back();
    };
    for (const t of ['keydown', 'keyup']) f.addEventListener(t, (k) => k.key !== 'Escape' && k.stopPropagation()); // letters, and not the wheel
    f.onsubmit = (ev) => {
      ev.preventDefault();
      send({ anthropic: f.anthropic.value.trim(), eleven: f.eleven.value.trim() }, b);
    };
    f.querySelector('.drop').onclick = (ev) => send(null, ev.currentTarget);
  }
  /** The key for the list of keys: on and off again. */
  help(on) {
    if (this.sheets.e) this.sheets.back();
    else if (on !== false) this.page('how', this.at('[data-page=how]'));
  }
  /** Who else is driving, as long as the menu is there. The server keeps it to itself while they are only one or two. */
  async others() {
    if (!document.hidden) {
      const { n, cabs, now, streams, towns } = await fetch(CITY.id === FIRST ? 'live' : `live?city=${CITY.id}`).then((r) => r.json()).catch(() => ({ n: 0, cabs: [] })), f = this.at('.others');
      if (now) this.hud.onTime?.(now);
      f.hidden = !n;
      for (const a of this.streams) tell(a, +streams || 0, a.parentElement.matches('.foot'));
      this.high();
      crowd(this.links, towns);
      const far = beyond(towns, CITY.id);
      this.at('.others strong').textContent = `${n} ταρίφες`;
      for (const e of f.querySelectorAll('small, .far textPath')) e.textContent = far;
      put(this.at('.others .athens'), cabs, CITY.small, true);
    }
    setTimeout(() => this.e.isConnected && this.others(), 30_000);
  }
}
