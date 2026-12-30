// What stands and who is about in the streets of Katerini. See ../athens/life.js. Nothing is put up before the railway station.
export default {
  kept: [],
  cafes: [[-2, -12, 6], [87, 162, 5], [525, 243, 5], [-400, -45, 5], [-758, 20, 5], [7560, 430, 6], [6690, 3450, 5]],
  hawkers: [[-2, 0, 'koulouri'], [525, 243, 'koulouri'], [540, -400, 'koulouri'], [-740, 10, 'koulouri'], [7560, 440, 'koulouri'], [87, 162, 'brazier'], [30, 20, 'lottery']],
  flocks: [[-2, -12, 26], [87, 162, 18], [525, 243, 18], [-758, 20, 24], [126, 82, 14]],
  dogs: [[0, 10], [90, 170], [-750, 30], [520, 250], [7560, 460]],
  sleep: [-2, -12],
  posts: [],
  evzones: false,
  rockets: [[-758, 20, 44], [7600, 430, 2]], // from the park and from the pier of Παραλία. Always two: src/game/season.js
  december: null,
  xmas: {
    trees: [[-2, -12, 0.8]], known: 0, boat: null, nutcrackers: [],
    streets: [['Ειρήνης', 270, 110, 500, 'star', 36], ['Εθνικής Αντιστάσεως', 0, -250, 600, 'flake', 38], ['Σβορώνου', -450, -56, 700, 'bell', 36], ['25ης Μαρτίου', 120, 170, 500, 'star', 36]],
    southern: [], own: [], strolls: [], lamps: { '28ης Οκτωβρίου': 'star', 'Αγίας Παρασκευής': 'flake' }, coast: {}, wound: ['Ειρήνης'], squares: [[87, 162], [525, 243]], plazas: [],
  },
};
