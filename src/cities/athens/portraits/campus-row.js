// Houses that look at the fence of Πολυτεχνειούπολη across Ηρώων Πολυτεχνείου (Ζωγράφου), from Κουσίδη to Μυκόνου. Seen on photographs of October 2018 by day
// (Mapillary 791461771496557, 265966235260926, 739278480083767, 828924354711237, 532955761060209, 309877217253562, 1426854420986285, 2999117460332729, 215354903729866, 502340200956405, 847901265803522,
// 467988294465986, 2907175139551971, 945421609553903, 209460224117008, 191321732724538, 471615137501879, 324840015742071, 774115436583377) and of 2022 (1307428383441077, 208187381597898, 681164180213724).
// Trees hide most ground floors: where the open parking under a house, a door or a window could not be seen, it is as in the houses beside.
import { BIG, DOOR, OFFICE, WINDOW, ground, plate } from './draw.js';

const GF = 3.4, FH = 3, SHADE = 0x55534f;
/** One house of the row from what can be seen of it.
    base: what is under the flats: 'open' pillars with cars behind, 'home' a raised floor with windows and shutters (leaf). garden: before which wall there is a low one, how far out, and its railings.
    band: the first balcony of a wall has a solid front of its own colour. blind: how much of a wall has no windows. roof: beams over the terrace on top.
    lie: how high the street is at the left and the right end of a wall, for a house stands at the mean height of its corners.
    hand: windows and balconies are set here, because the wall shader would face the flats of this number in brick. */
