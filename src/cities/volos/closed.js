// The streets of Volos that are closed for a part of the day. When, and what happens there: src/game/shut.js.

/** Where: [name in the map, how one says that, from x, z, to x, z], in metres. The fruit and vegetable markets of the week as the municipality announced them for November and December 2026; it moves them every two months. */
export const MARKETS = [
  ['Μαγνήτων', 'στη Μαγνήτων', 34, -558, -490, -935],
  ['Δημάρχου Γεωργιάδου', 'στη Δημάρχου Γεωργιάδου', 427, -351, 993, 33],
  ['Γιάννη Δήμου', 'στη Γιάννη Δήμου', 527, -997, 803, -831],
  ['Αγίων Αναργύρων', 'στην Αγίων Αναργύρων', -1944, -659, -1609, -555],
  ['Ζωοδόχου Πηγής', 'στη Ζωοδόχου Πηγής, στη Νέα Δημητριάδα', 1388, 82, 1436, 300],
];
/** The days of the markets, over and over: those near the centre, where most cabs are, more often. */
export const WEEK = [0, 1, 4, 0, 2, 1, 3];
/** The same for the marches, which go that way. An odd number of them, or some never have their turn: `plan` in src/game/agenda.js. */
export const MARCHES = [
  ['Δημητριάδος', 'στη Δημητριάδος', -266, -13, 144, 255],
  ['Ιωλκού', 'στην Ιωλκού', 34, -558, -318, -48],
  ['Κωνσταντίνου Καρτάλη', 'στην Καρτάλη', 166, -540, -232, 8],
];
/** What they march for. What they carry for it is in march.js. */
export const CAUSES = ['για μία ευθεία στο Πήλιο', 'για να μη γίνει ποτέ κατάλογος στα τσιπουράδικα', 'για να γυρίσει το σανδάλι του Ιάσονα', 'για περισσότερα παγκάκια στην παραλία'];
