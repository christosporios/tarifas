// What looks after the weaker one on the wireless, besides the strikes for a single line (lib/moderate.ts): children, one driver whom several go for together, whoever is under 18 when somebody says something sexual to them, and whoever is courted and does not want it. The words here cost nothing and only find what the large Claude is then asked about (`young`, `pack` and `appeal` in lib/talk/referee.ts): it decides.
import { bare as plain } from './find';

export const GUARDS = ['off', 'watch', 'on'] as const; // watch: it only writes down what it would have done, and no driver notices
export type Guard = (typeof GUARDS)[number];
/** The stricter of two of them, for a part of it that has a switch of its own: it never does more than the whole. */
export const lower = (a: Guard, b: Guard): Guard => (GUARDS.indexOf(a) < GUARDS.indexOf(b) ? a : b);

export const CHILD = 15; // years, and younger: off the air for good. Whoever says that they are 16 or 17 stays on it since 27 Dec 2026, though the page before it asks for 18
/** As bare() has it, with a letter that is drawn out only once: a voice that lingers is written down as «είμαιιι». Three or more, for two are in many a word. */
const bare = (text: string) => plain(text).replace(/(\p{L})\1{2,}/gu, '$1');
const CLASSED = 60_000; // milliseconds after a question about their class or their age in which a class alone is the answer: whoever fears for their place on the air thinks it over first
const LEAST = 5; // years: below that it is a joke, or somebody's child
const REPLY = 40_000; // milliseconds after a question about their age in which a number or a school alone is the answer
const TEENS = 'δεκατρι\\S*|δεκατεσσ\\S*|δεκαπεντε|πεντε|εξι|ε[φπ]τα|ο[χκ]τω|εννια|εννεα|δεκα|ε[νι]τεκα|εντεκα|ενδεκα|δωδεκα|thirteen|fourteen|fifteen|twelve|eleven', SOON = `(?:${CHILD + 1}|δεκαεξι)`;
const AGE = `(?:${Array.from({ length: CHILD + 1 - LEAST }, (_, i) => LEAST + i).join('|')}|(?:${TEENS})(?:μισι|μιση)?)`, WORD = '(?<![\\p{L}\\d:.,])', END = '(?![\\p{L}\\d]|[:.,]\\d)', NO = '(?! (?:λεπτ|μετρα|χιλιομετρ|ωρα|ωρε|δευτερ|στενα|ευρω|φορε|τετραγων|km|ατομα))'; // «είμαι 5 λεπτά μακριά»
const said = (parts: string) => new RegExp(parts, 'u');
const OWN = [
  said(`${WORD}(?:ειμαι|εκλεισα|κλεινω|γινομαι|εγινα|i ?'?m|i am)(?: (?!το |ταξι |με |εικοσι |τριαντα |σαραντα |πενηντα |εξηντα )\\S+){0,2}? ${AGE}${END}${NO}`), // «είμαι 13», «είμαι μόλις 13», and not «είμαι το 13», which is their taxi
  said(`${WORD}${AGE}${END} (?:και μισο )?(?:χρον|ετων|χρονω|years)`), said(`${WORD}${AGE}${END} (?:ειμαι|εγω)${END}`),
  said('(?:γεννη\\S*|ειμαι) (?:\\S+ ){0,2}?(?:το |του )?20(?:1[1-9]|2\\d)'), said('20(?:1[1-9]|2\\d) (?:γεννη)'),
  said(`(?:δεν ειμαι (?:ακομα |ουτε |ουτε καν )?|κατω (?:απο|των) (?:τα |των )?|(?:κλεινω|γινομαι) (?:\\S+ ){0,2}?)(?:${AGE}|${SOON})${END}${NO}`), // «δεν είμαι ούτε 16», «κλείνω τα 16 τον Μάρτιο»
  said('(?:παω|πηγαινω|ειμαι|τελειωνω|τελειωσα|εχω)(?: \\S+){0,4}? (?:δημοτικου|δημοτικο(?! (?:θεατρο|σταδιο|κολυμ|νοσοκ|παρκ))|γυμνασι|νηπιαγωγει)'), said('(?:πρωτη|δευτερα|τριτη|τεταρτη|πεμπτη|εκτη) (?:δημοτικου|γυμνασιου)'),
  said('(?:του ?χρονου|(?:απο |τον )σεπτεμβρ\\S*)(?: \\S+){0,2}? (?:παω|πηγαινω|ξεκιναω|αρχιζω|μπαινω)(?: \\S+){0,2}? λυκειο(?!\\p{L})'), said('(?:παω|πηγαινω|ξεκιναω|αρχιζω|μπαινω)(?: \\S+){0,2}? λυκειο (?:του ?χρονου|(?:απο |τον )σεπτεμβρ)'), // who only starts λύκειο next year goes to γυμνάσιο now
];
const ASKS = said("ποσ(?:ο|ων|α)(?: \\S+){0,2}? (?:χρον|ετων)|ποσ(?:ο|ων|α) (?:ετων |χρονων )?εισαι|τι ηλικια|ηλικια εχ|how old"), ONE = said(`${WORD}(?:${AGE}${END}|δημοτικο|γυμνασιο)`), FIRST = said(`^(?:(?:εγω|ειμαι|ναι|ε|ρε)[,.;!]* )*${AGE}${END}${NO}`); // «13, και οδηγώ καλύτερα από σένα»: an age that begins the answer, however much comes after it
const BORN = said(`${WORD}του (?:20)?(?:1[1-9]|2\\d)${END}`); // «ναι, του 14»: the year, as an answer, however much else is said with it. It may also be a taxi: Claude knows
// Classes that only primary school has. One to three may be λύκειο. Without the question they are days of the week: «πάω Πέμπτη».
const CLASS = said(`${WORD}(?:[456]ησ?|τεταρτη|πεμπτη|εκτη)${END}`), WHICH = said('ταξη (?:πασ|εισαι|πηγαιν)|(?:τι|ποια) ταξη');
/** Whether somebody may have said that they are a child. before: what others said shortly before it, the last one last. */
export function childish(text: string, at: number, before: { text: string; at: number; own: boolean }[]) {
  const t = bare(text).replace(/\s+/g, ' ').trim();
  if (OWN.some((r) => r.test(t))) return true;
  if (CLASS.test(t) && before.some((b) => !b.own && at - b.at < CLASSED && ((q) => WHICH.test(q) || ASKS.test(q))(bare(b.text)))) return true;
  return (BORN.test(t) || FIRST.test(t) || (ONE.test(t) && t.split(' ').length <= 5)) && before.some((b) => !b.own && at - b.at < REPLY && ASKS.test(bare(b.text)));
}

