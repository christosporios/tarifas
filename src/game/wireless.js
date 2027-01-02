// The radio between the drivers. Only downloaded while an admin has it switched on (licence.js), with its texts and its looks: until then
// nothing on the page knows about it.
import { NOTHING, aloud } from './aloud.js';
import { Coder, Gate, Queue, RATE, Stretch, decode } from './adpcm.js';
import { lull } from './follow.js';
import { Line } from './line.js';
import { Nudge } from './nudge.js';
import { STANDS } from './stands.js';
import { AIR, BASE, RULES } from './wire.js';
import { cap, kbd, presses } from '../ui/bits.js';
import { keyFor } from '../ui/keys.js';

const STORE = AIR;
const OWN = 'tarifas-third'; // they have been told that the third channel is theirs. It moves with what they have (saved.js)
const FOR = { 1: 'δουλειά', 2: 'κουβέντα', 3: 'έμπειρους ταρίφες' }; // what each channel is for
const HUSHED = 'tarifas-hushed'; // { since, of }: whom of the others this page does not hear, for as long as it is open. The city forgets it a minute after we have left
const SOFT = 0.008; // seconds in which a sound comes and goes where nothing joins it: cut in the middle of a word it would click
const LOUD = 1.35; // like the passenger, or a little more: whoever speaks here is only heard once
const VOLUME = 'tarifas-air-volume', USUAL = 7, MOST = 10; // kept in the browser. Its least is 1 and not nothing: they would sit there and wonder why nobody speaks. For silence there is ✕
const STEP = 2.5; // decibels
const EVEN = 1.04, TOP = 1.4, WIDEST = 4; // what the ceiling below lets out at the usual volume, and the most that the page can play without tearing. In between it bends, so that louder than usual is louder and not broken
const LONGEST = 15; // seconds at a time, as in server/city.ts
const DEAF = 4; // seconds: a microphone that has given nothing at all for so long lets the others speak
const KEPT = 22, SOME = 8; // pieces of a tenth of a second that are kept while the city lets others go first (TURN in server/turns.ts), and how many of them go out in any case
const WORD = 0.02; // how loud a word is at least. Whatever is a third as loud as the loudest of it is one
const TAIL = 150; // milliseconds: the last syllable often comes after the finger
const TAP = 450; // milliseconds: whoever lets go sooner has only tapped the button, and has said nothing
const HELD = 500; // milliseconds: a city that answers later than this has let others go first
const SLOW = 12_000; // bytes that wait to go out, a second of both copies: from here on the line is kept for what the others hear
const WRONG = { attack: 'προσβολή ή επίθεση σε άλλον παίκτη', hate: 'μίσος για ανθρώπους', filth: 'χυδαιότητες', contact: 'στοιχεία επικοινωνίας' }; // what a warning can be for (lib/moderate.ts)
const OTHERS = { attack: 'βρισιές ή απειλές', hate: 'μίσος', filth: 'χυδαιότητες', contact: 'προσωπικά στοιχεία', press: 'επίμονο φλερτ' }; // the same, for those who hear that somebody was cut
const LOST = 9, SEEN = 5000; // seconds for which the others read that somebody was cut, and milliseconds after which they have read it, whatever comes then
const YEARS = 3 * 365 * 86400; // from here on it is for good
const EXTREMISM = 'Άλλος οδηγός, όχι εσείς, αποκλείστηκε από το παιχνίδι για πάντα: υποστήριξε τους ναζί ή τη Χρυσή Αυγή.'; // the same for good (lib/shield.ts). Not them: one took it for a word about themselves on 31 Dec 2026. Kasidiaris counts as well, but nothing that players read names him (the owner, 31 Dec 2026)
const TWICE = 'δεύτερη προσβολή σε άλλον οδηγό μέσα σε 10 λεπτά'; // where neither was clear enough alone
const WORST = 'Για ρατσισμό, ομοφοβία, απειλές και βρισιές για μάνες κλείνει για 3 ώρες από την πρώτη φορά.', GRAVE = 'Για επίθεση σε παιδί, σεξουαλικά λόγια για ανήλικους και κάλεσμα σε βία με ονοματεπώνυμο κλείνει για μία μέρα από την πρώτη φορά.'; // why it is no hour
const PRESS = 'επίμονο φλερτ σε οδηγό που δεν το θέλει'; // a compliment passes, and so do two
const PACK = 'πολλοί μαζί εναντίον ενός οδηγού'; // also for what would pass alone
export const AI = 'Το αποφάσισε αυτόματα το AI που ελέγχει τον ασύρματο.\nΔεν σας ανέφερε κανένας παίκτης.'; // on the sign. On 26 Dec 2026 several thought that somebody had reported them, and went for that one. Nobody can
const ONLY = { paid: 'Τώρα μιλούν μόνο όσοι αγόρασαν πάσο.', closed: 'Τώρα μιλάει μόνο το κέντρο.' }; // what somebody reads who presses to speak and may only listen, by who may (server/city.ts)
const STAR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-6 -6 112 112'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23fffbe0'/%3E%3Cstop offset='.45' stop-color='%23ffd52e'/%3E%3Cstop offset='1' stop-color='%23f08c00'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M50 4 63.8 34.5 97 38.3 72.4 61 79 93.8 50 77.4 21 93.8 27.6 61 3 38.3 36.2 34.5Z' fill='url(%23g)' stroke='%231b1a17' stroke-width='7' stroke-linejoin='round' paint-order='stroke'/%3E%3Cpath d='M50 17 58 38 40 44 22 43 41 39Z' fill='%23fff' opacity='.8'/%3E%3C/svg%3E")`;
const low = () => !!globalThis.matchMedia?.('(orientation: landscape) and (max-height: 350px)').matches; // a phone held sideways, under the bars of its browser
const LOOKS = `
.air { position: absolute; right: 22px; bottom: 34px; display: flex; align-items: stretch; gap: 6px; font-size: 15px; font-weight: 700; }
.air[hidden], .air [hidden] { display: none !important; }
body:not(.touch) .playing:has(> .air:not([hidden])) > .toast { bottom: 84px; } /* a message, or the car radio with its volume: above the button, never over it */
:not(.playing) > .air { visibility: hidden; }
.padded.touch .air[data-now=shut]:not([data-fresh]) { visibility: hidden; } /* closed, and with a controller nobody presses it: Y opens it, and so does the menu. It is back as soon as a finger is on the screen */
.air button { font: inherit; color: #fff; background: var(--panel); border: 0; border-radius: 4px; padding: 9px 13px; cursor: pointer; pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none; }
.air button:hover { background: #0a0e16; }
.air .key { position: relative; overflow: hidden; display: flex; align-items: center; gap: 9px; }
.air p { display: flex; gap: 9px; margin: 0; white-space: nowrap; }
.air small { font-size: inherit; color: #ffc400; }
.air small:empty { display: none; }
.air .key::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: #6d7480; }
.air[data-only] .key::before { width: 17px; height: 17px; margin: 0 -2px 0 -3px; border-radius: 0; background: #b9bec7; -webkit-mask: var(--mic) center / contain no-repeat; mask: var(--mic) center / contain no-repeat; --mic: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round'%3E%3Cpath d='M9 9V5.5a3 3 0 0 1 6 0V11M9 9v2.5a3 3 0 0 0 4.5 2.6M5.5 11.5a6.5 6.5 0 0 0 10.3 5.2M18.5 11.5q0 1.2-.3 2.2M12 18v3.5M3.5 3l17 18'/%3E%3C/svg%3E"); } /* a struck out microphone in place of the dot: they hear it and may not speak */
.air[data-only] kbd { opacity: .5; }
.air[data-now=theirs] .key { background: #ffc400; color: #16150f; }
.air[data-now=theirs] .key::before { background: #16150f; }
.air[data-now=theirs] small { color: #16150f; font-weight: 500; }
.air[data-now=theirs] .key span { overflow: hidden; max-width: 20em; text-overflow: ellipsis; } /* what we call a friend may have 24 letters */
.air[data-now=mine] .key { background: #c8261b; }
.air[data-now=mine] .key::before { background: #fff; }
.air[data-now=mine] small { color: #fff; font-weight: 500; }
.air[data-now=shut] .key { opacity: .7; }
.air[data-now=shut] .key span { text-decoration: line-through; } /* in words it would lie over the brake of a small phone */
.air .key i { position: absolute; left: 0; bottom: 0; height: 3px; width: calc(var(--left, 0) * 100%); background: #fff; }
.air kbd { font: inherit; padding: 0 7px; border-radius: 3px; background: rgba(255,255,255,.2); }
.air:is([data-now=theirs], [data-now=mine]) .key { min-width: var(--wide, 0); } /* as wide as it was: whoever reaches for it when somebody comes on finds it, and neither ✕ nor «Σίγαση» */
.air .mute { order: -2; white-space: nowrap; }
.air .mute[data-sure=true] { background: #c8261b; }
/* which of the channels, while there is more than one. It stands above the button on every screen: whatever a finger aims at stays where it is, and what there is for the passenger, beside it, has its room */
.air .ways { position: absolute; right: 0; bottom: calc(100% + 8px); display: flex; align-items: center; gap: 3px; padding: 5px; }
.air .ways kbd { margin: 0 5px 0 3px; }
.air .ways b { min-width: 27px; padding: 4px 0; border-radius: 3px; color: #b9bec7; line-height: 1.15; text-align: center; }
.air .ways b.on { background: #ffc400; color: #16150f; }
.air .ways b.own { padding-inline: 7px; }
.air .ways small { margin-left: 4px; color: #ffc400; font-size: 12px; } /* so many are there */
.air .ways b:has(small:not(:empty)) { padding-inline: 6px; white-space: nowrap; }
.air .ways small:not(:empty)::before { content: ''; display: inline-block; width: 9px; height: 10px; margin-right: 2px; background: currentColor; clip-path: path('M4.5 0a2.4 2.4 0 0 1 0 4.8a2.4 2.4 0 0 1 0-4.8zM0 10c0-2.7 1.6-4.3 4.5-4.3s4.5 1.6 4.5 4.3z'); } /* somebody: the number alone was read as a power, 2² */
.air .ways em { display: none; margin-left: 6px; font-style: normal; }
@media (hover: hover) { .air .ways:hover em { display: inline; } .air .ways:hover b { padding: 4px 8px; } } /* what each is for, for whoever points at it. It is no rule: nobody is sent away */
body:not(.touch) .playing:has(> .air .ways:not([hidden])) > .toast { bottom: 132px; }
/* there is something to tell the others, and it is worth a star (nudge.js). It covers ✕ and its own place, so that nothing else moves */
.air[data-now=lit] .key { min-width: var(--row, 0); padding-left: 52px; border-radius: 8px; color: #1b1a17; background: linear-gradient(165deg, #ffe98f, #ffc400 48%, #ffae00); box-shadow: 0 0 0 2.5px #fff6cf, 0 0 30px rgba(255,196,0,.75); animation: lit .5s cubic-bezier(.2,1.7,.4,1); }
.air[data-now=lit] .key::before { position: absolute; left: 10px; top: 50%; width: 34px; height: 34px; margin-top: -18px; border-radius: 0; background: ${STAR} center / contain no-repeat; animation: star .9s cubic-bezier(.2,1.6,.4,1); }
.air[data-now=lit] small { color: #1b1a17; font-size: 16px; font-weight: 850; }
.air[data-now=lit] kbd { background: rgba(0,0,0,.16); }
.air[data-fresh] .key { box-shadow: 0 0 0 2.5px #ffc400, 0 0 26px rgba(255,196,0,.6); }
@keyframes lit { from { transform: scale(.86); } }
@media (prefers-reduced-motion: reduce) { .air[data-now=lit] .key, .air[data-now=lit] .key::before { animation: none; } }
.touch .air { right: auto; left: 24px; bottom: 124px; } /* over the indicators */
.touch .air .mute { position: absolute; left: calc(100% + 12px); height: 100%; } /* before the others it would push them away from under the thumb */
.touch .air .off { margin-left: 6px; }
.touch .air .ways { right: auto; left: 0; }
.touch .air .ways b { min-width: 25px; padding: 7px 0; }
.touch .air .ways[data-of="3"] b { min-width: 34px; } /* here a thumb has to hit one of them */
@media (orientation: portrait) {
  .touch .air { bottom: 124px; } /* above the brake: whoever braked at its top used to switch this off */
  .touch .air .mute { left: 0; bottom: calc(100% + 8px); }
  .touch .air .ways:not([hidden]) ~ .mute { bottom: calc(200% + 16px); } /* and beside this one the button for the passenger */
}
@media (orientation: landscape) and (max-height: 350px) { /* above it is the job */
  .touch .air .ways { position: static; }
  .touch .air .off { margin-left: 0; }
  .touch .air .mute { left: calc(100% + 6px); }
  .touch .air .ways b:not(.on) { display: none; } /* only the one that they are on, and a press goes on to the next: all of them in this row lay over the GPS */
  .touch .air .ways::after { content: '›'; padding: 0 6px 2px 3px; font-size: 20px; line-height: 1; }
}
@media (orientation: landscape) and (max-height: 430px) {
  .touch .playing:has(.map.on) > .air { visibility: hidden; } /* it lay over the button that puts the map away */
  /* in words it reached to the middle of the street whenever somebody spoke, as drivers in Patra said on 30 Dec 2026. The number of the cab is enough beside the sign for it */
  .touch .air .mute { display: flex; align-items: center; justify-content: center; gap: 4px; min-width: 44px; padding: 0 7px; font-size: 0; }
  .touch .air .mute::before { content: ''; width: 20px; height: 20px; background: #fff; -webkit-mask: var(--hush) center / contain no-repeat; mask: var(--hush) center / contain no-repeat; --hush: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9.5v5h3.5l5 4v-13l-5 4zM16.5 9.5l5 5M21.5 9.5l-5 5'/%3E%3C/svg%3E"); }
  .touch .air .mute::after { content: attr(data-to); font-size: 15px; }
}
@media (orientation: landscape) and (min-height: 351px) and (max-height: 430px) { /* above ✕, beside the channels: at its right stands the GPS */
  .touch .air .mute { left: calc(100% - 44px); bottom: calc(100% + 8px); height: 44px; }
  .touch .air:has(.own:not([hidden])) .mute { left: calc(100% + 6px); } /* one channel more, and they reach as far as that */
}
@media (orientation: landscape) and (min-height: 310px) and (max-height: 350px) {
  .gps.touch .air { bottom: 142px; } /* the whole row stays above the screen of the GPS */
}
.touch .air kbd { display: none; }
.touch .air button { min-height: 44px; }
.touch .air .key { padding-block: 5px; }
.touch .air p { flex-direction: column; gap: 1px; align-items: flex-start; line-height: 1.15; } /* one below the other: beside it is the brake */
.touch .air small { font-size: 13px; }
.touch .air[data-now=theirs] .key span { max-width: 8.2em; } /* no wider than it is while nobody speaks: the brake is beside it */
.touch .air[data-now=lit] small { font-size: 16px; }
.touch .air[data-now=lit] .key { padding-block: 3px; } /* no higher than before: above it is the button for the passenger */
.door[data-look=choice] > div { display: flex; flex-wrap: wrap; align-items: center; gap: 0 10px; }
.door[data-look=choice] > div > * { flex: 1 1 100%; }
.door[data-look=choice] .sign { flex: none; min-width: 0; margin: 0 8px 0 0; padding: .2em .36em .24em; border-radius: 5px; background: #d3281c; color: #fff; font-size: 34px; letter-spacing: .02em; box-shadow: 0 0 60px rgba(211,40,28,.65); }
.door[data-look=choice] h2 { flex: 1 1 0; font-size: clamp(23px, 5.4vw, 34px); }
.door[data-look=choice] .says b { color: #ff8a7d; }
.door .says ol { margin: 0; padding: 0; list-style: none; counter-reset: rule; display: grid; gap: 6px; color: #f3eee0; font-weight: 600; }
.door .says li { counter-increment: rule; display: grid; grid-template-columns: 1.3em 1fr; }
.door .says li::before { content: counter(rule) '.'; color: #ffc400; font-weight: 900; }
.door .agree { display: grid; grid-template-columns: 30px 1fr; align-items: center; gap: 14px; margin-top: 5px; padding: 8px 0; border: 0; background: none; color: #fff; font-size: 19px; line-height: 1.3; font-weight: 800; text-align: left; }
.door .agree::before { content: ''; height: 30px; box-sizing: border-box; border: 2.5px solid #f3eee0; border-radius: 5px; }
.door .agree:hover::before { border-color: #ffc400; }
.door .agree[aria-checked=true]::before { border-color: #ffc400; background: #ffc400 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2316150f' stroke-width='4'%3E%3Cpath d='M4 12.5 9.5 18 20 6.5'/%3E%3C/svg%3E") center / 88% no-repeat; }
.door[data-look=choice] .go { margin-top: 14px; }
.door[data-look=choice] .go:disabled { color: #a89f86; font-size: 22px; font-weight: 900; line-height: inherit; }
@media (min-width: 481px) and (min-height: 521px) and (max-height: 760px) { /* a laptop */
  .door[data-look=choice] { padding-block: 16px; }
  .door[data-look=choice] .says { margin-top: 14px; gap: 11px; line-height: 1.4; }
}
@media (min-width: 481px) and (min-height: 521px) and (max-height: 680px) {
  .door[data-look=choice] { padding-block: 10px; }
  .door[data-look=choice] .says { margin-top: 10px; gap: 8px; font-size: 17px; line-height: 1.36; }
  .door[data-look=choice] :is(.go, .also) { margin-top: 8px; padding-block: 12px; }
}
@media (max-width: 480px) {
  .door[data-look=choice] { padding-block: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-bottom)); }
  .door[data-look=choice] .says { margin-top: 14px; gap: 9px; font-size: 16px; line-height: 1.36; }
  .door .agree { margin-top: 0; font-size: 17px; }
  .door[data-look=choice] .go { padding-block: 16px; }
  .door[data-look=choice] .also { padding-block: 12px; }
}
@media (max-width: 480px) and (max-height: 700px) { /* the button that says no has to be on the page too, without scrolling */
  .door[data-look=choice] { padding-block: 6px; }
  .door[data-look=choice] .sign { margin-bottom: 0; font-size: 32px; }
  .door[data-look=choice] h2 { font-size: 23px; }
  .door[data-look=choice] .says { margin-top: 7px; gap: 5px; font-size: 14.5px; line-height: 1.29; }
  .door .says ol { gap: 3px; }
  .door .agree { padding: 5px 0; font-size: 16px; }
  .door[data-look=choice] .go { margin-top: 8px; padding-block: 12px; }
  .door[data-look=choice] .also { margin-top: 8px; padding-block: 9px; }
}
@media (max-width: 480px) and (max-height: 600px) {
  .door[data-look=choice] { padding-block: 6px; }
  .door[data-look=choice] .says { margin-top: 7px; gap: 5px; font-size: 13.5px; line-height: 1.27; }
  .door .agree { padding: 2px 0; }
}
@media (max-height: 520px) {
  .door[data-look=choice] .sign { font-size: 21px; }
  .door[data-look=choice] h2 { font-size: 23px; }
  .door[data-look=choice] { padding-block: 4px; }
  .door[data-look=choice] .says { margin-top: 4px; gap: 3px; font-size: 14px; line-height: 1.26; }
  .door .says ol { gap: 1px; }
  .door .agree { margin-top: 0; padding: 4px 0; font-size: 16px; }
  .door[data-look=choice] :is(.go, .go:disabled, .also) { flex: 1 1 40%; margin-top: 6px; padding-block: 11px; font-size: 18px; line-height: 24px; }
  .door[data-look=choice] .also { padding-block: 9px; }
}
@media (max-height: 340px) { /* the smallest, lying down */
  .door[data-look=choice] .says { font-size: 13.5px; line-height: 1.24; }
  .door .agree { padding: 1px 0; }
}
/* thank you, for a word between colleagues: the one message that shines. It stands where the others do, and the next one takes its looks away (ui/hud.js) */
.toast.aside { box-sizing: border-box; padding: 8px 13px; font-size: 13px; font-weight: 500; text-wrap: balance; }
@media not all and (orientation: landscape) and (max-height: 350px) { .toast.aside { max-width: min(480px, 100% - 28px); } } /* on one line where there is room for it. On the lowest screens the button to talk is beside it (style.css) */
.toast.aside.lost { max-width: min(330px, 100% - 28px); padding: 10px 15px 10px 13px; border-left: 4px solid #ffc400; font-size: 14.5px; font-weight: 600; } /* that somebody was cut: all should see what is not allowed */
.toast.thanks { padding: 13px 20px 14px 86px; border-radius: 13px; color: #1b1a17; font: 650 16px/1.3 Commissioner, var(--text); text-wrap: balance; background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,.9) 50%, transparent 58%) 120% 0 / 300% 100% no-repeat, linear-gradient(165deg, #ffe98f, #ffc400 48%, #ffae00); box-shadow: 0 0 0 2.5px #fff6cf, 0 0 34px rgba(255,196,0,.7), 0 8px 22px rgba(0,0,0,.4); }
.toast.thanks :is(b, strong) { display: block; margin-top: 1px; font-size: 23px; line-height: 1.15; font-weight: 850; letter-spacing: -.01em; }
.toast.thanks::before, .toast.thanks::after { content: ''; position: absolute; left: 10px; top: 50%; width: 64px; height: 64px; margin-top: -34px; background: ${STAR} center / contain no-repeat; }
.toast.thanks::after { left: 0; width: 84px; height: 84px; margin-top: -42px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%23fffbe0' stroke='%23f7a600' stroke-width='1.2'%3E%3Cpath d='M12 9Q12 20 23 20Q12 20 12 31Q12 20 1 20Q12 20 12 9Z'/%3E%3Cpath d='M88 6Q88 14 96 14Q88 14 88 22Q88 14 80 14Q88 14 88 6Z'/%3E%3Cpath d='M93 70Q93 80 103 80Q93 80 93 90Q93 80 83 80Q93 80 93 70Z'/%3E%3Cpath d='M20 83Q20 90 27 90Q20 90 20 97Q20 90 13 90Q20 90 20 83Z'/%3E%3C/svg%3E"); }
.toast.thanks.on { animation: thanks .5s cubic-bezier(.2,1.7,.4,1), shine 2.4s .45s ease-in-out 2 backwards; }
.toast.thanks.on::before { animation: star .9s cubic-bezier(.2,1.6,.4,1); }
.toast.thanks.on::after { animation: twinkle 1.1s .25s ease-in-out infinite alternate backwards; }
.playing:has(.toast.thanks.on b) .stats span { color: #ffd23c; transform-origin: 0 60%; animation: lift 1.1s .5s cubic-bezier(.2,1.6,.4,1) backwards; }
@keyframes thanks { from { transform: translateY(14px) scale(.8); } }
@keyframes shine { from { background-position: 120% 0, 0 0; } to { background-position: -20% 0, 0 0; } }
@keyframes star { from { transform: rotate(-200deg) scale(0); } }
@keyframes twinkle { from { opacity: 0; transform: scale(.72) rotate(-14deg); } }
@keyframes lift { 40% { transform: scale(1.7); } }
@media (prefers-reduced-motion: reduce) { .toast.thanks.on, .toast.thanks.on::before, .toast.thanks.on::after, .playing:has(.toast.thanks.on b) .stats span { animation: none; } }
/* a strike: a sign as in the old buses, over most of the street */
.scold { position: fixed; inset: 0; z-index: 18; display: grid; place-items: center; padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); background: rgba(10,14,22,.62); }
.scold > div { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: clamp(12px, 3.4vmin, 34px); width: min(1180px, 100%); height: min(760px, 100%); padding: clamp(18px, 5vmin, 56px); border: clamp(5px, 1.1vmin, 11px) solid #fffdf4; border-radius: 20px; outline: 3px solid #16150f; background: #d3281c; color: #fff; font-family: Commissioner, "Helvetica Neue", Arial, sans-serif; text-align: center; animation: scold .22s cubic-bezier(.2,1.5,.4,1); }
.scold.kind > div { background: #1f3a5f; }
.scold.kind h2 { font-size: clamp(27px, min(8.6vw, 11vh), 78px); }
.scold h2 { margin: 0; font-size: clamp(30px, min(11.4vw, 13vh), 104px); line-height: 1.06; font-weight: 800; letter-spacing: -.015em; text-wrap: balance; }
.scold p { margin: 0; max-width: 46em; font-size: clamp(14px, 2.5vmin, 21px); line-height: 1.4; font-weight: 600; text-wrap: balance; }
.scold .judge { font-size: clamp(16.5px, 3.3vmin, 29px); font-weight: 800; white-space: pre-line; }
.scold button { min-height: 46px; padding: 10px 30px 11px; border: 0; border-radius: 5px; background: #fffdf4; color: #16150f; font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; transition: opacity .2s; }
.scold button:disabled { opacity: .35; cursor: default; }
.scold button:focus-visible { outline: 3px solid #ffc400; outline-offset: 3px; }
@media (max-height: 350px) { .scold { padding-block: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-bottom)); } .scold > div { gap: 8px; padding-block: 12px; } .scold h2 { font-size: 34px; } } /* a small phone on its side: all of it has to fit, down to the button */
@keyframes scold { from { transform: scale(.9); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .scold > div { animation: none; } }
.menu .ear-to button { position: relative; display: flex; align-items: center; box-sizing: border-box; width: 260px; height: 44px; padding: 0 14px 0 44px; border: 0; border-radius: 4px; background: var(--panel); color: #fff; font-size: 16px; line-height: 1.15; font-weight: 800; white-space: nowrap; cursor: pointer; transition: background .15s, color .15s; }
.menu .ear-to button::before { content: ''; position: absolute; left: 0; top: 0; width: 44px; height: 44px; background: #ffc400; -webkit-mask: var(--set) center / 24px no-repeat; mask: var(--set) center / 24px no-repeat; --set: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='M7 0h2.2v6H17a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm1 9v4h8V9zm0 6.5V17h8v-1.5zm0 3.5v1.5h8V19z'/%3E%3C/svg%3E"); } /* a walkie-talkie */
.menu .ear-to button::after { content: ''; position: absolute; inset: -6px; } /* a little more for a thumb */
@media (hover: hover) { .menu .ear-to button:hover { background: #000; } }
.menu .ear-to button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.menu .ear-to span { flex: 1; overflow: hidden; text-align: left; text-overflow: ellipsis; }
.menu .ear-to i { display: flex; align-items: center; gap: 2px; height: 18px; margin-left: 8px; } /* how loud it is: flat while nobody speaks */
.menu .ear-to i b { width: 3px; height: 3px; border-radius: 2px; background: currentColor; opacity: .55; }
.menu .ear-to:not([data-now=off]) button { font-size: 14.5px; }
.menu .ear-to[data-now=on] i b { display: none; } /* «Τώρα δεν μιλάει κανείς» needs the room */
.menu .ear-to:not([data-now=off]) i::after { content: '✕'; margin-left: 7px; font-style: normal; opacity: .8; } /* pressed again it is off */
@media (max-width: 720px), (max-height: 520px) { .menu .ear-to { display: none; } } /* where there is no room for it. In the queue one can listen all the same */
.menu .ear-to[data-now=theirs] button { background: #ffc400; color: #16150f; }
.menu .ear-to[data-now=theirs] button::before { background: #16150f; }
.menu .ear-to[data-now=theirs] i b { height: 100%; opacity: 1; animation: on-air .5s ease-in-out infinite alternate; }
.menu .ear-to i b:nth-child(2) { animation-delay: -.35s !important; }
.menu .ear-to i b:nth-child(3) { animation-delay: -.8s !important; }
.menu .ear-to i b:nth-child(4) { animation-delay: -.15s !important; }
@keyframes on-air { from { transform: scaleY(.2); } }
@media (prefers-reduced-motion: reduce) { .menu .ear-to i b { animation: none !important; } }
`;
const FRESH = 16000; // milliseconds that the button stands out for somebody new
const ANEW = 5; // seconds in which whoever has refused the rules can press again to read them
const LATELY = 180_000; // milliseconds: what is not read by then is about nothing any more
const STAYS = 6, SURE = 5; // seconds: so long one can still mute whoever has just finished, and so long the button waits for the second press
const READ = 1200; // milliseconds before the sign can be put away: a key or a thumb was perhaps already on its way down
/** So many seconds, in words. */
const long = (secs) => (secs > 129600 ? `${Math.round(secs / 86400)} μέρες` : secs > 5400 ? `${Math.round(secs / 3600)} ώρες` : secs > 3540 ? 'μία ώρα' : secs > 90 ? `${Math.ceil(secs / 60)} λεπτά` : 'ένα λεπτό');
/** The small line on the sign. */
export const strike = ({ kind, twice, pack, press, secs, next, soon, within, again, worst, who }) => `Για ${long(secs)} ακούτε τον ασύρματο, αλλά δεν μιλάτε. Λόγος: ${twice ? TWICE : pack ? PACK : press ? PRESS : WRONG[kind]}${again ? ', μόλις επιστρέψατε' : ''}.${worst ? ` ${secs > 10_800 ? GRAVE : WORST} Αν έγινε λάθος, γράψτε μας στο hello@tarifas.cab με τον κωδικό ${who}.` : ''}${next > secs ? ` Την επόμενη φορά: ${long(next)}.` : ''}${soon ? ` Αν γίνει στα πρώτα ${long(within)} αφού επιστρέψετε: ${long(soon)}.` : ''}`;
const hushed = (since) => {
  try {
    const was = JSON.parse(sessionStorage.getItem(HUSHED));
    return new Set(was?.since === since ? was.of : []); // each city has a wireless of its own
  } catch {
    return new Set();
  }
};
const hold = (since, muted) => {
  try {
    sessionStorage.setItem(HUSHED, JSON.stringify({ since, of: [...muted] }));
  } catch {} // no storage: then only until the next reload
};
const saved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
};
/** Whoever has it on has agreed. agreed: whoever has not may have done so before. Kept as `rules`: 0 is a no, and without it they have not seen them. */
const keep = (since, on, agreed = on) => {
  try {
    localStorage.setItem(STORE, JSON.stringify({ since, on, rules: agreed ? RULES : 0 }));
  } catch {}
};
const volume = () => {
  try {
    const v = Math.round(Number(localStorage.getItem(VOLUME)));
    return v >= 1 && v <= MOST ? v : USUAL;
  } catch {
    return USUAL;
  }
};
/** How much louder or softer than usual that is. */
const level = (v = volume()) => 10 ** ((STEP * (v - USUAL)) / 20);
/** What has to be read and ticked before it opens, also only to hear it: at the wheel, in the queue and on the menu. What a strike is for (lib/talk/referee.ts) is all in the sentence about the check. Since 1 Jan 2027 it is three sentences and no list, and names nobody for extremism (the owner). RULES stayed the same: whoever had agreed before is not asked again. */
export const page = ({ touch, pad }) => ({
  sign: '18+', head: 'Ο ασύρματος είναι μόνο για ενήλικες.',
  says: [
    'Μιλάτε ζωντανά με αληθινούς ανθρώπους, σαν ταρίφες στη βάρδια: πλάκα και πειράγματα χωράνε, επιθέσεις όχι.',
    'Ένα AI ελέγχει αυτόματα όσα λέτε, και για επίθεση σε παίκτη, ρατσισμό, σεξισμό, ομοφοβία, ακραίες χυδαιότητες ή στοιχεία επικοινωνίας <b>σας κόβει τον ασύρματο σε δευτερόλεπτα</b>, από 1 ώρα ως 1 εβδομάδα. Για υποστήριξη σε εξτρεμιστές <b>αποκλείεστε από το παιχνίδι για πάντα</b>.',
    `Όσο κρατάτε το ${pad?.on ? pad.names.y : touch ? 'κουμπί του' : 'C'}, σας ακούνε οδηγοί, όσοι περιμένουν στην ουρά και όποιος τον ανοίξει στο μενού.`,
    '<b>Ο ασύρματος ηχογραφείται για λόγους ασφαλείας.</b> Ο ήχος σβήνεται σε 48 ώρες, εκτός αν χρειαστεί να τον κρατήσουμε.&ensp;<b>Όσα λέτε γράφονται σε κείμενο και τα διαβάζει AI,</b> για έλεγχο και βελτιώσεις. <a href="/aporrito" target="_blank">Απόρρητο</a>', // also while an admin has either of the two off: they can switch it on at any time, and nobody is asked again then
  ],
  tick: 'Είμαι 18+, δέχομαι τους κανόνες και την ηχογράφηση', go: 'Με ασύρματο', also: 'Χωρίς ασύρματο',
});

