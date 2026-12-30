// The places of Thessaloniki that a driver finds by a clue: src/game/visits.js.
// x, z, y: the middle of the landmark and its foot, as in public/thessaloniki/map/landmarks.json. high, wide: how high it is, and how far its walls reach from the middle, in metres.
// far: from how many metres away it counts. The shift begins on Νίκης, with the White Tower at the end of the street: that is not finding it.
// The pictures are public/photo/visits/<id>.webp and, for whoever has not found it, <id>-shadow.webp. Both are taken in the game itself with its free camera (window.dbg.eye).
export const VISITS = {
  gift: 'koulouri',
  places: [
    {
      id: 'lefkos', name: 'Λευκός Πύργος', x: 650, z: 685, y: 2.4, high: 34, wide: 12, far: 160,
      clue: 'Τον έβαψαν μία φορά, πριν από εκατό και βάλε χρόνια, και του έμεινε το όνομα.',
      found: 'Λευκός δεν είναι. Αλλά ποιος θα του το πει;',
    },
    {
      id: 'kamara', name: 'Καμάρα', x: 939, z: 33, y: 21.8, high: 13, wide: 12, far: 100,
      clue: 'Όλοι λένε «στις εννιά, από κάτω». Έρχονται εννιάμισι.',
      found: 'Δεκαεπτά αιώνες όρθια, να περιμένει κάποιον που “φτάνει σε πέντε”.',
    },
    {
      id: 'ote', name: 'Πύργος του ΟΤΕ', x: 1172, z: 695, y: 9.8, high: 66, wide: 9, far: 330,
      clue: 'Παραγγέλνεις με θέα τη θάλασσα, πληρώνεις με θέα το βουνό. Και δεν κουνήθηκες από την καρέκλα.',
      found: 'Γυρίζει γύρω γύρω και βγαίνει πάλι στο ίδιο σημείο. Σαν εμένα, όταν ψάχνω πάρκινγκ.',
    },
  ],
};
