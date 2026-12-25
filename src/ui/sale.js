// The pages about what one can buy: what it is like to talk to the passengers, what the better cab has, and, for whoever has a pass, more answers. Only downloaded where something is for sale, with their texts, their looks and their pictures.
import { file } from '../files.js';
import { CREST, euro } from './bits.js';
import { chat, either, lasts, remain } from '../game/lasts.js';
import { TICKET, finer } from './finer.js';
import { euros } from './pay.js';

/** How the two cabs drive, the plain one first: seconds from 0 to 50, km/h at most, metres from 50 to standing. As measured in src/cab/better.test.js. */
export const DRIVES = { pull: [4.2, 3.7], top: [117, 132], stop: [10.7, 9.6] };
const say = (v) => String(v).replace('.', ',');

/** A question from the back seat, and two answers: what each is worth, and what the passenger says to it. All of it recorded for the game, in one voice. */
const VOICE = 'voices/stavros/', FARE = 6.4;
const ASKS = { text: 'Τι γίνεται τελικά με το σκάνδαλο των υποκλοπών; Εσείς κάτι θα έχετε ακούσει.', clip: 'tel66' };
const REPLIES = [
  { text: 'Δεν ξέρω, δεν ασχολούμαι.', times: 0, says: 'Περίμενα κάτι καλύτερο από ταξιτζή.', clip: 'tel27' },
  { text: 'Ο κοριός είναι στο ταξίμετρο. Μιλάτε πιο σιγά.', times: 3, says: 'Λέτε να μας ακούνε και τώρα;', clip: 'tel18' },
];
const PLAY = '<svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M7 4.5v15l13-7.5Z"/><path class="on" d="M4 9.5v5M8.5 5v14M13 8v8M17.5 3.5v17M22 9.5v5"/></svg>';

/** What people ask themselves before they press it. The next page has Stripe's form, and shows whichever of these the browser has. */
const HOW = 'Με κάρτα, Apple Pay ή Google Pay, μία φορά. Δεν είναι συνδρομή.';
const TERMS = '<a href="/oroi" target="_blank">Όροι</a>';
const has = (p) => `${p.answers} απαντήσεις`;
/** list: passes, or packs of answers. With more than one, each has a button that says what it is, and pressing it is the choice. also: what stands under them. */
const foot = (list, more, also = '') => `<footer>${list.length > 1 ? `<div class="pick">${list.map((p) => `<button class="pay"><b>${p.hours ? lasts(p.hours) : p.answers}</b><span>${euros(p.cents)}</span><small>${p.hours ? has(p) : 'απαντήσεις'}</small><small>≈ ${chat(p.answers, true)} κουβέντα</small></button>`).join('')}</div>` : list.map((p) => `<button class="pay"><b>${p.hours ? 'Πάρτε το' : has(p)}</b>${p.was ? `<s>${euros(p.was)}</s>` : ''}<span>${euros(p.cents)}</span>${p.hours ? `<small>${lasts(p.hours)}</small>` : ''}</button>`).join('')}${also}<p class="wrong" role="status"></p><p class="small"><b>${HOW}</b> ${more}</p></footer>`;