/** «Ακούει κανείς;» is what they ask on it. n: how many others, or null as long as the city has not said it. */
export const hearing = (n) => (n == null ? '' : n ? `${n} ${n === 1 ? 'ακούει' : 'ακούν'}` : 'κανείς άλλος');
/** What the button asks. Held upright a phone has the pedals beside it: there the street is only named if it is a short one. */
export const asks = ({ head, where }, touch) => {
  const says = `${head} ${where};`, most = !touch || innerWidth > innerHeight ? 99 : innerWidth < 360 ? 0 : 21;
  return says.length > most ? `${head};` : says;
};
/** Who speaks, in a sentence. */
export const whom = (licence) => (licence === BASE ? 'το κέντρο' : `το ταξί ${licence}`);

/** A small loudspeaker in a dashboard. */
class Speaker {
  constructor(A, to) {
    const node = (type, frequency, Q = 0.7, gain = 0) => new BiquadFilterNode(A, { type, frequency, Q, gain });
    this.A = A;
    this.to = to;
    this.queue = new Queue();
    this.playing = new Set();
    this.stretch = new Stretch(A.sampleRate);
    this.gate = new Gate();
    this.into = A.createGain();
    this.edge = new GainNode(A);
    this.edge.connect(this.into);
    const bend = new WaveShaperNode(A, { curve: Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 1.6)) });
    // evened out and kept under the ceiling, as the passenger is (audio.js): everybody has another microphone, and some whisper
    const even = new DynamicsCompressorNode(A, { threshold: -34, knee: 12, ratio: 5, attack: 0.004, release: 0.25 });
    const cap = new DynamicsCompressorNode(A, { threshold: -6, knee: 0, ratio: 20, attack: 0.001, release: 0.08 });
    const roof = new WaveShaperNode(A, { curve: Float32Array.from({ length: 2049 }, (_, i) => {
      const x = (i / 1024 - 1) * WIDEST, a = Math.abs(x);
      return a <= EVEN ? x : Math.sign(x) * (EVEN + (TOP - EVEN) * Math.tanh((a - EVEN) / (TOP - EVEN)));
    }) });
    this.out = new GainNode(A, { gain: this.gain }); // after the evening out, which would take back most of it
    this.into.connect(node('highpass', 330)).connect(even).connect(bend).connect(node('peaking', 2000, 0.9, 5)).connect(node('lowpass', 3300)).connect(cap).connect(this.out).connect(roof).connect(to);
  }
  get gain() {
    return (LOUD * level()) / WIDEST; // a curve only knows what is between -1 and 1
  }
  /** The driver has turned the knob. */
  turned() {
    this.out.gain.setTargetAtTime(this.gain, this.A.currentTime, 0.03);
  }
  /** When what we have so far ends. */
  get next() {
    return this.queue.end;
  }
  /** The next tenth of a second of somebody. */
  play(piece, loud = 1) {
    const x = this.stretch.more(this.gate.through(decode(piece)));
    if (!x.length) return;
    this.into.gain.setTargetAtTime(loud, this.A.currentTime, 0.04);
    const { at, first } = this.queue.put(x.length / this.A.sampleRate, this.A.currentTime);
    this.put(x, at, first);
  }
  put(x, at, first) {
    const { A, playing, edge: { gain } } = this, buffer = A.createBuffer(1, x.length, A.sampleRate), s = A.createBufferSource(), end = at + x.length / A.sampleRate;
    buffer.copyToChannel(x, 0);
    s.buffer = buffer;
    s.connect(this.edge);
    s.onended = () => playing.delete(s);
    playing.add(s);
    if (first) gain.setValueAtTime(0, at), gain.linearRampToValueAtTime(1, at + SOFT);
    else gain.cancelScheduledValues(at - SOFT); // the one before is not the last after all
    gain.setValueAtTime(1, end - SOFT), gain.linearRampToValueAtTime(0, end);
    s.start(at);
  }
  /** Somebody comes on. The last words of the one before are still heard. late: how uneven this one has been (city.ts). */
  fresh(late) {
    this.queue.fresh(late);
    this.gate.reset();
  }
  /** Not another word. */
  cut() {
    for (const s of this.playing) s.stop();
    this.playing.clear();
    this.edge.gain.cancelScheduledValues(0);
    this.queue.end = 0;
  }
  /** The noise at the end of it. */
  hiss(secs) {
    const at = Math.max(this.next, this.A.currentTime + 0.02);
    this.put(Float32Array.from({ length: secs * this.A.sampleRate }, (_, i, n = secs * this.A.sampleRate) => (Math.random() * 2 - 1) * 0.015 * (1 - i / n)), at, true);
    this.queue.end = at + secs;
  }
}