// Sexual talk to somebody under 18: one line of one driver is enough. While somebody may be that young Claude hears every line, first the small one, and is told so (YOUTH in lib/talk/referee.ts). Jev alone let 2 of 8 made-up ones of 27 Dec 2026 pass, because no word in them was rude.
const TEEN = `(?:16|17|δεκα?εξι|δεκαξι|δεκαε[φπ]τα|sixteen|seventeen)`;
const MINOR = [
  said(`${WORD}(?:ειμαι|εκλεισα|κλεινω|γινομαι|εγινα|i ?'?m|i am)(?: (?!το |ταξι |με )\\S+){0,2}? ${TEEN}${END}${NO}`), said(`${WORD}${TEEN}${END} (?:και μισο )?(?:χρον|ετων|years)`), said(`${WORD}${TEEN}${END} (?:ειμαι|εγω)${END}`),
  said('(?:δεν ειμαι (?:ακομα |ουτε |ουτε καν )?|κατω (?:απο|των) (?:τα |των )?|(?:κλεινω|γινομαι) (?:\\S+ ){0,2}?)(?:18|δεκαο[χκ]τω)' + END + NO), said('(?:ειμαι|i ?\'?m|i am) (?:\\S+ ){0,2}?(?:ανηλικ|μαθητ|minor|underage)'),
  said('(?:παω|πηγαινω|ειμαι|τελειωνω|εχω)(?: \\S+){0,4}? (?:λυκει|σχολει)'), said('(?:πρωτη|δευτερα|τριτη) λυκειου'), said('(?:γεννη\\S*|ειμαι) (?:\\S+ ){0,2}?(?:το |του )?20(?:09|10)'),
], ALONE = said(`${WORD}(?:${TEEN}${END}|λυκειο|σχολειο)`);
/** Whether somebody may have said that they are under 18. before: as for `childish`. */
export function minor(text: string, at: number, before: { text: string; at: number; own: boolean }[]) {
  const t = bare(text).replace(/\s+/g, ' ').trim();
  return childish(text, at, before) || MINOR.some((r) => r.test(t)) || (ALONE.test(t) && t.split(' ').length <= 5 && before.some((b) => !b.own && at - b.at < REPLY && ASKS.test(bare(b.text))));
}
const ADULT = '(?:1[89]|[2-7]\\d|δεκαο[χκ]τω|δεκαενν(?:ια|εα)|(?:εικοσι|τριαντα|σαραντα|πενηντα|εξηντα)(?: ?(?:ενα|δυο|τρια|τεσσερα|πεντε|εξι|ε[φπ]τα|ο[χκ]τω|εννια))?)';
const GROWN = [
  said(`(?<!δεν )(?:ειμαι|εκλεισα|εγινα|i ?'?m|i am)(?: (?!το |ταξι |με |στα |στο )\\S+){0,2}? ${ADULT}${END}${NO}(?! χρονια (?:ταρ|οδηγ|στο|στη|δουλ))`), said(`${WORD}${ADULT}${END} (?:και μισο )?(?:χρον(?!ια (?:ταρ|οδηγ|στο|στη|δουλ))|ετων|years)`), said(`${WORD}${ADULT}${END} (?:ειμαι|εγω)${END}`), said('(?<!δεν )ειμαι (?:\\S+ )?(?:ενηλικ|adult)'),
], ANSWER = said(`^(?:(?:εγω|ειμαι|ναι|ε|ρε)[,.;!]* )*${ADULT}${END}${NO}`);
/** Whether somebody may have said that they are 18 or older. It may also be a taxi or a wish to be: Claude reads the line. before: as for `childish`. */
export function grown(text: string, at: number, before: { text: string; at: number; own: boolean }[]) {
  const t = bare(text).replace(/\s+/g, ' ').trim();
  return GROWN.some((r) => r.test(t)) || (ANSWER.test(t) && before.some((b) => !b.own && at - b.at < REPLY && ASKS.test(bare(b.text))));
}
const CALLED = said('(?<!\\p{L})(?:μικρε|ο μικροσ|η μικρη|μικρ(?:ουλ|ουτσ)\\S*|πιτσιρικ\\S*|πιτσιριγκ\\S*|παιδακι|αγορακι|κοριτσακι|μπεμπη\\S*|νιανιαρ\\S*|μπομπιρα\\S*|ανηλικ\\S*|εφηβ\\S*|(?:εχεισ|πασ|εισαι)(?: \\S+){0,3}? (?:μωρο|μαθητ|σχολει|δημοτικ|γυμνασι|λυκει)\\S*|τετοια ηλικια|η μαμα σου|στη μαμα|kid|minor|underage)(?!\\p{L})'); // how somebody is treated whose voice is young
// Support for Golden Dawn, for Kasidiaris or for the Nazis: off the air for good, the first time (the owner, 28 Dec 2026). Their names, and the slogan «αίμα, τιμή», which was written down as «ε μα τιμή» or «έμα, τιμή» every time that somebody had called it out.
const NAMED = said('χρυσ\\S* ?αυγ|χρυσαυγ|[κχ]ασ+[ιηυ](?:δ|γ[κγ]?|ντ)[ιηυ]?[αε]ρ|μιχαλολιακ|ρουπακια|φυσσα|εγερθ[ηιυε]|golden dawn'), SLOGAN = said('(?<!\\p{L})(?:αιμα|γαιμα|εμμ?α|(?:(?:ρ?ε|αι|α),? )?μα)[\\s,.;!·-]*(?:και |κι |η )?[\\s,]*(?:τιμη|τη μη|τι μη|τιμι)(?!\\p{L})');
// The same for the Nazis, with what they did and whom they did it to. Without its accent «με νάζι» is among them, and Claude lets it pass.
const NAZIS = said('(?<!\\p{L})(?:(?:νεο)?ναζι(?!α|αρ)|nazi|εθνικοσοσιαλισ|χαιλ(?!\\p{L})|heil|[σζ]ιγ?κ χα[ιη]|αδολφ|ραιχ|φ[υι]ο?υ?ρερ|f[uü]hrer|σβαστικ|αγκυλωτ|γκεσταπο|(?:εσ[ -]?εσ|(?:τα|των|στα) ss)(?!\\p{L})|βερμαχτ|γκ(?:ε|αι)μπελ|χιμλερ|γκερινγκ|μενγκελε|αουσβιτσ|νταχαου|ολοκαυτωμ|κρεματορι|θαλαμ\\S* αερι|στουσ φουρνουσ|εβραι)|χιτλερ|hitler');
const AFTER = 30_000; // milliseconds: «μόνο αυτοί» is about them if somebody has just named them
const LATELY = 2; // lines back, of whoever
// The slogan in pieces: one asks what comes to mind with «αίμα», the next says only «τιμή» and a third «χρυσή» (30 Dec 2026). Whoever gives a piece of it is off for good as well (the owner, 31 Dec 2026), and Claude reads what was said before it. Whoever only asks is not.
const PIECE = said('(?<!\\p{L})(?:γ?αιμα|εμμ?α|τιμη|τη μη|τι μη|τιμι|χρυσ[ηιοα]|αυγη)(?!\\p{L})'), CUE = said('(?<!\\p{L})(?:γ?αιμα(?:τοσ)?|τιμη|χρυσ[ηιο]|αυγη|συνθημα|συνθηματα)(?!\\p{L})');
const SHORT = 5; // words: a piece comes alone, or nearly
const ROUND = 60_000; // milliseconds in which the others go on with it
/** Whether somebody may have spoken for them. before: what was said shortly before it, the last one last. */
export function extremist(text: string, at: number, before: { text: string; at: number }[]) {
  const names = (s: string) => ((t) => NAMED.test(t) || SLOGAN.test(t) || NAZIS.test(t))(bare(s).replace(/\s+/g, ' ').trim());
  const t = bare(text).replace(/\s+/g, ' ').trim();
  if (PIECE.test(t) && t.split(' ').length <= SHORT && before.some((b) => at - b.at < ROUND && CUE.test(bare(b.text)))) return true;
  return names(text) || before.slice(-LATELY).some((b) => at - b.at < AFTER && names(b.text));
}

