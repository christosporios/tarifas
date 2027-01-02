// The parts of London with a look of their own (src/world/quarters.js). x is WEST here: src/side.js. The looks are those of the other cities, by number, and what makes them Greek is not used.
export const SOHO = 12, CHINATOWN = 13, SHOREDITCH = 14, BRIXTON = 15, CAMDEN = 16, BRICKLANE = 17, MAYFAIR = 18;
export const GREEKS = 11; // a number that no other city uses, so that none of their vines and terraces come along
const BRICK = [0x9a7a56, 0x8c6a4a, 0xa98a62, 0x7d5a40, 0xb08f68, 0x8f4a34], STUCCO = [0xf6f3ea, 0xf4efe2, 0xf8f6f0, 0xefe9da, 0xf6f3ea], STONE = [0xddd3bd, 0xd6cab0, 0xe3dac6, 0xcfc4ac];

export default [
  // Bayswater round Moscow Road and Saint Sophia
  [GREEKS, [[1700, -480], [2500, -480], [2500, 0], [1700, 0]], { palms: 0, paint: [...STUCCO, ...BRICK], awnings: [0.4, [0x1f4f8a, 0xf4f1e6, 0x1f4a36, 0x7a1f2b], true], sheets: [['ROOM TO LET', 'no parties, no uncles']], dishes: [['TODAY', 'moussaka', 'chips', 'moussaka and chips']] }],
  [CHINATOWN, [[-2060, -255], [-1830, -225], [-1830, -125], [-2060, -155]], { palms: 0, paint: [...BRICK, ...STUCCO], awnings: [0.5, [0xb3261e, 0xd6a52c, 0xb3261e], false] }],
  [SOHO, [[-2010, -640], [-1400, -540], [-1480, 10], [-1790, -95], [-1985, -130]], { palms: 0, paint: [...BRICK, ...STUCCO], awnings: [0.5, [0x1b1c20, 0x7a1f2b, 0x1f4a36, 0xe9e2d0], true], sheets: [['LATE LICENCE', 'early regrets']], dishes: [['TODAY', 'noodles', 'espresso', 'opinions']] }],
  [MAYFAIR, [[-1400, -400], [-480, -330], [-480, 560], [-1400, 200]], { palms: 0, paint: [...BRICK, ...STUCCO], awnings: [0.35, [0x15213a, 0x1f3a2c, 0x17181c], false] }],
  [BRICKLANE, [[-6260, -1600], [-5930, -1600], [-5930, -680], [-6260, -680]], { palms: 0, paint: [...BRICK, ...STUCCO], walls: 7, awnings: [0.4, [0xb3261e, 0x1f6b4a, 0xe0a52c], true], dishes: [['TODAY', 'curry', 'another curry', 'the good curry']] }],
  [SHOREDITCH, [[-6300, -2300], [-4950, -2300], [-4950, -1250], [-5930, -1250], [-5930, -1600], [-6300, -1600]], { palms: 0, paint: [...BRICK, ...STUCCO], walls: 7, awnings: [0.3, [0x1b1c20, 0xe0532f, 0xe9e2d0], false], sheets: [['POP-UP', 'popped']] }],
  [CAMDEN, [[-1500, -3900], [-900, -3900], [-900, -2900], [-1500, -2900]], { palms: 0, paint: [...BRICK, ...STUCCO], walls: 6, awnings: [0.4, [0x1b1c20, 0x6b2a7a, 0xb3261e], true] }],
  [BRIXTON, [[-3500, 4900], [-2700, 4900], [-2700, 5900], [-3500, 5900]], { palms: 0, paint: [...BRICK, ...STUCCO], walls: 7, awnings: [0.5, [0x1f8a4a, 0xe8b62c, 0xb3261e], true], dishes: [['TODAY', 'jerk chicken', 'rice & peas', 'one more patty']] }],
];
export const PAINTS = { BRICK, STUCCO, STONE };
