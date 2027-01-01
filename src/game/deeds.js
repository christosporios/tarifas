// What a driver has done on the road, and how often: «Η καριέρα σας» in the menu (ui/career.js) tells them. It hears what the game notes about a shift anyway (record.js), also from whoever has the notes switched off:
// this is theirs, and goes where the rest of what they have goes (saved.js). What they did before 27 Dec 2026 our server knows from those notes (lib/career.ts), and it comes in here once, the first time that they look.

const STORE = 'tarifas-deeds';
/** What it is called, and which notes are one, by the names that lib/events.ts has for them. rare: it is not there for everybody, or not all year. It shows once somebody has done it, and is not missing before. */
export const DEEDS = {
  coffee: ['Φρέντο από καφέ', ['seller coffee']],
  souvlaki: ['Πιτόγυρο', ['seller souvlaki']],
  bougatsa: ['Μπουγάτσα', ['seller bougatsa']],
  nuts: ['Κάστανα', ['seller nuts']],
  cigar: ['Πούρα', ['seller cigar']],
  smoke: ['Τσιγάρο', ['smoke lit']],
  washer: ['Καθάρισμα παρμπρίζ', ['washer paid']],
  petrol: ['Βενζίνη', ['petrol petrol', 'petrol premium']],
  can: ['Μείνατε από βενζίνη', ['petrol can'], 'rare'],
  stand: ['Πελάτης από πιάτσα', ['stand got']],
  refuse: ['«Δεν πάω»', ['refuse left']],
  putout: ['Πελάτης που κατεβάσατε', ['putout out', 'putout star']],
  check: ['Αλκοτέστ', ['check blew', 'check fined', 'check meter']],
  ran: ['Αλκοτέστ που αποφύγατε', ['check ran']],
  market: ['Μέσα στη λαϊκή', ['market in']],
  march: ['Μέσα στην πορεία', ['march in']],
  palm: ['Μούντζα', ['palm given']],
  cross: ['Σταυρός', ['cross made']],
  air: ['Κουβέντα στον ασύρματο', ['air spoke'], 'rare'], // only for adults
  told: ['Πρώτοι με τα νέα στον ασύρματο', ['told check', 'told closed', 'told jam', 'told rank'], 'rare'],
  carols: ['Κάλαντα', ['kalanta coin'], 'rare'],
  pita: ['Βασιλόπιτα', ['pita piece', 'pita coin'], 'rare'],
  coin: ['Φλουρί', ['pita coin'], 'rare'],
  fireworks: ['Πυροτεχνήματα Πρωτοχρονιάς', ['fireworks saw'], 'rare'],
};
/** The strange things that one may see, by their theme (street/omens.js). */
export const ODD = ['aliens', 'ghosts', 'agents', 'moustache', 'cats', 'birds', 'under', 'phones', 'power', 'money', 'football', 'spray'];
const WHOLE = new Set([...Object.values(DEEDS).flatMap(([, of]) => of), ...ODD.map((t) => `omen ${t}`)]);
const USED = { smoke: 'smoke lit', palm: 'palm given', cross: 'cross made' }; // what is counted like a button

/** Which of them a note is, or nothing. The same as found() in lib/events.ts says of it, as far as it is in DEEDS or ODD: deeds.test.js looks whether it is. */
export function deed(what, m) {
  m ||= {};
  const is = {
    seller: () => m.yes && !m.left && m.ware,
    kalanta: () => m.yes && !m.left && m.coin > 0 && 'coin',
    washer: () => m.yes && !m.left && !m.missed && 'paid',
    check: () => (m.crash ? 'crash' : m.ran ? 'ran' : !m.left && !m.again && (m.meter ? 'meter' : m.fine ? 'fined' : 'blew')),
    closed: () => m.in && 'in',
    omen: () => m.theme,
    fireworks: () => 'saw',
    pita: () => m.yes && (m.coin ? 'coin' : 'piece'),
    air: () => 'spoke',
    told: () => m.what,
    board: () => m.at && 'got',
    refused: () => 'left',
    'put out': () => (m.stars ? 'star' : 'out'),
    petrol: () => !('low' in m) && (m.dry ? 'can' : m.filled && (m.finer ? 'premium' : 'petrol')),
  }[what]?.();
  const kind = { closed: m.kind === 'march' ? 'march' : 'market', board: 'stand', refused: 'refuse', 'put out': 'putout' }[what] ?? what, id = `${kind} ${is}`;
  return is && WHOLE.has(id) ? id : undefined;
}

export class Deeds {
  constructor() {
    this.did = {};
    this.whole = false; // whether what our server knows from before is in it
    try {
      const { did, whole } = JSON.parse(localStorage.getItem(STORE)) || {};
      this.did = Object.fromEntries(Object.entries(did || {}).filter(([id, n]) => WHOLE.has(id) && n > 0));
      this.whole = !!whole;
    } catch {}
  }
  /** Something happened, see Record.note(). */
  note(what, more) {
    this.add(deed(what, more));
  }
  /** Something was used, see Record.use(). */
  use(id) {
    this.add(USED[id]);
  }
  add(id) {
    if (!id) return;
    this.did[id] = (this.did[id] || 0) + 1;
    this.save();
  }
  /** What our server knows, by the same names. What happened since this is counted here is in both. */
  join(did) {
    for (const [id, n] of Object.entries(did)) if (WHOLE.has(id)) this.did[id] = Math.max(this.did[id] || 0, n);
    this.whole = true;
    this.save();
  }
  /** A new game: from here on everything counts from nothing, and nobody has to be asked. */
  forget() {
    this.did = {};
    this.whole = true;
    this.save();
  }
  save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ did: this.did, whole: this.whole }));
    } catch {}
  }
  /** What they have done: [what it is called, how often], and how much there is besides. */
  get list() {
    const all = Object.values(DEEDS).map(([name, of, rare]) => ({ name, rare, n: of.reduce((n, id) => n + (this.did[id] || 0), 0) }));
    return { done: all.filter((d) => d.n).map((d) => [d.name, d.n]), left: all.filter((d) => !d.n && !d.rare).length };
  }
  /** How many of the strange things they have seen. */
  get odd() {
    return ODD.filter((t) => this.did[`omen ${t}`]).length;
  }
}
export const deeds = new Deeds();
