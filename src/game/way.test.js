// Directions are put together from recorded pieces. Everybody hears them, also those who have no pass, so nothing but the name of a street that hardly ever comes up may be missing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Sound } from './audio.js';
import { key } from './cast.js';
import { unrecorded } from './doors.js';
import { BANS } from '../cities/athens/bans.js';
import { Nav } from './nav.js';
import { PIECES, Way, called } from './way.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/${f}.json`, import.meta.url), 'utf8')), BOOK = read('voices/voices');
const nav = new Nav().read(read('map/graph'), read('map/places')), ways = new Way(nav, nav.places.famous.filter((f) => !unrecorded(f[1])).map((f) => [f[0].split(',')[0], f[1], f[2] / 10, f[3] / 10]));
ways.heed(BANS);
const s = new Sound(), all = { anna: 0, sloane: 1 };
for (const [who, i] of Object.entries(all)) {
  for (const [set, secs] of Object.entries(BOOK.secs[who])) secs.forEach((t, k) => t && s.learn(who, BOOK.lines[set][k], { url: BOOK.lines[set][k], secs: t }));
  for (const p of PIECES) s.learn(who, p[i], { url: p[i], secs: 1 });
}
/** What is heard of a line, in letters and nothing else. */
const heard = (text, who) => s.clips(text, who).map((c) => key(c.url)).join(' ').replace(/[,.;!]/g, '');

test('without a recording of it, what a street is called is left out, and the rest of the sentence is heard', () => {
  assert.equal(heard('Εδώ δεξιά στη Σταδίου, και αμέσως αριστερά.', 'anna'), 'εδώ δεξιά και αμέσως αριστερά');
  assert.equal(heard('Στο δεύτερο φανάρι, σε διακόσια μέτρα, δεξιά στην Πανεπιστημίου.', 'anna'), 'στο δεύτερο φανάρι σε διακόσια μέτρα δεξιά');
  assert.equal(heard('Όλο ευθεία στην Κηφισίας, γύρω στα χίλια πεντακόσια μέτρα.', 'anna'), 'όλο ευθεία γύρω στα χίλια πεντακόσια μέτρα');
  assert.equal(heard('Straight on along Kifisias, about 2 kilometres.', 'sloane'), 'straight on about 2 kilometres');
  assert.equal(s.clips('Κάτι που δεν το έχει πει κανείς.', 'anna').length, 0);
});

test('from anywhere to anywhere, all that a passenger says about the way is recorded', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, roads = nav.edges.filter((e) => e.main && e.cls < 5 && e.len > 20), kinds = new Set();
  /** A line without the streets in it, and in English without the place next to it, which has only ever been recorded as «Right next to». */
  const cut = (l, w) => [...w.turns.flatMap((t) => [...(t.street ?? []), ...(t.stay ?? [])]), ...(w.on ? called(w.on) : [])].reduce((t, name) => t.replace(new RegExp(`,? (στην?|στον|συνεχίζει [ηο]|along|onto|staying on) ${name.replace(/(Οδό|Πάροδο|Περιφερειακό)ς/, '$1ς?')}(?=[,.])`), ''), l).replace(/, next to .+/, '');
  for (let n = 0; n < 700; n++) {
    const [a, b] = [0, 0].map(() => roads[Math.floor(random() * roads.length)]), [x, z, dx, dz] = nav.at(a, a.len / 2, 1), [px, pz] = nav.at(b, b.len / 2, 1);
    const w = ways.plan({ x, z, h: Math.atan2(dz, dx) + (n % 5 ? 0 : Math.PI) }, { x: px, z: pz, px: px + 9, pz, e: b, s: b.len / 2, en: '' });
    if (!w) continue;
    w.turns.forEach((t) => kinds.add(t.kind));
    for (const l of [...ways.now(w), ...ways.plain(w), ...(w.turns.length ? [ways.remind(w)] : [])]) for (const [who, i] of Object.entries(all)) assert.equal(heard(l[i], who), key(cut(l[i], w)).replace(/[,.;!]/g, ''), l[i]);
  }
  assert.equal(kinds.size, 8);
});

