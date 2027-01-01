// The two pages about what one can buy: the pass with which the passengers answer, and the one with the better cab as well. Only downloaded where something is for sale, with their looks and their pictures.
import { lasts, upTo } from '../game/lasts.js';
import { TICKET, finer } from './finer.js';
import { MOVES, ONCE, REAL, WAY, because, euros, last, once } from './pay.js';
import { closed, refused } from './where.js';

/** What people ask themselves before they press it, and nothing else. The next page has Stripe's form, and shows whichever ways to pay the browser has. */
const small = (says = '', more = '') => `<p class="small">${WAY} ${MOVES} Οι πελάτες είναι AI.${says} <a href="/oroi" target="_blank">Όροι</a>${more}</p>`;
/** passes: with more than one, each has a button that says how long it lasts, and pressing it is the choice. The longest is the one that we suggest, and the others are quiet. Until when each is good stands on it, or with only one over it. also: what stands under them. more: as in once(). */
const foot = (passes, print, also = '', real = '', more = false) => `<footer><p class="once">${passes[1] ? ONCE : once(passes[0], more)}</p>${passes.map((p, i) => `<button class="pay${passes[i + 1] ? ' quiet' : ''}" data-hours="${p.hours}"><b>${lasts(p.hours)}${passes[1] ? `<small>ως ${last(p.hours)}</small>` : ''}</b>${p.was ? `<s>${euros(p.was)}</s>` : ''}<span>${euros(p.cents)}${real && `<small>${real}</small>`}</span></button>`).join('')}${also}<p class="wrong" role="status"></p>${print}</footer>`;

/** What one gets for the money, one thing to a line. The numbers behind the cab are TUNES in cab/drive.js, and what is on the map are KINDS in ui/atlas.js. */
const TALK = '<b>Μιλάτε στους πελάτες</b> με το μικρόφωνο, και σας απαντούν.', QUEUE = '<b>Χωρίς ουρά.</b> Μπαίνετε αμέσως.';
const FINER = ['<b>Πιο γρήγορο ταξί</b>, με καλύτερα φρένα.', '<b>Αναλυτικός χάρτης:</b> καφέ, σουβλάκια, περίπτερα, βενζίνη.', '<b>Χρυσό κομπολόι</b> και δερμάτινο ταμπλό.'];
const SAME = '<b>Κουβέντα και χωρίς ουρά</b>, όπως και τώρα.'; // for whoever has the plain pass, and has not said all that it is good for
const gets = (list) => `<ul class="gets">${list.map((what) => `<li>${what}</li>`).join('')}</ul>`;

const PAGES = {
  talk: ({ passes, plain, drove, brings }) => `<div class="page">
    <h2>${plain ? 'Με κουβέντα' : 'Χωρίς ουρά'}</h2>
    ${gets(plain ? [TALK, `${upTo(passes)}.`, QUEUE] : [QUEUE])}${drove ? `<p>${because(drove)}</p>` : ''}</div>
    ${foot(passes, small('', ' <a href="/aporrito" target="_blank">Τι κρατάμε</a>'), TICKET + (brings ? '<p class="friends">Δωρεάν για 24 ώρες, αν <a href="/filoi" target="_blank">φέρετε τρεις φίλους</a>.</p>' : ''))}`,
  fine: ({ fine, paid, passes }) => `<img class="beads" src="/cab/beads.webp" alt="Χρυσό κομπολόι με μπλε φούντα" width="394" height="1718">
    <div class="page">
    <h2 aria-label="${fine.name}"><span>ΤΑΡΙ</span><span>ΦΑΣ</span><em>${fine.name.replace(/^Ταρίφας /, '')}</em></h2>
    ${gets(paid && !passes ? [...FINER, SAME, `${upTo([fine])}.`] : [TALK, `${upTo([fine])}.`, QUEUE, ...FINER])}
    <img class="dash" src="/cab/dash.webp" alt="Το ταμπλό από τη θέση του οδηγού: δέρμα με χρυσή ραφή, ταξίμετρο, και στην άκρη του καπό ένα όρθιο αστέρι" width="1100" height="630"></div>
    ${foot([fine], small(paid ? ' Αρχίζει τώρα, και το πάσο που έχετε συνεχίζει μετά.' : ''), '', REAL, !!paid)}`,
};