function house(key, [name, at, ring, { base, garden = {}, band = {}, blind = {}, roof, terrace, leaf = 0x8a8377, post = 0xd9d7d0, hand, lie = {}, ...look }]) {
  const p = { name: `campus-row-${name}`, at, seed: +key.split('/')[1], style: 0, gf: GF, fh: FH, first: 1, ring, frames: {}, storeys: {}, plain: [], panes: [], boxes: [], rails: [], cloths: [], boards: [], pictures: {}, ...look, flats: { tint: look.paint, ...look.flats } }, gf = p.gf, top = gf + FH * (p.levels - 1 - p.back);
  ring.forEach(([x, z, sort], k) => {
    const [a, b] = ring[(k + 1) % ring.length], long = Math.hypot(a - x, b - z), f = `W${k}`;
    if (sort !== 1 && !blind[k]) return;
    p.frames[f] = { wall: k };
    const [left, right] = lie[k] || [0, 0], g = (u) => left + ((right - left) * u) / long, foot = Math.min(-0.8, Math.min(left, right) - 0.5);
    const shut = blind[k] === 1 || long < 3.2, from = blind[k] ? long * blind[k] : 0;
    p.storeys[k] = shut ? [[long, 'blind']] : hand ? [[long, 'blind']] : from ? [[from, 'blind'], [long, 'flats']] : [[long, 'flats']];
    if (hand && !shut) for (let floor = 1, n = Math.max(1, Math.round(long / 5.2)); floor < p.levels - p.back; floor++) for (let q = 0; q < n; q++) {
      const y = gf + FH * (floor - 1), a = (q * long) / n + 0.5, z = ((q + 1) * long) / n - (q < n - 1 ? 0.9 : 0.5), roll = (q * 5 + floor * 3) % 4;
      p.panes.push([f, a + 0.3, z - 0.3, y + 0.05, y + 2.3, 0.04, WINDOW, 0, 2, floor]), p.boxes.push([f, a, z, y - 0.2, y + 0.02, 0, 1.2, look.slab[1]]), p.rails.push([f, a, z, y + 0.02, 0.95, 1.17, 'bars', look.flats.iron]);
      if (roll) p.cloths.push([f, a + 0.1, z - 0.1, y + 2.6, [0, 1.2, 0.8, 1.2][roll], [0, 1.1, 0.4, 0.8][roll], look.flats.cloth]);
    }
    if (base === 'open' && !shut) {
      p.plain.push([f, 0, null, foot, gf, 0, SHADE]);
      const n = Math.max(1, Math.round(long / 4.6));
      for (let q = 0; q <= n; q++) { const u = Math.min(long - 0.45, Math.max(0.02, (q * long) / n - 0.2)); p.boxes.push([f, u, u + 0.42, foot, gf, 0.02, 0.34, post]); }
      p.boxes.push([f, 0.02, long - 0.02, gf - 0.45, gf, 0.02, 0.3, look.slab[1]]);
      if (long > 8) p.panes.push([f, long / n + 0.7, long / n + 2.2, g(long / n), g(long / n) + 2.4, 0.06, DOOR]);
    } else p.plain.push([f, 0, null, foot, gf, 0, look.paint]);
    if (base === 'home' && !shut) p.plain.push([f, 0, null, foot, 0.4, 0.03, 0x8f897d]);
    if (base === 'home' && !shut) for (let q = 0, n = Math.max(1, Math.floor(long / 3.6)); q < n; q++) {
      const u = ((q + 0.5) * long) / n;
      if (q === n >> 1 && long > 7 && g(u) < 0.8) { p.panes.push([f, u - 0.75, u + 0.75, g(u), g(u) + 2.5, 0.05, DOOR]); continue; }
      if (g(u) > 0.9) continue; // the ground covers it there
      if (g(u) < -0.7) p.panes.push([f, u - 0.8, u + 0.8, g(u) + 0.45, g(u) + 1.25, 0.06, BIG, 0]), p.rails.push([f, u - 0.8, u + 0.8, g(u) + 0.45, 0.8, 0.11, 'bars', 0x3b3f40]); // the basement looks out where the street is low
      p.panes.push([f, u - 0.55, u + 0.55, 1.1, 2.6, 0.05, BIG, 0, 2]), p.boxes.push([f, u - 1.12, u - 0.57, 1.05, 2.65, 0.02, 0.08, leaf], [f, u + 0.57, u + 1.12, 1.05, 2.65, 0.02, 0.08, leaf]);
    }
    if (band[k]) p.boxes.push([f, 0.3, long - 0.3, gf + 0.02, gf + 1.15, 1.42, 1.5, band[k]]);
    if (garden[k]) {
      const [o, iron] = garden[k], gate = long * 0.62, high = Math.max(left, right) + 0.6;
      for (const [u, v] of [[0.1, gate - 0.7], [gate + 0.7, long - 0.1]]) p.boxes.push([f, u, v, foot, high, o - 0.1, o + 0.1, 0xd9d5cb]), p.rails.push([f, u, v, high, 0.75, o, 'bars', iron]);
    }
    if (roof && long > 9) for (const u of [0.3, long / 2, long - 0.5]) p.boxes.push([f, u, u + 0.2, top, top + 2.8, -0.35, -0.15, roof]);
    if (roof && long > 9) p.boxes.push([f, 0.2, long - 0.2, top + 2.8, top + 3, -2.4, 0, roof]);
    if (terrace === k) p.rails.push([f, 0.1, long - 0.1, gf + FH, 1, -0.1, 'bars', look.flats.iron]);
  });
  return p;
}
const ROWS = {
  '31_25/10972': ['red-rails', [3502, -289], [[0.3, -0.3, 1], [7.4, 4.6, 0], [-3.8, 12.2, 2], [-7.7, 8.1, 2], [-10.1, 9.7, 2], [-6.2, 14.6, 0], [-13.9, 20.4, 1], [-20.9, 11.6, 1], [-3.3, -1.7, 1]], { levels: 7, back: 1, paint: 0xe4e1d8, slab: [0.45, 0x5c6047], flats: { rail: 'bars', iron: 0x8a2c33, cloth: 0xd8d4c6, stripes: false }, base: 'open', garden: { 0: [2.6, 0x9c3a35] } }],
  '32_25/10971': ['dark-band', [3511, -285], [[-0.4, -0.3, 1], [7.9, 5.4, 0], [-3.3, 13.1, 2], [-5.9, 9.9, 2], [-10.1, 12.9, 2], [-7.0, 16.6, 0], [-16.7, 23.5, 1], [-22.9, 16.4, 0], [-15.2, 10.6, 2], [-12.8, 8.2, 0]], { levels: 7, back: 1, paint: 0xeceae5, slab: [0.4, 0xf0eeea], flats: { rail: 'glass', iron: 0x4a4e57, cloth: false }, base: 'open', band: { 0: 0x4b4d57 } }],
  '32_25/10970': ['white-door', [3519, -280], [[-0.1, 0.4, 1], [2.6, -1.0, 1], [10.2, 3.8, 1], [13.5, 8.3, 2], [7.2, 13.2, 2], [4.2, 9.0, 2], [-0.3, 12.2, 2], [-6.1, 4.5, 0]], { levels: 5, back: 1, paint: 0xeae8e2, slab: [0.45, 0xf0eeea], flats: { rail: 'bars', iron: 0x8d8f8e, cloth: false }, base: 'open', blind: { 2: 0.45 } }],
  '32_25/10965': ['evnomias', [3532, -272], [[0.5, 0.3, 1], [3.2, 2.2, 2], [5.0, 0.5, 1], [15.7, 7.5, 1], [16.0, 12.8, 2], [11.2, 15.8, 2], [7.7, 15.8, 0], [0.2, 5.7, 2], [-2.1, 2.3, 0]], { levels: 5, back: 1, paint: 0xeae8e2, slab: [0.5, 0xf2f0ec], flats: { rail: 'ornate', iron: 0x9a9b98, cloth: false }, base: 'open', garden: { 2: [2.2, 0x55595a], 3: [2.2, 0x55595a] }, lie: { 3: [0.3, 0.2] } }],
  '32_26/1170': ['aganippis', [3586, -244], [[0.4, 0.0, 1], [13.9, 16.0, 1], [-4.4, 31.3, 0], [-14.1, 19.7, 2], [-4.6, 11.8, 2], [-8.4, 7.3, 1]], { levels: 8, back: 2, paint: 0xe9dcc2, slab: [0.55, 0xf3f1ea], flats: { rail: 'bars', iron: 0xc9c4b6, cloth: 0xe8dcc0, stripes: false }, base: 'open', lie: { 0: [0.6, -0.3], 1: [0.3, 0.6], 5: [-0.3, -0.3] } }],
  '32_26/16226': ['yellow-pillars', [3611, -226], [[0.1, -0.5, 1], [16.7, 9.0, 0], [8.0, 15.3, 0], [16.4, 25.8, 1], [8.5, 32.0, 0], [0.0, 20.7, 1], [2.8, 18.2, 2], [3.8, 19.4, 2], [4.9, 18.1, 2], [0.8, 12.6, 2], [-7.2, 6.1, 1]], { levels: 6, back: 1, paint: 0xe9e2d2, slab: [0.5, 0xf0eee8], flats: { rail: 'ornate', iron: 0x6f7478, cloth: 0xeeeae0, stripes: false }, base: 'open', post: 0xd9cc8e, lie: { 0: [0, -0.7], 3: [0.6, 0.7], 10: [-0.7, -0.6] } }],
  '32_26/16225': ['grey-pillars', [3628, -217], [[-0.3, 0.0, 2], [1.4, -1.5, 1], [12.4, 8.5, 1], [0.4, 18.4, 0], [-6.5, 9.4, 2], [-2.8, 7.0, 2], [-5.0, 3.4, 0]], { levels: 7, back: 1, paint: 0xd9d9d6, slab: [0.45, 0xe9e9e6], flats: { rail: 'bars', iron: 0x6d7074, cloth: 0xdedad0, stripes: false }, base: 'open', post: 0x85888b, lie: { 1: [0.2, -0.3], 2: [0.5, 0.2] } }],
  '32_26/14554': ['round-white', [3638, -191], [[-0.5, 0.4, 1], [4.5, -3.3, 2], [2.8, -5.5, 1], [8.6, -10.1, 1], [11.4, -7.3, 1], [15.0, -10.2, 1], [22.8, -6.6, 1], [28.4, -2.0, 1], [31.2, 2.5, 2], [12.4, 16.4, 0]], { levels: 8, back: 1, paint: 0xf0eeea, slab: [0.6, 0xf4f3ef], flats: { rail: 'ornate', iron: 0xeceae5, cloth: false }, base: 'home', garden: { 5: [3.2, 0x8a7c6a], 6: [3.2, 0x8a7c6a] }, blind: { 8: 1 }, lie: { 2: [-0.3, -0.3], 3: [-0.2, -0.3], 7: [0.5, 0.2], 8: [0.7, 0.5] } }],
  '32_26/14545': ['red-shutters', [3671, -180], [[-0.3, -0.2, 2], [1.2, -4.1, 2], [-0.5, -4.8, 1], [1.5, -8.3, 1], [4.3, -6.7, 2], [5.1, -8.8, 1], [14.7, -2.2, 2], [13.5, -0.1, 2], [15.9, 1.3, 1], [9.4, 12.0, 0]], { levels: 4, back: 1, paint: 0xefece4, slab: [0.35, 0xf2f0ea], flats: { rail: 'bars', iron: 0xb9b5aa, cloth: 0xe9dcb4, stripes: false }, base: 'home', leaf: 0x7c3028, garden: { 5: [3.4, 0x8a7c6a] }, lie: { 2: [-0.3, -0.2], 3: [-0.2, -0.3], 5: [0.1, -0.3], 8: [0.6, 0.3] } }],
  '32_26/15492': ['chersikratous', [3725, -112], [[0.1, 0.2, 2], [-0.1, -1.2, 1], [7.4, -1.9, 1], [27.9, 28.1, 2], [26.4, 32.2, 1], [16.8, 28.6, 1], [8.8, 24.9, 1], [5.4, 23.9, 0], [5.2, 16.0, 2], [7.6, 16.5, 2], [9.8, 15.8, 2], [5.2, 8.7, 2], [2.9, 9.0, 0]], { levels: 7, back: 1, paint: 0xd6bfa9, slab: [0.4, 0xc9b6a3], flats: { rail: 'bars', iron: 0x9c8674, cloth: 0xe0693c, stripes: false }, base: 'home', leaf: 0x8b8378, lie: { 1: [-0.6, -0.7], 2: [0.9, -0.6], 4: [0.5, 1], 5: [0.2, 0.5] } }],
  '33_26/4472': ['long-block', [3720, -78], [[-0.2, 0.2, 1], [23.6, 8.53, 1], [47.4, 16.87, 1], [71.2, 25.2, 1], [78.4, 37.2, 1], [68.0, 68.2, 1], [48.3, 61.8, 2], [54.7, 44.0, 2], [52.2, 39.4, 2], [-7.1, 18.7, 1]], { levels: 6, back: 1, paint: 0xdcd3c6, slab: [0.4, 0xd9d4cb], flats: { rail: 'ornate', iron: 0x8c7a63, cloth: 0xd99a2b, stripes: false }, base: 'home', leaf: 0x6b4a34, worn: 0.25, lie: { 0: [-1.6, -2.6], 1: [-0.4, -1.6], 2: [0.9, -0.4], 3: [1.7, 0.9], 4: [2.2, 1.7], 5: [1, 2.2], 9: [-2.6, -2.7] } }],
  '33_27/19237': ['pale-yellow', [3838, 37], [[0.1, 0.1, 2], [0.4, -2.3, 2], [-4.6, -3.5, 0], [-1.7, -12.6, 1], [13.0, -8.0, 1], [11.2, 4.0, 0]], { levels: 7, back: 1, paint: 0xefe4c0, slab: [0.45, 0xefe9d8], flats: { rail: 'bars', iron: 0x55606e, cloth: 0xb9906a, stripes: false }, base: 'open', lie: { 3: [0.5, -0.2], 4: [0.5, 0.5] } }],
  '33_27/23046': ['green-cloths', [3882, 55], [[-0.2, -0.4, 0], [-11.9, 10.0, 0], [-20.1, 8.0, 1], [-17.0, -12.2, 1], [-13.7, -14.4, 1]], { levels: 6, back: 1, paint: 0xe4e0d6, slab: [0.4, 0xeceae3], flats: { rail: 'bars', iron: 0x7f8b93, cloth: 0x1f7a68, stripes: false }, base: 'home', leaf: 0x6b4a34, garden: { 4: [3.6, 0x4b4f50] }, lie: { 2: [-0.2, -0.4], 4: [0.6, -0.1] } }],
  '33_27/23044': ['pergola', [3882, 55], [[-0.2, -0.4, 1], [10.6, 11.6, 2], [0.9, 20.1, 2], [-9.8, 8.1, 0]], { levels: 6, back: 1, paint: 0xeeece6, slab: [0.45, 0xf1efea], flats: { rail: 'bars', iron: 0x56617a, cloth: false }, base: 'home', garden: { 0: [4, 0x4b4f50] }, blind: { 1: 1 }, roof: 0x7d3b2c, lie: { 0: [0.4, -0.1], 1: [0.2, 0.4] } }],
  '33_27/23041': ['narrow-beige', [3894, 68], [[0.3, 0.4, 1], [7.3, 8.2, 2], [-8.3, 22.0, 2], [-12.7, 17.1, 2], [-11.6, 16.2, 2], [-14.3, 13.2, 2]], { levels: 3, back: 0, paint: 0xd2c8b4, slab: [0.25, 0xd9d2c4], flats: { rail: 'ornate', iron: 0x2f3234, cloth: false }, base: 'home', leaf: 0x5c4a38, garden: { 0: [4, 0x2f3234] }, worn: 0.3, lie: { 0: [0.7, 0.2] } }],
  '33_27/23037': ['low-grey', [3912, 86], [[-0.1, 0.0, 0], [-16.3, 13.6, 2], [-23.7, 4.8, 2], [-7.5, -8.8, 1]], { levels: 2, back: 0, paint: 0xbfbcb4, slab: [0.3, 0xcfccc4], flats: { rail: 'bars', iron: 0x55636e, cloth: false }, base: 'home', leaf: 0x5f5a52, garden: { 3: [3, 0x2f3234] }, terrace: 3, lie: { 3: [0.5, 0.1] } }],
  '33_27/23036': ['deep-bands', [3912, 86], [[-0.1, 0.0, 1], [7.5, 9.0, 0], [-10.3, 24.0, 2], [-17.9, 15.0, 0]], { levels: 6, back: 0, paint: 0xa9a8a3, slab: [0.6, 0xe4e3de], flats: { rail: 'wall', iron: 0xe4e3de, cloth: false }, base: 'open', lie: { 0: [0.6, 0] } }],
  '33_27/23035': ['frame-on-top', [3920, 95], [[-0.5, 0.0, 1], [7.5, 9.3, 0], [-3.1, 18.2, 2], [-5.0, 16.1, 2], [-8.6, 19.1, 2], [-14.7, 11.9, 0]], { levels: 7, back: 1, paint: 0xefeeea, slab: [0.45, 0xf2f1ed], flats: { rail: 'bars', iron: 0xb4b8ba, cloth: false }, base: 'home', garden: { 0: [3.2, 0x55595a] }, roof: 0xefeeea, lie: { 0: [0.6, 0] } }],
  '33_27/23034': ['makrygianni', [3928, 104], [[-0.5, 0.3, 1], [7.1, 9.4, 1], [-7.6, 21.8, 0], [-12.8, 15.6, 2], [-9.7, 13.1, 2], [-12.2, 10.1, 0]], { levels: 3, back: 0, style: 0, paint: 0xcfccc2, slab: [0.35, 0xd9d6cc], flats: { rail: 'wall', iron: 0xc9c5ba, cloth: false }, base: 'home', leaf: 0x5f5a52, worn: 0.3, lie: { 0: [0.5, 0.1], 1: [0.2, 0.5] } }],
  '33_27/23972': ['beige-bars', [3938, 132], [[0.1, -0.2, 1], [10.1, -8.8, 1], [25.3, 7.0, 0], [14.0, 16.5, 2], [11.0, 13.1, 2], [13.9, 10.9, 2], [11.3, 8.0, 2], [8.6, 10.2, 0]], { levels: 5, back: 0, paint: 0xcdbfa6, slab: [0.3, 0xddd6c8], flats: { rail: 'bars', iron: 0x34383a, cloth: 0xd9d2bf, stripes: false }, base: 'home', leaf: 0x6e4f39, worn: 0.25, lie: { 0: [-0.4, -0.7], 1: [0.4, -0.4] } }],
  '33_27/23971': ['yellow-cloths', [3963, 139], [[0.3, 0.0, 1], [10.4, 9.9, 0], [1.8, 16.9, 2], [-0.2, 14.4, 2], [-3.1, 16.3, 2], [-0.7, 18.9, 0], [-7.0, 23.8, 2], [-16.0, 13.9, 2], [-10.0, 8.7, 2], [-7.2, 11.8, 2], [-4.6, 9.7, 2], [-7.4, 6.6, 0]], { levels: 5, back: 0, style: 0, paint: 0xe0c887, slab: [0.35, 0xf0ede4], flats: { rail: 'glass', iron: 0xb7cbd2, cloth: 0xe0b23c, stripes: true }, base: 'home', leaf: 0xf0ede4, lie: { 0: [0.6, -0.2] } }],
  '33_27/23970': ['brown-shutters', [3973, 149], [[0.4, -0.1, 1], [9.7, 9.3, 2], [-6.5, 22.7, 2], [-9.2, 19.6, 2], [-7.8, 18.3, 2], [-10.6, 15.2, 2], [-12.4, 16.3, 2], [-15.6, 12.7, 0]], { levels: 5, back: 0, paint: 0xe2dccb, slab: [0.35, 0xe6e1d4], flats: { rail: 'bars', iron: 0x33383b, cloth: 0xd8cdb4, stripes: false }, base: 'home', leaf: 0x7a4b30, lie: { 0: [0.5, 0.1] } }],
  '33_27/23969': ['mykonou', [3983, 158], [[-0.3, 0.3, 1], [10.2, 11.1, 1], [-1.4, 19.0, 0], [-7.3, 11.4, 2], [-4.2, 9.1, 2], [-7.2, 6.0, 0]], { levels: 6, back: 1, paint: 0xefede6, slab: [0.4, 0xf1efe9], flats: { rail: 'bars', iron: 0x8fa3b0, cloth: false }, base: 'home', leaf: 0x6f4530, garden: { 1: [0.7, 0x5a5f5a] }, lie: { 0: [0.4, -0.2], 1: [0.2, 0.4] } }],
};
const PORTRAITS = {};
for (const [key, row] of Object.entries(ROWS)) { const [piece, seed] = key.split('/'); (PORTRAITS[piece] ??= {})[seed] = house(key, row); }

