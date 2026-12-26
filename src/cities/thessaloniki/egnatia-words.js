// What the upright signs of Εγνατία say. tools/egnatia.mjs hangs them on the walls: the hotels where they are, the others where there is room.
/** [name, x, z]: the hotels on the street, as the map has them. */
export const HOTELS = [
  ['ARGO', -284, -802], ['IMPERIAL PLUS', -303, -758], ['ΑΙΓΑΙΟΝ', -228, -769], ['ΑΤΛΑΝΤΙΣ', -252, -723], ['EL GRECO', -205, -749], ['OLYMPIC', -194, -740], ['KASTORIA', -212, -693], ['ΗΛΥΣΙΑ', -177, -671],
  ['ΑΤΛΑΣ', -89, -616], ['MODERN REVIVAL', -38, -632], ['MINERVA PREMIER', -57, -589], ['EGNATIA PALACE', 424, -318],
];
/** [from this x, to this one, what is sold and taught there upstairs]. The wedding dresses, the furs and the gold are towards Βενιζέλου, the lessons near the university. */
export const TRADES = [
  [-420, 90, ['ΓΟΥΝΕΣ', 'ΥΦΑΣΜΑΤΑ', 'ΔΕΡΜΑΤΙΝΑ', 'ΩΡΟΛΟΓΙΑ', 'ΧΡΥΣΟΣ', 'ΡΑΦΕΙΟ', 'ΤΑΞΙΔΙΑ', 'ΕΡΓΑΛΕΙΑ', 'ΕΣΩΡΟΥΧΑ', 'ΛΕΥΚΑ ΕΙΔΗ', 'ΜΠΙΛΙΑΡΔΟ', 'ΔΙΚΗΓΟΡΟΣ']],
  [90, 560, ['ΝΥΦΙΚΑ', 'ΚΟΣΜΗΜΑΤΑ', 'ΟΠΤΙΚΑ', 'ΟΔΟΝΤΙΑΤΡΟΣ', 'ΒΑΠΤΙΣΤΙΚΑ', 'ΓΑΜΠΡΙΑΤΙΚΑ', 'ΧΡΥΣΟΣ', 'ΣΥΜΒΟΛΑΙΟΓΡΑΦΟΣ', 'ΥΠΟΔΗΜΑΤΑ', 'ΜΙΚΡΟΒΙΟΛΟΓΟΣ', 'ΠΕΡΟΥΚΕΣ', 'ΣΧΟΛΗ ΧΟΡΟΥ']],
  [560, 1040, ['ΦΡΟΝΤΙΣΤΗΡΙΟ', 'ΞΕΝΕΣ ΓΛΩΣΣΕΣ', 'ΦΩΤΟΤΥΠΙΕΣ', 'ΒΙΒΛΙΑ', 'ΣΧΟΛΗ ΟΔΗΓΩΝ', 'ΟΔΟΝΤΙΑΤΡΟΣ', 'ΔΙΣΚΟΙ', 'ΓΥΜΝΑΣΤΗΡΙΟ', 'ΩΔΕΙΟ', 'ΟΠΤΙΚΑ', 'ΤΑΤΟΥΑΖ', 'ΨΥΧΟΛΟΓΟΣ']],
];
