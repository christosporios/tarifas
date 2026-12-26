// Which shop is behind a window, for whoever writes the board over it (signs.js), builds the wall (chunk.worker.js) and draws what is inside (shop-pictures.js, `shopRoom` in materials.js).

/** The rooms, by their place in the picture. No more than sixteen: four bits for every bay of a wall. */
export const ROOM = { empty: 0, pharmacy: 1, bakery: 2, cafe: 3, taverna: 4, grill: 5, butcher: 6, fruit: 7, clothes: 8, books: 9, hair: 10, small: 11, tools: 12, flowers: 13, market: 14, office: 15 };
/** Who has white tubes in the ceiling, a bit for each; the others have warm lamps. */
export const COLD = ['pharmacy', 'butcher', 'small', 'market', 'office'].reduce((n, k) => n | (1 << ROOM[k]), 0);
/** Who has tables on the pavement. */
export const SEATS = [ROOM.bakery, ROOM.cafe, ROOM.taverna, ROOM.grill];
/** How many bays of a ground floor find room in the four numbers a corner of a wall has for them. */
export const BAYS = 8;

/** What the sign of a shop says that has souvlaki, for it is there that a driver can have one (grills.js). */
export const PITA = /ΣΟΥΒΛ|ΨΗΤΟΠ|ΨΗΣΤ|ΟΒΕΛΙΣ|(^|[^Α-Ω])(ΓΥΡΟ|ΠΙΤΤ?ΑΣ?([^Α-Ω]|$))|ΚΑΛΑΜΑΚ|ΚΕΜΠΑΠ|ΤΥΛΙΧΤ|SOUVL|GYRO|(^|[^A-Z])PITA|KEBA[BP]|GRILL/;
/** And what it says where there is coffee, for the same reason (cafes.js). The chains need not say it. */
export const KAFE = /ΚΑΦΕ|CAFE|COFFEE|ESPRESSO|CAFFE|KAF+E|MIKEL|ΜΙΚΕΛ|STARBUCKS|^EVEREST$|^ΓΡΗΓΟΡΗΣ( ΜΙΚΡ|$)/;
// The first that fits. Without accents, in capitals: as on the boards, and names from the map are made so.
const WORDS = [
  ['pharmacy', /ΦΑΡΜΑΚΕΙ|PHARMAC/],
  ['grill', new RegExp(`${PITA.source}|ΣΟΥΤΖΟΥΚΑΚ|ΚΟΤΟΠΟΥΛ|BURGER|PIZZA|ΠΙΤΣΑ|CHICKEN`)],
  ['flowers', /(^|[^Α-Ω])ΑΝΘ[ΗΟ]|ΛΟΥΛΟΥΔ|FLOWER|ΦΥΤΑ/],
  ['bakery', /ΦΟΥΡΝ|ΑΡΤΟ|ΖΑΧΑΡΟΠ|ΓΛΥΚ|ΠΑΤΙΣΕΡΙ|ΠΑΓΩΤ|GELATO|ΛΟΥΚΟΥΜ|ΤΥΡΟΠΙΤ|ΜΠΟΥΓΑΤΣ|ΚΟΥΛΟΥΡ|ICE CREAM|BAKER|PATISS|SWEET|CAKE|CHOCO|ΣΟΚΟΛΑΤ/],
  ['fruit', /ΟΠΩΡ|ΦΡΟΥΤ|ΜΑΝΑΒ|ΛΑΧΑΝ/],
  ['butcher', /ΚΡΕΟΠ|ΚΡΕΑΤ|ΙΧΘΥ|ΠΑΣΤΟΥΡΜ|ΑΛΛΑΝΤ|BUTCHER/],
  ['taverna', /ΤΑΒΕΡΝ|ΟΥΖΕΡ|ΜΕΖΕΔ|ΟΙΝΟΜΑΓ|ΚΑΦΕΝΕΙ|ΡΑΚΑΔ|ΤΣΙΠΟΥΡ|ΜΟΥΣΑΚ|ΜΑΓΕΙΡ|ΘΑΛΑΣΣΙΝ|ΟΣΤΡΑΚ|ΕΣΤΙΑΤΟΡ|ΚΟΥΖΙΝ|ΚΟΥΤΟΥΚ|ΣΤΕΚΙ|ΣΥΛΛΟΓΟΣ|TAVERN|RESTAUR|KITCHEN|TRATTORIA|SUSHI|ASIAN|THAI|INDIAN/],
  ['cafe', new RegExp(`${KAFE.source}|BRUNCH|BRASSERIE|ΜΠΑΡ|\\bBAR\\b|COCKTAIL|SNACK|BISTRO|\\bPUB\\b|WINE`)],
  ['hair', /ΚΟΜΜ[ΩΟ]|ΚΟΥΡΕΙ|ΑΙΣΘΗΤ|\bSPA\b|HAIR|BARBER|NAIL|BEAUTY|ΔΕΡΜΑΤΟΛ|ΜΑΛΛΙΩΝ|TATTOO/],
  ['small', /ΟΠΤΙΚ|ΓΥΑΛΙ|ΚΟΣΜΗΜ|ΩΡΟΛΟΓ|ΧΡΥΣΟ|ΔΙΑΜΑΝΤ|(^|[^Α-Ω])ΑΣΗΜ|ΚΟΜΠΟΛΟΓ|ΑΡΩΜΑΤ|ΚΑΛΛΥΝΤ|ΚΕΡΑΜΙΚ|ΑΝΤΙΚΕΣ|OPTIC|JEWEL|SILVER|GALLERY|ART SPACE|ΠΑΛΑΙΟΠ|ΓΚΑΛΕΡΙ|(^|[^Α])ΚΙΝΗΤΑ|ΥΠΟΛΟΓΙΣΤ|MOBILE|COSMOTE|VODAFONE|ΓΕΡΜΑΝΟΣ|\bNOVA\b/],
  ['books', /ΒΙΒΛΙ|ΕΚΔΟΣ|ΚΟΜΙΚΣ|ΔΙΣΚΟΙ|ΒΙΝΥΛ|ΦΩΤΟΤΥΠ|ΣΧΟΛΙΚΑ|BOOK|RECORDS|ΚΙΘΑΡ|ΜΟΥΣΙΚ|ΤΥΠΟΓΡ|ΜΕΤΑΞΟΤΥΠ|ΑΦΙΣ/],
  ['tools', /ΧΡΩΜΑΤ|ΣΙΔΗΡ|ΕΡΓΑΛΕΙ|ΚΛΕΙΔ|ΗΛΕΚΤΡ[ΟΙ]|ΦΩΤΙΣΤ|ΥΔΡΑΥΛ|ΥΓΙΕΙΝ|ΑΛΟΥΜΙΝ|ΤΖΑΜ|ΝΑΥΤΙΛΙΑΚΑ ΕΙΔΗ|ΣΧΟΙΝΙ|SHIP SUPPL|ΣΚΑΦ|ΑΛΙΕΙΑΣ|YACHT|ΣΥΝΕΡΓ|ΕΛΑΣΤ|ΑΝΤΑΛΛ|ΜΟΤΟ|ΠΟΔΗΛΑΤ|ΤΑΠΕΤΣ|ΞΥΛΟΥΡΓ|ΜΗΧΑΝΟΥΡΓ|ΕΦΟΔΙΑΣΜ|ΕΠΙΣΚΕΥ|ΕΝΙΣΧΥΤ/],
  ['clothes', /ΥΠΟΔ|ΕΝΔΥΜ|ΓΥΝΑΙΚΕΙ|ΠΑΙΔΙΚΑ|ΕΣΩΡ|ΥΦΑΣΜ|ΛΕΥΚΑ ΕΙΔΗ|ΚΟΥΡΤΙΝ|ΝΥΦΙΚ|ΚΑΘΑΡΙΣΤ|ΠΛΥΝΤΗΡ|LAUNDR|ΓΟΥΝ|ΡΑΠΤΙΚ|ΒΡΑΔΥΝ|BOUTIQUE|ATELIER|MAISON|COLLECTION|FASHION|SHOE|VINTAGE|ΜΑΓΙΟ|SWIM|SURF|ΘΑΛΑΣΣΗΣ|ΔΕΡΜΑΤΙΝ|LEATHER|ΣΑΝΔΑΛ|ΣΤΟΛΕΣ|ΧΑΛΙ|ΒΑΛΙΤΣ/],
  ['market', /ΨΙΛΙΚ|ΜΑΡΚΕΤ|MARKET|ΠΑΝΤΟΠ|ΛΑΧΕΙ|ΠΡΟΓΝΩΣΤ|ΟΠΑΠ|ΣΟΥΠΕΡ|ΚΑΒΑ|ΠΟΤΑ|SOUVENIR|ΔΩΡΩΝ|ΕΝΘΥΜ|GREEK ART|ΛΑΙΚΗ|ΜΠΑΧΑΡ|MINI|ΣΚΛΑΒΕΝΙΤ|ΜΑΣΟΥΤ|\bPET\b/],
  ['office', /ΑΚΙΝΗΤ|REAL ESTATE|ΑΣΦΑΛ|ΛΟΓΙΣΤ|ΤΑΞΙΔ|TRAVEL|ΦΡΟΝΤΙΣΤ|ΓΛΩΣΣ|ΣΧΟΛΗ|ΕΙΣΙΤΗΡ|TICKET|ΠΡΑΚΤΟΡ|ΝΑΥΤΙΛΙΑΚΗ|SHIPPING|ΝΗΟΓΝ|ΣΥΝΑΛΛΑΓΜ|EXCHANGE|ΑΠΟΣΚΕΥ|LUGGAGE|ΣΥΜΒΟΛΑΙ|ΤΡΑΠΕΖ|ROOMS|ΔΩΜΑΤΙΑ|APARTM|ROOF GARDEN|HOTEL|ΞΕΝΟΔ|ΓΡΑΦΕΙ|ΙΑΤΡ|ΟΔΟΝΤ|ΚΛΙΝΙΚ|ΧΕΙΡΟΥΡΓ|DENTAL|BANK|ΔΙΚΗΓΟΡ/],
];
const pick = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];
const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
/** What a shop with these words over it has in its window; nothing if they do not say. */
export function roomOf(words) {
  const w = bare(words), hit = WORDS.find(([, re]) => re.test(w));
  return hit && ROOM[hit[0]];
}
const SOME = [ROOM.clothes, ROOM.clothes, ROOM.small, ROOM.office, ROOM.market, ROOM.books, ROOM.cafe];
/** What the shops of the map are, by `kind` in tools/build-map.mjs and tools/cities/heraklion-shops.mjs: the sorts that have goods of their own. */
const BY_KIND = { 6: ROOM.bakery, 7: ROOM.market, 8: ROOM.clothes, 9: ROOM.books, 10: ROOM.hair, 11: ROOM.tools, 12: ROOM.flowers, 13: ROOM.small, 14: ROOM.butcher, 15: ROOM.fruit };
/** The same for a shop that is on the map: what sort of place that says it is (`kind`), or else its name, or else q, a number from 0 to 1.
    0 a shop of another trade, 1 pharmacy, 2 cafe, bar or restaurant, 3 kiosk, 4 bank, office or service, 5 hotel; 6..15 as BY_KIND above. */
export const known = (name, kind, q) => (kind === 1 ? ROOM.pharmacy : kind === 4 || kind === 5 ? ROOM.office : BY_KIND[kind] ?? roomOf(name) ?? (kind === 2 ? (q < 0.7 ? ROOM.cafe : ROOM.taverna) : kind === 3 ? ROOM.market : pick(SOME, q)));
