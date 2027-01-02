// Lists every line that gets recorded. `text` is what the game shows, `prompt` what the voice is asked to say.
import fs from 'node:fs';
import { TALKS, TOURIST, HERS } from '../src/game/chat.js';
import { OUCH } from '../src/game/cries.js';
const places = JSON.parse(fs.readFileSync(new URL('../public/map/places.json', import.meta.url)));
// the places in src/game/doors.js are not here: the server has those recorded, once (LATER in lib/prompts.ts)
const fares = fs.readFileSync(new URL('../src/game/fares.js', import.meta.url), 'utf8');
const table = (name) => eval(fares.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);\\n`))[1]);
const TOWARDS = table('TOWARDS'), EXTRA = table('EXTRA');
const cap = (s) => s[0].toUpperCase() + s.slice(1), uniq = (a) => [...new Set(a)];
const said = (T, k) => T.flatMap((t) => [...t.say, ...(t.ask || []).flatMap((a) => a[1])].map((l) => l[k]));
const known = uniq([...places.famous.map((f) => f[0].split(',')[0]), ...EXTRA.map((f) => f[0])]);
const knownEn = uniq([...places.famous.map((f) => f[1]), ...EXTRA.map((f) => f[1])]);
const KM = ['', '', 'δύο', 'τρία', 'τέσσερα', 'πέντε', 'έξι', 'επτά', 'οκτώ', 'εννιά', 'δέκα'];
const KM_EN = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const his = Object.keys(HERS), hers = Object.values(HERS);

const game = [
  ...OUCH.map((l) => l[0]), 'Ταξί!', 'Έι! Πρόσεχε!', 'Καλησπέρα.',
  'Μα πού πάμε; Απομακρυνόμαστε.', 'Μήπως πήρατε λάθος δρόμο;', 'Από εδώ πάτε εσείς;', 'Ούτε κι εγώ ξέρω από εδώ...', 'Κοντά είμαστε, σιγά σιγά.',
  'Πρέπει να γυρίσουμε. Κάντε αναστροφή όπου μπορείτε.', 'Πλησιάζουμε. Λίγο ακόμα.', 'Ωραία, καλά πάμε.', 'Από την άλλη πάμε. Γυρίστε όπου μπορείτε.',
  'Ευχαριστώ πολύ, κρατήστε τα ρέστα!', 'Τέλεια, ούτε GPS δεν χρειαστήκατε!', 'Ευχαριστώ, καλή συνέχεια.', 'Επιτέλους. Αντίο.',
  ...['Ευθεία μπροστά σας', 'Πίσω σας', 'Στα δεξιά σας', 'Στα αριστερά σας'].map((s) => `Εδώ είμαστε! ${s}. Σταματήστε όπου μπορείτε.`),
  'Εδώ δεξιά.', 'Εδώ αριστερά.', 'Πιο κάτω δεξιά.', 'Πιο κάτω αριστερά.', 'Όλο ευθεία για τώρα.',
  'Πολύ κοντά είμαστε.', 'Κάνα χιλιόμετρο από εδώ.', ...KM.map((_, i) => `Γύρω στα ${i} χιλιόμετρα.`).slice(2), ...TOWARDS.map((t) => `${t[0]}.`),
];
const gameEn = [
  ...OUCH.map((l) => l[1]), "Where are we going? We're getting further away.", 'Did you take a wrong turn?', 'This is the way you go?', "I don't know from here either...", "We're close, go slowly.",
  'We have to go back. Turn around when you can.', "We're getting close. Just a bit more.", 'Good, we are on the right track.', "It's the other way. Turn round when you can.",
  'Thank you, keep the change!', "Perfect, you didn't even need GPS!", 'Thanks, have a good one.', 'Finally. Goodbye.',
  ...['Straight ahead of you', 'Behind you', 'To your right', 'To your left'].map((s) => `Here we are! ${s}. Stop anywhere you can.`),
  'Right here.', 'Left here.', 'Further down, right.', 'Further down, left.', 'Straight on for now.', "We're very close.", 'About a kilometre from here.',
  ...KM_EN.map((_, i) => `Around ${i} kilometres.`).slice(2), ...TOWARDS.map((t) => `${t[1]}.`),
];
const el = uniq([
  ...said(TALKS, 0).filter((t) => !his.includes(t)), ...game,
  ...places.famous.flatMap(([to]) => [`Καλησπέρα! ${cap(to)}, παρακαλώ.`, `Γεια σας, πάμε ${to};`, `${cap(to)}, όσο πιο γρήγορα γίνεται.`]),
  ...known.flatMap((k) => [`Δίπλα ${k}.`, `Κοντά ${k}.`, `Λίγο πιο πέρα, αν ξέρετε να πάτε ${k}.`]),
]);
const en = uniq([
  ...said(TOURIST, 1), ...gameEn, ...places.famous.map((f) => `To ${f[1]}, please.`),
  ...knownEn.flatMap((k) => [`Right next to ${k}.`, `Near ${k}.`, `A bit further on, if you know ${k}.`]),
  'Taxi!',
]);
// how a few lines are delivered
const TONE = {
  shouting: ['Ταξί!', 'Taxi!', 'Έι! Πρόσεχε!', 'Προσέχετε, άνθρωπέ μου!', 'Σιγά! Θα μας σκοτώσετε!', 'Watch it, man!', "Slow down! You'll get us killed!"],
  gasps: ['Παναγία μου!', 'Good Lord!', 'Ποπό! Με σώσατε!'],
  annoyed: ['Μα πού πάμε; Απομακρυνόμαστε.', 'Επιτέλους. Αντίο.', 'Finally. Goodbye.', '…Μάλιστα.', 'Μία ώρα έψαχνα να παρκάρω χθες. Μία ώρα!'],
  sighs: ['Μου ανέβασαν πάλι το ενοίκιο.', 'Έναν καφέ δεν πρόλαβα να πιω σήμερα.', 'Τώρα θυμήθηκα ότι άφησα τη μπουγάδα έξω.'],
  laughs: ['Χα! Αυτό λέει κι ο ιδιοκτήτης.', 'Συνάδελφε!', 'Haha! She has lovely columns.'],
  deadpan: ['Εφορία.', 'Τον λένε Βασίλη.', 'Ψηφιακό ήταν.', 'Δουλεύω στην εφορία.', 'Τι εννοείτε;', 'Σας στέλνει χαιρετίσματα.'],
  tired: ['Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια.', 'Μόλις σχόλασα. Νοσοκόμα, διπλοβάρδια.', 'Αν αποκοιμηθώ, ξυπνήστε με στην πόρτα.'],
  amazed: ['Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.'],
};
const tone = Object.fromEntries(Object.entries(TONE).flatMap(([t, l]) => l.map((x) => [x, t])));
const prompt = (t) => (tone[t] ? `[${tone[t]}] ` : '') + t
  .replace(/στα (\d+) χιλ/, (_, n) => `στα ${KM[n]} χιλ`).replace(/Around (\d+) k/, (_, n) => `Around ${KM_EN[n]} k`)
  .replace(/^(προς|towards) /, (m) => cap(m)).replace('το 1896', 'το χίλια οκτακόσια ενενήντα έξι');
const missing = Object.keys(tone).filter((t) => ![...el, ...en, ...his, ...hers].includes(t));
if (missing.length) throw new Error('tone for unknown lines: ' + missing.join(' | '));

export const SETS = { el, m: his, f: hers, en };
export const PROMPTS = Object.fromEntries(Object.entries(SETS).map(([k, l]) => [k, l.map(prompt)]));
export const LIST = 64;
if (process.argv[1]?.endsWith('voice-lines.mjs')) {
  const n = Object.fromEntries(Object.entries(PROMPTS).map(([k, l]) => [k, [l.length, l.reduce((s, t) => s + t.length, 0)]]));
  console.log(n, 'credits', (n.el[1] * 4 + n.m[1] * 2 + n.f[1] * 2 + n.en[1]) / 2);
  const [, , set, part] = process.argv;
  if (set) console.log(PROMPTS[set].slice(part * LIST, part * LIST + LIST).map((text) => JSON.stringify({ text })).join(','));
}