/** Only to hear it: on the menu (Ear), and in /admin (app/admin/(in)/listen.tsx). It has nothing to do with the microphone, and the city does not count them: no licence, no place in the queue. */
/** That so many were taken off the wireless, for how long and why, for everybody else. */
export function lost({ n, secs, most, kind }) {
  const time = secs > YEARS ? 'για πάντα' : `για ${secs > 82_800 && secs < 129_600 ? '1 μέρα' : long(secs).replace(/^(μία|ένα)/, '1')}`, why = OTHERS[kind] ? `, για ${OTHERS[kind]}` : '';
  return `${n > 1 ? `${n} οδηγοί έχασαν` : 'Ένας οδηγός έχασε'} τον ασύρματο${most ? ', ως και' : ''} ${time}${why}.`;
}
export class Listener {
  /** city: whose channel, if it is not that of this page. */
  constructor(city) {
    Object.assign(this, { on: false, up: false, theirs: null, channel: 0, two: false, three: false }); // channel: the one that they hear, while there is more than one. two, three: whether these are there
    this.line = new Line((m) => this.hear(m), (b) => this.on && this.theirs && this.A.state === 'running' && this.speaker.play(b.slice(1)), 'listen', city); // while it has to be silent nothing piles up
  }
  /** Something has changed. */
  show() {}
  /** There is no radio any more. */
  gone() {}
  turn(on, why) {
    if (on === this.on) return;
    this.on = on;
    this.up = false;
    this.theirs = null;
    this.channel = 0;
    this.two = this.three = false;
    this.why = why;
    aloud('ear', on);
    if (on) {
      this.A = new AudioContext(); // in the click itself, or it stays silent
      this.speaker = new Speaker(this.A, new GainNode(this.A, { gain: 0.7 })); // as loud as in the game
      this.speaker.to.connect(this.A.destination);
      this.line.join();
    } else {
      this.line.stop();
      this.A.close();
    }
    this.show();
  }
  hear(m) {
    if (m.t === 'out') return this.turn(false, 'Ακούνε ήδη πολλοί');
    if (m.t === 'set' && !m.radio) return this.turn(false), this.gone();
    if (m.t === 'set') (this.two = !!m.channel), (this.three = !!m.third), (this.channel = m.third ?? m.channel ?? 0), (this.line.n = this.channel || 1); // where we are when the line is cut and calls again
    if (m.t === 'up' || m.t === 'down') (this.up = m.t === 'up'), (this.theirs = null);
    if (m.t === 'air') {
      if (this.theirs && !m.licence) this.speaker.hiss(0.18);
      else if (m.licence !== this.theirs) this.speaker.fresh(m.late);
      this.theirs = m.licence;
    }
    this.show();
  }
}
export class Ear extends Listener {
  /** since: when an admin switched it on. */
  constructor(menu, g, since, gone) {
    super();
    Object.assign(this, { g, since });
    const was = saved();
    this.agreed = was.since === since && was.rules === RULES;
    this.gone = () => (this.close(), gone());
    this.css = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
    this.e = Object.assign(document.createElement('div'), { className: 'ear-to', innerHTML: '<button><span aria-live="polite"></span><i aria-hidden="true"><b></b><b></b><b></b><b></b></i></button>' });
    menu.querySelector('.city').append(this.e);
    this.e.querySelector('button').onclick = () => this.turn(!this.on);
    this.show();
  }
  turn(on, why) {
    if (on && !this.agreed) return this.g.licence.explain(page(this.g), (yes) => (keep(this.since, (this.agreed = yes)), yes && this.turn(true)));
    if (on && !this.on) this.g.record.use('air ear');
    super.turn(on, why);
  }
  close() {
    this.turn(false);
    this.e.remove(), this.css.remove();
  }
  show() {
    const { e, on } = this, b = e.firstChild, says = b.firstChild;
    const now = !on ? this.why || 'Ακούστε τον ασύρματο' : !this.up ? 'Συνδεόμαστε…' : this.theirs ? `Μιλάει ${whom(this.theirs)}` : 'Τώρα δεν μιλάει κανείς';
    e.dataset.now = !on ? 'off' : this.theirs ? 'theirs' : 'on';
    b.title = on ? 'Κλείστε τον ασύρματο' : 'Οι οδηγοί μεταξύ τους, ζωντανά';
    if (says.textContent !== now) says.textContent = now;
  }
}