const PAGES = {
  talk: ({ passes, plain }) => `<div class="page">
    <h2>${plain ? 'Με κουβέντα' : 'Χωρίς ουρά'}</h2>
    <p class="lead">${plain ? 'Ο πελάτης σάς πιάνει την κουβέντα. Του απαντάτε στο μικρόφωνο, με τη φωνή σας, ό,τι σας κατέβει.' : 'Μπαίνετε αμέσως, όσοι κι αν περιμένουν.'}</p>
    <div class="try">
      <button class="asks">${PLAY}<q>${ASKS.text}</q></button>
      <p>Εσείς τι του λέτε;</p>
      ${REPLIES.map((r, i) => `<button class="reply" data-i="${i}"><q>${r.text}</q><b><small>τιπ</small>×${r.times}</b></button>`).join('')}
      <div class="slip" role="status"></div>
    </div>
    <ul>
      ${passes[0].was ? `<li><b>${euros(passes[0].cents)} αντί για ${euros(passes[0].was)}</b>, επειδή έχετε πάνω από δύο ώρες στο τιμόνι. Μία φορά, όποτε θέλετε.</li>` : ''}
      <li><b>Τιπ ως 3 φορές την κούρσα</b> για μια καλή ιστορία.</li>
      ${plain ? '<li><b>Χωρίς ουρά.</b> Μπαίνετε αμέσως, όσοι κι αν περιμένουν.</li>' : ''}
      <li><b>${passes.map((p) => p.answers).join(' ή ')} απαντήσεις.</b> Μία φεύγει κάθε φορά που σας απαντάει πελάτης. Στους περισσότερους φτάνουν για ${passes.map((p) => chat(p.answers)).join(' ή ').replace('ώρα ή', 'ή')} κουβέντα. Αν τελειώσουν, παίρνετε κι άλλες μέσα στο παιχνίδι.</li>
      <li><b>${either(passes)}, όσο θέλετε.</b> Η άδεια μένει δική σας και αν λείψετε, και με τον κωδικό σας παίζετε και από άλλη συσκευή.</li>
    </ul></div>
    ${foot(passes, `Όσα λέτε στους πελάτες γράφονται σε κείμενο και τα κρατάμε. <a href="/aporrito" target="_blank">Τι κρατάμε</a> ${TERMS}`, TICKET)}`,
  fine: ({ passes, fine, paid }) => `<img class="beads" src="/cab/beads.webp" alt="Χρυσό κομπολόι με μπλε φούντα" width="394" height="1718">
    <div class="page">
    <h2 aria-label="${fine.name}"><span>ΤΑΡΙ</span><span>ΦΑΣ</span><em>${fine.name.replace(/^Ταρίφας /, '')}</em></h2>
    <p class="lead">${paid || !passes ? 'Το ίδιο παιχνίδι, με το καλό το ταξί.' : '<b>Ό,τι έχει το απλό πάσο</b>, συν το καλό το ταξί.'}</p>
    <img class="dash" src="/cab/dash.webp" alt="Το ταμπλό από τη θέση του οδηγού: δέρμα με χρυσή ραφή, ταξίμετρο, και στην άκρη του καπό ένα όρθιο αστέρι" width="1100" height="630">
    <dl>
      <div><dt>Τελική</dt><dd><b>${DRIVES.top[1]}</b> χλμ/ώρα</dd> <dd>αντί ${DRIVES.top[0]}</dd></div>
      <div><dt>0–50</dt><dd><b>${say(DRIVES.pull[1])}</b> δεύτερα</dd> <dd>αντί ${say(DRIVES.pull[0])}</dd></div>
      <div><dt>50–0</dt><dd><b>${say(DRIVES.stop[1])}</b> μέτρα</dd> <dd>αντί ${say(DRIVES.stop[0])}</dd></div>
    </dl>
    <ul><li>Χρυσό κομπολόι</li><li>Αστέρι στο καπό</li><li>Δέρμα με χρυσή ραφή</li><li>Κασετίνα στο ταμπλό</li></ul>
    ${paid || !passes ? '' : `<div class="too"><h3>Μαζί και όλο το απλό πάσο</h3>
      <ul><li>Κουβέντα με τους πελάτες: ${has(fine)}, περίπου ${chat(fine.answers)}</li><li>Τιπ ως 3 φορές την κούρσα</li><li>Χωρίς ουρά, μπαίνετε αμέσως</li><li>Κωδικός για άλλη συσκευή</li></ul>
      <button class="to">Μου φτάνει αυτό</button></div>`}</div>
    ${foot([fine], paid ? `Οι ${lasts(fine.hours)} αρχίζουν τώρα, με ${has(fine)} ακόμη. Όσες ώρες σας μένουν από το απλό πάσο συνεχίζουν μετά. ${TERMS}` : `Οι ${lasts(fine.hours)} αρχίζουν μόλις πληρώσετε, με ${has(fine)}. ${TERMS}`)}`,
  pack: ({ packs, paid }) => `<div class="page">
    <h2>Κι άλλες απαντήσεις</h2>
    <p class="lead">${remain(paid.left)}. Μία φεύγει κάθε φορά που σας απαντάει πελάτης.</p>
    <ul>
      <li><b>Δεν λήγουν.</b> Όσες δεν ξοδέψετε σας περιμένουν στο επόμενο πάσο.</li>
      <li><b>Ένα λεπτό η μία.</b> Σχεδόν όσο κοστίζουν και σε εμάς.</li>
    </ul></div>
    ${foot(packs, TERMS)}`,
};
/** What each of those pages sells, in the order of its buttons. */
const SELLS = { talk: (can) => can.passes, fine: (can) => [{ ...can.fine, fine: true }], pack: (can) => can.packs };