test('the streets that come up most are heard by name, and never half a name', () => {
  const named = new Sound(), TURNS = JSON.parse(readFileSync(new URL('../../lib/turns.json', import.meta.url), 'utf8')), said = (text, who) => named.clips(text, who).map((c) => key(c.url)).join(' | ');
  for (const [who, i] of Object.entries(all)) {
    named.cast[who] = new Map(s.cast[who]);
    for (const l of TURNS) named.learn(who, l[i], { url: l[i], secs: 2, street: true });
  }
  assert.equal(said('Εδώ δεξιά στη Σταδίου, και αμέσως αριστερά.', 'anna'), 'εδώ | δεξιά στη σταδίου | και αμέσως | αριστερά');
  assert.equal(said('Στο δεύτερο φανάρι, σε διακόσια μέτρα, δεξιά στην Πανεπιστημίου.', 'anna'), 'στο δεύτερο φανάρι | σε διακόσια μέτρα | δεξιά στην πανεπιστημίου');
  assert.equal(said('Here turn right onto Stadiou, then at once turn left.', 'sloane'), 'here | turn right onto stadiou | then at once | turn left');
  assert.equal(said('Εδώ δεξιά στη Σταδίου Νέα, και αμέσως αριστερά.', 'anna'), 'εδώ δεξιά | και αμέσως | αριστερά'); // another street
  // from the middle of the city, most of them
  let seed = 3, streets = 0, heard = 0;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, roads = nav.edges.filter((e) => e.main && e.cls < 5 && e.len > 20 && Math.hypot(...nav.at(e, 0, 1).slice(0, 2)) < 1300);
  for (let n = 0; n < 250; n++) {
    const [a, b] = [0, 0].map(() => roads[Math.floor(random() * roads.length)]), [x, z, dx, dz] = nav.at(a, a.len / 2, 1), [px, pz] = nav.at(b, b.len / 2, 1);
    for (const t of ways.plan({ x, z, h: Math.atan2(dz, dx) }, { x: px, z: pz, px: px + 9, pz, e: b, s: b.len / 2, en: '' })?.turns ?? []) for (const [who, i] of Object.entries(all)) if (t.street) streets++, (heard += named.clips(ways.act(t)[i], who).some((c) => c.street) ? 1 : 0);
  }
  assert.ok(heard / streets > 0.7, `${heard} of ${streets}`);
});

test('whoever asks again at once hears only where to turn, without a name', () => {
  const plain = (at, more, w) => ways.plain({ dist: 1500, side: 1, back: false, turns: [{ at, kind: 'turn', side: -1, cls: 4, street: called(['Σέκερη', 'Sekeri']), light: false, lights: 0, nth: 0, near: ['στο Χίλτον', 'the Hilton'], ...more }], ...w });
  assert.deepEqual(plain(15), [['Εδώ αριστερά.', 'Here turn left.']]);
  assert.deepEqual(plain(300), [['Όλο ευθεία.', 'Straight on.'], ['Σε τριακόσια μέτρα αριστερά.', 'In 300 metres turn left.']]);
  assert.deepEqual(plain(210, { light: true, lights: 2 })[1], ['Στο δεύτερο φανάρι αριστερά.', 'At the second set of lights turn left.']);
  assert.deepEqual(plain(1200), [['Όλο ευθεία, γύρω στα χίλια μέτρα.', 'Straight on, about one kilometre.'], ['Μετά αριστερά.', 'Then turn left.']]);
  assert.deepEqual(plain(300, {}, { back: true }), [['Πρέπει να γυρίσουμε. Κάντε αναστροφή όπου μπορείτε.', 'We have to go back. Turn around when you can.']]);
  assert.deepEqual(plain(0, {}, { turns: [], dist: 90 }).length, 2);
});