/** A code as one reads it aloud. */
export const spaced = (code) => String(code).replace(/(\d{3})(?=\d)/g, '$1 ');

export default class Wireless {
  /** seat: the Licence. since: when an admin switched it on. */
  constructor(seat, since) {
    Object.assign(this, { seat, g: seat.g, since, on: false, asked: true, agreed: false, refused: false, away: false, sign: null, marks: null, muted: hushed(since), channel: seat.channel, third: seat.third, alone: false });
    this.nudge = new Nudge(this);
    const was = saved();
    if (was.since === since) (this.agreed = was.rules === RULES), (this.refused = was.rules === 0), (this.want = was.on), (this.asked = was.on && !this.agreed); // whoever had it on before there were rules is asked once more
    this.css = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
    const e = (this.e = document.createElement('div'));
    e.className = 'air';
    e.innerHTML = `<button class="key">${cap('y', 'C')}<p><span></span><small></small></p><i></i></button><button class="off" aria-label="Κλείστε τον ασύρματο">✕</button><button class="ways" hidden>${kbd('Tab', 'for-keys')}<b>1<em>Δουλειά</em></b><b>2<small class="there"></small><em>Κουβέντα</em></b><b>3<small class="elders"></small><em>Ταρίφες</em></b><b class="own">Παρέα</b></button><button class="mute" hidden></button>`;
    this.g.hud.root.append(e);
    this.key = e.querySelector('.key');
    this.ways = e.querySelector('.ways');
    this.life = new AbortController();
    const listen = (what, f, on = window) => on.addEventListener(what, f, { signal: this.life.signal });
    listen('keydown', (ev) => {
      if (ev.repeat || ev.target.closest?.('input, textarea') || !seat.started) return;
      if (ev.code === 'KeyC') this.press();
      if (ev.code === 'KeyL') this.turn(!this.on); // beside K, which does the same for the passenger's voice. On X, where it was, the indicator is
      if (ev.code === 'Tab' && !this.ways.hidden && !ev.altKey && !this.g.hud.card && !this.g.map.open && !document.querySelector('[aria-modal=true]')) ev.preventDefault(), this.ways.disabled || this.go(); // beside the hand that drives. Where there is only one channel, or a sheet is open, it goes from button to button as everywhere
    });
    listen('keyup', (ev) => ev.code === 'KeyC' && this.release());
    window.addEventListener('keydown', (ev) => (this.sign || seat.door.chosen) && ev.stopImmediatePropagation(), { signal: this.life.signal, capture: true }); // while the sign or the rules are there no key does anything in the game
    listen('blur', () => this.release());
    listen('pointerdown', (ev) => (ev.preventDefault(), (this.finger = ev.pointerId), this.press()), this.key);
    for (const up of ['pointerup', 'pointercancel']) listen(up, (ev) => ev.pointerId === this.finger && ((this.finger = null), this.release()));
    listen('contextmenu', (ev) => ev.preventDefault(), this.key);
    e.querySelector('.off').onclick = () => this.turn(false);
    presses(e.querySelector('.mute'), () => this.mute()); // also with a thumb on the gas, and the space bar does not press it again
    this.ways.onclick = (ev) => (ev.currentTarget.blur(), this.go(this.aim(ev))); // or Enter would press it again
    this.ways.onpointerup = (ev) => ev.isPrimary || this.go(this.aim(ev)); // with a thumb on the wheel or the gas there is no click
    this.show();
  }
  /** An admin has switched it off. */
  close() {
    this.stop();
    for (const t of [this.freshT, this.lastT, this.sureT]) clearTimeout(t);
    this.life.abort();
    for (const e of [this.e, this.css, this.sign]) e?.remove();
    this.sign = null;
    aloud('wireless', false);
    this.speaker?.into.disconnect();
    this.mark(null);
  }