const LOOKS = `
.sheet footer { display: grid; gap: 7px; padding: 14px calc(3vh + 34px) max(16px, env(safe-area-inset-bottom)) var(--in); }
.sheet .pay { display: flex; align-items: baseline; gap: 10px; min-height: 60px; padding: 0 22px; border: 0; font: 900 24px/60px var(--text); letter-spacing: -.02em; cursor: pointer; transition: background .15s, color .15s; }
.sheet .pay b { flex: 1; font-weight: inherit; text-align: left; }
.sheet .pay small { font: 600 13px var(--text); letter-spacing: 0; opacity: .85; }
.sheet .pay s { font-size: 17px; font-weight: 600; opacity: .7; }
/* one of them for each length */
.sheet .pick { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.sheet .pick .pay { flex-wrap: wrap; align-content: center; gap: 0 10px; padding: 9px 18px; line-height: 1.25; }
.sheet .pick small { flex: 1 0 100%; text-align: left; font-size: clamp(10.8px, 3.35vw, 13px); white-space: nowrap; }
.sheet .pick b { flex: 1 0 auto; white-space: nowrap; }
.sheet .ticket { margin-top: 3px; }
.sheet .pay:disabled { cursor: default; opacity: .7; }
.sheet .wrong { margin: 0; font-size: 15px; font-weight: 700; }
.sheet .small { font-size: 12.5px; line-height: 1.45; }
.sheet .small a { margin-left: 8px; white-space: nowrap; }
.sheet .to { margin: 10px 0 0; padding: 8px 0; border: 0; background: none; color: inherit; font: 600 15px var(--text); cursor: pointer; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
.sheet .page > ul { margin: 20px 0 0; padding: 0; list-style: none; }

.sheet:is(.talk, .pack) { background: #fffdf4; color: var(--ink); }
.sheet:is(.talk, .pack) h2 { color: var(--red); }
.sheet:is(.talk, .pack) .pay { background: var(--ink); color: var(--cab); }
.sheet:is(.talk, .pack) .pay:hover:not(:disabled) { background: var(--red); color: #fff; }
.sheet:is(.talk, .pack) footer { border-top: 2px solid var(--ink); }
.try { display: grid; gap: 8px; margin: 20px 0 0; }
.try > p { margin: 6px 0 0; font-weight: 700; }
.try q { quotes: '«' '»'; text-wrap: pretty; }
.try button { border: 0; text-align: left; color: var(--ink); cursor: pointer; font: 600 16px/1.3 var(--text); }
.try .asks { position: relative; display: grid; grid-template-columns: 38px 1fr; align-items: center; gap: 14px; margin-bottom: 12px; padding: 16px 18px; background: var(--cab); font-size: 18px; font-weight: 800; letter-spacing: -.01em; }
.try .asks::after { content: ''; position: absolute; left: 30px; top: 100%; border: solid transparent; border-width: 14px 20px 0 0; border-top-color: var(--cab); }
.try .play { width: 38px; height: 38px; padding: 9px; background: var(--ink); fill: var(--cab); border-radius: 50%; overflow: visible; }
.try .play .on { display: none; stroke: var(--cab); stroke-width: 2.4; stroke-linecap: round; }
.try .said .play .on { display: block; animation: said .5s ease-in-out infinite alternate; transform-origin: center; }
.try .said .play .go { display: none; }
@keyframes said { from { transform: scaleY(.5); } }
.try .reply { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 16px; background: none; box-shadow: inset 0 0 0 2px var(--ink); transition: background .15s, color .15s; }
.try .reply b { flex: none; display: flex; align-items: baseline; gap: 5px; font-size: 27px; line-height: 1; font-weight: 900; letter-spacing: -.03em; }
.try .reply b small { font: 700 12px var(--text); letter-spacing: 0; }
.try .reply + .reply b { color: var(--red); }
.try .reply:is(:hover, [aria-pressed=true]) { background: var(--ink); color: #fffdf4; }
.try .reply:is(:hover, [aria-pressed=true]) b { color: var(--cab); }
.slip { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s cubic-bezier(.2,.8,.2,1); font: 13px/1.6 ui-monospace, "SF Mono", Menlo, monospace; }
.slip.on { grid-template-rows: 1fr; }
.slip > div { min-height: 0; overflow: hidden; margin: 0 14px; background: #fff; box-shadow: 0 6px 18px rgba(27,26,23,.18); }
.slip p { display: flex; justify-content: space-between; margin: 0; padding: 0 16px; }
.slip p:first-child { display: block; padding-top: 11px; font: 700 15px/1.35 var(--text); }
.slip p:last-child { margin-top: 4px; padding-bottom: 11px; font-weight: 700; font-size: 15px; }
.slip hr { margin: 9px 16px; border: 0; border-top: 1px dashed #8b8879; }
.sheet:is(.talk, .pack) .page > ul { display: grid; gap: 9px; font-size: 15px; line-height: 1.4; }
.sheet:is(.talk, .pack) .page > ul b { font-weight: 900; }

.sheet.fine { --gold: #e3c07a; --cream: #f3e9d2; --beads: min(53vh, (var(--edge) - var(--left)) * .72); --clear: calc(var(--edge) - var(--left) - var(--beads) * .28); --big: clamp(40px, min(8.8vh, var(--clear) / 7.1), 84px); background: radial-gradient(120% 70% at 78% 0, #2b43ad, #1c2682 46%, #12124a); color: var(--cream); }
.sheet.fine::before { content: ''; position: absolute; z-index: 1; inset: 7px 0; border: 3px double var(--gold); border-width: 3px 0; pointer-events: none; }
.sheet.fine .back { color: var(--gold); }
.sheet.fine h2 { display: grid; grid-template-columns: repeat(2, max-content); align-items: baseline; width: max-content; margin: 0; font: 400 var(--big)/.86 Oi, var(--text); letter-spacing: 0; color: transparent; background: linear-gradient(176deg, #fff3cf 8%, #f0cd83 38%, #c8954a 56%, #f7dfa6 78%, #b98540); background-clip: text; -webkit-background-clip: text; }
.sheet.fine h2 em { grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; margin-top: 11px; font: 500 calc(var(--big) * .3)/1 var(--text); letter-spacing: .3em; text-transform: uppercase; color: var(--gold); }
.sheet.fine h2 em::after { content: ''; flex: 1; height: 4px; border: solid var(--gold); border-width: 1px 0; }
.sheet.fine .page > .lead { max-width: var(--clear); font-size: 19px; line-height: 1.3; } /* --clear: what the beads leave free */
.sheet .beads { position: absolute; z-index: 2; top: -30px; left: calc(var(--edge) - var(--beads) * .2 - 30px); width: auto; height: var(--beads); transform-origin: 50% 0; pointer-events: none; animation: swing 5.2s cubic-bezier(.45,.05,.55,.95) infinite alternate; filter: drop-shadow(10px 16px 12px rgba(5,5,40,.5)); }
@keyframes swing { from { transform: rotate(-1.7deg); } to { transform: rotate(1.9deg); } }
.sheet .dash { display: block; width: calc(100% + var(--in) + var(--out)); max-width: none; height: clamp(130px, 22.6vh, 360px); margin: 14px 0 0 calc(-1 * var(--in)); object-fit: cover; object-position: 50% 91%; clip-path: polygon(0 9%, 100% 0, 100% 91%, 0 100%); }
.sheet dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 10px 0 0; }
.sheet dl div + div { padding-left: 14px; border-left: 1px solid rgba(227,192,122,.5); }
.sheet dt { font-size: 13px; font-weight: 700; color: var(--gold); }
.sheet dd { margin: 0; font-size: 13px; line-height: 1.4; }
.sheet dd b { display: block; font-size: 38px; line-height: 1.05; font-weight: 900; letter-spacing: -.045em; font-variant-numeric: tabular-nums; color: #fbe7b6; }
.sheet dd + dd { opacity: .75; }
.sheet.fine .page > ul { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 22px; margin-top: 11px; font-size: 15px; line-height: 1.3; font-weight: 500; }
.sheet.fine li { padding-left: 22px; background: radial-gradient(circle at 5px .68em, var(--gold) 4.5px, #0000 5.2px) no-repeat; }
.too { position: relative; margin: 14px 0 4px; padding: 13px 20px 12px; background: #fffdf4; color: var(--ink); transform: rotate(-.7deg); -webkit-mask: radial-gradient(circle at 0 50%, #0000 8px, #000 8.5px) 0 / 51% no-repeat, radial-gradient(circle at 100% 50%, #0000 8px, #000 8.5px) 100% / 51% no-repeat; mask: radial-gradient(circle at 0 50%, #0000 8px, #000 8.5px) 0 / 51% no-repeat, radial-gradient(circle at 100% 50%, #0000 8px, #000 8.5px) 100% / 51% no-repeat; } /* the other ticket, stuck on this one */
.too h3 { margin: 0 0 7px; font-size: 18px; line-height: 1.2; font-weight: 900; letter-spacing: -.02em; }
.too ul { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; margin: 0; padding: 0; list-style: none; font-size: 14.5px; line-height: 1.35; font-weight: 500; }
.sheet.fine .too li { position: relative; padding-left: 21px; background: none; }
.too li::before { content: ''; position: absolute; left: 3px; top: .22em; width: 4px; height: 9px; border: solid var(--red); border-width: 0 3px 3px 0; transform: rotate(42deg); }
.too .to { position: absolute; top: 5px; right: 20px; margin: 0; padding: 8px 0; font-size: 14px; }
.sheet.fine .pay { background: linear-gradient(176deg, #fbe7b6, #e3b765 55%, #cf9a48); color: #14134c; }
.sheet.fine .pay:hover:not(:disabled) { background: #fff3cf; }
.sheet.fine footer { position: relative; z-index: 3; padding-bottom: max(20px, env(safe-area-inset-bottom)); background: linear-gradient(#12124a00, #12124a 22%); }
@media (min-width: 721px) { .sheet dd { display: inline; } }
@media (min-width: 721px) and (max-width: 1100px) { .too .to { position: static; margin: 2px 0 -6px; } }
@media (max-height: 520px) { /* a phone on its side: beside each other, or the page above them has no room */
  .sheet footer:has(.ticket:not([hidden])) { grid-template-columns: 1fr 1fr; column-gap: 10px; }
  .sheet footer > p { grid-column: 1 / -1; }
  .sheet .ticket { margin: 0; }
}
@media (max-width: 720px) and (min-height: 521px) {
  .sheet footer { padding-inline: 20px; }
  .sheet.fine { --big: min((100vw - 136px) / 3.7, 11vh); --beads: min(58vh, 104vw); }
  .sheet.fine h2 { grid-template-columns: max-content; }
  .sheet.fine h2 span + span { font-size: 1.105em; }
  .sheet .beads { left: auto; right: 15px; }
  .sheet.fine .page > .lead { max-width: calc(100% - 100px); font-size: 17px; }
  .sheet .dash { margin-top: 12px; height: 25vh; object-position: 50% 84%; }
  .sheet dd b { font-size: 33px; }
  .sheet.fine .page > ul { column-gap: 10px; }
  .sheet.fine .page > ul li { padding-left: 18px; }
  .too { padding: 15px 20px 8px; }
  .too ul { grid-template-columns: 1fr; font-size: 15px; }
  .too .to { position: static; margin-top: 4px; }
}
@media (prefers-reduced-motion: reduce) { .sheet .beads, .try .said .play .on { animation: none; } .slip { transition: none; } }
`;
let looks;