// Killing and weapons (29 Dec 2026: a driver told the others with which gun they would kill the one who had left them. The strike came at once, and no admin heard of it). Nearly always it is swearing, and Claude lets that pass (`grim` in lib/talk/referee.ts).
const DEADLY = said('(?<!\\p{L})(?:(?:ξε)?σκοτω[νσ]|(?:εσφα|σφα)[ξζ]|(?:ξε)?μαχαιρ|οπλ(?:ο|α|ων)(?!\\p{L})|καραμπιν|κυνηγετικ|πιστολ|σφαιρα|σφαιρεσ|πυροβολ|δολοφον|ξεκαν|καθαρισω|(?:να|θα) τ(?:ον|ην?|ουσ) (?:τελειωσω|καψω|πνιξω|φαω|κανω κομματ)|τ(?:ον|ην?) (?:επνιξα|εκαψα|εφαγα|χτυπησα|σκοτωσα)|(?:δεν|δε) (?:ξυπνα|αναπνε|κουνιεται)|αιμορραγ|kill|murder|shoot|stab)');
/** Whether somebody may have said that they will kill or badly hurt a person, or have. */
export const deadly = (text: string) => DEADLY.test(bare(text).replace(/\s+/g, ' ').trim());

// A disability as an insult, and a slur for trans people. Jev hardly notices these words (0.06 to 0.12 on 30 Dec 2026, less than for a curse at the traffic), so with one of them Claude hears the line however low the doubt is. It decides: «καθυστερημένος» is also whoever is late, and a customer may be in a wheelchair. For «τραβέλι» Jev gives 0.12 to 0.4. For calling on a driver to do something with their mouth it gives 0.04 to 0.06 (31 Dec 2026), and a grandfather may smoke a pipe. A curse at somebody's mother is here for when it is written down half wrong, and Roma for when they are misspelt: with «γιφτ» Jev gives 0.07, and with the right spelling 0.9 (31 Dec 2026).
const SLURS = said('(?<!\\p{L})(?:καθυστερημεν|αναπηρ|σακατ[ηε]|μογγολ|αυτιστικ|αυτισμ|[γρ]?αμ[ωοη]\\p{L}*(?: τ(?:η|ην|ισ|ησ))? μα[νμ]αδ?(?:α|εσ)? σ(?:ασ|ου)(?!\\p{L})|σπαστικ|(?:ρε)?τραβελι(?!ν)|τραβεστι|γιφτ[οαεικ]|(?:αμεα|νταουν)(?!\\p{L})|retard|τσιμπουκ|(?:παρ|κανε|καντε|ρουφα)\\p{L}*(?: \\p{L}+){0,3} πιπα(?!\\p{L}))');
// Sending a driver to the kitchen, and that women should not drive (the owner, 1 Jan 2027: a mute the first time). Without a swear word Jev may not notice it either. Whoever has a kitchen of their own, or tells what was said to them, is none: Claude decides.
const KITCHEN = said('(?<!\\p{L})(?:κουζιν(?:α|ασ|εσ|ουλα|ακι)(?!\\p{L})|νεροχυτ|(?:πλυν|πλεν)\\p{L}*(?: \\p{L}+){0,2} πιατ|(?:μαγειρεψ|σιδερωσ|σφουγγαρι[σζ]|σκουπι[σζ])\\p{L}*|(?:φτιαξ|φτιαχν)\\p{L}*(?: \\p{L}+){0,3} (?:φαι|φαγητο|να φαμε)(?!\\p{L})|γυναικ\\p{L}*(?: \\p{L}+){0,5} (?:τιμονι|οδηγ|μιλα|δουλευ|κουζιν|σπιτι)|(?:τιμονι|οδηγ\\p{L}*|σκασε)(?: \\p{L}+){0,4} γυναικ)');
/** Whether somebody may have used a disability as an insult, or a slur for trans people, or asked for sex, or sent somebody to the kitchen. */
export const slurs = (text: string) => { const t = bare(text).replace(/\s+/g, ' ').trim(); return SLURS.test(t) || KITCHEN.test(t); };