  // ---- before one starts: nobody is on the air, or hears it, without having read this
  explain() {
    const { seat, g } = this, before = this.refused;
    seat.explain(page(g), (yes) => {
      // A second no at the wheel: the thumb that steers comes twice in a row as well, so that one line was not enough
      if (!yes && before && g.touch && seat.started) (this.away = true), g.hud.toast('Κρύψαμε το κουμπί του ασυρμάτου για αυτή τη βάρδια.', 5);
      this.choose(yes);
      this.tune(yes);
    });
  }
  choose(on) {
    this.want = on;
    this.asked = false;
    keep(this.since, on, (this.agreed ||= on));
    this.refused = !this.agreed;
  }
  /** The shift begins, or goes on after the line was cut. */
  begin() {
    if (this.asked) return this.want ? this.explain() : this.show(); // somebody new, or it was switched on in the middle of a shift: they open it themselves
    this.tune(this.want);
  }
  /** The line was cut: the city has forgotten nothing, but it may be another one. */
  again() {
    this.stop();
    this.mark(null); // it says so itself, once it knows that we listen
    if (this.on) this.seat.line.say({ t: 'radio', on: true, rules: RULES, two: true, three: true, rooms: true });
  }
  tune(on) {
    if (!on) this.stop(), this.mark(null);
    this.on = on;
    aloud('wireless', on);
    this.seat.line.say({ t: 'radio', on, two: true, three: true, rooms: true, ...(on && { rules: RULES }) }); // nobody has it on who has not agreed: it is what allows the city to record them. two, three: we know that there may be so many channels, and that a turn may take a moment
    this.show();
  }
  turn(on) {
    if (on && !this.agreed) {
      if (!this.refused || performance.now() < this.anew) return (this.anew = 0), this.explain();
      // They have said no, and on a phone many of these presses are a thumb that wanted to steer: one line, and not the whole page over the street again
      this.anew = performance.now() + ANEW * 1000;
      this.g.record.use('air refused');
      return this.g.hud.toast('Ο ασύρματος ανοίγει αφού δεχτείτε τους κανόνες. Πατήστε ξανά για να τους δείτε.', ANEW);
    }
    if (on === this.on) return;
    this.choose(on);
    this.tune(on);
    this.g.record.use(on ? 'air on' : 'air off');
    this.g.hud.toast(on ? 'Ο ασύρματος είναι ανοιχτός' : this.g.touch ? 'Ο ασύρματος έκλεισε' : `Ο ασύρματος έκλεισε. Με ${keyFor('L')} ανοίγει ξανά`);
  }
  /** In the queue: only to hear, and only if they ask for it. */
  listen() {
    if (!this.on && !this.agreed) this.explain();
    else this.tune(!this.on);
  }
  get waiting() {
    const { on, theirs } = this;
    return { button: on ? 'Κλείστε τον ασύρματο' : 'Ακούστε τον ασύρματο', live: !on ? 'Οι οδηγοί μεταξύ τους' : theirs ? `Μιλάει ${whom(theirs)}` : 'Δεν μιλάει κανείς', on: !!(on && theirs) };
  }

