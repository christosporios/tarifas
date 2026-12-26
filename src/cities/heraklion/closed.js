// The streets of Heraklion that are closed for a part of the day. When, and what happens there: src/game/shut.js.
// Markets are the municipality's weekly λαϊκές (heraklion.gr/laikes-agores, checked 26 December 2026), each on a street
// that exists in public/heraklion/map/graph.json. The Thursday and Saturday Pateles market is a plot beside Itanou street,
// not a street, and the Friday Katsoni and Galenianou streets are short, so those are left out.

/** Where: [name in the map, how one says that, from x, z, to x, z], in metres. All of them have a market once a week. */
export const MARKETS = [
  // Monday: Σμυριλίου – Φρέντυ Γερμανού – Πατρόκλου και Κυβέλης, Καμίνια (the stretch from the corner by Φρέντυ Γερμανού up to Κυβέλης)
  ['Σμυριλίου', 'στη Σμυριλίου, στα Καμίνια', -1467, 185, -1709, 217],
  // Tuesday: Αναγεννήσεως και Αναπαύσεως, Νέα Αλικαρνασσός
  ['Αναπαύσεως', 'στην Αναπαύσεως, στη Νέα Αλικαρνασσό', 2754, 668, 2712, 139],
  // Tuesday: Ιόλης και Αριδαίας, Άγιος Ιωάννης – Μεσαμπελιές
  ['Αριδαίας', 'στην Αριδαίας, στους Μεσαμπελιές', 1484, 3324, 1182, 3454],
  // Wednesday: Παρασκευοπούλου, Μασταμπάς
  ['Παρασκευοπούλου', 'στην Παρασκευοπούλου, στον Μασταμπά', 639, 1601, -296, 1589],
  // Wednesday: Χριστομιχάλη Ξυλούρη, Δειλινά
  ['Ξυλούρη Χριστομιχ.', 'στη Χριστομιχάλη Ξυλούρη, στα Δειλινά', -1501, 1648, -2171, 1058],
  // Friday: Κωνσταντίνου Καραμανλή, Θέρισσος
  ['Καραμανλή Κων.', 'στην Καραμανλή, στη Θέρισσο', -1284, 1243, -1009, 1455],
];
/** The days of the markets, over and over: those near the centre, where most cabs are, more often. */
export const WEEK = [0, 3, 4, 1, 3, 5, 0, 2, 4, 1, 3, 5];
/** Heraklion's roads carry no marches for now (src/cities/heraklion/march.js has nothing to carry). */
export const MARCHES = [];
export const CAUSES = [];
