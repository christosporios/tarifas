// The keys that a driver has chosen for themselves. The rest of the game only knows the usual ones: before anybody else hears of a press, it is given the code of the usual key here.
// Buttons of a controller (pad.js) press the usual keys, as nobody's finger does, and are left alone.
const STORE = 'tarifas-keys';
/** The usual key for each thing, and what it does. Whatever new key the game gets has to stand here too, or it could not be changed (keys.test.js). */
export const ACTIONS = new Map(Object.entries({
  KeyW: 'Γκάζι', KeyS: 'Φρένο και όπισθεν', KeyA: 'Αριστερά', KeyD: 'Δεξιά', ShiftLeft: 'Χειρόφρενο', KeyH: 'Κόρνα',
  Space: 'Μιλάτε στον πελάτη', KeyT: 'Πού στρίβω;', KeyR: 'Ξανά η διεύθυνση', KeyY: 'Κατεβάζετε τον πελάτη', KeyM: 'Χάρτης', KeyG: 'GPS',
  KeyQ: 'Ματιά αριστερά', KeyE: 'Ματιά δεξιά', KeyB: 'Ματιά πίσω', KeyV: 'Παράθυρο', KeyZ: 'Φλας αριστερά', KeyX: 'Φλας δεξιά',
  Comma: 'Ταχύτητα κάτω', Period: 'Ταχύτητα πάνω', KeyF: 'Τσιγάρο', KeyJ: 'Φρέντο', Digit5: 'Μούντζα', KeyK: 'Φωνές πελατών',
  KeyN: 'Ραδιόφωνο, άλλος σταθμός', Digit0: 'Κλείνει το ραδιόφωνο', Minus: 'Ραδιόφωνο πιο σιγά', Equal: 'Ραδιόφωνο πιο δυνατά',
  KeyC: 'Μιλάτε στον ασύρματο', KeyL: 'Ασύρματος, ανοίγει και κλείνει', Tab: 'Ασύρματος, άλλο κανάλι',
  KeyP: 'Στέλνετε την απόδειξη', KeyO: 'Ανοίγει τον σύνδεσμο', KeyU: 'Πλήρης οθόνη',
}));
const TYPED = { Equal: '+', Minus: '-' }, BY = { '+': 'Equal', '=': 'Equal', '-': 'Minus', _: 'Minus' }; // main.js knows these two by what is printed on them
const CAN = /^(Key[A-Z]|Digit[03-9]|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|Tab|Comma|Period|Minus|Equal|Semicolon|Quote|Bracket(Left|Right)|Backslash|IntlBackslash|Backspace|Delete|Insert|Home|End|PageUp|PageDown)$/;
export const FIXED = /^(Escape|Enter|NumpadEnter|Digit[12]|Slash|Backquote)$/;
const FIELD = 'input, textarea, select, [contenteditable]';

/** Two keys that are one to whoever presses them. */
const same = (code = '') => ({ ShiftRight: 'ShiftLeft', NumpadAdd: 'Equal', NumpadSubtract: 'Minus' })[code] || code.replace(/^Numpad(?=\d$)/, 'Digit');
const claimed = (code) => Object.keys(own).find((is) => own[is] === code);
/** What a press is for whoever has changed nothing. */
const usual = ({ code, key }) => BY[key] || (ACTIONS.has(same(code)) && !(same(code) in TYPED) ? same(code) : undefined);

let own = {}; // the usual key, and theirs instead
/** What this browser has kept. Whatever in it makes no sense is as if it were not there. */
export function recall() {
  own = {};
  try {
    for (const [is, code] of Object.entries(JSON.parse(localStorage.getItem(STORE)) || {})) if (ACTIONS.has(is) && typeof code === 'string' && CAN.test(code) && !claimed(code)) own[is] = code;
  } catch {}
  tell();
}
function save() {
  try {
    Object.keys(own).length ? localStorage.setItem(STORE, JSON.stringify(own)) : localStorage.removeItem(STORE);
  } catch {}
  tell();
}
/** The key for something, or null: another one has it. That happens when the game gets a new key which somebody had already given to something else. */
const keyOf = (is) => own[is] ?? (claimed(is) ? null : is);
/** What a press does now, as one of ACTIONS. */
export function doer(e) {
  const before = usual(e);
  return claimed(same(e.code)) ?? (before in own ? undefined : before);
}
/** Why a press cannot be chosen: the game always needs that key ('fixed'), or the browser and the computer do ('system'). */
export const refused = ({ code, key }) => (FIXED.test(code) || FIXED.test(same(code)) || key === '`' ? 'fixed' : CAN.test(same(code)) ? undefined : 'system');
/** From now on this press does it. What it did before gets the old key in exchange. */
export function choose(is, e) {
  const was = keyOf(is), other = doer(e);
  if (other === is) return;
  if (other) delete own[other], was && was !== other && (own[other] = was);
  delete own[is];
  if (usual(e) !== is) own[is] = same(e.code);
  save();
}
/** only: some of them, and not all. */
export const reset = (only) => (only ? only.forEach((is) => choose(is, { code: is })) : (own = {}), save());
/** Whether the arrows still drive, all of them. */
export const arrows = () => !Object.values(own).some((code) => code.startsWith('Arrow'));