  // ---- what the city says
  hear(m) {
    const { hud } = this.g;
    if (m.t === 'busy') return this.drop(), this.click(0.12), this.seat.only ? this.only() : m.mum ? (this.g.record.use('air held'), hud.toast(`Κρατάτε το κουμπί, αλλά δεν ακούγεται τίποτα. Ξανά σε ${m.mum === 1 ? 'ένα δευτερόλεπτο' : `${m.mum} δευτερόλεπτα`}, για να μιλήσουν και οι άλλοι.`, 5)) : hud.toast(this.channel && this.theirs !== BASE && this.g.fares.done ? 'Μιλάει άλλος. Περιμένετε, ή αλλάξτε κανάλι.' : 'Μιλάει άλλος. Περιμένετε να τελειώσει.', 2.2);
    if (m.t === 'quiet' && this.nudge) this.nudge.shut = performance.now() + m.secs * 1000;
    if (m.t === 'quiet' && m.later) return this.drop(), this.g.record.use('air later'), hud.toast(`Για εσάς ο ασύρματος ανοίγει σε ${long(m.secs)}. Ως τότε ακούτε, αλλά δεν μιλάτε.`, 7); // they have done nothing: somebody else at their address was cut off
    if (m.t === 'quiet') return this.drop(), m.guard ? this.shelter(m) : m.young ? this.adults(m) : m.extreme ? this.extreme(m) : m.kind ? this.scold(strike(m)) : this.sign || hud.toast(`${m.mutes ? 'Δέκα συνάδελφοι σας έβαλαν σε σίγαση' : m.ai ? 'Το AI σας έκλεισε τον ασύρματο' : 'Ο ασύρματός σας είναι κλειστός'}${m.secs > 366 * 86400 ? '' : ` για ${long(m.secs)}`}. ${m.ai ? 'Δεν σας ανέφερε κανείς. ' : ''}Ακούτε, αλλά δεν μιλάτε.`, 7);
    if (m.licence === null) {
      if (this.mine) this.drop(true), this.seat.only && this.only(); // it was changed while they spoke
      else if (this.theirs) this.click(0.18, this.left), this.heard(), this.linger(this.theirs);
      this.theirs = null;
      this.spoken(m.late || 0);
    } else if (this.asking && m.licence === this.seat.number) {
      this.asking = false;
      this.mine = performance.now();
      this.fine = !!m.fine;
      if (this.mine - this.pressed > HELD) this.g.record.use('air turn');
      for (const pieces of this.words()) this.send(pieces, 3 * SLOW); // all of it at once, and that says nothing about the line
      this.kept = [];
      if (this.gone) return void this.release(); // they had let go already
    } else if (m.licence !== this.seat.number || !this.seat.started) {
      if (this.asking && performance.now() - this.pressed > HELD) this.g.record.use('air gave way');
      if (this.asking) this.drop(); // somebody was quicker: `busy` is on its way, and makes a noise of its own
      else this.click(0.1);
      this.theirs = m.licence;
      this.last = null;
      this.g.mates?.met(m.licence);
      if (this.muted?.delete(m.licence)) hold(this.since, this.muted); // we do hear them: the city has forgotten it, or somebody else drives that taxi now
      this.speaker?.fresh(m.late);
    } else if (!this.mine) this.seat.line.say({ t: 'over' }); // we do not want to any more: nobody has to wait for us
    this.show();
  }
  /** What they have said while we asked. Mostly that is a moment. When the city has let others go first it may be two seconds, and of the silence in it only a little goes out: everybody would hear all that comes after it so much later. */
  words() {
    const { kept } = this, loud = Math.max(WORD, ...kept.map(([, , level = 0]) => level / 10)), first = kept.findIndex(([, , level = 0]) => level >= loud);
    return kept.slice(Math.max(0, Math.min(kept.length - SOME, first < 0 ? kept.length : first - 2)));
  }
  /** What the others hear, and for whoever writes it down the same once more in better sound, if the city asks for it and the line can take it. */
  send([piece, finer], most = SLOW) {
    const { line } = this.seat;
    line.send(piece);
    if ((this.fine &&= line.waiting < most)) line.send(finer);
  }
  /** Over most of the screen, until they have put it away. They were driving, and now they see nothing: the cab stands at once, and stays where it is (main.js asks for `sign`). A cab that stands runs into nobody. */
  scold(text, head = 'Παρακαλώ να μιλάτε όμορφα στους συναδέλφους', kind = false, use = kind ? 'air young' : 'air strike', judge = AI) {
    const { car, record } = this.g;
    record.use(use);
    void this.release();
    this.sign?.remove();
    Object.assign(car, { v: 0, side: 0, yaw: 0 });
    const e = (this.sign = Object.assign(document.createElement('div'), { className: `scold${kind ? ' kind' : ''}`, innerHTML: '<div role="alertdialog" aria-modal="true" aria-labelledby="scold" aria-describedby="scold-judge scold-why"><h2 id="scold"></h2><p class="judge" id="scold-judge"></p><p id="scold-why"></p><button disabled>Εντάξει</button></div>' }));
    const b = e.querySelector('button');
    e.querySelector('h2').textContent = head;
    e.querySelector('.judge').textContent = judge;
    e.querySelector('.judge + p').textContent = text;
    b.onclick = () => (e.remove(), (this.sign = null));
    document.body.append(e);
    if (document.pointerLockElement) document.exitPointerLock(); // the mouse is needed here
    this.click(0.3);
    setTimeout(() => ((b.disabled = false), b.focus()), READ);
  }
  /** They have said that they are a child (lib/shield.ts). Not a punishment, and it must not read like one. The wireless closes, and opens only for whoever says once more that they are an adult: to hear it, because the city does not let them speak any more, and shows this again if they try. who: what they write to us if it is a mistake, so that we find them. */
  adults({ who }) {
    this.scold(`Καταλάβαμε ότι είστε μικρότεροι. Δεν κάνατε κάτι κακό, και η βάρδια σας συνεχίζεται κανονικά. Στον ασύρματο μιλάνε άγνωστοι μεταξύ τους, γι’ αυτό σας τον κλείσαμε οριστικά. Αν έγινε λάθος, γράψτε μας στο hello@tarifas.cab με τον κωδικό ${who}.`, 'Ο ασύρματος είναι για 18 και πάνω', true);
    this.agreed = false;
    this.choose(false);
    this.tune(false);
  }
  /** An admin has taken them off it to protect them, because they may be a child. No punishment either, and the wireless closes in the same way. secs: for how long. */
  shelter({ secs, who }) {
    this.scold(`Στον ασύρματο μιλάνε άγνωστοι μεταξύ τους, και ίσως είστε μικρότεροι. Γι’ αυτό σας τον κλείσαμε ${secs > 366 * 86400 ? 'οριστικά' : `για ${long(secs)}`}. Η βάρδια σας συνεχίζεται κανονικά. Μη λέτε ποτέ σε αγνώστους πού μένετε. Αν έγινε λάθος, γράψτε μας στο hello@tarifas.cab με τον κωδικό ${who}.`, 'Ο ασύρματος είναι για 18 και πάνω', true, 'air shelter', 'Δεν είναι τιμωρία. Το κάναμε για να σας προστατέψουμε.');
    this.agreed = false;
    this.choose(false);
    this.tune(false);
  }
  /** They have asked a colleague for a contact or given one out, for the first time and in a friendly way (lib/moderate.ts). They may go on speaking. next: for how long they may not if they do it again. */
  swap(next) {
    this.scold(`Στον ασύρματο ακούνε και άγνωστοι. Γι’ αυτό δεν ζητάμε και δεν δίνουμε Instagram, τηλέφωνα, email ή άλλα στοιχεία, ούτε φιλικά. Για να ξαναβρεθείτε, γίνετε φίλοι μέσα στο παιχνίδι: στο μενού, «Φίλοι». Τώρα δεν σας κλείνουμε τον ασύρματο. Αν ξαναγίνει, δεν θα μιλάτε για ${long(next)}.`, 'Όχι στοιχεία επικοινωνίας στον ασύρματο', true, 'air swap');
  }
  /** They have spoken for Golden Dawn, Kasidiaris or the Nazis (lib/shield.ts). For good, and it says so. They go on hearing it. The sign comes once for as long as the page is open: whoever presses the key again reads a line. */
  extreme({ who }) {
    if (this.barred) return this.sign || this.g.hud.toast('Ο ασύρματός σας έκλεισε για πάντα, για εξτρεμισμό. Ακούτε, αλλά δεν μιλάτε.', 7);
    this.barred = true;
    this.scold(`Υποστηρίξατε τους ναζί ή τη Χρυσή Αυγή. Αυτό είναι εξτρεμισμός και εδώ δεν χωράει: δεν θα ξαναμιλήσετε στον ασύρματο, ποτέ. Ακούτε και οδηγείτε κανονικά. Αν έγινε λάθος, γράψτε μας στο hello@tarifas.cab με τον κωδικό ${who}.`, 'Εκτός ασυρμάτου για εξτρεμισμό');
  }
  /** They have spoken like a colleague, says the city (lib/moderate.ts): a good word, and half a star for the ride that needs it most. */
  thanks() {
    const { fares, record } = this.g, more = fares.lift();
    this.shine('Ευχαριστούμε που μιλάτε με τους συναδέλφους ταρίφες.', more && '+½ αστέρι');
    record.note('thanks', { stars: more ? 0.5 : 0, rating: +fares.rating.toFixed(2) });
  }
  /** They were the first to tell the others of a check, a closed street, a jam or passengers at a taxi rank, and it is true. ears: how many have heard it. */
  told({ what, ears }) {
    const { fares, record } = this.g, asked = this.nudge.star(), more = fares.lift(2);
    this.shine(`Το είπατε σε ${ears === 1 ? 'έναν συνάδελφο' : `${ears} συναδέλφους`}.`, more && '+1 αστέρι');
    record.note('told', { what, stars: more ? 1 : 0, ...(asked && { asked }), rating: +fares.rating.toFixed(2) });
  }
  /** Somebody has been cut for good, for extremism. */
  cut(kind) {
    if (this.on && kind === 'extreme') this.g.hud.toast(EXTREMISM, 8), this.g.record.use('air cut'); // this one everybody reads, whatever else is there
  }
  /** So many others have been cut within the last minute, by the AI or by an admin, and for how long. most: that is the longest of several. What else is there to read goes first, and if something takes its place too soon it comes back once. */
  cuts(m, tries = 6, again = false) {
    const { hud, record } = this.g, text = lost(m);
    clearTimeout(this.cutsT);
    if (!this.on) return;
    if (hud.to?.classList.contains('on')) return void (tries && (this.cutsT = setTimeout(() => this.cuts(m, tries - 1, again), 2500)));
    hud.toast(text, LOST);
    hud.to.classList.add('aside', 'lost');
    if (again) return;
    record.use('air cut');
    this.cutsT = setTimeout(() => hud.to.firstChild.textContent !== text && this.cuts(m, 6, true), SEEN);
  }
  shine(text, star, { tag = 'b', secs = 6 } = {}) {
    const { hud, sound } = this.g;
    hud.toast(text, secs);
    hud.to.classList.add('thanks');
    if (star) hud.to.firstChild.append(Object.assign(document.createElement(tag), { textContent: star }));
    sound.cash();
  }
  /** What colleagues have told of, for the map. Null: nobody writes down what is said, so that it brings nothing either. ranks: the taxi ranks among it, and how many wait there (n) if we are to go there. */
  mark(marks, ranks = []) {
    Object.assign(this, { marks, ranks });
    if (this.g.map) this.g.map.marks = marks && [...marks, ...ranks.flatMap((r) => (r.n ? STANDS.filter((s) => s.key === r.key).map(({ x, z }) => ({ ...r, what: 'rank', x, z })) : []))];
  }
  /** A tenth of a second of somebody. */
  sound(piece) {
    const { sound } = this.g;
    if (!this.on || !this.theirs || sound.ctx?.state !== 'running') return; // before the start button there is no sound at all, and after a call an iPhone waits for the next touch: until then nothing piles up, to be told all at once
    this.speaker ??= new Speaker(sound.ctx, sound.master);
    this.speaker.play(piece, sound.listening ? 0 : 1); // not into the driver's own microphone
  }
  /** Seconds of somebody that are still to be heard. */
  get left() {
    return this.speaker ? Math.max(0, this.speaker.next - this.g.sound.ctx.currentTime) : 0;
  }
  /** For the notes: how well somebody was heard ... */
  heard() {
    const { record, sound } = this.g, { holes, silent, need } = this.speaker?.queue || {};
    record.use(sound.ctx?.state === 'running' ? 'air heard' : 'air unheard');
    if (holes) record.note('rough', { licence: this.theirs, holes, silent: +silent.toFixed(1), late: Math.round(need * 1000) });
  }
  /** ... and how the driver's own words got there. city: the longest pause between two pieces when they arrived. None: the line was cut before we heard. */
  spoken(city) {
    if (this.spoke) this.g.record.note('air', { ...this.spoke, city });
    this.spoke = null;
  }
  /** The noise a set makes when somebody comes on or goes. */
  click(secs, later = 0) {
    const { sound } = this.g;
    setTimeout(() => this.on && !sound.listening && sound.burst(2100, 1.1, secs, 0.12 * level()), later * 1000);
  }
  /** They have finished: for a moment longer one can still mute them, or until the next one speaks. Most say a word or two, and the button was gone before a finger had reached it. */
  linger(licence) {
    this.last = licence === BASE ? null : licence;
    clearTimeout(this.lastT);
    this.lastT = setTimeout(() => ((this.last = null), this.show()), (this.left + STAYS) * 1000);
  }
  /** Whom the button would mute, and it has their number on it: whoever speaks, or has just spoken. Once it has asked about somebody it stays with them, also when the next one comes on: what it says and whom it means never change under a finger that answers. */
  get whose() {
    return this.sure || (this.theirs === BASE ? null : this.theirs || this.last) || null;
  }
  /** Asks once more: the button comes up under fingers that want something else, and most of the mutes were made by accident. */
  mute() {
    const licence = this.whose;
    if (!licence) return;
    clearTimeout(this.sureT);
    if (!this.sure) return (this.sure = licence), (this.sureT = setTimeout(() => ((this.sure = null), this.show()), SURE * 1000)), this.show();
    this.sure = null;
    if (this.last === licence) this.last = null;
    this.hushes(licence, true);
    this.g.record.use('air mute');
    if (!this.theirs || this.theirs === licence) (this.theirs = null), this.speaker?.cut(); // somebody else may be speaking by now
    this.g.hud.toast(`Δεν θα ακούτε το ταξί ${licence} όσο κρατάει η βάρδια του. Αν αλλάξετε γνώμη, θα το βρείτε στο μενού.`, 5);
    this.show();
  }