const LOOKS = `
.sheet footer { display: grid; gap: 7px; padding: 14px calc(3vh + 34px) max(16px, env(safe-area-inset-bottom)) var(--in); }
.sheet .pay { display: flex; align-items: baseline; gap: 10px; min-height: 60px; padding: 0 22px; border: 0; font: 900 24px/60px var(--text); letter-spacing: -.02em; cursor: pointer; transition: background .15s, color .15s; }
.sheet .pay b { flex: 1; font-weight: inherit; text-align: left; white-space: nowrap; }
.sheet .pay s { font-size: 17px; font-weight: 600; opacity: .7; }
.sheet .pay:has(small) { align-items: center; }
.sheet .pay :is(b, span):has(small) { display: grid; line-height: 1; }
.sheet .pay span { text-align: right; }
.sheet .pay small { margin-top: 3px; font-size: 13px; line-height: 1.1; font-weight: 700; letter-spacing: 0; }
.sheet .ticket { margin-top: 3px; }
.sheet .pay:disabled { cursor: default; opacity: .7; }
.sheet .wrong { margin: 0; font-size: 15px; font-weight: 700; }
.sheet .once { margin: 0 0 3px; font-size: 15px; line-height: 1.35; font-weight: 700; text-wrap: balance; }
.sheet .friends { margin: 3px 0 0; font-size: 15px; line-height: 1.35; }
.sheet .friends a { color: inherit; font-weight: 700; }
.sheet .small { font-size: 12.5px; line-height: 1.45; }
.sheet .small a { margin-left: 8px; white-space: nowrap; }
.sheet .gets { display: grid; gap: 8px; margin: 16px 0 0; padding: 0; list-style: none; font-size: clamp(16px, 2vh, 19px); line-height: 1.35; font-weight: 500; text-wrap: pretty; }
.gets li { position: relative; padding-left: 21px; }
.gets li::before { content: ''; position: absolute; left: 0; top: .36em; width: 10px; height: 10px; border-radius: 50%; background: var(--red); }
.gets b { font-weight: 800; }
.sheet .to { margin: 10px 0 0; padding: 8px 0; border: 0; background: none; color: inherit; font: 600 15px var(--text); cursor: pointer; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }

.sheet.talk { background: #fffdf4; color: var(--ink); }
.sheet.talk h2 { color: var(--red); }
.sheet.talk .pay { background: var(--ink); color: var(--cab); }
.sheet.talk .pay.quiet { background: none; color: inherit; box-shadow: inset 0 0 0 2px var(--ink); }
.sheet.talk .pay:hover:not(:disabled) { background: var(--red); color: #fff; box-shadow: none; }
.sheet.talk .page { flex: none; }
@media (min-width: 721px) { .sheet.talk footer { padding-right: calc(17vh + 34px); } } /* it is not at the foot, and the slant takes as much from it as from the page */

.sheet.fine { --gold: #e3c07a; --cream: #f3e9d2; --beads: min(53vh, (var(--edge) - var(--left)) * .72); --clear: calc(var(--edge) - var(--left) - var(--beads) * .28); --big: clamp(40px, min(8.8vh, var(--clear) / 7.1), 84px); background: radial-gradient(120% 70% at 78% 0, #2b43ad, #1c2682 46%, #12124a); color: var(--cream); }
.sheet.fine::before { content: ''; position: absolute; z-index: 1; inset: 7px 0; border: 3px double var(--gold); border-width: 3px 0; pointer-events: none; }
.sheet.fine .page { display: flex; flex-direction: column; }
.sheet.fine .back { color: var(--gold); }
.sheet.fine h2 { display: grid; grid-template-columns: repeat(2, max-content); align-items: baseline; width: max-content; margin: 0; font: 400 var(--big)/.86 Oi, var(--text); letter-spacing: 0; color: transparent; background: linear-gradient(176deg, #fff3cf 8%, #f0cd83 38%, #c8954a 56%, #f7dfa6 78%, #b98540); background-clip: text; -webkit-background-clip: text; }
.sheet.fine h2 em { grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; margin-top: 11px; font: 500 calc(var(--big) * .3)/1 var(--text); letter-spacing: .3em; text-transform: uppercase; color: var(--gold); }
.sheet.fine h2 em::after { content: ''; flex: 1; height: 4px; border: solid var(--gold); border-width: 1px 0; }
.sheet.fine .gets { max-width: var(--clear); } /* --clear: what the beads leave free */
.sheet.fine .gets b { color: #f6dda3; }
.sheet.fine .gets li::before { background: radial-gradient(circle at 36% 30%, #fff3cf, #e3b765 45%, #a06c28); } /* a bead */
.sheet .beads { position: absolute; z-index: 2; top: -30px; left: calc(var(--edge) - var(--beads) * .2 - 30px); width: auto; height: var(--beads); transform-origin: 50% 0; pointer-events: none; animation: swing 5.2s cubic-bezier(.45,.05,.55,.95) infinite alternate; filter: drop-shadow(10px 16px 12px rgba(5,5,40,.5)); }
@keyframes swing { from { transform: rotate(-1.7deg); } to { transform: rotate(1.9deg); } }
.sheet .dash { display: block; width: calc(100% + var(--in) + var(--out)); max-width: none; flex: 0 1 60vh; min-height: 0; margin: 14px calc(-1 * var(--out)) 0 calc(-1 * var(--in)); object-fit: cover; object-position: 50% 91%; clip-path: polygon(0 9%, 100% 0, 100% 91%, 0 100%); }
.sheet.fine .pay { background: linear-gradient(176deg, #fbe7b6, #e3b765 55%, #cf9a48); color: #14134c; }
.sheet.fine .pay:hover:not(:disabled) { background: #fff3cf; }
.sheet.fine footer { position: relative; z-index: 3; padding-bottom: max(20px, env(safe-area-inset-bottom)); background: linear-gradient(#12124a00, #12124a 22%); }
@media (max-height: 520px) { /* a phone on its side: beside each other, or the page above them has no room */
  .sheet footer:has(.ticket:not([hidden])) { grid-template-columns: 1fr 1fr; column-gap: 10px; }
  .sheet footer > p { grid-column: 1 / -1; }
  .sheet .pay { min-height: 48px; padding: 0 16px; font-size: 21px; line-height: 48px; }
  .sheet .pay s { font-size: 15px; }
  .sheet .ticket { grid-column: 1 / -1; margin: 0; }
  .sheet .gets { gap: 4px; margin-top: 10px; font-size: 15px; }
  .sheet .dash { display: none; } /* a strip of it says nothing */
}
@media (max-width: 720px) and (min-height: 521px) {
  .sheet footer { padding-inline: 20px; }
  .sheet.fine { --big: min((100vw - 136px) / 3.7, 11vh); --beads: min(58vh, 104vw); }
  .sheet.fine h2 { grid-template-columns: max-content; }
  .sheet.fine h2 span + span { font-size: 1.105em; }
  .sheet .beads { left: auto; right: 15px; }
  .sheet .gets { gap: 7px; font-size: 15.5px; }
  .sheet.fine .gets { max-width: calc(100% - 100px); }
  .sheet .dash { margin-top: 12px; }
}
@media (max-width: 720px) and (max-height: 650px) { .sheet .dash { display: none; } }
@media (max-width: 720px) and (max-height: 690px) { .sheet .once { font-size: 14px; } .sheet.fine .gets { gap: 4px; margin-top: 10px; font-size: 14.5px; line-height: 1.3; } } /* all of it stands over the price without scrolling */
@media (prefers-reduced-motion: reduce) { .sheet .beads { animation: none; } }
`;
let looks;