test('a road that is not in the genitive goes into the right case, and nobody says initials', () => {
  const act = (el, en, stay) => ways.act({ kind: 'turn', side: 1, street: stay ? null : called([el, en]), stay: stay ? called([el, en]) : null });
  assert.deepEqual(act('Ιερά Οδός', 'Iera Odos'), ['δεξιά στην Ιερά Οδό', 'turn right onto Iera Odos']);
  assert.deepEqual(act('Περιφερειακός Γαλατσίου', 'Periferiakos Galatsiou')[0], 'δεξιά στον Περιφερειακό Γαλατσίου');
  assert.deepEqual(act('Περιφερειακός Γαλατσίου', 'Periferiakos Galatsiou', true)[0], 'δεξιά, συνεχίζει ο Περιφερειακός Γαλατσίου');
  assert.deepEqual(ways.line({ kind: 'back', side: 1, stay: called(['Αλεξάνδρας', 'Alexandras']), near: ['στους Αμπελοκήπους', 'Ampelokipoi'], light: true, lights: 1 }, 100), ['Στο πρώτο φανάρι κάντε αναστροφή.', 'At the first set of lights make a U-turn.']);
  assert.deepEqual(ways.by({ kind: 'turn', street: called(['Πλατεία Βαρνάβα', 'Varnava Square']), near: ['στην πλατεία Βαρνάβα', 'Varnava Square'] })[0], '');
  assert.deepEqual(act('Ν. Π. Δημητρακοπούλου', 'N. P. Dimitrakopoulou'), ['δεξιά στη Δημητρακοπούλου', 'turn right onto Dimitrakopoulou']);
  assert.deepEqual(act('Αγ. Ισιδώρου', 'Ag. Isidorou'), ['δεξιά στην Αγίου Ισιδώρου', 'turn right onto Agiou Isidorou']);
  assert.deepEqual(act('3ης Σεπτεμβρίου', 'September 3'), ['δεξιά στην 3ης Σεπτεμβρίου', 'turn right onto 3rd of September']);
  assert.deepEqual(act('Λεωφόρος Βουλιαγμένης', 'Vouliagmenis Avenue'), ['δεξιά στη Βουλιαγμένης', 'turn right onto Vouliagmenis']);
});

test('passengers say when to go down into an underpass or up a bridge', () => {
  // [where the cab comes from, where it goes, what is said]: Hamosternas from both sides, Mesogeion, Kifisias over Kapodistriou
  for (const [x, z, X, Z, kind] of [[-2862, 927, -3133, 640, 'under'], [-2905, 295, -3113, 500, 'under'], [3213, -1713, 3580, -1928, 'under'], [4793, -5110, 4805, -5360, 'bridge']]) {
    const from = nav.nearest(x, z, 60, (e) => e.main && e.cls < 3 && !e.up), to = nav.nearest(X, Z, 60, (e) => e.main && (kind === 'under' ? Math.min(...(e.up ?? [0])) < -5 : Math.max(...(e.up ?? [0])) > 5));
    const [px, pz, dx, dz] = nav.at(from.e, from.s, 1), w = ways.plan({ x: px, z: pz, h: Math.atan2(dz, dx) }, { x: to.x, z: to.z, px: to.x, pz: to.z, e: to.e, s: to.s, en: '' }), t = w?.turns.find((q) => q.kind === 'under' || q.kind === 'bridge');
    assert.equal(t?.kind, kind, `${x},${z}: ${w?.turns.map((q) => q.kind)}`);
    // whoever goes to a place on the street above does not hear of it
    const top = nav.nearest(X, Z, 60, (e) => e.main && e.cls < 5 && !e.up), above = kind === 'under' && ways.plan({ x: px, z: pz, h: Math.atan2(dz, dx) }, { x: top.x, z: top.z, px: top.x, pz: top.z, e: top.e, s: top.s, en: '' });
    if (above) assert.ok(above.turns.every((q) => q.kind !== 'under' || above.legs.some((l) => Math.min(...(l.e.up ?? [0])) < -4)));
    assert.match(ways.line(t, 200).join(), kind === 'under' ? /πάρτε την υπόγεια διάβαση.*take the underpass/ : /ανεβείτε στη γέφυρα.*go up the bridge/);
  }
});