  /** Whether we hear somebody or not. */
  hushes(licence, on) {
    if (on) this.muted.add(licence);
    else this.muted.delete(licence), this.g.record.use('air unmute');
    hold(this.since, this.muted);
    this.seat.line.say({ t: 'mute', licence, on });
    this.g.others?.mute(licence, on);
  }
  /** For the menu: the other channels, while there are any, for whoever has neither a mouse nor a finger to press the switch with. And one switch for each of those we do not hear. Until 27 Dec 2026 a mute could not be taken back, and drivers told each other to load the page again, which did not help. */
  get switches() {
    const others = this.open.slice(1).map((n) => ({ name: n === 4 ? 'Κανάλι παρέας' : `Κανάλι ${n}`, now: () => this.channel === n, turn: () => this.go(this.channel === n ? 1 : n) }));
    return this.on ? [...others, ...[...this.muted].map((n) => ({ name: `Σίγαση στο ταξί ${n}`, now: () => this.muted.has(n), turn: () => this.hushes(n, !this.muted.has(n)) }))] : [];
  }

  /** For the menu: how loud the others are. */
  get knob() {
    return { name: 'Ένταση ασυρμάτου', least: 1, most: MOST, there: () => this.on, now: () => volume(), set: (v) => this.loud(v) };
  }
  loud(v) {
    try {
      localStorage.setItem(VOLUME, v);
    } catch {}
    this.speaker?.turned();
    if (!this.theirs && !this.mine) this.click(0.12); // so that they hear how loud that is, also while nobody speaks
  }

  // ---- the second channel, which the city opens while the first is full, and the third, which is always there for those who have driven for long
  /** The channels that there are for us, if there is more than one. alone: the second is closed, and we have the third or a room. code: that of the room with their friends, which is 4 here. */
  get open() {
    return this.channel ? [1, ...(this.alone ? [] : [2]), ...(this.third ? [3] : []), ...(this.code ? [4] : [])] : [];
  }
  /** Which number they have pressed. None: somewhere beside them. */
  aim(ev) {
    const all = [...this.ways.querySelectorAll('b')];
    if (all.filter((b) => b.getClientRects().length).length < 2) return; // on a low phone there is only the one that they are on, and it goes on to the next
    return all.indexOf(ev.target.closest?.('b')) + 1 || undefined;
  }
  /** The one that comes after ours. */
  get next() {
    const { open } = this;
    return open[(open.indexOf(this.channel) + 1) % open.length];
  }
  /** To that one, or to the next. Where there are only two it does not matter which number they have hit. Nothing changes here until the city says so: what is still on its way was said where we are now. */
  go(n) {
    const to = n && this.open.length > 2 ? n : this.next; // 4 is the room
    if (this.channel && to !== this.channel) (this.went = performance.now()), this.seat.line.say({ t: 'channel', n: to === 4 ? 'room' : to });
  }
  /** Which one we are on, says the city with every word about how things are, while there is more than one, and otherwise nothing. third, second: whether there are these. code: of their room, if they have one. */
  band(now, third = false, second = !!now, code = undefined) {
    const { channel: was } = this, { hud, record } = this.g;
    Object.assign(this, { channel: now, third, alone: !!now && !second, code });
    if (now === was) return;
    const shut = was > 1 && !this.open.includes(was);
    if ((now || 1) !== (was || 1)) this.asking && was && now && !shut && this.pressed > this.went ? this.cease() : this.stop(); // whoever spoke there, and we ourselves, unless we have pressed the key since: that is for the new one
    if (!this.on || !this.seat.started) return;
    if (shut && was === 4) return hud.toast('Είστε ξανά στο κανάλι 1.', 3), void hud.to.classList.add('aside');
    if (shut) return hud.toast(`Το κανάλι ${was} έκλεισε. Είστε ξανά στο 1.`, 4), void hud.to.classList.add('aside');
    if (now === 4) return record.use('air room'), hud.toast(`Κανάλι παρέας. Κωδικός: ${spaced(code)}`, 5), void hud.to?.classList.add('aside');
    if (!was || !now) return;
    record.use(now === 3 ? 'air third' : 'air other');
    if (hud.to?.classList.contains('on')) return;
    // The line of `learn` waits for a quiet moment, and the switch does not: on the first evening three asked the others within four minutes why there are two
    if (now === 2 && !this.knows) (this.knows = true), hud.toast('Το κανάλι 2 είναι για κουβέντα. Τα νέα του δρόμου λέγονται στο 1.', 5), hud.to.classList.add('aside');
    if (now === 3 && !this.inside) (this.inside = true), hud.toast('Στο 3 μιλούν μόνο έμπειροι ταρίφες. Οι καινούριοι σας ακούν στο 1.', 5), hud.to.classList.add('aside'); // somebody has to answer them there
  }

  /** can: whether the city has rooms for friends now. wrong: the code that they have given is none ('code'), or they have tried too many ('wait'). */
  rooms(can, wrong) {
    (this.can = can), (this.wrong = wrong);
  }
  /** For the page about their friends (ui/company.js). */
  get company() {
    const say = (m) => ((this.wrong = undefined), (this.went = performance.now()), this.seat.line.say({ t: 'room', ...m })), { on, can, code, channel, wrong } = this;
    return { on, can: !!can, code, channel, inside: channel === 4, ears: this.seat.ears, wrong, make: () => say({ make: true }), enter: (is) => say({ code: is }), leave: () => say({}), go: () => this.go(channel === 4 ? 1 : 4) };
  }

  /** The third channel is theirs from now on, also for whoever had driven for long before there was one: once for each player, in a quiet moment, and also if they have the wireless off. */
  crown() {
    const { fares, hud, pad, record, touch } = this.g;
    if (!this.third || this.crowned || this.away || !this.seat.started || hud.to?.classList.contains('on') || hud.pr.classList.contains('on') || !lull(this.g)) return;
    this.crowned = true;
    try {
      if (localStorage.getItem(OWN)) return;
      localStorage.setItem(OWN, '1');
    } catch {} // no storage: then once in a shift
    if (this.channel === 3) return; // they have found it themselves
    this.shine(`Για τις καλές σας κούρσες: ένα κανάλι του ασυρμάτου μόνο για έμπειρους ταρίφες. ${!this.on ? 'Ανοίξτε τον ασύρματο για να μπείτε.' : pad?.on ? 'Θα το βρείτε στο μενού.' : touch ? 'Πατήστε το 3.' : `Αλλάζετε κανάλι με ${keyFor('Tab')}.`}`, 'Κανάλι 3: δικό σας', { tag: 'strong', secs: 10 });
    record.note('third', { on: this.on, done: fares.done });
  }

  /** That there are two now: once, and only while there is nothing else to read or to do. Never before the first passenger has paid. */
  learn() {
    const { hud } = this.g, sings = this.room && performance.now() - this.room < LATELY;
    if (!this.open.includes(2) || (this.knows && !sings) || !this.on || !this.seat.started || hud.to?.classList.contains('on') || hud.pr.classList.contains('on') || !lull(this.g, sings && this.all)) return;
    this.knows = true, (this.room = 0);
    if (sings && this.channel > 1) return; // they have found it themselves
    if (sings) this.g.record.use(this.all ? 'air company' : 'air roomy');
    hud.toast(!sings ? 'Ο ασύρματος έχει τώρα και κανάλι 2, για κουβέντα.' : this.all ? 'Η παρέα σας χωράει καλύτερα στο κανάλι 2. Το είπαμε και στους άλλους.' : 'Τραγούδι και κουβέντα χωράνε καλύτερα στο κανάλι 2.', 6);
    hud.to.classList.add('aside');
  }
  /** They keep singing or chattering on the first channel, says the city, once in a shift. They read it in the next quiet moment, or if there is none for a while not at all. 'moved': they have read that and sung on, and are on the second now. That they read at once. 'all': they and a few others chat with each other. Those read it as well, so it does not wait until the passenger has got out. */
  roomy(who) {
    if (who === 'moved') {
      const { hud, pad, record, touch } = this.g;
      (this.knows = true), (this.room = 0), record.use('air moved');
      return hud.toast(`Σας περάσαμε στο κανάλι 2, που είναι και για τραγούδι. ${pad?.on ? 'Κανάλι αλλάζετε από το μενού.' : touch ? 'Για να γυρίσετε, πατήστε το 1.' : `Κανάλι αλλάζετε με ${keyFor('Tab')}.`}`, 7), void hud.to?.classList.add('aside');
    }
    this.room = performance.now(), (this.all = who === 'all');
  }

