// The streets of Thessaloniki that are closed for a part of the day. When, and what happens there: src/game/shut.js.

/** Where: [name in the map, how one says that, from x, z, to x, z], in metres. All of them have a market once a week. */
export const MARKETS = [
  ['Κ. Γκράτσιου', 'στη Γκράτσιου', 526, -885, 468, -1049],
  ['Λιτοχώρου', 'στη Λιτοχώρου', 1825, 1182, 1586, 1350],
  ['Λυσιμάχου Καυταντζόγλου', 'στην Καυτανζόγλου', 1727, 1034, 1471, 1136],
  ['Δημητρίου Μητροπούλου', 'στη Μητροπούλου', 1426, 2605, 1913, 2536],
  ['Χαλκιδικής', 'στη Χαλκιδικής', 1351, 3022, 1302, 2586],
  ['Εμπεδοκλέους', 'στην Εμπεδοκλέους', 3186, 1778, 2715, 1540],
  ['Κίμωνος Βόγα', 'στην Κίμωνος Βόγα', 875, 3168, 936, 2834],
];
/** The days of the markets, over and over: those near the centre, where most cabs are, more often. */
export const WEEK = [0, 1, 3, 2, 0, 4, 1, 5, 0, 2, 6, 3];
/** The same for the marches, which go that way. An odd number of them, or some never have their turn: `plan` in src/game/agenda.js. */
export const MARCHES = [
  ['Εγνατία', 'στην Εγνατία', 861, 11, 481, -247],
  ['Ιωάννη Τσιμισκή', 'στην Τσιμισκή', 834, 496, 427, 168],
  ['Εγνατία', 'στην Εγνατία, στα Δικαστήρια', 193, -443, -52, -608],
  ['Νίκης', 'στη Νίκης', 99, 151, 487, 493],
  ['Ιωάννη Τσιμισκή', 'στην Τσιμισκή, στη ΔΕΘ', 1034, 666, 631, 338],
];
/** What they march for: the owner's choice of 25 December 2026. What they carry for it is in march.js. */
export const CAUSES = ['για το τέταρτο πόδι της Χαλκιδικής', 'υπέρ της μπουγάτσας με κιμά', 'για μία θέση πάρκινγκ', 'κατά της βιασύνης'];
