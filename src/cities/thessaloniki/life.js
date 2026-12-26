import { shoppers, crowd as square } from './centre.js';
import { crowd as queue } from './yannis.js';

// What stands and who is about in the streets of Thessaloniki. See ../athens/life.js. No place in here lies on Πλατεία Ελευθερίας or on the grounds of the university: nothing is put up there.
import { SHORE, TERRACES } from './seafront-plan.js';
import { MEET } from './meet.js';
import { LIFE as KALAMARIA } from './kalamaria-plan.js';

const TOWER = [649.8, 685.5]; // the Λευκός Πύργος
/** Those who look up at it from the street side, most of them through a phone: [how far round, how many metres from its middle, what they hold, pose]. */
const visitors = [[-2.35, 27, 'phone', 'hold'], [-2.28, 27.6, null], [-1.95, 25, 'phone', 'hold'], [-1.6, 28, 'zoom', 'hold'], [-1.52, 26.6, null], [-1.1, 25.5, 'phone', 'hold'], [-0.8, 26, 'phone', 'hold']]
  .map(([a, r, ...more]) => ['guest', TOWER[0] + Math.cos(a) * r, TOWER[1] + Math.sin(a) * r, a + Math.PI, ...more]);

export default {
  kept: [],
  cafes: [[-8, 48, 6], [28, 8, 5], [-32, 16, 5], [2, -30, 5], [42, -50, 7], [78, -28, 7], [70, 18, 5], [42, 52, 5], [128, -118, 4], [168, -192, 4], [165, -205, 5], [-326, -320, 6], [-197, -387, 4], [735, 209, 6], [858, 150, 5], [1081, -26, 5], [608, 471, 5], [-292, -284, 5], [477, 49, 4], [994, -816, 4], [813, -1048, 4], [1058, -1076, 3],
    [2454, 3270, 5], [715, 6143, 6], [768, 5555, 4], [-1541, -2226, 5], [-2488, -3883, 6], [-3934, -3886, 5], [50, -2193, 4], [2659, 1843, 4], [889, -5406, 4]],
  terraces: TERRACES, shore: SHORE, // along Νίκης and past the White Tower
    [2454, 3270, 5], [715, 6143, 6], [768, 5555, 4], [-1541, -2226, 5], [-2488, -3883, 6], [-3934, -3886, 5], [50, -2193, 4], [2659, 1843, 4], [889, -5406, 4], ...KALAMARIA.cafes],
  // κουλούρι Θεσσαλονίκης is sold where everybody passes in the morning
  hawkers: [[262, -345, 'koulouri'], [905, 70, 'koulouri'], [121, -496, 'koulouri'], [-890, -1160, 'koulouri'], [330, 62, 'koulouri'], [1031, 161, 'koulouri'], [-398, -803, 'koulouri'], [-60, 85, 'koulouri'], [368, -915, 'koulouri'], [1896, 2146, 'koulouri'], [660, 640, 'koulouri'], [2454, 3270, 'koulouri'], [-2488, -3883, 'koulouri'],
    [78, -62, 'brazier'], [292, 101, 'brazier'], [600, 560, 'brazier'], [950, 110, 'brazier'], [420, -230, 'brazier'], [700, 6120, 'brazier'], [20, 100, 'brazier'],
    [150, -500, 'lottery'], [-167, -704, 'lottery'], [280, -410, 'lottery'], [560, -60, 'lottery'], [-480, -860, 'lottery'], ...KALAMARIA.hawkers],
  flocks: [[-10, 30, 34], [36, -8, 24], [547, -8, 22], [618, -660, 22], [700, 672, 24], [735, 209, 16], [330, -420, 28], [1090, -40, 20], [116, -1326, 30], [608, 471, 16], [-769, -1431, 20], [715, 6143, 18], [-2488, -3883, 18], ...KALAMARIA.flocks],
  dogs: [[0, 70], [930, 40], [740, 220], [320, -390], [1100, -90], [-880, -1180], [994, -816], ...KALAMARIA.dogs],
  sleep: [314, -396], // round the statue of Venizelos, where every march begins
  posts: [{ list: visitors, x: TOWER[0], from: [TOWER[1], TOWER[1]], hours: [8.5, 21.5], many: [7, 3], steps: [] }, ...MEET],
  posts: [{ list: visitors, x: TOWER[0], from: [TOWER[1], TOWER[1]], hours: [8.5, 21.5], many: [7, 3], steps: [] }, ...KALAMARIA.posts],
  posts: [{ list: visitors, x: TOWER[0], from: [TOWER[1], TOWER[1]], hours: [8.5, 21.5], many: [7, 3], steps: [] }, queue, square, ...shoppers],
  evzones: false,
  rockets: [[430, 880, 2], [640, 1420, 2]], // from two rafts in the gulf, before the White Tower and before the new promenade
  december: null,
  xmas: {
    trees: [[36.5, -8.2, 1], ...KALAMARIA.trees], known: 1, // on Αριστοτέλους between the two hotels
    boat: null,
    nutcrackers: [[36.7, -16.6, 1], [44.3, -11.4, 1], [28.7, -5.0, 1], [36.3, 0.2, 1]],
    streets: [
      ['Ιωάννη Τσιμισκή', 430, 170, 900, 'lustre', 34, { side: 'lustre' }], ['Αγίας Σοφίας', 500, -180, 900, 'bluestar', 26, { side: 'blueflake', wire: 'blue' }],
      ['Μητροπόλεως', 250, 90, 700, 'star', 36], ['Προξένου Κορομηλά', 330, 230, 600, 'bell', 34], ['Παύλου Μελά', 570, 300, 400, 'star', 34], ['Ερμού', 200, -260, 600, 'flake', 40], ['Ελευθερίου Βενιζέλου', 60, -380, 700, 'star', 38],
      ['Ίωνος Δραγούμη', -40, -490, 600, 'bell', 44], ['Βασιλέως Ηρακλείου', 100, -220, 500, 'star', 34], ['Αλεξάνδρου Σβώλου', 760, 60, 600, 'flake', 42], ['Εθνικής Αμύνης', 800, 400, 700, 'star', 44], ['Αγίου Δημητρίου', 600, -640, 1500, 'star', 60],
      ['Ολυμπιάδος', 600, -1000, 900, 'flake', 60], ['Δελφών', 1900, 2300, 1800, 'bell', 60], ['Βασιλίσσης Όλγας', 1080, 2700, 2600, 'star', 60], ['Παπάφη', 1900, 1500, 1500, 'flake', 60], ['Βούλγαρη', 2300, 3900, 1600, 'star', 62],
      ['Κομνηνών', 800, 6100, 900, 'bell', 44], ['Μεταμορφώσεως', 900, 5700, 1200, 'star', 44], ['Αιγαίου', 1100, 6200, 1500, 'flake', 55], ['Καραολή και Δημητρίου', -2300, -3800, 1700, 'star', 50], ['Μεγάλου Αλεξάνδρου', -2300, -3600, 1200, 'bell', 50], 
    ],
    southern: [],
    own: ['lustre', 'bluestar', 'blueflake', 'blueshort', 'bluewide', 'postship', 'poststar'], // made only here: `own` in src/street/fir.js
    strolls: [[[84, -78], [286, -380], 'star'], [[340, 45], [440, -85], 'bluestar', { side: 'blueflake', wire: 'blue' }], [[-330, -318], [-255, -250], 'bell'], [[620, 470], [745, 260], 'flake'], [[790, 235], [935, 60], 'flake'], [[400, 105], [555, -8], 'bell']],
    lamps: { 'Εγνατία': 'star', 'Νίκης': 'postship', 'Μεγάλου Αλεξάνδρου': 'poststar', 'Βασιλέως Γεωργίου': 'flake', 'Στρατού': 'bell', 'Εθνικής Αντιστάσεως': 'star', 'Νικολάου Πλαστήρα': 'ship', 'Μοναστηρίου': 'flake', 'Λαγκαδά': 'star', 'Κωνσταντίνου Καραμανλή': 'flake', 'Νέα Εγνατία': 'flake' },
    own: ['lustre', 'bluestar', 'blueflake', 'blueshort', 'bluewide'], // made only here: `own` in src/street/fir.js
    strolls: [[[84, -78], [286, -380], 'star'], [[340, 45], [440, -85], 'bluestar', { side: 'blueflake', wire: 'blue' }], [[-330, -318], [-255, -250], 'bell'], [[620, 470], [745, 260], 'flake'], [[790, 235], [935, 60], 'flake'], [[400, 105], [555, -8], 'bell'], ...KALAMARIA.strolls],
    lamps: { 'Εγνατία': 'star', 'Νίκης': 'ship', 'Μεγάλου Αλεξάνδρου': 'star', 'Βασιλέως Γεωργίου': 'flake', 'Στρατού': 'bell', 'Εθνικής Αντιστάσεως': 'star', 'Νικολάου Πλαστήρα': 'ship', 'Μοναστηρίου': 'flake', 'Λαγκαδά': 'star', 'Κωνσταντίνου Καραμανλή': 'flake', 'Νέα Εγνατία': 'flake' },
    coast: {},
    wound: ['Μητροπόλεως', 'Ιωάννη Τσιμισκή', 'Παύλου Μελά', 'Αλεξάνδρου Σβώλου', 'Μεταμορφώσεως'],
    squares: [[735, 209], [608, 471], [1081, -26], [994, -816], [-326, -320], [547, 10], [552, -302], [2454, 3270], [715, 6143], [768, 5555], [-1541, -2226], [-2488, -3883], [-3934, -3886], [50, -2193], [2659, 1843], [889, -5406], [-1442, -2784], [1874, 3943], [-769, -1431]],
    plazas: [],
  },
};
