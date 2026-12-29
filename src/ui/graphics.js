// The graphics: what is on now, and a short list to choose from. Left alone, the game finds the best level by itself and says which one that is.
import { CHOICES, LEVEL, byCard, chosen, strains } from '../level.js';
import { el } from './bits.js';

const PHONE = CHOICES[0] === 'phone';
/** What the levels are called here: the best one of a phone is less than half of what a computer gets, and still its best. */
const NAMES = PHONE ? { phone: 'Υψηλά', light: 'Μεσαία', least: 'Χαμηλά' } : { ultra: 'Πολύ υψηλά', high: 'Υψηλά', medium: 'Μεσαία', low: 'Χαμηλά', light: 'Πολύ χαμηλά', least: 'Ελάχιστα' };
export const name = (level) => NAMES[level] ?? (PHONE ? 'Πολύ χαμηλά' : 'Ελάχιστα'), small = (level) => name(level).toLocaleLowerCase('el');

/** A graphics card as its owner knows it, out of all that the browser says about it. */
export function plain(card = '') {
  if (/SwiftShader|llvmpipe|Basic Render/.test(card)) return ''; // none at all
  const [, maker, inside] = /^ANGLE \(([^,]*), (.*)\)$/.exec(card) || [];
  return (inside ?? card)
    .replace(/^.*Renderer: /, '').replace(/^Mesa /, '')
    .replace(/,? ?(\(0x\w+\)|Direct3D.*|D3D\d.*|Unspecified Version|OpenGL.*|Vulkan.*|or similar).*$/, '').replace(/\/PCIe.*$/, '')
    .replace(/ ?\((R|TM)\)|(?<=Radeon)T\b/g, '').replace(/ +\([A-Z\d -]+\)$/, '').replace(/ GPU$/, (gpu) => (maker === 'NVIDIA' || /Laptop/.test(card) ? '' : gpu)).replace(/^(\w+) \1\b/, '$1').trim();
}
/** Laptops with a second, stronger card: Chrome on Windows takes the first one, whatever a page asks for, and only Windows can change that. */
const second = (card) => !PHONE && /Win/.test(navigator.platform) && /Intel|AMD|Radeon/.test(card) && /low|medium/.test(byCard(card));

/** What stands at a level that is too much for this machine: see strains() in level.js. */
const MARKS = ['', 'μάλλον βαριά', 'πολύ βαριά'];

/** Where one sees what is on now and chooses something else: a part of the menu (options.js). */
export class Graphics {
  /** choose(level): what happens then, null for the best that is found. details(): shows all the rest (tech.js), once the game is there. */
  constructor(choose) {
    Object.assign(this, { choose, card: '', details: null });
  }
  /** What there is on the screen: { level, share: of all the pixels that it could have, from 0 to 1, short: that it has fewer than the level asks for, fps }. The game puts its own here once it draws. */
  now() {
    return { level: LEVEL };
  }
  /** street: they are on the road, and want to know what becomes of their shift. leave(): closes the page that this stands on. */
  part(street, leave) {
    const e = el('div', 'graphics', `<h3>Γραφικά</h3><div class="chips" role="group" aria-label="Γραφικά">${[null, ...CHOICES].map((l) => `<button>${l ? name(l) : 'Αυτόματα'}<small></small></button>`).join('')}</div>
      <p><span></span>${street && this.details ? ' <button>Λεπτομέρειες</button> ' : ' '}${street ? 'Η αλλαγή ξαναφορτώνει τη σελίδα, η βάρδια σας μένει.' : ''}</p>${second(this.card) ? '<p>Έχει ο υπολογιστής και δεύτερη κάρτα γραφικών; Στα Windows, στις Ρυθμίσεις, Οθόνη, Γραφικά, δώστε στον browser σας την υψηλή απόδοση.</p>' : ''}`);
    e.querySelectorAll('.chips button').forEach((b, i) => (b.onclick = () => this.pick(i ? CHOICES[i - 1] : null, e)));
    e.querySelector('p button')?.addEventListener('click', () => (leave(), this.details()));
    this.tell(e);
    return e;
  }
  /** What is on, and what changes while it is there to be seen. */
  tell(e) {
    const { level, share = 1, short, fps } = this.now();
    e.querySelectorAll('.chips button').forEach((b, i) => {
      const to = i ? CHOICES[i - 1] : null;
      b.setAttribute('aria-pressed', to === chosen);
      b.lastChild.textContent = to ? MARKS[strains(to, { now: level, short, name: this.card })] : '';
    });
    e.querySelector('p span').textContent = `Τώρα: ${[small(level), share < 0.95 && `ανάλυση ${Math.round(share * 100)}%`, fps && `${Math.round(fps)} fps`].filter(Boolean).join(', ')}.${chosen ? ' Προτείνεται το «Αυτόματα».' : ''}`;
  }
  pick(level, e) {
    if (level !== chosen) this.choose(level);
    this.tell(e);
  }
}
/** What to say to somebody who has chosen more than the machine can do. */
export const TOO_MUCH = 'Με αυτά τα γραφικά το παιχνίδι κολλάει. Στο «Μενού», πάνω δεξιά, πατήστε «Εικόνα» και βάλτε «Αυτόματα».';
/** And when it has been taken back. */
export const GAVE_UP = (level) => `Με «${name(level)}» γραφικά το παιχνίδι κολλούσε, και γύρισαν στα «Αυτόματα». Αν τα ξαναδιαλέξετε, θα μείνουν.`;