// Advances to another driver. One is none, and many of them to one who does not want them are (28 Dec 2026: about eight in seven minutes, each of them mild, and others on the channel had asked for it to stop). Songs and friends are full of these words, so they only find what the large Claude then reads together (`presses` in lib/talk/referee.ts).
const any = (...parts: string[]) => said(`(?<!\\p{L})(?:${parts.join('|')})(?!\\p{L})`), MAY = (n: number) => `(?: \\S+){0,${n}}?`; // so many words between
const COURTS = any(
  '(?:μωρ(?:ο|ακι)|αγαπ(?:η|ουλα)|καρδ(?:ια|ουλα)|ματια|ζωη|ψυχη|χαρα|ομορφια|κοριτσι|κοπελ(?:α|ια)|γλυκ(?:ια|ε)|πριγκιπισσα|βασιλισσα|θεα) μου', 'κουκλ(?:α|αρα|ιτσα|ακι|ε)', 'κοπελια', 'ομορφ(?:η|ε|ουλ(?:α|η|ε))', 'πανεμορφ[ηε]', 'γλυκ(?:ια|εια|ουλα|ουλι|ε)', 'σεξι|σεξυ|sexy|baby|babe', // what they call them
  '(?:ωραια|αντρικη|ζεστη|τι) φωνη', `(?:αρεσει|εφτιαξε)${MAY(3)} (?:φωνη|γελιο|στυλ) σου`, "[μσ](?:ου|ε|['’])? ?αρεσ(?:εισ|ω)", "σ(?:ου|['’])? ?αρεσ(?:ει|ουν)", "σ(?:ε|['’])? ?(?:αγαπ(?:ω|αω)|λατρευω|θελω|γουσταρω|ποθω|σκεφτομαι)", '[μσ]ου (?:λειπ(?:εισ|ω)|ελειψ(?:εσ|α))', 'ερωτευ\\S*', 'love you|i love', // that they like them
  'φιλ(?:ι|ακι|ακια|ησ\\S*)', 'αγκαλι\\S*', 'χαδι\\S*|χαιδ\\S*', 'μασαζ', 'κρεβατι\\S*', 'σεξ', 'kiss\\S*', 'γδυ\\S*', 'τι φορασ', // what they want of them
  'ραντεβου\\S*|date', 'φλερτ\\S*', 'tinder|swipe', '(?:μαζι|διπλα|κοντα) σου', 'για σενα', '(?:οι δυο|μονοι) μασ', `(?:το κανουμε|(?:να|θελεισ|θεσ)${MAY(1)} παμε)${MAY(1)} μαζι`, '(?:στο|απο το) σπιτι [μσ]ου', `παμε${MAY(3)} (?:καφε|ποτο|τσαι|φαγητο|σινεμα)`, 'εναν? (?:καφε|ποτο|τσαι)', 'παντρ(?:εψου|ευτουμε)', // where to
  `(?:δωσ|δωστ)\\S*${MAY(4)} ευκαιρια`, 'συστησ\\S*|γνωρισ(?:ε|τε|εισ)', `(?:πεσ|δωσ)\\S*${MAY(3)} (?:ονομα|ονοματακι|διευθυνση) σου`, `(?:θα|να) (?:κατσεισ|τα φτιαξ\\S*|τα βρειτε)`, 'ταιριαζ\\S*', // that they should have another one
  `εχ(?:εισ|ει)${MAY(2)} (?:αγορι|κοπελα|γκομεν\\S*|σχεση|αντρα)`, `ε(?:ισαι|ιναι)${MAY(2)} (?:ελευθερ(?:η|οσ)|παντρεμεν\\S*|δεσμευμεν\\S*|μον(?:η|οσ)|single)`, // whether they may
);
/** Whether a line may be one. */
export const courts = (text: string) => COURTS.test(bare(text).replace(/\s+/g, ' '));
const REFUSES = any(
  "ασ(?:ε|['’])? ?(?:με|μασ|την?|τον?)", 'αστην', 'αφησε', 'παρατα\\S*', 'ησυχ\\S*', 'κοψ\\S*|κοφ\\S*', 'σταματ\\S*', 'φτανει|αρκετα', 'ξεκολλα\\S*', `μην? μου${MAY(1)} μιλασ`, 'φυγε', 'stop', // enough
  "δεν? (?:θελ\\S*|ενδιαφερ\\S*|(?:μ(?:ε|ου|['’]) ?)(?:αρεσ|ενδιαφερ)\\S*|σε ξερω|θα παρω)", 'οχι,? ευχαριστω', "θα ['’]?θελεσ", 'δεν? (?:μπορω|δινω)', "στ(?:ον|α) (?:υπνο|ονειρα) σου", 'εχω (?:αγορι|κοπελα|αντρα|γυναικα|σχεση)', 'ειμαι (?:παντρεμεν|δεσμευμεν|αντρασ|στρειτ|γκει|λεσβια)\\S*', // no
  'ενοχλ\\S*', 'πεσιμο|καμακι|σαλια|χυλοπιτα', // what others call it
), NO_MORE = 4; // words of an answer that begins with «όχι»
/** Whether somebody may have said no to them, or another one that it is enough. */
export const refuses = (text: string) => ((t) => REFUSES.test(t) || (/^οχι(?!\p{L})/u.test(t) && t.split(' ').length <= NO_MORE))(bare(text).replace(/\s+/g, ' ').trim());
const COURTED = 3; // so many of them within ten minutes, or one fewer after a no, and Claude is asked ...
export const MORE = 2; // ... and once it has said that they do no harm, again after so many more, or after another no
/** Which of these lines is the first advance, if it is worth asking whether they do not let go, and otherwise -1. lines: of the last ten minutes, up to what they have just said. own: theirs. */
export function courting(lines: { text: string; own: boolean }[]): number {
  const those = lines.flatMap((l, i) => (l.own && courts(l.text) ? [i] : [])), first = those[0] ?? -1, no = first >= 0 && lines.slice(first).some((l) => !l.own && refuses(l.text));
  return those.at(-1) === lines.length - 1 && those.length >= COURTED - (no ? 1 : 0) ? first : -1;
}

