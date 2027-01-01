// The station houses that Leslie Green built for the Underground between 1905 and 1907, and a few like them: glazed tiles as dark red as ox blood, and a row of wide round arches over the doors. Part of london-landmarks.mjs.
import { grow } from '../site.mjs';
import { light } from '../more.mjs';

const OX = 0x6e1b1c, DEEP = 0x571416, LIP = 0x7f2524, CREAM = 0xefe6cc, FRAME = 0x3a2420;
/** name: what stands over the doors. high: metres to the flat roof, which was made to carry a house on top of it. */
const house = (name, high = 8.9) => (S, [b]) => {
  const ring = b.rings[0];
  S.flood = 0.6, S.settle(ring, 0.5);
  S.prism(ring, 0, high, OX), S.prism(grow(ring, 0.12), 0, 0.7, DEEP), S.prism(grow(ring, 0.22), 4.15, 4.35, LIP), S.prism(grow(ring, 0.35), high - 0.75, high - 0.4, LIP), S.prism(grow(ring, 0.22), high - 0.4, high, OX);
  const walls = S.around(ring).filter((F) => F.L > 4), longest = Math.max(...walls.map((F) => F.L));
  for (const F of walls) {
    const n = Math.max(1, Math.round(F.L / 5.2)), w = F.L / n;
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5), half = Math.min(1.95, w / 2 - 0.55);
      light(F, u, half * 2, 4.75, Math.min(high - 1, 4.9 + half + 0.9), { frame: LIP, rim: 0.32, bars: [half * 0.67, 1.2] });
      light(F, u, half * 2, 0.5, 3.1, { frame: FRAME, rim: 0.14, flat: true, glass: 0x262b2e, bars: [half * 0.67, 2], lit: 0.9 });
    }
    for (let k = 0; k <= n; k++) { const u = Math.min(F.L - 0.3, Math.max(0.3, w * k)); F.box(u - 0.3, u + 0.3, 0, 0.16, 0, high - 0.8, OX), F.box(u - 0.38, u + 0.38, 0, 0.24, high - 1.25, high - 0.8, LIP); }
    F.box(0.2, F.L - 0.2, 0, 0.14, 3.25, 4.1, CREAM);
    if (F.L > longest * 0.45) F.sign(name.toUpperCase(), F.L / 2, 0.16, 3.66, Math.min(0.5, (F.L - 1) / name.length / 0.75), 0x1b2f5c, { glow: 0.5 });
  }
};
export const TUBE = [
  ['Covent Garden station', ['w139810560'], house('Covent Garden')], ['Elephant & Castle station', ['w89833584'], house('Elephant & Castle')], ['Camden Town station', ['w451480073'], house('Camden Town')],
  ['Mornington Crescent station', ['w211958882'], house('Mornington Crescent')], ['Kentish Town station', ['w188037931'], house('Kentish Town')], ['South Kentish Town station', ['w139747376'], house('South Kentish Town')],
  ['Edgware Road station', ['w226742954'], house('Edgware Road')], ['Gloucester Road station', ['w80693041'], house('Gloucester Road')], ['Maida Vale station', ['w156510044'], house('Maida Vale', 7.8)],
  ['Kilburn Park station', ['w72569098'], house('Kilburn Park', 7.8)], ['York Road station', ['w43312355'], house('York Road')], ['Euston Road station, closed', ['w111506029'], house('Euston')],
];