/** Opens one of them out of the button `from`. can: what the server says. plain in it: the passengers do not answer them. use(what): counts. buy(what, from): the way to pay, and says why if there is none. what: as in pay.js. */
export function sale(kind, from, sheets, can, use, buy) {
  looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
  const e = sheets.show(kind, from, PAGES[kind](can)), fine = kind === 'fine', all = [...e.querySelectorAll('.pay')], wrong = e.querySelector('.wrong'), ticket = e.querySelector('.ticket');
  if (!fine) finer(e, can.fine);
  const beads = e.querySelector('.beads'), page = e.querySelector('.page');
  if (beads) page.onscroll = () => (beads.style.translate = `0 ${-page.scrollTop}px`); // they belong to the page and go up with it, or they would hang over its words
  use('sale ' + kind);
  if (!fine && can.passes.some((p) => p.was)) use('sale deal');
  if (fine || can.plain) void closed().then((no) => no && (use('sale no microphone'), (wrong.textContent ||= refused(true))));
  for (const b of all) b.onclick = async () => {
    const { hours } = b.dataset, was = b.firstChild.innerHTML;
    use(`sale pay ${kind}${fine ? '' : ' ' + hours}`);
    for (const o of all) o.disabled = true;
    wrong.textContent = '';
    b.firstChild.textContent = 'Ανοίγει…';
    wrong.textContent = await buy(fine ? { fine: true, cents: can.fine.cents } : can.passes.find((p) => p.hours === +hours), b);
    if (!wrong.textContent) return; // they have paid, or thought better of it, and this page is gone
    for (const o of all) o.disabled = false;
    b.firstChild.innerHTML = was;
  };
  if (ticket) ticket.onclick = () => sale('fine', ticket, sheets, can, use, buy);
}