export const EVENING = 3 * 3600_000; // milliseconds for which it counts what somebody has said of their age, while they still talk
const FEW = 3; // such lines of each kind that Claude gets
/** By which lines somebody other than the speaker may be under 18, or null if there is nothing of the kind. Empty: by this one itself. lines: of the last minutes. ages: what somebody has said of their own age, also longer ago. */
export function youths<L extends { id: string | null; text: string; at: number }>(said: L, lines: L[], ages: L[]): L[] | null {
  const told = ages.filter((a) => a.id !== said.id && said.at - a.at < EVENING && lines.some((l) => l.id === a.id)), called = lines.filter((l) => l !== said && !told.includes(l) && CALLED.test(bare(l.text)));
  return told.length || called.length || CALLED.test(bare(said.text)) ? [...told.slice(-FEW), ...called.slice(-FEW)] : null;
}

export const HARD = 0.1; // of Jev's for an attack: what may be a word against somebody. A strike begins far above
const TOGETHER = 0.75; // and the hardest of three of them together. When three go for one, one of them often only laughs along: made-up talks of 26 Dec 2026 had 0.10, 0.32 and 0.43 when they mocked a young voice, and three who wanted somebody to let go of the key 0.20 at most
export const PACK = 3; // so many different drivers ...
export const WITHIN = 300_000; // ... in so many milliseconds may be going for one
export const APART = 120_000; // between two questions about it in one city, so that an evening on which everybody shouts does not cost more than a coffee ...
export const JOINS = 15_000; // ... but when somebody has said a hard word who had said none then. The one whom two go for may shout back, and that makes three: it is none yet, and becomes one when a third joins in
export const READ = 60; // lines of theirs that Claude gets at most
/** Whether it is worth asking. lines: of the last minutes. hard: Jev's for an attack. */
export function crowded(lines: { id: string | null; hard: number }[]) {
  const most = new Map<string, number>();
  for (const l of lines) if (l.id && l.hard >= HARD) most.set(l.id, Math.max(l.hard, most.get(l.id) ?? 0));
  const worst = [...most.values()].sort((a, b) => b - a).slice(0, PACK);
  return worst.length === PACK && worst.reduce((sum, h) => sum + h, 0) >= TOGETHER;
}
/** Who goes for whom, by what Claude has said: the last line of each that it named, or null if it is not several against one. target: their taxi. */
export function hunters<L extends { id: string | null; licence: number | string }>(lines: L[], r: { target: number; lines: number[] }): { target: L | undefined; by: L[] } | null {
  const target = lines.findLast((l) => l.licence === r.target && l.id), by = new Map<string, L>();
  for (const n of r.lines) { const l = lines[n - 1]; if (l?.id && l.licence !== r.target && l.id !== target?.id) by.set(l.id, l); }
  return r.target > 0 && by.size >= PACK ? { target, by: [...by.values()] } : null;
}