// ---- the school at the corner of Ευνομίας, yellow, green and purple
const YELLOW = 0xe6b04e, GREEN = 0x9fd23c, PURPLE = 0x7a2f6e, RIM = 0xa0285a;
const parts = [[0, 12.6, YELLOW], [12.6, 18.4, GREEN], [18.4, 25.9, PURPLE]], floors = [0.9, 4.3, 7.7];
const school = {
  name: 'campus-row-school', at: [3546, -246], seed: 220, style: 2, levels: 3, gf: 3.6, fh: 3.4, back: 0, first: 9, paint: YELLOW, slab: [0.2, RIM],
  ring: [[0.3, -0.5, 1], [13.1, -10.5, 1], [32.9, 6.2, 2], [17.8, 19.2, 2], [8.4, 10.4, 2], [10.8, 7.7, 2], [6.5, 3.2, 2], [5.0, 4.4, 2]],
  frames: { E: { wall: 1 }, N: { wall: 0 } }, storeys: { 1: [[25.9, 'blind']], 0: [[16.24, 'blind']] },
  plain: [['E', 0, null, -0.8, 3.6, 0, YELLOW], ['N', 0, null, -0.8, 3.6, 0, YELLOW], ...parts.slice(1).map(([a, z, col]) => ['E', a, z, -0.8, 10.4, 0.03, col]), ['N', 0.05, 2.6, -0.8, 10.4, 0.03, GREEN]],
  panes: [...floors.flatMap((y, k) => parts.map(([a, z]) => ['E', a + 0.9, z - 0.9, y + 0.1, y + 1.8, 0.07, BIG, OFFICE, Math.round((z - a) / 1.7), k])), ...floors.map((y, k) => ['N', 0.6, 2.1, y + 0.1, y + 1.8, 0.07, WINDOW, 0, 1, k]), ...floors.map((y, k) => ['N', 13.6, 15.2, y + 0.4, y + 1.8, 0.05, WINDOW, 0, 1, k])],
  boxes: [...floors.flatMap((y) => parts.flatMap(([a, z]) => [['E', a + 0.6, z - 0.6, y - 0.25, y, 0, 0.35, RIM], ['E', a + 0.6, z - 0.6, y + 1.9, y + 2.15, 0, 0.35, RIM]])), ...parts.slice(1).map(([a]) => ['E', a - 0.15, a + 0.15, -0.8, 10.5, 0, 0.2, RIM])],
  rails: [['N', 2.7, 16, 10.4, 0.9, -0.15, 'bars', 0xd8d6d0], ['E', 0.1, 25.8, 10.4, 0.9, -0.15, 'bars', 0xd8d6d0]],
  boards: [['E', 13.3, 17.8, 2.95, 3.9, 0.4, 'sign']],
  pictures: { sign: plate(420, 88, '#1d2a52', [['2ο Ε.Α.Ε.Π.', 0.2, 'plain', 20, '#f2f0e8'], ['ΔΗΜΟΤΙΚΟ ΣΧΟΛΕΙΟ', 0.5, 'plain', 24, '#f2f0e8'], ['ΖΩΓΡΑΦΟΥ', 0.8, 'plain', 24, '#f2f0e8']]) },
};
PORTRAITS['32_26'][220] = school;
export { PORTRAITS };
