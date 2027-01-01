// What people keep shop with in Volos, in the words of TRADES in src/world/signs.js. The city lives from the sea and from Πήλιο, and it has more places for τσίπουρο than any other. The looks are those of quarters.js.
import { MIKROLIMANO, PASALIMANI, PORT } from '../../world/looks.js';

/** All over town, on top of what every city has. Those with a window (w and t) say something that src/world/rooms.js has goods for. */
export const TRADES = [
  ['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ|ΤΣΙΠΟΥΡΟ – ΘΑΛΑΣΣΙΝΑ', 'κατάλογος δεν υπάρχει', 'azure cream wine blue', 'wtb', 9, '', 'didot brush slab', 'dishes'],
  ['ΙΧΘΥΟΠΩΛΕΙΟ|ΨΑΡΙΑ|ΨΑΡΙΑ ΠΑΓΑΣΗΤΙΚΟΥ', 'το μάτι του γυαλίζει', 'azure sky white', 'sb', 4, '', 'slab tight brush'],
  ['ΕΙΔΗ ΑΛΙΕΙΑΣ|ΔΟΛΩΜΑΤΑ|ΚΑΛΑΜΙΑ – ΔΟΛΩΜΑΤΑ', 'τόσο ήταν, αλήθεια', 'blue yellow azure', 'sb', 4, '', 'tight slab plain'],
  ['ΕΙΔΗ ΣΚΑΦΩΝ|ΕΞΩΛΕΜΒΙΕΣ|ΝΑΥΤΙΛΙΑΚΑ', 'πενήντα κουπιά κατόπιν παραγγελίας', 'blue white yellow', 'sb', 4, '', 'tight plain slab'],
  ['ΓΛΥΚΑ ΤΟΥ ΚΟΥΤΑΛΙΟΥ|ΓΛΥΚΑ ΠΗΛΙΟΥ|ΓΛΥΚΑ – ΜΑΡΜΕΛΑΔΕΣ', 'το κουτάλι το φέρνετε εσείς', 'wine cream leaf', 'wt', 4, 'word', 'didot brush lady'],
  ['ΦΡΟΥΤΑ ΠΗΛΙΟΥ|ΦΡΟΥΤΑ – ΦΙΡΙΚΙΑ|ΟΠΩΡΟΠΩΛΕΙΟ', 'μικρά, αλλά φιρίκια', 'leaf red yellow', 'wt', 4, 'word', 'slab brush round'],
  ['ΒΟΤΑΝΑ|ΒΟΤΑΝΑ ΠΗΛΙΟΥ|ΜΕΛΙ – ΒΟΤΑΝΑ', 'τα μάζευε και ο Χείρωνας', 'leaf cream green', 'sb', 3, '', 'didot brush'],
  ['ΠΟΔΗΛΑΤΑ|ΕΠΙΣΚΕΥΗ ΠΟΔΗΛΑΤΩΝ', 'για την παραλία, όχι για το Πήλιο', 'yellow red azure', 'wst', 3, 'word', 'tight round slab'],
  ['ΧΑΛΒΑΣ – ΓΛΥΚΑ|ΛΟΥΚΟΥΜΙΑ – ΧΑΛΒΑΔΕΣ', 'ένα για τον δρόμο', 'brown cream gold', 'wt', 2, 'word', 'didot brush slab'],
  ['ΤΕΝΤΕΣ|ΤΕΝΤΕΣ – ΟΜΠΡΕΛΕΣ', 'πουλάμε σκιά', 'orange yellow green', 'sb', 3, '', 'slab tight'],
];
/** By the look of the quarter, in place of the shops that go with it elsewhere. */
export const LOCAL = {
  // the cafés of the sea front and the streets behind them
  [PASALIMANI]: [
    ['ΚΑΦΕ|ΚΑΦΕΤΕΡΙΑ|ΕΣΠΡΕΣΟ ΜΠΑΡ', 'με θέα το τραπέζι μπροστά', 'cream teal black white', 'wtb', 12, 'cup', 'round brush thin'],
    ['ΚΑΦΕ|ΜΠΑΡ|ΚΑΦΕ ΜΠΑΡ', 'ένας καφές, τρεις ώρες', 'black gold teal', 'wtb', 8, 'word', 'thin brush round'],
    ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ|ΓΛΥΚΑ|ΠΑΓΩΤΑ', 'μια βόλτα και το κάψατε', 'rose mint cream', 'wt', 7, 'word', 'round brush lady'],
    ['ΚΑΦΕ – ΚΡΕΠΕΣ|ΓΛΥΚΑ – ΒΑΦΛΕΣ', 'ως αργά', 'yellow red orange', 'wt', 4, 'word', 'fat comic round'],
    ['ΕΝΔΥΜΑΤΑ|ΥΠΟΔΗΜΑΤΑ|ΤΣΑΝΤΕΣ', '', 'white black rose', 'wb', 7, '', 'thin lady'],
    ['ΣΑΝΔΑΛΙΑ|ΥΠΟΔΗΜΑΤΑ', 'και το ένα, αν χρειαστεί', 'cream brown azure', 'wb', 3, '', 'slab didot'],
  ],
  // where one goes for τσίπουρο: every small bottle comes with another plate
  [MIKROLIMANO]: [
    ['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ|ΤΣΙΠΟΥΡΟ – ΘΑΛΑΣΣΙΝΑ', 'με ή χωρίς;', 'azure cream wine blue', 'wtb', 16, '', 'didot brush slab', 'dishes'],
    ['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΟΥΖΕΡΙ', 'στο πέμπτο βγαίνει ο αστακός, λένε', 'cream azure brown', 'wt', 8, '', 'brush didot', 'dishes'],
    ['ΨΑΡΟΤΑΒΕΡΝΑ|ΤΑΒΕΡΝΑ', 'το ψάρι το διαλέγει η γάτα', 'azure white blue', 'wtb', 8, '', 'brush slab', 'dishes'],
  ],
  // the port and Παλαιά
  [PORT]: [
    ['ΑΚΤΟΠΛΟΪΚΑ ΕΙΣΙΤΗΡΙΑ|ΕΙΣΙΤΗΡΙΑ – ΣΠΟΡΑΔΕΣ', 'για Σκιάθο, όχι για Κολχίδα', 'blue white yellow', 'sb', 7, '', 'tight plain'],
    ['ΕΙΔΗ ΣΚΑΦΩΝ|ΣΧΟΙΝΙΑ – ΑΓΚΥΡΕΣ|ΝΑΥΤΙΛΙΑΚΑ', 'πενήντα κουπιά κατόπιν παραγγελίας', 'blue white yellow', 'sb', 8, '', 'tight slab'],
    ['ΜΗΧΑΝΟΥΡΓΕΙΟ|ΣΙΔΗΡΟΥΡΓΕΙΟ|ΛΑΜΑΡΙΝΕΣ', 'το φτιάχνουμε και πιο χοντρό', 'grey blue red', 's', 7, '', 'tight fat slab'],
    ['ΔΙΧΤΥΑ|ΕΙΔΗ ΑΛΙΕΙΑΣ', 'οι τρύπες είναι από κατασκευής', 'green yellow azure', 'sb', 5, '', 'slab tight'],
    ['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ', 'κερνάει ο διπλανός', 'cream azure wine', 'wt', 7, '', 'didot brush', 'dishes'],
  ],
};
