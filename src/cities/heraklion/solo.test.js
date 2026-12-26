// Heraklion in ordinary solo play: the first thing a passenger brings up and most talks are the city's own, with Cretan words,
// read on the subtitle while the city's voice pack is still a draft.
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.CITY_ID = 'heraklion'; // every test file is a process of its own
globalThis.location = new URL('http://localhost/');
const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, String(v)) };

const { told } = await import('../../game/local.js');
const { TALK } = await import('#talk');
const { TALKS, nextTalk, OWN } = await import('../../game/chat.js');
const { OPENERS, OPENERS_EN } = await import('../../game/tales.js');
const { remark, words } = await import('../../game/remarks.js');
const { Talk } = await import('../../game/talk.js');

// The Cretan words and forms advertised for Heraklion (and its food words that carry Crete into an ordinary line), in Greek and in tourist English.
const CRETAN = /μανά|μανούλα|όπα|είντα|εδά|επαέ|όξω|θωρ|γροίκ|γροικ|παράδες|γλήγορα|πράμα|με λένε|με λες|κουζουλ|μπαξές|τσικουδιά|μυζήθρα|μπουγάτσα|γυρεύ|λεύτερ|Ευχαριστώ πολλά|ΤΟΣΟ πολλά|πολλά δυνατά|πολλά καλά|πολλά ωραία|πολλά γρήγορα|“opa”|“edha”|“me lene”|“gligora”|tsikoudia/i;
const hasCretan = (text) => CRETAN.test(String(text));
const local = { p: {}, person: {} }, tourist = { p: {}, person: {}, tourist: true };
const ARRIVAL_EL = ['Ευθεία μπροστά σας', 'Πίσω σας', 'Στα δεξιά σας', 'Στα αριστερά σας'].map((s) => `Εδώ είμαστε! ${s}. Σταματήστε όπου μπορείτε.`);

/** A Talk with just enough around it for bring(), as in src/game/talk.test.js: no recording is available at all. */
function talker({ tourist: abroad = false } = {}) {
  const said = [], t = Object.create(Talk.prototype);
  const scene = { hour: 17.5, rain: 0, hot: false, speed: 8, stopped: 0, old: false, tourist: abroad, near: () => 1e9 };
  Object.assign(t, { can: { think: false, plain: true }, openers: { greek: [...OPENERS, ...TALK.openers], tourist: [...OPENERS_EN, ...TALK.openersEn], news: [] }, opened: [], learnt: performance.now() });
  t.f = { scene: () => scene, tell: (lines) => said.push(...lines) };
  t.g = { sound: { recorded: () => false }, record: { note() {} } };
  const R = { p: { voice: abroad ? 'sloane' : 'stavros' }, tourist: abroad, person: {} };
  return { t, R, said };
}

test('the first thing a passenger brings up in a draft city is the city\'s own question, read on the subtitle without needing a recording', () => {
  for (const abroad of [false, true]) {
    const { t, R, said } = talker({ tourist: abroad }), own = abroad ? TALK.openersEn : TALK.openers, seen = new Set();
    for (let i = 0; i < 40; i++) assert.equal(t.bring(R), true, `bring ${i}`);
    for (const l of said) {
      const ownLine = own.some((o) => (abroad ? o.en === l[1] : o.el === l[0]));
      assert.ok(ownLine, `not a Heraklion opener: ${l[0]} / ${l[1]}`);
      assert.ok(hasCretan(abroad ? l[1] : l[0]), `no Cretan word in the opener: ${abroad ? l[1] : l[0]}`);
      assert.equal(l[4], undefined, 'solo passengers cannot be answered: no question is counted');
      seen.add(abroad ? l[1] : l[0]);
    }
    assert.ok(seen.size >= 4, `${seen.size} different openers`);
  }
});

test('nextTalk prefers Heraklion\'s own talks, and every talk it can pick carries Cretan words after told()', () => {
  const scenes = [
    { hour: 17.5, rain: 0, hot: false, speed: 8, stopped: 0, old: false, gps: false, near: () => 1e9 },
    { hour: 8, rain: 0, hot: false, speed: 8, stopped: 0, old: false, gps: false, near: () => 1e9 },
    { hour: 23.5, rain: 0.4, hot: false, speed: 30, stopped: 0, old: false, gps: false, near: () => 1e9 },
    { hour: 14, rain: 0, hot: true, speed: 0, stopped: 20, old: true, gps: false, near: (name) => (name === 'test' ? 100 : 1e9) },
    { hour: 17.5, rain: 0, hot: false, speed: 8, stopped: 0, old: false, gps: false, near: () => 120 },
  ];
  const ownIds = new Set([...TALK.talks, ...TALK.tourist].map((t) => t.id));
  for (const abroad of [false, true]) for (const scene of scenes) {
    const c = { ...scene, tourist: abroad };
    let own = 0, cretan = 0, n = 1200;
    for (let i = 0; i < n; i++) {
      const t = nextTalk(c, []);
      assert.ok(t, 'a talk fits');
      if (ownIds.has(t.id)) own++;
      const text = t.say.map((pair) => told(pair, abroad ? tourist : local)[abroad ? 1 : 0]).join(' ');
      if (hasCretan(text)) cretan++;
    }
    assert.ok(own / n >= 0.75, `own share ${(own / n).toFixed(2)} for ${abroad ? 'tourist' : 'local'} at ${scene.hour}h / ${scene.rain} rain / ${scene.hot ? 'hot' : 'mild'}`);
    assert.ok(cretan / n >= 0.99, `Cretan share ${(cretan / n).toFixed(2)} for ${abroad ? 'tourist' : 'local'} at ${scene.hour}h / ${scene.rain} rain / ${scene.hot ? 'hot' : 'mild'}`);
  }
  assert.ok(OWN >= 0.5 && OWN < 1, 'the city preference is a weight, not the only choice');
});

