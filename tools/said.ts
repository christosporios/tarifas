// What passengers say in one city only, recorded once, before it opens: packs what the voice service sent into public/spoken and writes src/cities/<id>/said.json, the seconds of each recording by its name.
// The lines are those of `own` in lib/prompts.ts and the city's questions, without what Athens says as well: that has its recording. Nothing here spends credits: record what is missing elsewhere, one file for each, named after its id. Whatever is not in the list the server records by itself, for the players' credits.
// usage: npx tsx tools/said.ts thessaloniki            what is missing, as [{ id, who, text }]: text is what the voice is given to read
//        npx tsx tools/said.ts thessaloniki <folder>   takes <id>.mp3 out of it
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Id } from '../lib/city';
import { LATER, own } from '../lib/prompts';
import { type Line, ways } from '../lib/spoken';
import { CITIES } from '../src/cities/all.js';
import { FIRST } from '../src/cities/signs.js';
import { packAll } from './pack';

/** What a voice would spell letter by letter, or say as a number. */
const READ: [RegExp, string][] = [[/ΔΕΘ/, 'Δεθ'], [/ΧΑΝΘ/, 'Χανθ'], [/ΑΧΕΠΑ/, 'Αχέπα'], [/ΦΙΞ/, 'Φιξ'], [/ΚΤΕΛ/, 'Κτελ'], [/ΠΑΟΚ/, 'Πάοκ'], [/ΤΑΞΙ/, 'ταξί'], [/the 424/, 'the four twenty-four'], [/424/, 'τετρακόσια είκοσι τέσσερα'], [/FIX/, 'Fix'], [/AHEPA/, 'Ahepa']];
/** How a few are said, where the words alone do not tell: eleven_v4 follows a word in brackets. */
const TONES: Record<string, string[]> = {
  deadpan: ['Ανησυχώ.', 'Από Αθήνα είστε;', 'Μάλιστα. Δεν θα το πω πουθενά.', 'Το ξέρω. Δεν το συζητάμε στο σπίτι.', 'Τις Κυριακές τρώμε σε τρία δωμάτια.', 'Γι’ αυτό δεν βρίσκεται κανείς.', 'Ήταν από την άλλη μεριά.', 'Χωρίς λακκούβα.', 'Μόνο πάρκινγκ δεν την έκαναν.', 'Έχετε μουστάρδα στο μάγουλο.', 'Εγώ πήρα το πουκάμισο. Ο γερανός πήρε το αυτοκίνητο.', 'Φωνάζεις έναν, δεν έρχεται κανείς.', 'Μάλιστα. Στη μάνα μου δεν θα το πω.', 'Το κίτρινο, τους λέω.', 'Τον ήπια σκέτο. Το κρέας ήταν καλό.'],
  sighs: ['Μία ώρα έψαχνα να παρκάρω χθες στο κέντρο.', 'Το γόνατο το πληρώνεις μετά.', 'Με ανέβασαν πάλι το ενοίκιο.', 'Τριάντα χρόνια το περίμενα το μετρό.', 'Με πήρε ο Βαρδάρης την ομπρέλα.'],
  surprised: ['Μη με το λέτε!'], nervous: ['Μη με το κάνετε αυτό. Βάζω τρία ευρώ παραπάνω.', '…Μη με το λέτε έτσι. Έχω πάρει δάνειο.'],
};
const tone = new Map(Object.entries(TONES).flatMap(([how, lines]) => lines.map((l) => [l, how])));
const read = (text: string) => (tone.has(text) ? `[${tone.get(text)}] ` : '') + READ.reduce((t, [from, to]) => t.replace(from, to), text[0].toUpperCase() + text.slice(1));

const [id, from] = process.argv.slice(2) as [Id, string?], { talk } = CITIES[id], path = (p: string) => fileURLToPath(new URL('../' + p, import.meta.url)), list = path(`src/cities/${id}/said.json`);
const made: Record<string, number> = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {}, line = (o: { el: string; en: string; old?: boolean }, tourist: boolean): Line => ({ el: o.el, en: o.en, tourist, old: !!o.old });
const lines = [...own(id), ...talk.openers.map((o) => line(o, false)), ...talk.openersEn.map((o) => line(o, true))].flatMap(ways);
const theirs = new Set([...LATER, ...own(FIRST)].flatMap(ways).map((w) => w.id)), wanted = new Map(lines.filter((w) => (!w.file || made[w.id]) && !theirs.has(w.id)).map((w) => [w.id, w]));
if (from) {
  await packAll([...wanted.keys()].filter((w) => existsSync(`${from}/${w}.mp3`)), from, path('public/spoken/'), made);
  writeFileSync(list, JSON.stringify(Object.fromEntries(Object.entries(made).sort()), null, 1) + '\n');
}
const missing = [...wanted.values()].filter((w) => !made[w.id]), over = Object.keys(made).filter((w) => !wanted.has(w));
if (!from) console.log(JSON.stringify(missing.map(({ id, who, text }) => ({ id, who, text: read(text) })), null, 1));
console.error(`${missing.length} of ${wanted.size} recordings are missing, ${missing.reduce((s, w) => s + read(w.text).length, 0)} letters. Not said any more: ${over.length}`);