// ---- what is printed on them
const SIGNS = { ShiftLeft: 'Shift', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', Minus: '-', Equal: '+', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', IntlBackslash: '<' };
let layout = null; // what is printed on them here, if the browser says so
const printed = (code, on) => (SIGNS[code]?.length > 1 || /^(Arrow|Digit)/.test(code) ? null : on?.get(code)?.toUpperCase()) || SIGNS[code] || code.replace(/^(Key|Digit)/, '');
const minus = (sign) => (sign === '-' ? '−' : sign);
const NAMES = new Map([...ACTIONS.keys()].map((is) => [minus(printed(is)), is]));
/** The usual name of its key. */
export const nameOf = (is) => minus(printed(is));
/** The driver's own key, for the usual one by its name: H for the horn. Several with a space between them. A name of anything else stays as it is. */
export const keyFor = (names) => String(names).split(' ').map((name) => {
  const is = NAMES.get(name);
  if (!is || (is in TYPED && !(is in own) && !claimed(is))) return name;
  return keyOf(is) ? minus(printed(keyOf(is), layout)) : '–';
}).join(' ');
/** Whatever is already on the page, see kbd in bits.js. */
const tell = () => globalThis.document?.querySelectorAll?.('[data-key]').forEach((e) => (e.textContent = keyFor(e.dataset.key)));

// ---- what is pressed
let last = null, asks = null;
/** Whether this press is one that they have changed: what the browser would do with that key has to be prevented in the street. */
export const moved = (e) => e === last;
/** The next key that is pressed is for then(press, why it cannot be), and nobody else hears of it. Esc and whatever is pressed together with Cmd, Ctrl or Alt go their usual way. there(): whether anybody is still waiting for it. null: nobody is. */
export const wait = (then, there) => (asks = then && { then, there });

const field = (e) => !!e.target?.closest?.(FIELD);
function means(e) {
  const code = same(e.code), is = claimed(code), before = usual(e), key = e.key?.length > 1 ? e.key : '';
  if (!is && !(before in own)) return null;
  return is && !(e.metaKey || e.ctrlKey || e.altKey) ? { code: is, key: TYPED[is] || key } : { code: '', key };
}
/** Before all others: whoever listens to the window after this hears of the usual keys. */
export function hear(on = window) {
  const down = new Map(), eaten = new Set(); // what each key that is down stands for, so that it lets go of the same, whatever has been chosen meanwhile. And those that were the answer to `wait`
  const stop = (e) => (e.preventDefault(), e.stopImmediatePropagation());
  on.addEventListener('keydown', (e) => {
    if (!e.isTrusted) return;
    if (!e.repeat) eaten.delete(e.code);
    else if (eaten.has(e.code)) return stop(e);
    if (asks && !asks.there()) asks = null;
    if (asks && e.key !== 'Escape' && (/^(Meta|Control|Alt)/.test(e.code) || !(e.metaKey || e.ctrlKey || e.altKey))) {
      const why = refused(e);
      if (why === 'system') e.stopImmediatePropagation(); // F5 loads the page again here too
      else eaten.add(e.code), stop(e);
      return void (e.repeat || asks.then({ code: e.code, key: e.key }, why));
    }
    if (field(e)) return;
    if (!e.repeat || !down.has(e.code)) down.set(e.code, means(e));
    give(e, down.get(e.code));
  }, true);
  on.addEventListener('keyup', (e) => {
    if (!e.isTrusted) return;
    if (eaten.delete(e.code)) return stop(e); // or a space bar would press the button that has asked
    const was = down.has(e.code) ? down.get(e.code) : field(e) ? null : means(e);
    down.delete(e.code);
    give(e, was);
  }, true);
  globalThis.navigator?.keyboard?.getLayoutMap?.().then((map) => {
    if (!/^[a-z]$/i.test(map.get('KeyA'))) return; // with Greek ones our letters are printed beside them
    layout = map;
    tell();
  }).catch(() => {});
}
/** The event itself goes on, with another code: to the browser it is still the driver's press, which full screen, sound and the microphone need. It cannot be written to, but what is defined on it hides what it had. */
function give(e, as) {
  last = as && e;
  if (as) for (const k of ['code', 'key']) Object.defineProperty(e, k, { configurable: true, value: as[k] });
}
recall();