/** Opens one of them out of the button `from`. can: what the server says. plain in it: the passengers do not answer them. use(what): counts. buy(what, from): the way to pay, and says why if there is none. */
export function sale(kind, from, sheets, can, use, buy) {
  looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
  const e = sheets.show(kind, from, PAGES[kind](can)), fine = kind === 'fine', list = SELLS[kind](can), all = [...e.querySelectorAll('.pay')], wrong = e.querySelector('.wrong'), to = e.querySelector('.to, .ticket');
  if (kind === 'talk') finer(e, can.fine);
  const beads = e.querySelector('.beads'), page = e.querySelector('.page');
  if (beads) page.onscroll = () => (beads.style.translate = `0 ${-page.scrollTop}px`); // they belong to the page and go up with it, or they would hang over its words
  use('sale ' + kind);
  if (kind === 'talk' && can.passes[0].was) use('sale deal');
  for (const [i, b] of all.entries()) b.onclick = async () => {
    const what = list[i], was = b.firstChild.textContent;
    use(`sale pay ${kind}${fine ? '' : ' ' + (what.hours || what.answers)}`);
    for (const o of all) o.disabled = true;
    wrong.textContent = '';
    b.firstChild.textContent = all.length > 1 ? 'Ανοίγει…' : 'Ανοίγει η πληρωμή…';
    wrong.textContent = await buy(what, b);
    if (!wrong.textContent) return; // they have paid, or thought better of it, and this page is gone
    for (const o of all) o.disabled = false;
    b.firstChild.textContent = was;
  };
  if (to) to.onclick = () => (hush(), sale(fine ? 'talk' : 'fine', to, sheets, can, use, buy));
  if (kind === 'talk') talk(e, use);
}