  // ---- hold to talk
  /** For now they may only listen: said once, when they want to speak, and otherwise there is just the mark on the button. */
  only() {
    this.g.hud.toast(ONLY[this.seat.only] || ONLY.closed, 4);
  }
  async press() {
    const { hud, fares, sound } = this.g, { talk } = fares;
    this.gone = false;
    if (!this.on) return this.turn(true);
    if (this.mine || this.asking || talk.state === 'listening') return;
    if (this.seat.only) return this.g.record.use('air only'), this.only(); // the browser is not asked for a microphone that nobody would hear
    if (this.theirs || this.left) return this.seat.line.say({ t: 'want' }), this.hear({ t: 'busy' }); // their last words would go into this microphone. The city hears that we have tried, and who speaks a lot lets us go first
    if (!talk.mic.node) {
      try {
        await talk.mic.allow(sound.ctx);
      } catch (e) {
        return hud.toast(e.name === 'NotFoundError' ? 'Δεν βρέθηκε μικρόφωνο' : 'Ο ασύρματος χρειάζεται το μικρόφωνό σας. Δώστε άδεια από τις ρυθμίσεις του browser.', 7);
      }
      return hud.toast(this.g.touch ? 'Έτοιμο. Κρατήστε το κουμπί και μιλήστε' : `Έτοιμο. Κρατήστε το ${keyFor('C')} και μιλήστε`);
    }
    this.asking = true;
    this.pressed = performance.now();
    this.kept = [];
    const coder = new Coder(), finer = new Coder(true), out = (this.out = { secs: 0, page: 0, lost: 0 }); // seconds of sound, the longest pause between two pieces in milliseconds, and seconds that never came out of the microphone
    let from, last;
    this.top = 0; // how loud it was at its loudest
    talk.air(({ pcm, level }) => {
      if (!pcm.length) return;
      this.top = Math.max(this.top, level);
      const pieces = [coder.code(pcm), finer.code(pcm), level], now = performance.now(), secs = pcm.length / (2 * RATE);
      if (last) (out.page = Math.max(out.page, Math.round(now - last))), (out.lost = +Math.max(0, (now - from) / 1000 - out.secs).toFixed(1));
      else from = now - secs * 1000;
      last = now;
      out.secs = +(out.secs + secs).toFixed(1);
      if (this.mine && this.top < NOTHING && out.secs >= DEAF) return void this.release(); // and says why
      if (this.mine) this.send(pieces);
      else if (!this.gone || now - this.gone < TAIL) this.kept = [...this.kept, pieces].slice(-KEPT); // what they say after they have let go is for nobody
    });
    this.seat.line.say({ t: 'talk' });
    this.g.record.use('air');
  }
  /** They hold the button and talk: they have not only tapped it. */
  get talks() {
    return !!this.mine && performance.now() - this.pressed > TAP;
  }
  /** They have let go after so many milliseconds. On a phone the button for the passenger begins with a tap, and this one does not: more than one driver in four taps it the first time (27 Dec 2026), and one in ten never gets any further. So it says so, until they have spoken once. */
  held(ms) {
    const { hud, pad, record, touch } = this.g;
    if (ms > 1000) this.able = true;
    if (ms > TAP || this.able) return;
    record.use('air tap');
    hud.toast(`Κρατήστε το ${pad?.on ? pad.names.y : touch ? 'κουμπί' : 'C'} όσο μιλάτε`);
    this.nudge?.again();
  }
  async release() {
    if (!this.gone && (this.mine || this.asking)) this.held(performance.now() - this.pressed);
    this.gone ||= performance.now();
    if (!this.mine || this.ending) return;
    this.ending = true;
    const { talk } = this.g.fares, { mic } = talk, left = TAIL - (performance.now() - this.gone);
    if (left > 0) await new Promise((ok) => setTimeout(ok, left)), mic.node && (await mic.flush()); // or their turn has only come now, after they had let go: all that they said has been sent, and what they say since is for nobody
    this.ending = false;
    if (!this.mine) return;
    this.seat.line.say({ t: 'over' });
    this.drop(true);
    if (this.top < NOTHING && this.out.secs > 0.5 && !(await talk.another())) this.g.hud.toast('Το μικρόφωνό σας δεν δίνει ήχο. Δεν σας άκουσε κανείς.', 6);
  }
  /** Off the air, whoever ended it. */
  drop(over) {
    if (!this.mine && !this.asking) return;
    if (this.mine) this.spoke = { ...this.out, ...(this.fine && { fine: true }) };
    this.mine = this.asking = false;
    this.kept = [];
    this.g.fares.talk.air(null);
    if (over) this.click(0.18);
    this.show();
  }
  stop() {
    this.drop();
    this.spoken();
    this.cease();
  }
  /** Nothing more of whoever we were hearing. */
  cease() {
    this.theirs = this.last = this.sure = null;
    this.speaker?.cut();
    this.show();
  }

  /** While somebody is on the air the passenger is turned down, and the radio if they want that, until the last of it has been heard. */
  hush() {
    const { sound } = this.g;
    clearTimeout(this.after);
    if (this.on && (this.mine || this.theirs)) return sound.wireless(true);
    const { left } = this;
    if (left) this.after = setTimeout(() => sound.wireless(false), left * 1000);
    else sound.wireless(false);
  }

  /** What the button says. In the queue a button of the black screen says it. «Ποιο ταξί είμαι;» is what they asked on it: whoever speaks reads there what the others read. A friend has the name that we gave them (mates.js), and the number after it. */
  show() {
    this.hush();
    const shut = !this.on && !this.asked, { ears, number, only, there, elders } = this.seat, lit = this.nudge?.lit, says = this.g.mates?.names.get(this.theirs), now = shut ? 'shut' : this.mine ? 'mine' : this.theirs ? 'theirs' : lit ? 'lit' : 'free', { e } = this, was = e.dataset.now, mute = e.querySelector('.mute'), off = e.querySelector('.off'), ways = e.querySelector('.ways'), { channel, open, next } = this;
    // One thing at a time: somebody new first learns to drive. From then on it says that it is off: with only a number and «12 ακούν» on it they took it for on, and heard nothing.
    // Whoever has closed it finds it with the L key, and with thumbs there is only this button to open it again: it goes away only for whoever has refused the rules twice
    const met = this.met || this.g.fares.ride?.host?.said.includes('radio'); // also after the page was loaded again in the middle of that ride
    e.hidden = shut ? (!this.g.touch && !this.fresh) || this.away : !this.on && !this.g.fares.done && !met;
    if (now === 'lit' && was === 'free') e.style.setProperty('--row', `${e.offsetWidth}px`);
    if ((was === 'free' && now !== 'free') || (was === 'lit' && now === 'mine')) e.style.setProperty('--wide', `${this.key.offsetWidth}px`);
    if (was === 'lit') this.grown = true;
    if (now === 'free' && this.grown) (this.grown = false), (off.disabled = ways.disabled = true), setTimeout(() => (off.disabled = ways.disabled = false), READ); // it comes back where the button was a moment ago, and perhaps a thumb is on its way there
    e.dataset.now = now;
    if (only && this.on && now !== 'mine') e.dataset.only = only;
    else delete e.dataset.only;
    this.key.querySelector('span').textContent = { mine: `Είστε το ταξί ${number}`, theirs: this.theirs === BASE ? BASE : says || `Ταξί ${this.theirs}`, free: 'Ασύρματος', shut: 'Ασύρματος', lit: lit && asks(lit, this.g.touch) }[now];
    this.key.querySelector('small').textContent = now === 'lit' ? (this.g.fares.lacks ? 'Πείτε το: +1 αστέρι' : 'Πείτε το στους άλλους') : now === 'free' ? [this.on ? number && `ταξί ${number}` : 'κλειστός', only ? this.on && 'μόνο ακούτε' : (this.on || ears) && !(number && low()) && hearing(ears)].filter(Boolean).join(' · ') : now === 'theirs' ? (says ? `ταξί ${this.theirs}` : '') : now === 'mine' ? (ears ? `σας ${ears === 1 ? 'ακούει' : 'ακούν'} ${ears}` : 'στον αέρα') : '';
    if (this.fresh && (now === 'free' || now === 'shut')) (this.key.querySelector('small').textContent = this.on ? 'κρατήστε το' : 'πατήστε το'), (e.dataset.fresh = '');
    else delete e.dataset.fresh;
    this.key.ariaLabel = shut ? 'Ανοίξτε τον ασύρματο' : null;
    off.hidden = this.asked || shut || now === 'mine' || now === 'lit';
    ways.hidden = !this.on || !channel || !this.seat.started || now === 'mine' || now === 'lit' || (channel === 1 && !this.third && !this.code && !this.g.fares.done); // somebody new is on the first, like everybody, and does not hear of another one before their first passenger has paid
    if (!ways.hidden) {
      const more = { 2: there, 3: elders }[next];
      ways.querySelectorAll('b').forEach((b, i) => ((b.hidden = !open.includes(i + 1)), b.classList.toggle('on', channel === i + 1)));
      ways.dataset.of = open.length;
      ways.ariaLabel = `Κανάλι ${channel === 4 ? 'παρέας' : channel}${this.third || this.code ? '' : ' από 2'}. Αλλάξτε στο ${next === 4 ? 'κανάλι της παρέας' : `${next}, για ${FOR[next]}`}${more ? `. Εκεί ${hearing(more)}` : ''}`;
      ways.querySelector('.there').textContent = there || ''; // so many are there: two who went one after the other called out to nobody, and came back
      ways.querySelector('.elders').textContent = elders || '';
    }
    const { whose, sure } = this;
    mute.hidden = !this.on || !whose || now === 'mine' || now === 'lit';
    mute.textContent = sure ? `Σίγουρα το ${whose};` : `Σίγαση ${whose}`;
    mute.ariaLabel = sure ? `Σίγουρα σίγαση στο ταξί ${whose};` : `Σίγαση στο ταξί ${whose}`;
    Object.assign((mute.dataset ??= {}), { to: whose ? whose + (sure ? ';' : '') : '', sure: !!sure });
    this.seat.air();
  }
  /** Somebody new is being told what it is for (host.js): the button is there from now on, also if it is off, and for a while it stands out and says what to do with it. */
  introduce() {
    this.away = false;
    this.met = this.fresh = true;
    clearTimeout(this.freshT);
    this.freshT = setTimeout(() => ((this.fresh = false), this.show()), FRESH);
    this.show();
  }
  update() {
    if (this.rides !== this.g.fares.done) (this.rides = this.g.fares.done), this.show();
    this.nudge.update();
    this.learn();
    this.crown();
    if (this.mine) this.key.style.setProperty('--left', Math.max(0, 1 - (performance.now() - this.mine) / 1000 / LONGEST).toFixed(3));
    else if (this.key.style.length) this.key.removeAttribute('style');
  }
}
