export const VOICE: Record<string, string> = { anna: 'SXis7Zh2pKqhz6qTddlt', chrysa: '4hx4668A4ljDTKS4m5oV', stavros: '3NIJOdpOh5ailCXf4Qmi', miltiadis: 'YjbHBTWH8WkGAhNrkp0i', sloane: 'lrfe24jkwfbITko9bwYN',
  // those of London, for who is at home there: `english` in src/cities/london/talk.js
  harriet: 'aAsWcN5jdLdiYG7Hq0YL', reece: 'usSww7z4IC5Q4S27jHMg', grant: 'JT6JlLsNCIFkPtexGwcM',
  // the rare passengers, each their own: src/game/guests.js. Voices of the library, like the others, and nobody's in particular
  frapes: 'yIu7mbQog7oMPZBvUQA2', influencer: 'ZvNtavtkYB5WSlSIOcoj', airbnb: 'BbaKfkUxNfvcfAmNo76e',
  pateras: 'QpnXVbX7RkmUGDwpJh5v', astrologos: 'T6NabghTdZ1K1TRF4KuA', marathonios: 'aiLoXPalsEy9XgwZza9g', reporter: '7smwXrU3C1PfaspIIUZB', proedros: 'ejJ1ETWS2ohLMMeCu1H3', dimotis: 'TN3alZndDSA8GYZSOf3r', veteranos: '6z1Ks05MOtac6wYNh9PJ', kyprios: '3NIJOdpOh5ailCXf4Qmi',
  // and those of London. Kevin the raven, Jess's friends and her Nan have others, and only in the recordings
  sterling: 'ktrGUw7rURIQyMrQZqCu', tibbs: 'WEf7kjzKi6cxFyGIKpvg', thistlewood: 'pbVD3LqiqlzGqszOvKuT', nigel: 'dECN2Xnf13Uyw6ywmPqz', winnie: 'RU8huomG1ebFQW6nNko3',
  hector: 'fGIZlgPQ75MMlvQ6WxgY', jess: 'jUPSOpRcPt8GMPsWx5fy', spike: '0m71kiyu84bdUcKDzG0L', kalliopi: 'JrrE7QTGDmQKQuUnqk7H', faidon: 'WAiDT3LdFjZHIgDuqoqD',
  kyrios: '', // two voices, his own and his niece's on the telephone, and only in his recordings
  dionysis: '' }; // a real person's, who has given it for his recorded lines and nothing else. So its name is not here, and nobody can have it say anything new
/** Those that can be given new words to say. */
export const LIVE = Object.keys(VOICE).filter((who) => VOICE[who]);
/** They speak as one writes: «από την Αθήνα», and not «απ’ την Αθήνα». */
export const CAREFUL = new Set(['reporter', 'kyprios']); // his own lines are spelled as he says them, and «κι» is not one of his words
/** Said before the first word of whatever they say, recorded or live: eleven_v4 has no voice from Cyprus that we could find, but it can do the accent. */
export const ACCENT: Record<string, string> = { kyprios: '[thick Cypriot Greek accent] ' };
export const SPEAKS = 'eleven_v4_turbo'; // another one has to read everything anew: lib/takes.ts
export const RATE = 24000; // of the live voice, as in src/game/talk.js