let sound; // one of them at a time
function hush() {
  sound?.pause();
}
/** The small conversation: what the passenger asks can be heard, and either answer brings what they say to it and the receipt. */
function talk(e, use) {
  const asks = e.querySelector('.asks'), slip = e.querySelector('.slip'), replies = [...e.querySelectorAll('.reply')];
  const play = (clip, at) => {
    hush();
    const a = (sound = new Audio(file(`${VOICE}${clip}.mp3`))), on = (is) => at?.classList.toggle('said', is && a === sound);
    a.onplaying = () => on(true);
    a.onpause = a.onended = a.onerror = () => at?.classList.remove('said');
    a.play().catch(() => {});
    const gone = setInterval(() => e.isConnected && !e.inert ? a.ended && clearInterval(gone) : (a.pause(), clearInterval(gone)), 200); // the page has been closed
  };
  asks.onclick = () => (use('sale asks'), play(ASKS.clip, asks));
  for (const b of replies) b.onclick = () => {
    const r = REPLIES[b.dataset.i], tip = FARE * r.times;
    use('sale reply');
    for (const o of replies) o.setAttribute('aria-pressed', o === b);
    slip.innerHTML = `<div><p>«${r.says}»</p><hr><p><span>Κούρσα</span><span>${euro(FARE)}</span></p><p><span>Ιστορία ×${r.times}</span><span>${euro(tip)}</span></p><p><span>ΣΥΝΟΛΟ</span><span>${euro(FARE + tip)}</span></p></div>`;
    slip.classList.remove('on'), slip.offsetHeight, slip.classList.add('on');
    play(r.clip);
    setTimeout(() => slip.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 300);
  };
}
