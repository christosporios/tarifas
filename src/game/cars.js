// The cabs that a driver can have and what can be put on them (garage.js). Read by the page and by the city server, so nothing else belongs in here.
// The order counts in every list: others are told only the places in it. New ones go to the end, and none ever leaves.

/** id: that of the real car in actors/makes.js. price: in euros of the game. A driver keeps about 28 of them from an hour of driving. tune: as TUNES in cab/drive.js, and all of them stay below the finer cab, which people pay for.
    thirst: how much petrol it needs next to the first one. pass: comes with the finer pass and goes with it, and is not for sale.
    looks: there to be looked at, and in everything else the first car, or whoever has it would earn more than the others. Nobody can have one of these yet, so the garage does not show them: Garage.has() is where that changes. */
const FIRST = { pull: 1, drag: 1, brake: 1, grip: 1, most: 41, revs: 1, noise: 1 };
export const CARS = [
  { id: 'octavia2', name: 'Skoda Octavia II', years: '2004–2013', price: 0, thirst: 1, tune: FIRST },
  { id: 'prius3', name: 'Toyota Prius', years: '2009–2015', price: 200, thirst: 0.6, tune: { pull: 1.03, drag: 0.88, brake: 1.02, grip: 1, most: 41, revs: 0.85, noise: 0.6 } },
  { id: 'octavia', name: 'Skoda Octavia III', years: '2013–2020', price: 300, thirst: 0.9, tune: { pull: 1.06, drag: 0.92, brake: 1.05, grip: 1.05, most: 41, revs: 0.95, noise: 0.88 } },
  { id: 'e211', name: 'Mercedes E (W211)', years: '2002–2009', looks: true, price: 0, thirst: 1, tune: FIRST },
  { id: 'e212', name: 'Mercedes E (W212)', years: '2009–2016', looks: true, price: 0, thirst: 1, tune: FIRST },
  { id: 'e213', name: 'Mercedes E (W213)', years: '2016–2023', pass: true, price: 0, thirst: 1, tune: null },
  { id: 'e214', name: 'Mercedes E (W214)', years: '2023–', looks: true, price: 0, thirst: 1, tune: FIRST },
  { id: 'modely', name: 'Tesla Model Y', years: '2020–', looks: true, price: 0, thirst: 1, tune: FIRST },
  { id: 'bmw5g30', name: 'BMW 5 (G30)', years: '2017–2020', looks: true, price: 0, thirst: 1, tune: FIRST },
];
/** The car that comes with the pass. */
export const GIFT = 'e213';
/** Whether one can choose among cars in the garage. Not yet: it opens with what goes on the cab, and the cars come later. Until then everybody is in the first one, or with the finer pass in GIFT. */
export const CHOICE = false;
/** Those that stand in the garage. */
export const SHOWN = CARS.filter((c) => !c.looks);
/** What can be put on, or in. The first of each costs nothing and is what every cab comes with. Once it is paid for it is the driver's, and goes on any of their cabs. seen: from outside, by others as well. A fourth word: nobody can buy it, and only who has that from us (GIFTS in bought.js) sees that it is there; one with a price was for sale before, and whoever paid for it then keeps it. later: not for sale yet: the glass of every cab is so dark already that nobody would see what they have paid for. */
export const FITS = {
  wheels: { name: 'Ζάντες', seen: true, all: [['stock', 'Του εργοστασίου', 0], ['covers', 'Τάσια', 10], ['five', 'Πεντάκτινες', 45], ['mesh', 'Πλέγμα', 70], ['black', 'Μαύρες', 60], ['gold', 'Χρυσές', 120]] },
  sign: { name: 'Ταμπέλα', seen: true, all: [['stock', 'Η κλασική', 0], ['checks', 'Με καρό', 15], ['blue', 'Με μπλε φως', 25], ['pink', 'Με ροζ φως', 25], ['disco', 'Που αλλάζει χρώματα', 60]] },
  sticker: { name: 'Αυτοκόλλητα', seen: true, all: [['none', 'Κανένα', 0], ['stripe', 'Μαύρη ρίγα', 40], ['checks', 'Καρό στο πλάι', 60], ['waves', 'Κύματα', 200], ['meander', 'Μαίανδρος', 250], ['eyes', 'Μάτια', 320], ['flames', 'Φλόγες', 400], ['potato', 'Πατατούλης', 300, 'patatoulis'], ['wealthy', 'Wealthyhood', 0, 'wealthyhood'], ['wealthyblue', 'Wealthyhood μπλε', 0, 'wealthyhood'], ['wealthynight', 'Wealthyhood νύχτα', 0, 'wealthyhood'], ['tipsool', 'TipSoolCS', 0, 'tipsool']] },
  tint: { name: 'Τζάμια', seen: true, later: true, all: [['clear', 'Διάφανα', 0], ['smoke', 'Ελαφρύ φιμέ', 30], ['dark', 'Σκούρο φιμέ', 50]] },
  seats: { name: 'Καθίσματα', all: [['stock', 'Του εργοστασίου', 0], ['cream', 'Κρεμ', 40], ['red', 'Κόκκινα', 40], ['brown', 'Ταμπά', 40], ['blue', 'Μπλε', 40], ['beads', 'Ξύλινες χάντρες', 15]] },
  dash: { name: 'Ταμπλό', all: [['stock', 'Του εργοστασίου', 0], ['wood', 'Σαν ξύλο', 35], ['carbon', 'Σαν κάρμπον', 35], ['white', 'Λευκό', 35]] },
};
export const SEEN = Object.keys(FITS).filter((kind) => FITS[kind].seen);

export const carOf = (id) => CARS.find((c) => c.id === id);
/** One of the things of a kind: { id, name, price, gift }. */
export const fitOf = (kind, id) => { const f = FITS[kind]?.all.find((f) => f[0] === id); return f && { id: f[0], name: f[1], price: f[2], gift: f[3] }; };

/** The horns, as HORNS in bought.js has them. New ones go to the end here as well. */
export const TOOTS = ['', 'wheezy', 'limo', 'truck', 'melody'];

/** The largest number that dents have (`packed` in dents.js). It stands here because the city server needs it, and is not to start anew whenever the panel beater has other prices. */
export const LAST = 80;
/** What others are told of a cab: [car, ...SEEN, horn], all of them small whole numbers. */
export const told = ({ car, on = {}, horn = '' }) => [Math.max(0, CARS.findIndex((c) => c.id === car)), ...SEEN.map((kind) => Math.max(0, FITS[kind].all.findIndex(([id]) => id === on[kind]))), Math.max(0, TOOTS.indexOf(horn))];
/** That in words again, or null if it is nothing that anybody could have: { car, on, horn }, the last only if it is not the one of every cab. */
export function heard(code) {
  if (!Array.isArray(code) || code.length !== SEEN.length + 2 || !code.every(Number.isInteger)) return null;
  const [no, ...rest] = code, ids = SEEN.map((kind, k) => FITS[kind].all[rest[k]]?.[0]), horn = TOOTS[rest.at(-1)];
  if (!CARS[no] || ids.some((id) => !id) || horn === undefined) return null;
  return { car: CARS[no].id, on: Object.fromEntries(SEEN.map((kind, k) => [kind, ids[k]])), ...(horn && { horn }) };
}
