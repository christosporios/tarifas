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
  // the machine says zero, and it costs something all the same: see FINE in check.js. How much is never said, because it depends on what the driver has
  fined: ['Μηδέν. Ο πυροσβεστήρας σας όμως έχει λήξει. Θα το γράψω.', 'Μηδέν. Μένει μόνο το παράβολο για το φύσημα.', 'Μηδέν. Μου έλειπε όμως μία κλήση για να σχολάσω.'],
  belt: ['Μηδέν. Πίσω όμως δεν φοράνε ζώνη. Πληρώνει ο οδηγός.'], // with a passenger
  smoke: ['Μηδέν αλκοόλ. Το τσιγάρο όμως στο ταξί απαγορεύεται. Θα το γράψω.'],
  meter: ['Μηδέν αλκοόλ. Το ταξίμετρο όμως τρέχει πιο γρήγορα από εσάς. Θα το γράψω.', 'Μηδέν εσείς. Το ταξίμετρό σας όμως κάτι έχει πιει. Κλήση.'], // it is one from the garage that shows too much (RIGGED in bought.js)
  pos: ['Μηδέν. Μηχάνημα για κάρτες όμως δεν βλέπω. Κλήση.', 'Μηδέν αλκοόλ, μηδέν και τα μηχανήματα για κάρτες. Θα το γράψω.'], // they have no POS
  broke: ['Θα σας έγραφα, αλλά βλέπω το ταμείο σας. Περάστε.'], // there is nothing to take
  // no test at all: a patrol car was near when the cab ran into somebody
  crash: ['Ωραίο το τρακάρισμα. Το είδαμε και από πρώτη θέση. Θα το γράψω.', 'Μπροστά στο περιπολικό βρήκατε να τρακάρετε; Κλήση.', 'Εμείς για καφέ πηγαίναμε. Μας βάλατε δουλειά. Πρόστιμο.'],
  ours: ['Τρακάρατε περιπολικό. Αυτό δεν το γράφω, το κορνιζάρω.', 'Από όλα τα αυτοκίνητα της πόλης, το δικό μας;'],
  spared: ['Κλήση θα σας έκοβα, αλλά δεν έχετε ούτε για το στιλό. Προσοχή.'], // there is nothing to take
  gone: ['Πήρα τον αριθμό! Είναι ήδη στο TAXISnet!'], // called after somebody who has not stopped
};
/** What a passenger says in the queue: [Greek, English]. */
export const QUEUE = [
  ['Ουρά για αλκοτέστ. Το ταξίμετρο γράφει, έτσι;', "A queue for the breath test. And the meter's running, isn't it?"],
  ['Αλκοτέστ έχει μπροστά. Εγώ ήπια, αλλά εγώ δεν οδηγώ.', "There's a breath test up ahead. I did have a drink. But I'm not the one driving."],
  ['Μπλόκο. Μην ιδρώνετε, εσείς μόνο καφέ πίνετε.', "A checkpoint. Don't sweat, you only ever drink coffee."],
];
