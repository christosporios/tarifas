// The finer of the two passes: its name, its price, how long it lasts, what comes with it, and the picture on the packet that lies on its dash. All of it stands here and nowhere else.
// Only the server and the admin's pages read this, and the part of the cab that comes with the pass (src/cab/fine.js). The menu gets its words from the server: who can neither buy it nor has it receives none.
export const NAME = 'Ταρίφας Excellence';
export const CENTS = 1690, HOURS = 720; // the price is the owner's choice: 5.50 until 26 December 2026, 6.90 until that evening, 7.90 until the next morning, and 9.90 until the night after 28 December (WAS and LAST in lib/passes.ts)
export const MORE = 'Καλύτερο και πιο γρήγορο ταξί, αναλυτικός χάρτης με όλα τα μαγαζιά, χρυσό κομπολόι στον καθρέφτη, και στο ταμπλό ένα πακέτο τσιγάρα που δεν ανοίγει.'; // what the other one does not have
export const SOLD = 'Με καλύτερο και πιο γρήγορο ταξί, αναλυτικό χάρτη με όλα τα μαγαζιά, και χρυσό κομπολόι στον καθρέφτη.'; // the same on Stripe's page and on the receipt, where a packet of cigarettes would read as if we sold some
export const WITH = 'με καλύτερο ταξί, χρυσό κομπολόι και τσιγάρα στο ταμπλό', BRIEF = 'με καλύτερο ταξί και αναλυτικό χάρτη'; // the same on its ticket. WITH: only for pages that were opened before there was a week and a month
export const ADDS = 'Και πιο γρήγορο ταξί, όλα τα μαγαζιά στον χάρτη, χρυσό κομπολόι'; // the same on its ticket where what every pass brings stands right above it (src/ui/pick.js)
export const PICTURE = '/cab/box.webp';
