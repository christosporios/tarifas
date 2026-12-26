// The finer of the two passes: its name, its price, how long it lasts, what comes with it, and the picture on the packet that lies on its dash. All of it stands here and nowhere else.
// Only the server and the admin's pages read this, and the part of the cab that comes with the pass (src/cab/fine.js). The menu gets its words from the server: who can neither buy it nor has it receives none.
export const NAME = 'Ταρίφας Excellence';
export const CENTS = 690, HOURS = 720; // the price is the owner's choice: 5.50 until 26 December 2026 (WAS in lib/passes.ts)
export const MORE = 'Καλύτερο και πιο γρήγορο ταξί, χρυσό κομπολόι στον καθρέφτη, και στο ταμπλό ένα πακέτο τσιγάρα που δεν ανοίγει.'; // what the other one does not have
export const SOLD = 'Με καλύτερο και πιο γρήγορο ταξί, και χρυσό κομπολόι στον καθρέφτη.'; // the same on Stripe's page and on the receipt, where a packet of cigarettes would read as if we sold some
export const WITH = 'με καλύτερο ταξί, χρυσό κομπολόι και τσιγάρα στο ταμπλό', BRIEF = 'με καλύτερο ταξί'; // the same on its ticket. WITH: only for pages that were opened before there was a week and a month
export const PICTURE = '/cab/box.webp';
