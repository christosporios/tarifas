// What a march in London carries, in the shape of the other cities' march.js. No street closes for one yet (closed.js), and the people of that one cause wait.
export default {
  banners: [['A PROPER COFFEE', 'NO MORE BUCKETS', 'WE ARE TERRIBLY SORRY/BUT WE ARE CROSS']],
  placards: [['DOWN/WITH/THIS', 'CAREFUL/NOW', 'I MADE/A SIGN', 'QUEUE/STARTS/HERE']],
  flags: [['#14508f', 1.42, (g) => { g.beginPath(), g.arc(0, 4, 26, 0, Math.PI), g.fill(), g.fillRect(-32, 34, 64, 5); }]],
  bigs: [(k) => { k.at(0, 1.6).lathe([[0, 0], [0.5, 0.04], [0.72, 0.5], [0.76, 0.86]], 0xf4f1ea, { rough: 0.6 }, 24); }],
  tapes: [],
};
