// What is said at an alcohol test (check.js). The web reads it too: it makes the voices.
// What the police say, by occasion: both of these voices have all of it (lib/prompts.ts), and it is always on the screen as well.
export const VOICES = ['stavros', 'miltiadis'];
export const SAY = {
  blow: ['Καλησπέρα σας. Αλκοτέστ. Φυσήξτε εδώ.', 'Καλησπέρα. Φυσήξτε στο μηχάνημα. Όχι σ’ εμένα. Στο μηχάνημα.'],
  both: ['Καλησπέρα. Μόνο ο οδηγός φυσάει. Εσείς πίσω, όχι.'], // with a passenger
  zero: ['Μηδέν. Μόνο φρέντο βγάζει. Περάστε.', 'Μηδέν. Με τέτοια πνευμόνια, κλαρίνο έπρεπε να παίζετε. Περάστε.', 'Μηδέν. Στα νεύρα όμως είστε πάνω από το όριο. Περάστε.', 'Εντάξει είστε. Πάμε, πάμε, μας κλείσατε τον δρόμο.'],
  dents: ['Μηδέν αλκοόλ. Τότε τα τρακαρίσματα πώς τα εξηγείτε; Περάστε.'],
  feast: ['Μηδέν. Μόνο μελομακάρονο δείχνει. Χρόνια πολλά.'],
  again: ['Πάλι εσείς; Περάστε, περάστε.'],
  go: ['Πάμε, πάμε, προχωράμε!'],
  ran: ['Πού πάτε; Εδώ! Αλκοτέστ!'],
};
/** What a passenger says in the queue: [Greek, English]. */
export const QUEUE = [
  ['Ουρά για αλκοτέστ. Το ταξίμετρο γράφει, έτσι;', "A queue for the breath test. And the meter's running, isn't it?"],
  ['Αλκοτέστ έχει μπροστά. Εγώ ήπια, αλλά εγώ δεν οδηγώ.', "There's a breath test up ahead. I did have a drink. But I'm not the one driving."],
  ['Μπλόκο. Μην ιδρώνετε, εσείς μόνο καφέ πίνετε.', "A checkpoint. Don't sweat, you only ever drink coffee."],
];
