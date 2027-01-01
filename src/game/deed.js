// A cab of one's own: what it costs, what its plate may be and what can stand on its doors. Read by the page, the web and the city server, so nothing else belongs in here. The books of it are in lib/deeds.ts.

/** In euros of the game: about ten hours of driving with the last rank. */
export const PRICE = 600;
/** The longest text for the doors. What is longer could not be read from another cab. */
export const LONG = 18;
/** How many texts somebody can hand in within 24 hours. Each costs us a question, and whoever tries all evening is looking for a way round. */
export const TRIES = 10;

const SIGNS = /^[\p{Script=Greek}\p{Script=Latin}\d .,'’!;?&·-]+$/u, FIGURES = 4;
/** The same text without what nobody sees, or null if it cannot stand there: too long, other signs, or so many figures that it may be a telephone. '' is no text at all. */
export function lettering(text) {
  const is = String(text ?? '').normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim();
  if (!is) return '';
  if ([...is].length > LONG || !SIGNS.test(is) || !/[\p{L}\d]/u.test(is) || is.replace(/\D/g, '').length > FIGURES) return null;
  return is;
}

/** Why a text does not go on the doors, as lib/talk/lettering.ts says it, in words for whoever wrote it. */
export const WHY = {
  rude: 'Βρισιές και πονηρά δεν μπαίνουν στην πόρτα. Τα βλέπουν και παιδιά.',
  hate: 'Αυτό προσβάλλει ανθρώπους. Δεν μπαίνει στην πόρτα.',
  politics: 'Κόμματα και πολιτικοί δεν μπαίνουν στην πόρτα.',
  contact: 'Τηλέφωνα, λογαριασμοί και διευθύνσεις δεν μπαίνουν στην πόρτα.',
  person: 'Ονοματεπώνυμα δεν μπαίνουν στην πόρτα. Μόνο το μικρό όνομα.',
  advert: 'Διαφημίσεις δεν μπαίνουν στην πόρτα.',
  signs: `Έως ${LONG} γράμματα, ελληνικά ή λατινικά, και το πολύ ${FIGURES} ψηφία.`,
  digits: 'Τέσσερα ψηφία, και το πρώτο όχι 0.',
  name: 'Γράψτε πρώτα το όνομα ή το παρατσούκλι σας για την πόρτα.',
  barred: 'Αυτόν τον αριθμό δεν τον δίνουμε. Διαλέξτε άλλον.',
  taken: 'Αυτόν τον αριθμό τον έχει άλλο ταξί. Διαλέξτε άλλον.',
  picked: 'Την πινακίδα σας την έχετε διαλέξει ήδη.',
  many: 'Αρκετές δοκιμές για σήμερα. Ξαναδοκιμάστε αύριο.',
  shut: 'Δεν μπορείτε να γράψετε στην πόρτα. Ένα προηγούμενο κείμενο το έσβησε η διαχείριση.',
  late: 'Δεν μπορέσαμε να το ελέγξουμε. Δοκιμάστε ξανά σε λίγο.',
};

const MANY = 1024, FIRST = 1000, OF = 9000; // as in actors/plates.js, for a taxi
/** The plates that the cabs without an owner carry in a city whose taxis have these letters: the card works them out from the number of the cab. None of them is ever given to anybody. */
export const common = (letters) => Array.from({ length: MANY }, (_, i) => {
  const h = Math.imul(i + MANY + 1, 0x9e3779b1) >>> 0, m = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
  return `TA${letters[m % letters.length]}-${FIRST + (m >>> 8) % OF}`;
});
/** The four figures that somebody wants on their plate: '' if there are none yet, null if no plate can have them. */
export const figures = (said) => { const is = String(said ?? '').replace(/\s/g, ''); return !is || /^[1-9]\d{3}$/.test(is) ? is : null; };
/** Numbers of the Nazis, which nobody gets. */
export const barred = (is) => /88$|^8814$/.test(is);
export const PLATE = /^TA[ABEHZIKMNOPTYX]-[1-9]\d{3}$/;
