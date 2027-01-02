// What a passenger writes at the foot of the receipt when there was no story to write about. One dry line, by how the ride went. The server knows them by their ids (lib/share.ts).
// A city may have others of a kind, just as many: `remarks` in src/cities/<id>/talk.js.
export const REMARKS = {
  wreck: ['Μετά το πέμπτο τρακάρισμα σταμάτησα να φωνάζω.', 'Χτυπήσαμε ό,τι είχε η διαδρομή. Δεν έμεινα με την απορία.', 'Φτάσαμε. Το ταξί, όχι ολόκληρο.'],
  crash: ['Τρακάραμε μερικές φορές. Έφταιγαν πάντα οι άλλοι.', 'Έψαχνα τη ζώνη σε όλη τη διαδρομή.', 'Ο προφυλακτήρας έφτασε λίγο μετά από εμάς.'],
  tour: ['Είδα όλη την Αθήνα. Δεν την είχα ζητήσει.', 'Το αεροδρόμιο δεν το είδαμε. Όλα τα άλλα, ναι.'],
  late: ['Έφτασα. Το ραντεβού μου είχε ήδη παντρευτεί.', 'Με τα πόδια θα ήταν πιο γρήγορα. Και πιο ήσυχα.'],
  lost: ['Ρώτησα αν ξέρει τον δρόμο. Μου έδειξε το κομπολόι.', 'Χαθήκαμε. Μου είπε ότι ήταν συντόμευση.'],
  bump: ['Μικροζημιές. Για Αθήνα το λες και προσοχή.', 'Κάτι χτυπήσαμε. Δεν κατεβήκαμε να δούμε.'],
  rain: ['Έβρεχε και βρήκα ταξί. Δεν θα με πιστέψει κανείς.'],
  tourist: ['Πλήρωσα ό,τι έγραφε το ταξίμετρο. Στο ξενοδοχείο δεν με πίστεψαν.'],
  arrow: ['Το βρήκε με βέλος. Στην εποχή μου το έβρισκαν με τη μύτη.', 'Τον δρόμο τον ήξερε το βέλος. Το τιμόνι, κάπως.'],
  clean: ['Δεν ρώτησε πουθενά τον δρόμο. Μάλλον το κάνει και στ’ αλήθεια.', 'Ούτε τρακάρισμα ούτε λάθος στροφή. Κάτι δεν πάει καλά.'],
  quiet: ['Δεν μου έπιασε κουβέντα. Σπάνιο πράγμα.'],
  poor: ['Έχω μπει και σε χειρότερα. Δεν θυμάμαι πότε.'],
  plain: ['Φτάσαμε. Αυτό ζήτησα, αυτό πήρα.'],
  // of the rare passengers, each their own (guests.js). The second of hers: she paid with a story
  frapes: ['Δεν θυμάμαι να πήρα ταξί.'],
  influencer: ['Πέντε αστέρια. Το πέμπτο ήταν φίλτρο.', 'Πλήρωσα με στόρι. Πέντε αστέρια, το πέμπτο ήταν φίλτρο.'],
  airbnb: ['Ευρύχωρο πίσω κάθισμα, κοντά σε όλα. Το πρωινό δεν περιλαμβάνεται.'],
  pateras: ['Καλός οδηγός. Αν ανοίξει θέση, έχω ένα παιδί.'],
  astrologos: ['Το περίμενα.'],
  marathonios: ['Προσωπικό ρεκόρ. Η απόδειξη να μη γράφει ταξί.'],
  reporter: ['ΕΚΤΑΚΤΟ: Έφτασε ταξί. Θα έχουμε νεότερα.'],
  dimotis: ['Ευχαριστώ για την κούρσα.'],
  dionysis: ['Πέντε αστέρια. Αμετάκλητα.'],
  kyrios: ['Πήγα ως τη Σοφοκλέους για κάτι που είχα στην τσέπη.'],
  kyprios: ['Πολλά καλή κούρσα. Τζιας ήταν που τη λάθος μερκά.'],
  sterling: ['Σταματούσε σε κάθε κόκκινο. Ένιωσα σαν στο σπίτι μου.'],
  tibbs: ['Δεν γέλασα ούτε μία φορά. Ρωτήστε το καπέλο.'],
  thistlewood: ['Εννέα στα δέκα. Ο ένας βαθμός ήταν για τους αγκώνες.'],
  nigel: ['Άνετο, αν δεν έχεις ουρά.'],
  winnie: ['Ήσυχη διαδρομή. Ο Κέβιν έμαθε τρεις καινούργιες λέξεις.'],
  hector: ['Ήταν ταξί. Το κατάλαβα από το ταξίμετρο.'],
  jess: ['Καλύτερο πάρτι από τα τρία που έψαχνα.'],
  spike: ['Κάτω το σύστημα. Ζήτω το φλας.'],
  kalliopi: ['Πορτμπαγκάζ ενενήντα επί εξήντα. Το μέτρησα.'],
  faidon: ['Με πήγε στο θέατρο χωρίς να με κλαδέψει.'],
  veteranos: ['Καλό χέρι. Το φρένο το πάτησα εγώ.'],
  proedros: ['Τον ευχαριστούμε για την προσφορά του. Από αύριο αναλαμβάνει υπηρεσιακός.'],
};
/** What stands on the receipt of a driver who took a story for money: in place of it, and what it was worth. */
export const SWAP = { what: 'Πληρωμή με στόρι', seen: [['Προβολές', '3'], ['Από αυτές, η μαμά της', '1']] };
/** The words of one, by its id: «crash1». The rest is what the city has of its own (src/cities/<id>/talk.js).
 *  @param {string} id
 *  @param {Record<string, any>} [talk] */
export function words(id, { remarks = {}, dialect = {} } = {}) {
  const [, kind, n] = /^([a-z]+)(\d)$/.exec(id) || [];
  const line = (Object.hasOwn(REMARKS, kind || '') && (remarks[kind] ?? REMARKS[kind])[n]) || '';
  return dialect[line] ?? line;
}
/** Which one fits a ride. What went wrong comes before what went well, and among equals it is left to chance. not: the ids of those that were written lately.
    hits, tour, late (0.5: half as long again as expected), lost, arrow, asks, wet, tourist, stars, talked. */
export function remark({ hits = 0, tour, late = 0, lost = 0, arrow, asks = 0, wet, tourist, stars = 5, talked }, not = [], chance = Math.random) {
  const ids = (...kinds) => kinds.filter(Boolean).flatMap((k) => REMARKS[k].map((_, i) => k + i)), one = (list) => {
    const fresh = list.filter((id) => !not.includes(id)), from = fresh.length ? fresh : list;
    return from[Math.floor(chance() * from.length)];
  };
  if (hits > 5) return one(ids('wreck'));
  const bad = ids(hits > 2 && 'crash', tour && 'tour', late > 0.6 && 'late', lost && 'lost');
  if (bad.length) return one(bad);
  const fine = ids(hits && 'bump', wet && 'rain', tourist && 'tourist', arrow && 'arrow', !hits && !arrow && !asks && stars === 5 && 'clean', !talked && stars >= 4 && 'quiet');
  return one(fine.length ? fine : ids(stars < 3 ? 'poor' : 'plain'));
}
