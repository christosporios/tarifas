// The famous buildings of Volos on its own map: a new map may move a street, and a recipe may grow into one.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is
const [{ LANDMARKS }, { makeHeight }, { inPublic }, { everything }, { readHeights }] = await Promise.all(['../../../tools/cities/volos-landmarks.mjs', ...['geo', 'whole', 'dividers', 'gentle'].map((f) => `../../../tools/${f}.mjs`)].map((f) => import(f)));
const only = { skip: !existsSync(inPublic('map/landmarks.json')) && 'its map is not here yet' }, SKIN = 9;
const mine = new Set(LANDMARKS.map(([name]) => name)); // the squares have recipes of their own, in volos-grounds.mjs
const list = only.skip ? [] : JSON.parse(readFileSync(inPublic('map/landmarks.json'), 'utf8')).filter((l) => mine.has(l.name));

/** Where the map has them, in metres east and south of the square of Άγιος Νικόλαος. */
const PLACES = {
  'Άγιος Νικόλαος Βόλου': [7, -2], 'Καμπαναριό του Αγίου Νικολάου': [-5, 25], 'Κινηματογράφος Αχίλλειον': [-64, 222], 'Τράπεζα της Ελλάδος Βόλου': [-112, 198], 'Δικαστικό Μέγαρο Βόλου': [-175, -357], 'Κτήριο Παπαστράτου': [114, 329], 'Άγιος Κωνσταντίνος και Ελένη Βόλου': [578, 642],
  'Σιδηροδρομικός Σταθμός Βόλου': [-1057, -405], 'Κίτρινη Αποθήκη': [-532, -713], 'Κτήριο Σπίρερ': [-731, -469], 'Πλινθοκεραμοποιείο Τσαλαπάτα': [-1509, -505], 'Μουσείο της Πόλης του Βόλου': [-1179, -376], 'Θέατρο Παλιάς Ηλεκτρικής': [-101, -541], 'Καπνοβιομηχανία Ματσάγγου': [-333, -405],
  'Δημαρχείο Βόλου': [-727, -230], 'Μέγαρο Σαραφόπουλου': [269, 266], 'Αθανασάκειο Αρχαιολογικό Μουσείο': [1040, 957], 'Μεταμόρφωση του Σωτήρος Βόλου': [-496, -371], 'Ευαγγελίστρια Νέας Ιωνίας': [-1357, -1434], 'Άγιοι Θεόδωροι Βόλου': [-1224, -435], 'Πανθεσσαλικό Στάδιο': [-1636, -2968],
  'Σιλό του λιμανιού του Βόλου': [-885, 85], 'Γερανοί του λιμανιού του Βόλου': [-835, 183], 'Τμήμα Αρχιτεκτόνων Μηχανικών': [-1604, 72], 'Σταθμός του τρένου στην Αγριά': [5542, 2406], 'Ζωοδόχος Πηγή Γορίτσας': [2364, 604], 'Άγιος Ιωάννης Πρόδρομος Μακρινίτσας': [3165, -4597],
  'Κοίμηση της Θεοτόκου Μακρινίτσας': [3384, -4673], 'Παναγία Πορταρέα': [4312, -3171],
};

test('every recipe finds its outline, and stands where the map has it', only, () => {
  assert.deepEqual(list.map((l) => l.name).sort(), [...mine].sort());
  for (const { name, x, z } of list) assert.ok(PLACES[name] && Math.hypot(x - PLACES[name][0], z - PLACES[name][1]) < 15, `${name}: ${x}, ${z}`);
});
test('none costs more than the dearest of the other cities', only, () => {
  for (const l of list) {
    // about: three triangles for each corner of a prism, two for each of a skin
    const cost = l.parts.reduce((n, [, , shape, , , , , , rings]) => n + rings.reduce((s, r) => s + (shape === SKIN ? (r.length / 3) * 2 : (r.length / 2) * 3), 0), 0);
    assert.ok(cost < 9000, `${l.name}: ${cost} triangles`);
  }
});
test('no street runs through any of them', only, () => {
  const H = makeHeight(readHeights(inPublic('map/height.bin'))), nav = everything(), found = new Set();
  for (const l of list) {
    const street = (p, room, what) => { const hit = nav.nearest(...p, 12, (e) => e.cls < 6 && !e.up); if (hit && hit.d < hit.e.hw + room) found.add(`${l.name} ${what}: ${nav.names[hit.e.name][0]} ${p.map(Math.round)}`); };
    for (const w of l.solid || []) for (let k = 0; k <= 8; k++) street([w[0] + ((w[2] - w[0]) * k) / 8, w[1] + ((w[3] - w[1]) * k) / 8], 0.3, 'wall');
    for (const [low, high, shape, , , , , , rings] of l.parts) {
      const n = shape === SKIN ? 3 : 2;
      for (const r of rings) for (let k = 0; k < r.length; k += n) {
        // whatever is more than a kerb over the ground and lower than a roof that one drives under
        const p = [l.x + r[k] / 100, l.z + r[k + n - 1] / 100], g = (H(...p) - l.y) * 100, [y0, y1] = shape === SKIN ? [r[k + 1], r[k + 1] + 31] : [low, high];
        if (y0 - g < 360 && y1 - g > 30) street(p, 0, 'part');
      }
    }
  }
  assert.deepEqual([...found], []);
});
