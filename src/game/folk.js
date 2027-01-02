// Who a follower can be in the back of a streamer's cab: a few ordinary people, as look() of src/actors/people.js draws them by chance, but always the same ones. The page of the follower shows them (public/photo/folk, made by `node tools/portraits.mjs folk`), and knows no three.js.
// Their face comes from their size: src/cab/passenger.js. kind: build, long hair, no skirt, and a T-shirt with their name on it.
export const SHIRT = 12, PURPLE = 0x8b3fc8; // kind[3] of whoever wears one, and its colour
export const FOLK = [
  { is: 'Μακριά καστανά μαλλιά', legs: 0x1d2638, hair: 0x32241a, skin: 0xd0a07e, size: 0.9312, kind: [0.875, 1, 0, SHIRT] },
  { is: 'Κοντά μαύρα μαλλιά', legs: 0x35476a, hair: 0x160f0b, skin: 0xbf8a66, size: 1.0123, kind: [1.03, 0, 0, SHIRT] },
  { is: 'Μακριά μαύρα μαλλιά', legs: 0x242424, hair: 0x120d0a, skin: 0x7d5139, size: 0.9456, kind: [0.88, 1, 0, SHIRT] },
  { is: 'Καστανά μαλλιά και γένια', legs: 0x7d7059, hair: 0x5a3f25, skin: 0xdcae90, size: 1.0026, kind: [1.0, 0, 0, SHIRT] },
  { is: 'Σγουρά λευκά μαλλιά', legs: 0x1c1e22, hair: 0xb8b4ae, skin: 0xc79473, size: 0.9209, kind: [0.9, 0, 0, SHIRT] },
  { is: 'Φαλάκρα και γυαλιά', legs: 0x54514a, hair: 0x7f7b76, skin: 0xd0a07e, size: 1.0345, kind: [1.08, 0, 0, SHIRT] },
];
/** Which of them somebody means: a number from a page, which may be anything. */
export const one = (n) => (Number.isInteger(n) && FOLK[n] ? n : 0);