test('a normal few-minute Heraklion solo ride reliably shows Cretan words, in the first chat, the talks, the arrival and the receipt', () => {
  const rides = 2000;
  let withCretan = 0, lines = 0, firstMinute = 0, shortRide = 0, cretanArrival = 0, cretanReceipt = 0;
  for (let i = 0; i < rides; i++) {
    // a normal ride: dry evening or afternoon, local passenger, no landmark in talking distance; the worst case for place-bound talks
    const scene = { hour: 17.5 + Math.random() * 3, rain: 0, hot: false, speed: 8, stopped: 0, old: Math.random() < 0.3, gps: Math.random() < 0.2, near: () => 1e9, tourist: false };
    const { t, R, said } = talker();
    assert.equal(t.bring(R), true);
    const heard = [], texts = [];
    const take = () => { const tk = nextTalk(scene, heard); assert.ok(tk); heard.push(tk.id); for (const pair of tk.say) texts.push(told(pair, local)[0]); };
    take(); // ~1 minute in: the second chat, 40-55 s after the first
    const firstMinuteHits = said.map((l) => l[0]).concat(texts).filter(hasCretan).length;
    if (firstMinuteHits > 0) firstMinute++;
    take(); // ~2.5 minutes in: the third chat, 80-95 s after the second
    const arrival = told([ARRIVAL_EL[i % 4], 'Here we are!'], local)[0];
    const id = remark({ hits: 0, stars: 5, talked: false, asks: 0, arrow: false, wet: false, tourist: false }, [], Math.random);
    const receipt = words(id, TALK);
    if (hasCretan(arrival)) cretanArrival++;
    if (hasCretan(receipt)) cretanReceipt++;
    const all = said.map((l) => l[0]).concat(texts, [arrival, receipt]);
    const hits = all.filter(hasCretan).length;
    if (hits > 0) withCretan++;
    lines += hits;
    if (said.some((l) => hasCretan(l[0])) && hasCretan(arrival)) shortRide++;
  }
  assert.ok(withCretan / rides >= 0.995, `${withCretan}/${rides} rides with a Cretan word`);
  assert.ok(firstMinute / rides >= 0.995, `${firstMinute}/${rides} rides with a Cretan word in the first chat/talk`);
  assert.ok(shortRide / rides >= 0.995, `${shortRide}/${rides} short rides (first chat and arrival only) with a Cretan word`);
  assert.equal(cretanArrival, rides, 'every arrival says «Εδά είμαστε!»');
  assert.equal(cretanReceipt, rides, 'every ordinary receipt has a Cretan word');
  const mean = lines / rides;
  assert.ok(mean >= 3, `only ${mean.toFixed(2)} Cretan lines per ride on average`);
});

test('a tourist\'s Heraklion ride reads Cretan words too, in English for the tourist voice', () => {
  const rides = 800;
  let withCretan = 0;
  for (let i = 0; i < rides; i++) {
    const { t, R, said } = talker({ tourist: true });
    assert.equal(t.bring(R), true);
    const heard = [], texts = [], scene = { hour: 18, rain: 0, hot: false, speed: 8, stopped: 0, old: false, gps: false, near: () => 1e9, tourist: true };
    for (let k = 0; k < 2; k++) { const tk = nextTalk(scene, heard); heard.push(tk.id); for (const pair of tk.say) texts.push(told(pair, tourist)[1]); }
    const all = said.map((l) => l[1]).concat(texts);
    if (all.some(hasCretan)) withCretan++;
  }
  assert.ok(withCretan / rides >= 0.995, `${withCretan}/${rides} tourist rides with a Cretan word`);
});

test('the receipt remarks and the shared small talk are said in their Cretan forms in Heraklion, and in the shared form elsewhere', () => {
  const { dialect } = TALK;
  for (const [from, to] of Object.entries(dialect)) assert.notEqual(from, to);
  // the everyday shared lines of a ride
  for (const from of [
    'Συγγνώμη, παίρνει η μάνα μου. Ναι, μαμά. Ναι, έφαγα.',
    'Είστε πολλά χρόνια στο ταξί;',
    'Το είδατε το ματς χθες;',
    'Εδώ είμαστε! Στα δεξιά σας. Σταματήστε όπου μπορείτε.',
    'Ευχαριστώ πολύ, κρατήστε τα ρέστα!',
    'Τι σας χρωστάω; Αφήστε, ξέρω.',
    'Δεν ρώτησε πουθενά τον δρόμο. Μάλλον το κάνει και στ’ αλήθεια.',
    'Έβρεχε και βρήκα ταξί. Δεν θα με πιστέψει κανείς.',
  ]) {
    assert.ok(hasCretan(dialect[from]), `not in Cretan form: ${from}`);
    assert.equal(told([from, ''], local)[0], dialect[from], from);
    assert.equal(told([from, ''], tourist)[0], from, `a tourist says the shared form: ${from}`);
    assert.equal(told([from, ''], { p: {}, person: { away: true } })[0], from, `one from away says the shared form: ${from}`);
  }
});
